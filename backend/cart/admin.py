from django.contrib import admin

from .models import Cart, CartItem


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "total_items_display",
        "total_price_display",
        "created_at",
        "updated_at",
    )

    search_fields = (
        "user__username",
        "user__email",
    )

    ordering = (
        "-updated_at",
    )

    def total_items_display(self, obj):
        return obj.total_items

    total_items_display.short_description = "Total Items"

    def total_price_display(self, obj):
        return obj.total_price

    total_price_display.short_description = "Total Price"


@admin.register(CartItem)
class CartItemAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "cart",
        "product",
        "quantity",
        "subtotal_display",
        "created_at",
        "updated_at",
    )

    search_fields = (
        "cart__user__username",
        "cart__user__email",
        "product__name",
    )

    list_filter = (
        "product__category",
    )

    ordering = (
        "-updated_at",
    )

    def subtotal_display(self, obj):
        return obj.subtotal

    subtotal_display.short_description = "Subtotal"