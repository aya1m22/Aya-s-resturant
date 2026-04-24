from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView, TokenBlacklistView
from .views import (
    RegisterView, ProfileView, CategoryViewSet, RestaurantViewSet,
    ProductViewSet, CartViewSet, AddressViewSet, OrderViewSet, ContactViewSet, ReviewViewSet,
    PalletViewSet, DiscountCodeViewSet,
)

router = DefaultRouter()
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'restaurants', RestaurantViewSet, basename='restaurant')
router.register(r'products', ProductViewSet, basename='product')
router.register(r'addresses', AddressViewSet, basename='address')
router.register(r'orders', OrderViewSet, basename='order')
router.register(r'pallets', PalletViewSet, basename='pallet')
router.register(r'discount-codes', DiscountCodeViewSet, basename='discountcode')

urlpatterns = [
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='refresh'),
    path('auth/logout/', TokenBlacklistView.as_view(), name='logout'),
    
    path('profile/', ProfileView.as_view(), name='profile'),
    
    path('cart/', CartViewSet.as_view({'get': 'my_cart'}), name='cart-detail'),
    path('cart/add/', CartViewSet.as_view({'post': 'add'}), name='cart-add'),
    path('cart/update/<int:item_id>/', CartViewSet.as_view({'patch': 'update_item'}), name='cart-update'),
    path('cart/remove/<int:item_id>/', CartViewSet.as_view({'delete': 'remove_item'}), name='cart-remove'),
    path('cart/clear/', CartViewSet.as_view({'delete': 'clear'}), name='cart-clear'),
    
    path('contact/', ContactViewSet.as_view({'post': 'create'}), name='contact'),
    path('products/<slug:product_slug>/reviews/', ReviewViewSet.as_view({'get': 'list', 'post': 'create'}), name='product-reviews'),

    path('', include(router.urls)),
]
