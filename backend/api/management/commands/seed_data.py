from django.core.management.base import BaseCommand
from api.models import Category, Restaurant, Product, User
from decimal import Decimal


class Command(BaseCommand):
    help = 'Seed database with Aya Restaurant branches and dishes'

    def handle(self, *args, **kwargs):
        # Create Superuser (provided credentials)
        admin_email = 'aya345mansour@gmail.com'
        if not User.objects.filter(email=admin_email).exists():
            User.objects.create_superuser(
                email=admin_email,
                username='aya345mansour',
                password='12qw34er56ty',
                first_name='aya',
                last_name='mansour'
            )
            self.stdout.write(self.style.SUCCESS(f'Admin user created ({admin_email}/12qw34er56ty)'))

        # Parent restaurant name
        parent_name = 'Aya Restaurant'

        # Create Categories (including Soups)
        categories_data = [
            {'name': 'Pizza', 'description': 'Hand-tossed artisan pizzas with premium toppings.'},
            {'name': 'Burgers', 'description': 'Gourmet burgers made from 100% prime beef.'},
            {'name': 'Sushi', 'description': 'Fresh, sustainably sourced seafood prepared by masters.'},
            {'name': 'Pasta', 'description': 'Authentic Italian pasta made fresh daily.'},
            {'name': 'Soups', 'description': 'Comforting handcrafted soups.'},
            {'name': 'Salads', 'description': 'Crispy, garden-fresh greens with unique dressings.'},
            {'name': 'Desserts', 'description': 'Sweet treats to end your meal on a high note.'}
        ]

        cats = {}
        for cat_item in categories_data:
            cat, _ = Category.objects.get_or_create(name=cat_item['name'], defaults={'description': cat_item['description']})
            cats[cat_item['name']] = cat

        # Create parent and branch restaurants (branches for each category)
        branch_templates = {
            'Burgers': {'suffix': 'Burger Branch', 'rating': 4.6, 'delivery_time': '15-25 min', 'delivery_fee': Decimal('1.99'), 'description': 'Specialized burger branch of Aya.'},
            'Sushi': {'suffix': 'Sushi Branch', 'rating': 4.9, 'delivery_time': '30-45 min', 'delivery_fee': Decimal('3.99'), 'description': 'Specialty sushi branch of Aya.'},
            'Pizza': {'suffix': 'Pizza Branch', 'rating': 4.8, 'delivery_time': '20-35 min', 'delivery_fee': Decimal('2.99'), 'description': 'Wood-fired pizza branch of Aya.'},
            'Pasta': {'suffix': 'Pasta Branch', 'rating': 4.7, 'delivery_time': '25-35 min', 'delivery_fee': Decimal('2.50'), 'description': 'Pasta-focused branch of Aya.'},
            'Soups': {'suffix': 'Soup Branch', 'rating': 4.5, 'delivery_time': '10-20 min', 'delivery_fee': Decimal('1.50'), 'description': 'Warm and comforting soups by Aya.'},
            'Salads': {'suffix': 'Salad Branch', 'rating': 4.5, 'delivery_time': '15-25 min', 'delivery_fee': Decimal('1.99'), 'description': 'Healthy salads from Aya.'},
            'Desserts': {'suffix': 'Dessert Branch', 'rating': 4.8, 'delivery_time': '20-30 min', 'delivery_fee': Decimal('1.50'), 'description': 'Sweet treats from Aya.'}
        }

        rests = {}
        # create parent restaurant
        parent, _ = Restaurant.objects.get_or_create(
            name=parent_name,
            defaults={'rating': 4.7, 'delivery_time': '20-40 min', 'delivery_fee': Decimal('2.50'), 'description': 'Aya Restaurant - multi-branch culinary group.', 'email': admin_email}
        )
        rests[parent_name] = parent

        # create branches
        for cat_name, tpl in branch_templates.items():
            name = f"{parent_name} - {tpl['suffix']}"
            rest, _ = Restaurant.objects.get_or_create(name=name, defaults={'rating': tpl['rating'], 'delivery_time': tpl['delivery_time'], 'delivery_fee': tpl['delivery_fee'], 'description': tpl['description'], 'email': admin_email})
            rests[cat_name] = rest

        # Create Products for each branch
        products_data = [
            # Burgers branch
            {'name': 'Signature Aya Smash', 'price': Decimal('12.50'), 'cat': 'Burgers', 'rest_key': 'Burgers', 'stock': 80, 'desc': 'Double smashed patties, house sauce, pickles, and cheddar.'},
            {'name': 'Spicy Aya Burger', 'price': Decimal('13.50'), 'cat': 'Burgers', 'rest_key': 'Burgers', 'stock': 70, 'desc': 'Jalapeno, pepper jack, chipotle mayo.'},

            # Sushi branch
            {'name': 'Aya Dragon Roll', 'price': Decimal('18.00'), 'cat': 'Sushi', 'rest_key': 'Sushi', 'stock': 40, 'desc': 'Tempura shrimp, avocado, unagi glaze.'},
            {'name': 'Salmon Nigiri (4pc)', 'price': Decimal('12.00'), 'cat': 'Sushi', 'rest_key': 'Sushi', 'stock': 50, 'desc': 'Fresh salmon over sushi rice.'},

            # Pizza branch
            {'name': 'Truffle Aya Pizza', 'price': Decimal('19.99'), 'cat': 'Pizza', 'rest_key': 'Pizza', 'stock': 60, 'desc': 'Creamy truffle base with wild mushrooms.'},
            {'name': 'Margherita Aya', 'price': Decimal('14.00'), 'cat': 'Pizza', 'rest_key': 'Pizza', 'stock': 100, 'desc': 'Classic margherita with buffalo mozzarella.'},

            # Pasta branch
            {'name': 'Aya Carbonara', 'price': Decimal('15.99'), 'cat': 'Pasta', 'rest_key': 'Pasta', 'stock': 40, 'desc': 'Pancetta, pecorino, egg yolk.'},
            {'name': 'Spicy Arrabbiata Penne', 'price': Decimal('13.50'), 'cat': 'Pasta', 'rest_key': 'Pasta', 'stock': 50, 'desc': 'Tomato, chili, garlic, fresh basil.'},

            # Soups branch
            {'name': 'Aya Tomato Basil Soup', 'price': Decimal('7.50'), 'cat': 'Soups', 'rest_key': 'Soups', 'stock': 60, 'desc': 'Creamy tomato soup with fresh basil.'},
            {'name': 'Hearty Chicken Noodle', 'price': Decimal('8.50'), 'cat': 'Soups', 'rest_key': 'Soups', 'stock': 60, 'desc': 'Comforting chicken noodle soup.'},

            # Salads branch
            {'name': 'Aya Caesar Salad', 'price': Decimal('10.50'), 'cat': 'Salads', 'rest_key': 'Salads', 'stock': 60, 'desc': 'Crisp romaine, parmesan, house dressing.'},

            # Desserts branch
            {'name': 'Aya Chocolate Lava Cake', 'price': Decimal('8.99'), 'cat': 'Desserts', 'rest_key': 'Desserts', 'stock': 40, 'desc': 'Warm molten chocolate cake.'}
        ]

        for p_data in products_data:
            prod, _ = Product.objects.get_or_create(
                name=p_data['name'],
                restaurant=rests[p_data['rest_key']],
                defaults={
                    'price': p_data['price'],
                    'category': cats[p_data['cat']],
                    'stock': p_data['stock'],
                    'description': p_data['desc'],
                    'is_available': True
                }
            )
        
        # Create some Pallets (Bundles)
        from api.models import Pallet
        p1, _ = Pallet.objects.get_or_create(
            name="Aya's Burger Feast",
            restaurant=rests['Burgers'],
            defaults={'price': Decimal('22.00'), 'description': 'The ultimate burger bundle for two.'}
        )
        p1.products.set(Product.objects.filter(category=cats['Burgers'])[:2])

        p2, _ = Pallet.objects.get_or_create(
            name="Artisan Pizza Night",
            restaurant=rests['Pizza'],
            defaults={'price': Decimal('32.00'), 'description': 'Two premium pizzas and a surprise dessert.'}
        )
        p2.products.set(Product.objects.filter(category=cats['Pizza'])[:2])

        # Create Discount Codes
        from api.models import DiscountCode
        DiscountCode.objects.get_or_create(
            code='BURGER50',
            defaults={
                'discount_type': DiscountCode.TYPE_PERCENT,
                'value': Decimal('50.00'),
                'active': True,
                'usage_limit': 999,
            }
        )
        DiscountCode.objects.get_or_create(
            code='WELCOME10',
            defaults={
                'discount_type': DiscountCode.TYPE_PERCENT,
                'value': Decimal('10.00'),
                'active': True,
                'usage_limit': 999,
            }
        )

        self.stdout.write(self.style.SUCCESS('Database seeded with Aya Restaurant branches, dishes, pallets, and discount codes!'))
