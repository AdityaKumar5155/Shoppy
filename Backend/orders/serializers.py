from decimal import Decimal

from rest_framework import serializers

from cart.models import CartItem
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = OrderItem
        fields = [
            "id",
            "product",
            "product_name",
            "quantity",
            "unit_price",
        ]
        read_only_fields = ["id", "unit_price", "product_name"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "user",
            "status",
            "total_amount",
            "created_at",
            "updated_at",
            "items",
        ]
        read_only_fields = ["id", "user", "created_at", "updated_at", "items"]


class OrderCreateFromCartSerializer(serializers.Serializer):
    """Serializer used to create an order from the current user's cart.

    No input fields are required; it operates on the authenticated user's cart.
    """

    def validate(self, attrs):
        request = self.context.get("request")
        user = getattr(request, "user", None)

        cart_items = CartItem.objects.select_related("product").filter(user=user)
        if not cart_items.exists():
            raise serializers.ValidationError("Cart is empty")

        # Ensure sufficient stock
        for item in cart_items:
            if item.quantity > item.product.stock:
                raise serializers.ValidationError(
                    f"Insufficient stock for product '{item.product.name}'"
                )

        attrs["cart_items"] = cart_items
        attrs["user"] = user
        return attrs

    def create(self, validated_data):
        user = validated_data["user"]
        cart_items = validated_data["cart_items"]

        total = Decimal("0.00")
        order = Order.objects.create(user=user, total_amount=total)

        # Create order items and compute total, updating product stock
        for item in cart_items:
            unit_price = item.product.price
            OrderItem.objects.create(
                order=order,
                product=item.product,
                quantity=item.quantity,
                unit_price=unit_price,
            )
            total += unit_price * item.quantity
            # decrease stock
            item.product.stock -= item.quantity
            item.product.save()

        order.total_amount = total
        order.save()

        # Clear cart
        cart_items.delete()
        return order
