from django.shortcuts import get_object_or_404

from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from products.models import Product

from .models import Cart, CartItem
from .serializers import CartSerializer


class CartAPIView(APIView):
    permission_classes = [
        permissions.IsAuthenticated
    ]

    def get_cart(self, user):
        cart, created = Cart.objects.get_or_create(
            user=user
        )

        return cart

    def get(self, request):
        cart = self.get_cart(
            request.user
        )

        serializer = CartSerializer(cart)

        return Response(
            serializer.data
        )

    def delete(self, request):
        cart = self.get_cart(
            request.user
        )

        cart.items.all().delete()

        serializer = CartSerializer(cart)

        return Response(
            serializer.data
        )


class AddToCartAPIView(APIView):
    permission_classes = [
        permissions.IsAuthenticated
    ]

    def post(self, request):
        product_id = request.data.get(
            "product_id"
        )

        quantity = request.data.get(
            "quantity",
            1
        )

        if not product_id:
            return Response(
                {
                    "error": "product_id is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            quantity = int(quantity)
        except (TypeError, ValueError):
            return Response(
                {
                    "error": "Quantity must be a number."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if quantity < 1:
            return Response(
                {
                    "error": "Quantity must be at least 1."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        product = get_object_or_404(
            Product,
            id=product_id,
            is_active=True
        )

        if product.stock < quantity:
            return Response(
                {
                    "error": "Not enough stock available."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        cart, created = Cart.objects.get_or_create(
            user=request.user
        )

        item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product
        )

        new_quantity = (
            quantity
            if created
            else item.quantity + quantity
        )

        if new_quantity > product.stock:
            return Response(
                {
                    "error": "Requested quantity exceeds stock."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        item.quantity = new_quantity
        item.save()

        serializer = CartSerializer(cart)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


class UpdateCartItemAPIView(APIView):
    permission_classes = [
        permissions.IsAuthenticated
    ]

    def put(self, request, item_id):
        cart = get_object_or_404(
            Cart,
            user=request.user
        )

        item = get_object_or_404(
            CartItem,
            id=item_id,
            cart=cart
        )

        quantity = request.data.get(
            "quantity"
        )

        try:
            quantity = int(quantity)
        except (TypeError, ValueError):
            return Response(
                {
                    "error": "Quantity must be a number."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if quantity < 1:
            return Response(
                {
                    "error": "Quantity must be at least 1."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if quantity > item.product.stock:
            return Response(
                {
                    "error": "Requested quantity exceeds stock."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        item.quantity = quantity
        item.save()

        serializer = CartSerializer(cart)

        return Response(
            serializer.data
        )


class RemoveCartItemAPIView(APIView):
    permission_classes = [
        permissions.IsAuthenticated
    ]

    def delete(self, request, item_id):
        cart = get_object_or_404(
            Cart,
            user=request.user
        )

        item = get_object_or_404(
            CartItem,
            id=item_id,
            cart=cart
        )

        item.delete()

        serializer = CartSerializer(cart)

        return Response(
            serializer.data
        )