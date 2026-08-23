from django.contrib import admin

from .models import (
    ShippingAddress,
    Order,
    OrderItem,
)


@admin.register(ShippingAddress)
class ShippingAddressAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "full_name",
        "phone",
        "city",
        "state",
        "postal_code",
        "country",
        "is_default",
        "created_at",
    )

    list_filter = (
        "country",
        "state",
        "is_default",
    )

    search_fields = (
        "user__username",
        "user__email",
        "full_name",
        "phone",
        "city",
        "postal_code",
    )

    ordering = (
        "-created_at",
    )


class OrderItemInline(admin.TabularInline):
    model = OrderItem

    extra = 0

    readonly_fields = (
        "product",
        "product_name",
        "price",
        "quantity",
        "subtotal",
        "created_at",
    )

    can_delete = False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "order_number",
        "user",
        "status",
        "payment_status",
        "subtotal",
        "shipping_cost",
        "tax",
        "total_amount",
        "created_at",
    )

    list_filter = (
        "status",
        "payment_status",
        "created_at",
    )

    search_fields = (
        "order_number",
        "user__username",
        "user__email",
        "shipping_full_name",
        "shipping_phone",
    )

    readonly_fields = (
        "order_number",
        "user",
        "subtotal",
        "shipping_cost",
        "tax",
        "total_amount",
        "created_at",
        "updated_at",
    )

    inlines = (
        OrderItemInline,
    )

    ordering = (
        "-created_at",
    )


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "order",
        "product",
        "product_name",
        "price",
        "quantity",
        "subtotal",
        "created_at",
    )

    search_fields = (
        "order__order_number",
        "product_name",
        "product__name",
    )

    readonly_fields = (
        "order",
        "product",
        "product_name",
        "price",
        "quantity",
        "subtotal",
        "created_at",
    )

    ordering = (
        "-created_at",
    )