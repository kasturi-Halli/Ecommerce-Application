from django.urls import path

from .views import (
    ShippingAddressListCreateAPIView,
    ShippingAddressDetailAPIView,
    OrderListAPIView,
    OrderDetailAPIView,
    CheckoutAPIView,
)


urlpatterns = [
    path(
        "addresses/",
        ShippingAddressListCreateAPIView.as_view(),
        name="address-list-create"
    ),

    path(
        "addresses/<int:address_id>/",
        ShippingAddressDetailAPIView.as_view(),
        name="address-detail"
    ),

    path(
        "",
        OrderListAPIView.as_view(),
        name="order-list"
    ),

    path(
        "<str:order_number>/",
        OrderDetailAPIView.as_view(),
        name="order-detail"
    ),

    path(
        "checkout/",
        CheckoutAPIView.as_view(),
        name="checkout"
    ),
]