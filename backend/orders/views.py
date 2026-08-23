import uuid
from decimal import Decimal

from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from cart.models import Cart
from .models import ShippingAddress, Order, OrderItem
from .serializers import (
    ShippingAddressSerializer,
    OrderSerializer,
)


class ShippingAddressListCreateAPIView(APIView):
    permission_classes = [
        permissions.IsAuthenticated
    ]

    def get(self, request):
        addresses = ShippingAddress.objects.filter(
            user=request.user
        )

        serializer = ShippingAddressSerializer(
            addresses,
            many=True
        )

        return Response(
            serializer.data
        )

    def post(self, request):
        serializer = ShippingAddressSerializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        address = serializer.save(
            user=request.user
        )

        if address.is_default:
            ShippingAddress.objects.filter(
                user=request.user
            ).exclude(
                id=address.id
            ).update(
                is_default=False
            )

        return Response(
            ShippingAddressSerializer(address).data,
            status=status.HTTP_201_CREATED
        )


class ShippingAddressDetailAPIView(APIView):
    permission_classes = [
        permissions.IsAuthenticated
    ]

    def get_object(self, request, address_id):
        return get_object_or_404(
            ShippingAddress,
            id=address_id,
            user=request.user
        )

    def get(self, request, address_id):
        address = self.get_object(
            request,
            address_id
        )

        serializer = ShippingAddressSerializer(
            address
        )

        return Response(
            serializer.data
        )

    def put(self, request, address_id):
        address = self.get_object(
            request,
            address_id
        )

        serializer = ShippingAddressSerializer(
            address,
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        address = serializer.save()

        if address.is_default:
            ShippingAddress.objects.filter(
                user=request.user
            ).exclude(
                id=address.id
            ).update(
                is_default=False
            )

        return Response(
            ShippingAddressSerializer(address).data
        )

    def delete(self, request, address_id):
        address = self.get_object(
            request,
            address_id
        )

        address.delete()

        return Response(
            {
                "message": "Address deleted successfully."
            },
            status=status.HTTP_204_NO_CONTENT
        )


class OrderListAPIView(APIView):
    permission_classes = [
        permissions.IsAuthenticated
    ]

    def get(self, request):
        orders = Order.objects.filter(
            user=request.user
        ).prefetch_related(
            "items"
        )

        serializer = OrderSerializer(
            orders,
            many=True
        )

        return Response(
            serializer.data
        )


class OrderDetailAPIView(APIView):
    permission_classes = [
        permissions.IsAuthenticated
    ]

    def get(self, request, order_number):
        order = get_object_or_404(
            Order.objects.prefetch_related("items"),
            order_number=order_number,
            user=request.user
        )

        serializer = OrderSerializer(
            order
        )

        return Response(
            serializer.data
        )


class CheckoutAPIView(APIView):
    permission_classes = [
        permissions.IsAuthenticated
    ]

    @transaction.atomic
    def post(self, request):
        cart = get_object_or_404(
            Cart.objects.prefetch_related(
                "items__product"
            ),
            user=request.user
        )

        cart_items = list(
            cart.items.all()
        )

        if not cart_items:
            return Response(
                {
                    "error": "Your cart is empty."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        required_fields = [
            "full_name",
            "phone",
            "address_line",
            "city",
            "state",
            "postal_code",
        ]

        for field in required_fields:
            if not request.data.get(field):
                return Response(
                    {
                        "error": f"{field} is required."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

        subtotal = Decimal("0.00")

        for item in cart_items:
            if not item.product.is_active:
                return Response(
                    {
                        "error": (
                            f"{item.product.name} "
                            "is no longer available."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            if item.quantity > item.product.stock:
                return Response(
                    {
                        "error": (
                            f"Insufficient stock for "
                            f"{item.product.name}."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            subtotal += (
                item.product.price * item.quantity
            )

        shipping_cost = Decimal("0.00")

        if subtotal < Decimal("1000.00"):
            shipping_cost = Decimal("50.00")

        tax = (
            subtotal * Decimal("0.18")
        ).quantize(
            Decimal("0.01")
        )

        total_amount = (
            subtotal
            + shipping_cost
            + tax
        )

        order_number = (
            "ORD-"
            + uuid.uuid4().hex[:10].upper()
        )

        country = request.data.get(
            "country",
            "India"
        )

        order = Order.objects.create(
            user=request.user,
            order_number=order_number,
            status=Order.Status.CONFIRMED,
            payment_status=Order.PaymentStatus.PENDING,
            shipping_full_name=request.data[
                "full_name"
            ],
            shipping_phone=request.data[
                "phone"
            ],
            shipping_address=request.data[
                "address_line"
            ],
            shipping_city=request.data[
                "city"
            ],
            shipping_state=request.data[
                "state"
            ],
            shipping_postal_code=request.data[
                "postal_code"
            ],
            shipping_country=country,
            subtotal=subtotal,
            shipping_cost=shipping_cost,
            tax=tax,
            total_amount=total_amount,
            notes=request.data.get(
                "notes",
                ""
            ),
        )

        for item in cart_items:
            product = item.product

            item_subtotal = (
                product.price * item.quantity
            )

            OrderItem.objects.create(
                order=order,
                product=product,
                product_name=product.name,
                price=product.price,
                quantity=item.quantity,
                subtotal=item_subtotal,
            )

            product.stock -= item.quantity
            product.save(
                update_fields=[
                    "stock",
                    "updated_at",
                ]
            )

        cart.items.all().delete()

        serializer = OrderSerializer(
            order
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )