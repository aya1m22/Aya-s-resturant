from decimal import Decimal
from django.core.management import call_command
from django.test import TestCase, override_settings
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User, Product, DiscountCode, Order


@override_settings()
class DiscountCodeAPITests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command('seed_data')
        cls.user = User.objects.create_user(email='buyer2@example.com', username='buyer2', password='buyerpass')

    def auth_client(self, user):
        refresh = RefreshToken.for_user(user)
        client = APIClient()
        client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')
        return client

    def test_percent_discount_applied_on_checkout(self):
        client = self.auth_client(self.user)
        product = Product.objects.filter(is_available=True).first()
        if not product:
            self.skipTest('No available products to test')

        # add to cart
        resp = client.post('/api/cart/add/', {'product_id': product.id, 'quantity': 2}, format='json')
        self.assertEqual(resp.status_code, 200)

        # create address
        address_payload = {
            'label': 'Home',
            'street': '1 Test St',
            'city': 'Discountville',
            'phone': '+100000000',
        }
        address_response = client.post('/api/addresses/', address_payload, format='json')
        self.assertEqual(address_response.status_code, 201)

        # create discount code
        dc = DiscountCode.objects.create(code='PERC10', discount_type='percent', value=Decimal('10.00'), active=True)

        # checkout with discount
        order_response = client.post('/api/orders/', {'address_id': address_response.data['id'], 'discount_code': 'PERC10'}, format='json')
        self.assertIn(order_response.status_code, (200, 201))

        order = Order.objects.get(id=order_response.data['id'])
        expected_total = product.price * 2
        expected_discount = (Decimal('10.00') / Decimal('100.00')) * expected_total
        expected_grand = expected_total - expected_discount + Decimal('10.00')

        self.assertEqual(order.total_price, expected_total)
        self.assertAlmostEqual(order.discount_amount, expected_discount)
        self.assertAlmostEqual(order.grand_total, expected_grand)

    def test_fixed_discount_applied_on_checkout(self):
        client = self.auth_client(self.user)
        product = Product.objects.filter(is_available=True).first()
        if not product:
            self.skipTest('No available products to test')

        resp = client.post('/api/cart/add/', {'product_id': product.id, 'quantity': 1}, format='json')
        self.assertEqual(resp.status_code, 200)

        address_payload = {
            'label': 'Work',
            'street': '2 Test St',
            'city': 'Discountville',
            'phone': '+100000001',
        }
        address_response = client.post('/api/addresses/', address_payload, format='json')
        self.assertEqual(address_response.status_code, 201)

        dc = DiscountCode.objects.create(code='FIX5', discount_type='fixed', value=Decimal('5.00'), active=True)

        order_response = client.post('/api/orders/', {'address_id': address_response.data['id'], 'discount_code': 'FIX5'}, format='json')
        self.assertIn(order_response.status_code, (200, 201))

        order = Order.objects.get(id=order_response.data['id'])
        expected_total = product.price * 1
        expected_discount = Decimal('5.00') if Decimal('5.00') <= expected_total else expected_total
        expected_grand = expected_total - expected_discount + Decimal('10.00')

        self.assertEqual(order.total_price, expected_total)
        self.assertAlmostEqual(order.discount_amount, expected_discount)
        self.assertAlmostEqual(order.grand_total, expected_grand)
