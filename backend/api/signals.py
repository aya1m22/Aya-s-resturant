from django.db.models.signals import post_save
from django.dispatch import receiver
from django.core.mail import send_mail
from django.conf import settings

from .models import Order


@receiver(post_save, sender=Order)
def send_order_notifications(sender, instance, created, **kwargs):
    """
    1. Send an ORDER CONFIRMATION email to the customer when order is first created.
    2. Send a DELIVERY notification to the restaurant(s) when order is marked delivered.
    """

    # ── 1. Order placed: email the customer ─────────────────────────────────
    if created:
        subject = f"🍕 Order #{instance.id} Confirmed - FeastFlow"
        items_text = '\n'.join(
            f"  • {item.product.name} x{item.quantity} — ${item.price}"
            for item in instance.items.select_related('product').all()
        )
        message = (
            f"Hi {instance.user.first_name or instance.user.email},\n\n"
            f"Your order has been placed successfully! 🎉\n\n"
            f"Order Details:\n{items_text}\n\n"
            f"Subtotal:    ${instance.total_price}\n"
            f"Discount:    -${instance.discount_amount}\n"
            f"Delivery:    ${instance.delivery_fee}\n"
            f"─────────────────────\n"
            f"Grand Total: ${instance.grand_total}\n\n"
            f"We'll notify you when it's on the way. Thank you for choosing FeastFlow! 🚀\n"
        )
        from_email = getattr(settings, 'DEFAULT_FROM_EMAIL', 'no-reply@feastflow.local')
        try:
            send_mail(subject, message, from_email, [instance.user.email], fail_silently=True)
        except Exception:
            pass  # Never crash the order flow due to email errors

    # ── 2. Delivered: email the restaurant(s) ───────────────────────────────
    elif instance.status == 'delivered' and not instance.notification_sent:
        emails = set()
        for item in instance.items.select_related('product__restaurant').all():
            restaurant = getattr(getattr(item, 'product', None), 'restaurant', None)
            if restaurant and restaurant.email:
                emails.add(restaurant.email)

        if emails:
            subject = f"Order #{instance.id} delivered"
            message = (
                f"Order #{instance.id} has been marked as delivered.\n"
                f"Customer: {instance.user.email}\n"
                f"Total: ${instance.grand_total}\n"
                f"Placed: {instance.created_at}\n"
            )
            from_email = getattr(settings, 'DEFAULT_FROM_EMAIL', 'no-reply@feastflow.local')
            try:
                send_mail(subject, message, from_email, list(emails), fail_silently=True)
            except Exception:
                pass

        Order.objects.filter(pk=instance.pk).update(notification_sent=True)
