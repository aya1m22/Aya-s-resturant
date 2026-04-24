from django.core.management import call_command
from django.test import TestCase, override_settings

from .models import Pallet, Product, Restaurant, Category


@override_settings()
class PalletAPITests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command('seed_data')

    def test_create_pallet_model(self):
        prod = Product.objects.filter(is_available=True).first()
        if not prod:
            self.skipTest('No available products to test')
        rest = prod.restaurant

        p = Pallet.objects.create(name='Test Pallet', restaurant=rest, price=19.99)
        p.products.add(prod)
        self.assertTrue(Pallet.objects.filter(name='Test Pallet').exists())
        self.assertEqual(p.products.count(), 1)
