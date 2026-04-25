import base64
import binascii
import uuid

from django.core.files.base import ContentFile
from rest_framework import serializers

from .models import User, Category, Restaurant, Product, Cart, CartItem, Address, Order, OrderItem, ContactMessage, Review, Pallet, DiscountCode


class Base64ImageField(serializers.ImageField):
    def to_internal_value(self, data):
        if data in (None, ''):
            return None

        if isinstance(data, str) and data.startswith('data:image'):
            try:
                header, encoded = data.split(';base64,')
                extension = header.split('/')[-1].lower()
                if extension == 'jpeg':
                    extension = 'jpg'
                decoded_file = base64.b64decode(encoded)
            except (ValueError, TypeError, binascii.Error) as exc:
                raise serializers.ValidationError('Invalid base64 image payload.') from exc

            data = ContentFile(decoded_file, name=f'{uuid.uuid4().hex}.{extension}')

        return super().to_internal_value(data)


class UserSerializer(serializers.ModelSerializer):
    is_admin = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ('id', 'email', 'username', 'first_name', 'last_name', 'phone', 'is_admin')

    def get_is_admin(self, obj):
        return bool(obj.is_staff or obj.is_superuser)


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('id', 'email', 'username', 'password', 'first_name', 'last_name', 'phone')

    def create(self, validated_data):
        user = User.objects.create_user(
            email=validated_data['email'],
            username=validated_data.get('username', validated_data['email']),
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            phone=validated_data.get('phone', ''),
        )
        return user


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'


class RestaurantSerializer(serializers.ModelSerializer):
    image = Base64ImageField(required=False, allow_null=True)

    class Meta:
        model = Restaurant
        fields = '__all__'
        read_only_fields = ('slug',)


class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.first_name', read_only=True)

    class Meta:
        model = Review
        fields = '__all__'
        read_only_fields = ('user', 'product')


class ProductSerializer(serializers.ModelSerializer):
    image = Base64ImageField(required=False, allow_null=True)
    category = CategorySerializer(read_only=True)
    restaurant = RestaurantSerializer(read_only=True)
    reviews = ReviewSerializer(many=True, read_only=True)
    category_slug = serializers.SlugRelatedField(
        source='category',
        slug_field='slug',
        queryset=Category.objects.filter(is_active=True),
        write_only=True,
        required=False,
    )
    restaurant_slug = serializers.SlugRelatedField(
        source='restaurant',
        slug_field='slug',
        queryset=Restaurant.objects.filter(is_active=True),
        write_only=True,
        required=False,
    )
    category_id = serializers.PrimaryKeyRelatedField(
        source='category',
        queryset=Category.objects.filter(is_active=True),
        write_only=True,
        required=False,
    )
    restaurant_id = serializers.PrimaryKeyRelatedField(
        source='restaurant',
        queryset=Restaurant.objects.filter(is_active=True),
        write_only=True,
        required=False,
    )

    class Meta:
        model = Product
        fields = (
            'id',
            'name',
            'slug',
            'description',
            'price',
            'image',
            'category',
            'restaurant',
            'reviews',
            'stock',
            'is_available',
            'created_at',
            'category_slug',
            'restaurant_slug',
            'category_id',
            'restaurant_id',
        )
        read_only_fields = ('slug', 'created_at', 'category', 'restaurant', 'reviews')

    def validate(self, attrs):
        attrs = super().validate(attrs)

        if self.instance is None and 'category' not in attrs:
            raise serializers.ValidationError({'category_slug': 'Category is required.'})

        if self.instance is None and 'restaurant' not in attrs:
            raise serializers.ValidationError({'restaurant_slug': 'Restaurant is required.'})

        return attrs


class CartItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(), source='product', write_only=True
    )

    class Meta:
        model = CartItem
        fields = ('id', 'product', 'product_id', 'quantity')


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ('id', 'items', 'total_price', 'created_at')

    def get_total_price(self, obj):
        return sum(item.product.price * item.quantity for item in obj.items.all())


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = '__all__'
        read_only_fields = ('user',)


class OrderItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)

    class Meta:
        model = OrderItem
        fields = ('id', 'product', 'quantity', 'price')


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    address = AddressSerializer(read_only=True)
    address_id = serializers.PrimaryKeyRelatedField(
        queryset=Address.objects.all(), source='address', write_only=True, required=False, allow_null=True
    )

    class Meta:
        model = Order
        fields = '__all__'
        read_only_fields = ('user', 'status', 'total_price', 'delivery_fee', 'discount_amount', 'grand_total', 'discount_code')


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = '__all__'
        read_only_fields = ('is_read',)


class PalletSerializer(serializers.ModelSerializer):
    products = ProductSerializer(many=True, read_only=True)
    product_ids = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Product.objects.all(), write_only=True, required=False
    )
    restaurant = RestaurantSerializer(read_only=True)
    restaurant_id = serializers.PrimaryKeyRelatedField(
        source='restaurant', queryset=Restaurant.objects.filter(is_active=True), write_only=True, required=False
    )

    class Meta:
        model = Pallet
        fields = ('id', 'name', 'slug', 'restaurant', 'restaurant_id', 'description', 'products', 'product_ids', 'price', 'created_at')
        read_only_fields = ('slug', 'created_at', 'products', 'restaurant')

    def create(self, validated_data):
        product_objs = validated_data.pop('product_ids', [])
        restaurant = validated_data.pop('restaurant', None)
        # Ensure restaurant is set at creation to satisfy non-null FK
        if restaurant is not None:
            pallet = Pallet.objects.create(restaurant=restaurant, **validated_data)
        else:
            pallet = Pallet.objects.create(**validated_data)
        if product_objs:
            pallet.products.set(product_objs)
        return pallet

    def update(self, instance, validated_data):
        product_objs = validated_data.pop('product_ids', None)
        restaurant = validated_data.pop('restaurant', None)
        instance = super().update(instance, validated_data)
        if restaurant is not None:
            instance.restaurant = restaurant
            instance.save()
        if product_objs is not None:
            instance.products.set(product_objs)
        return instance


class DiscountCodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = DiscountCode
        fields = ('id', 'code', 'discount_type', 'value', 'active', 'usage_limit', 'used_count', 'expires_at', 'created_at')
        read_only_fields = ('used_count', 'created_at')
