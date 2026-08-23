from django.db.models import Q

from rest_framework import generics

from .models import Category, Product
from .serializers import (
    CategorySerializer,
    ProductSerializer,
)


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer


class ProductListView(generics.ListAPIView):
    serializer_class = ProductSerializer

    def get_queryset(self):
        queryset = (
            Product.objects
            .filter(is_active=True)
            .select_related("category")
        )

        search = self.request.query_params.get(
            "search",
            "",
        ).strip()

        category = self.request.query_params.get(
            "category",
            "",
        ).strip()

        featured = self.request.query_params.get(
            "featured",
            "",
        ).strip().lower()

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(description__icontains=search)
                | Q(category__name__icontains=search)
            )

        if category:
            queryset = queryset.filter(
                category__slug=category
            )

        if featured == "true":
            queryset = queryset.filter(
                is_featured=True
            )

        return queryset


class ProductDetailView(generics.RetrieveAPIView):
    queryset = (
        Product.objects
        .filter(is_active=True)
        .select_related("category")
    )

    serializer_class = ProductSerializer
    lookup_field = "slug"