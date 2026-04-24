from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
import csv
from django.http import HttpResponse
from django.db.models import Count, Sum
from django.db.models.functions import TruncDate

from .models import User, Category, Restaurant, Product, Cart, CartItem, Address, Order, OrderItem, ContactMessage, Review, Pallet, DiscountCode

@admin.register(DiscountCode)
class DiscountCodeAdmin(admin.ModelAdmin):
    list_display = ('code', 'discount_type', 'value', 'active', 'used_count', 'usage_limit', 'expires_at')
    list_filter = ('discount_type', 'active', 'expires_at')
    search_fields = ('code',)

admin.site.register(User, UserAdmin)

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'is_active', 'product_count')
    prepopulated_fields = {'slug': ('name',)}

    def product_count(self, obj):
        return obj.products.count()
    product_count.short_description = 'Products'

@admin.register(Restaurant)
class RestaurantAdmin(admin.ModelAdmin):
    list_display = ('name', 'rating', 'delivery_fee', 'is_active', 'menu_item_count')
    prepopulated_fields = {'slug': ('name',)}
    list_filter = ('is_active',)

    def menu_item_count(self, obj):
        return obj.products.count()
    menu_item_count.short_description = 'Menu Items'

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'restaurant', 'category', 'price', 'stock', 'is_available')
    list_filter = ('is_available', 'category', 'restaurant', 'stock')
    search_fields = ('name', 'description')
    prepopulated_fields = {'slug': ('name',)}
    list_editable = ('price', 'stock', 'is_available')

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        # Highlight low stock items could be done in template or just by sorting
        return qs

class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('price',)

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'status', 'total_price', 'created_at')
    list_filter = ('status', ('created_at', admin.DateFieldListFilter), 'address__city')
    date_hierarchy = 'created_at'
    search_fields = ('user__email', 'id')
    inlines = [OrderItemInline]
    list_editable = ('status',)
    actions = ('export_orders_grouped_csv',)

    def export_orders_grouped_csv(self, request, queryset):
        """Export selected orders grouped by date and city as CSV.

        The output has rows: date, city, orders_count, total_revenue
        """
        qs = (
            queryset
            .annotate(date=TruncDate('created_at'))
            .values('date', 'address__city')
            .annotate(order_count=Count('id'), total_revenue=Sum('total_price'))
            .order_by('date', 'address__city')
        )

        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename=orders_report.csv'
        writer = csv.writer(response)
        writer.writerow(['date', 'city', 'orders_count', 'total_revenue'])

        for row in qs:
            date = row['date'].isoformat() if row['date'] else ''
            city = row.get('address__city') or ''
            total = float(row['total_revenue'] or 0)
            writer.writerow([date, city, row['order_count'], total])

        return response

    export_orders_grouped_csv.short_description = 'Export grouped orders (date, city) to CSV'


@admin.register(Pallet)
class PalletAdmin(admin.ModelAdmin):
    list_display = ('name', 'restaurant', 'price', 'created_at')
    list_filter = ('restaurant', 'created_at')
    search_fields = ('name', 'description')
    filter_horizontal = ('products',)

@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'subject', 'is_read', 'created_at')
    list_filter = ('is_read', 'created_at')
    search_fields = ('name', 'email', 'subject')
    list_editable = ('is_read',)

# Register remaining conventionally
admin.site.register(Cart)
admin.site.register(CartItem)
admin.site.register(Address)
admin.site.register(Review)
