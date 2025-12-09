from rest_framework import generics, permissions

from .models import CartItem
from .serializers import CartItemSerializer, CartItemCreateUpdateSerializer


class CartItemListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return CartItem.objects.filter(user=self.request.user)

    def get_serializer_class(self):
        if self.request.method == "POST":
            return CartItemCreateUpdateSerializer
        return CartItemSerializer

    def perform_create(self, serializer):
        serializer.save()


class CartItemDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CartItemCreateUpdateSerializer

    def get_queryset(self):
        # Users can only access their own cart items
        return CartItem.objects.filter(user=self.request.user)
