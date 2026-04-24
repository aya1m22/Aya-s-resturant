import base64
import shutil
from io import BytesIO
from pathlib import Path

from django.core.management import call_command
from django.test import TestCase, override_settings
from PIL import Image
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Category, Order, Product, Restaurant, Review, User


TEST_MEDIA_ROOT = Path(__file__).resolve().parent.parent / 'test_media'


def build_png_data_url():
    buffer = BytesIO()
    Image.new('RGB', (2, 2), color=(255, 120, 64)).save(buffer, format='PNG')
    return f"data:image/png;base64,{base64.b64encode(buffer.getvalue()).decode('ascii')}"


@override_settings(MEDIA_ROOT=TEST_MEDIA_ROOT)
class APIIntegrationTests(TestCase):
    """Comprehensive API tests exercising public and authenticated endpoints."""

    @classmethod
    def setUpTestData(cls):
        call_command('seed_data')
        cls.user = User.objects.create_user(
            email='tester@ayasrestaurant.com',
            username='tester',
            password='testpass',
        )
        cls.admin = User.objects.create_superuser(
            email='admin-test@ayasrestaurant.com',
            username='admin-test',
            password='adminpass',
        )

    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(TEST_MEDIA_ROOT, ignore_errors=True)

    def setUp(self):
        self.client = APIClient()

    def auth_client(self, user=None):
        authenticated_user = user or self.user
        refresh = RefreshToken.for_user(authenticated_user)
        client = APIClient()
        client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')
        return client

    def test_public_endpoints(self):
        self.assertEqual(self.client.get('/api/categories/').status_code, 200)
        self.assertEqual(self.client.get('/api/restaurants/').status_code, 200)
        self.assertEqual(self.client.get('/api/products/').status_code, 200)
        self.assertEqual(self.client.get('/api/products/featured/').status_code, 200)

    def test_profile_retrieve_includes_admin_flag(self):
        response = self.auth_client(self.admin).get('/api/profile/')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data['is_admin'])

    def test_product_detail_and_reviews(self):
        product = Product.objects.filter(is_available=True).first()
        if not product:
            self.skipTest('No available products to test')

        detail = self.client.get(f'/api/products/{product.slug}/')
        self.assertEqual(detail.status_code, 200)

        reviews = self.client.get(f'/api/products/{product.slug}/reviews/')
        self.assertEqual(reviews.status_code, 200)

        response = self.auth_client().post(
            f'/api/products/{product.slug}/reviews/',
            {'rating': 5, 'comment': 'Excellent!'},
            format='json',
        )
        self.assertIn(response.status_code, (200, 201))
        self.assertTrue(Review.objects.filter(product=product, user=self.user).exists())

    def test_cart_and_order_flow(self):
        client = self.auth_client()
        product = Product.objects.filter(is_available=True).first()
        if not product:
            self.skipTest('No products to add to cart')

        add_response = client.post('/api/cart/add/', {'product_id': product.id, 'quantity': 2}, format='json')
        self.assertEqual(add_response.status_code, 200)
        cart = add_response.data
        self.assertTrue(len(cart.get('items', [])) >= 1)

        item_id = cart['items'][0]['id']
        update_response = client.patch(f'/api/cart/update/{item_id}/', {'quantity': 1}, format='json')
        self.assertEqual(update_response.status_code, 200)

        address_payload = {
            'label': 'Home',
            'street': '1 Test St',
            'city': 'Foodville',
            'phone': '+100000000',
        }
        address_response = client.post('/api/addresses/', address_payload, format='json')
        self.assertEqual(address_response.status_code, 201)

        order_response = client.post('/api/orders/', {'address_id': address_response.data['id']}, format='json')
        self.assertIn(order_response.status_code, (200, 201))
        self.assertTrue(Order.objects.filter(user=self.user).exists())

    def test_contact_endpoint(self):
        response = self.client.post(
            '/api/contact/',
            {'name': 'Test', 'email': 'a@b.com', 'subject': 'Hi', 'message': 'Hello'},
            format='json',
        )
        self.assertIn(response.status_code, (200, 201))

    def test_profile_retrieve_and_update(self):
        client = self.auth_client()
        response = client.get('/api/profile/')
        self.assertEqual(response.status_code, 200)

        update_response = client.patch('/api/profile/', {'first_name': 'Tester'}, format='json')
        self.assertEqual(update_response.status_code, 200)
        self.user.refresh_from_db()
        self.assertEqual(self.user.first_name, 'Tester')

    def test_admin_can_create_product_with_base64_image(self):
        category = Category.objects.filter(is_active=True).first()
        restaurant = Restaurant.objects.filter(is_active=True).first()
        self.assertIsNotNone(category)
        self.assertIsNotNone(restaurant)

        response = self.auth_client(self.admin).post(
            '/api/products/',
            {
                'name': 'Admin Test Dish',
                'description': 'Created from an API integration test.',
                'price': '16.50',
                'image': build_png_data_url(),
                'category_slug': category.slug,
                'restaurant_slug': restaurant.slug,
                'stock': 9,
                'is_available': True,
            },
            format='json',
        )

        self.assertEqual(response.status_code, 201)
        created_product = Product.objects.get(name='Admin Test Dish')
        self.assertEqual(created_product.category, category)
        self.assertEqual(created_product.restaurant, restaurant)
        self.assertTrue(bool(created_product.image.name))

    def test_non_admin_cannot_create_product(self):
        category = Category.objects.filter(is_active=True).first()
        restaurant = Restaurant.objects.filter(is_active=True).first()

        response = self.auth_client().post(
            '/api/products/',
            {
                'name': 'Unauthorized Dish',
                'price': '13.00',
                'category_slug': category.slug,
                'restaurant_slug': restaurant.slug,
                'stock': 5,
                'is_available': True,
            },
            format='json',
        )

        self.assertEqual(response.status_code, 403)
        self.assertFalse(Product.objects.filter(name='Unauthorized Dish').exists())
