from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Pallet, Product, Restaurant, User


class PalletAPITests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command('seed_data')
        cls.admin = User.objects.filter(email='aya345mansour@gmail.com').first()
        cls.user = User.objects.create_user(email='buyer@example.com', username='buyer', password='buyerpass')

    def auth_client(self, user):
        refresh = RefreshToken.for_user(user)
        client = APIClient()
        client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')
        return client

    def test_list_pallets_public(self):
        client = APIClient()
        resp = client.get('/api/pallets/')
        self.assertEqual(resp.status_code, 200)

    def test_admin_create_pallet_via_api(self):
        admin_client = self.auth_client(self.admin)
        prod = Product.objects.filter(is_available=True).first()
        if not prod:
            self.skipTest('No available products to test')
        rest = prod.restaurant
        payload = {
            'name': 'API Pallet',
            'description': 'Created via API test',
            'price': '20.00',
            'restaurant_id': rest.id,
            'product_ids': [prod.id],
        }
        resp = admin_client.post('/api/pallets/', payload, format='json')
        self.assertIn(resp.status_code, (200, 201))
        self.assertTrue(Pallet.objects.filter(name='API Pallet').exists())
