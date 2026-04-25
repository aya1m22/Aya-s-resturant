from decimal import Decimal
from django.db import transaction
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import User, Category, Restaurant, Product, Cart, CartItem, Address, Order, OrderItem, ContactMessage, Review, Pallet, DiscountCode
from .serializers import (
    UserSerializer, UserCreateSerializer, CategorySerializer, RestaurantSerializer,
    ProductSerializer, CartSerializer, AddressSerializer, OrderSerializer,
    ContactMessageSerializer, ReviewSerializer, PalletSerializer, DiscountCodeSerializer,
)


class IsAdminForWrite(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True

        user = request.user
        return bool(user and user.is_authenticated and (user.is_staff or user.is_superuser))


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (permissions.AllowAny,)
    serializer_class = UserCreateSerializer


class ProfileView(generics.RetrieveUpdateAPIView):
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.filter(is_active=True).order_by('name')
    serializer_class = CategorySerializer
    permission_classes = (permissions.AllowAny,)


class RestaurantViewSet(viewsets.ModelViewSet):
    serializer_class = RestaurantSerializer
    permission_classes = (IsAdminForWrite,)

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated and (user.is_staff or user.is_superuser):
            return Restaurant.objects.all().order_by('name')
        return Restaurant.objects.filter(is_active=True).order_by('name')


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related('category', 'restaurant').order_by('-created_at')
    serializer_class = ProductSerializer
    permission_classes = (IsAdminForWrite,)
    lookup_field = 'slug'
    http_method_names = ['get', 'post', 'patch', 'delete', 'head', 'options']

    def get_queryset(self):
        queryset = super().get_queryset()
        user = self.request.user

        if not (user.is_authenticated and (user.is_staff or user.is_superuser)):
            queryset = queryset.filter(is_available=True)

        category = self.request.query_params.get('category')
        restaurant = self.request.query_params.get('restaurant')
        search = self.request.query_params.get('search')

        if category:
            queryset = queryset.filter(category__slug=category)
        if restaurant:
            queryset = queryset.filter(restaurant__slug=restaurant)
        if search:
            queryset = queryset.filter(Q(name__icontains=search) | Q(description__icontains=search))

        return queryset

    @action(detail=False, methods=['get'])
    def featured(self, request):
        featured = self.get_queryset()[:4]
        serializer = self.get_serializer(featured, many=True)
        return Response(serializer.data)


class CartViewSet(viewsets.ViewSet):
    permission_classes = (permissions.IsAuthenticated,)

    def get_cart(self, user):
        cart, _ = Cart.objects.get_or_create(user=user)
        return cart

    @action(detail=False, methods=['get'])
    def my_cart(self, request):
        cart = self.get_cart(request.user)
        serializer = CartSerializer(cart)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def add(self, request):
        cart = self.get_cart(request.user)
        product_id = request.data.get('product_id')
        quantity = int(request.data.get('quantity', 1))

        if quantity <= 0:
            return Response({'detail': 'Quantity must be positive'}, status=status.HTTP_400_BAD_REQUEST)

        product = get_object_or_404(Product, id=product_id)

        if product.stock < quantity:
            return Response({'detail': 'Not enough stock'}, status=status.HTTP_400_BAD_REQUEST)

        cart_item, created = CartItem.objects.get_or_create(cart=cart, product=product)
        if not created:
            if product.stock < cart_item.quantity + quantity:
                return Response({'detail': 'Not enough stock'}, status=status.HTTP_400_BAD_REQUEST)
            cart_item.quantity += quantity
        else:
            cart_item.quantity = quantity
        cart_item.save()

        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=['patch'], url_path='update/(?P<item_id>[^/.]+)')
    def update_item(self, request, item_id=None):
        cart = self.get_cart(request.user)
        try:
            cart_item = CartItem.objects.get(id=item_id, cart=cart)
            quantity = int(request.data.get('quantity', 1))
            if quantity <= 0:
                cart_item.delete()
            elif cart_item.product.stock < quantity:
                return Response({'detail': 'Not enough stock'}, status=status.HTTP_400_BAD_REQUEST)
            else:
                cart_item.quantity = quantity
                cart_item.save()
            return Response(CartSerializer(cart).data)
        except CartItem.DoesNotExist:
            return Response({'detail': 'Item not found in cart'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['delete'], url_path='remove/(?P<item_id>[^/.]+)')
    def remove_item(self, request, item_id=None):
        cart = self.get_cart(request.user)
        try:
            cart_item = CartItem.objects.get(id=item_id, cart=cart)
            cart_item.delete()
            return Response(CartSerializer(cart).data)
        except CartItem.DoesNotExist:
            return Response({'detail': 'Item not found'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['delete'])
    def clear(self, request):
        cart = self.get_cart(request.user)
        cart.items.all().delete()
        return Response({'detail': 'Cart cleared'})


class AddressViewSet(viewsets.ModelViewSet):
    serializer_class = AddressSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class OrderViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        user = self.request.user
        if user.is_staff or user.is_superuser:
            return Order.objects.all().order_by('-created_at')
        return Order.objects.filter(user=user).order_by('-created_at')

    def create(self, request, *args, **kwargs):
        user = request.user
        cart = getattr(user, 'cart', None)

        if not cart or cart.items.count() == 0:
            return Response({'detail': 'Cart is empty'}, status=status.HTTP_400_BAD_REQUEST)

        address_id = request.data.get('address_id')
        notes = request.data.get('notes', '')
        discount_code_str = (request.data.get('discount_code') or '').strip()

        with transaction.atomic():
            total_price = Decimal('0.00')
            for item in cart.items.select_related('product'):
                if item.product.stock < item.quantity:
                    return Response(
                        {'detail': f'Not enough stock for {item.product.name}'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                total_price += (item.product.price * item.quantity)

            delivery_fee = Decimal('10.00')
            address = Address.objects.filter(id=address_id, user=user).first() if address_id else None

            # handle discount code (optional)
            discount_obj = None
            discount_amount = Decimal('0.00')
            if discount_code_str:
                try:
                    discount_obj = DiscountCode.objects.select_for_update().get(code__iexact=discount_code_str)
                except DiscountCode.DoesNotExist:
                    return Response({'detail': 'Invalid discount code'}, status=status.HTTP_400_BAD_REQUEST)

                if not discount_obj.is_valid(now=timezone.now()):
                    return Response({'detail': 'Discount code is not valid'}, status=status.HTTP_400_BAD_REQUEST)

                if discount_obj.discount_type == DiscountCode.TYPE_PERCENT:
                    discount_amount = (discount_obj.value / Decimal('100.00')) * total_price
                else:
                    discount_amount = discount_obj.value

                if discount_amount > total_price:
                    discount_amount = total_price

            grand_total = total_price - discount_amount + delivery_fee

            order = Order.objects.create(
                user=user,
                address=address,
                total_price=total_price,
                delivery_fee=delivery_fee,
                notes=notes,
                discount_code=discount_obj,
                discount_amount=discount_amount,
                grand_total=grand_total,
            )

            for item in cart.items.all():
                OrderItem.objects.create(
                    order=order,
                    product=item.product,
                    quantity=item.quantity,
                    price=item.product.price,
                )
                item.product.stock -= item.quantity
                if item.product.stock == 0:
                    item.product.is_available = False
                item.product.save()

            # increment usage count for discount in same transaction
            if discount_obj:
                discount_obj.used_count = (discount_obj.used_count or 0) + 1
                discount_obj.save()

            cart.items.all().delete()

        serializer = self.get_serializer(order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class ContactViewSet(viewsets.ModelViewSet):
    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer
    permission_classes = (permissions.AllowAny,)
    http_method_names = ['post']


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = (permissions.IsAuthenticatedOrReadOnly,)

    def get_queryset(self):
        return Review.objects.filter(product__slug=self.kwargs['product_slug']).order_by('-created_at')

    def perform_create(self, serializer):
        product = get_object_or_404(Product, slug=self.kwargs['product_slug'])
        serializer.save(user=self.request.user, product=product)


class PalletViewSet(viewsets.ModelViewSet):
    """Public read, admin write for Pallets (bundles)."""
    queryset = Pallet.objects.select_related('restaurant').prefetch_related('products').order_by('-created_at')
    serializer_class = PalletSerializer
    permission_classes = (IsAdminForWrite,)
    lookup_field = 'slug'

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not (user.is_authenticated and (user.is_staff or user.is_superuser)):
            qs = qs.filter(restaurant__is_active=True)

        restaurant = self.request.query_params.get('restaurant')
        search = self.request.query_params.get('search')

        if restaurant:
            qs = qs.filter(restaurant__slug=restaurant)
        if search:
            qs = qs.filter(name__icontains=search)

        return qs


class DiscountCodeViewSet(viewsets.ModelViewSet):
    """Admin-write, public-read Discount codes."""
    queryset = DiscountCode.objects.all().order_by('-created_at')
    serializer_class = DiscountCodeSerializer
    permission_classes = (IsAdminForWrite,)
    lookup_field = 'code'

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not (user.is_authenticated and (user.is_staff or user.is_superuser)):
            qs = qs.filter(active=True)
        return qs
