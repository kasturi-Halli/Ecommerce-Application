from rest_framework import serializers

from .models import Category, Product


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "description",
        ]


class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)

    discount_percentage = serializers.IntegerField(
        read_only=True
    )

    image = serializers.ImageField(
        read_only=True
    )

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "price",
            "original_price",
            "stock",
            "image",
            "is_active",
            "is_featured",
            "category",
            "discount_percentage",
            "created_at",
            "updated_at",
        ]