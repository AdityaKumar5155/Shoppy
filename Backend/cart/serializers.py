from rest_framework import serializers

from .models import CartItem


class CartItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = CartItem
        fields = [
            "id",
            "user",
            "product",
            "quantity",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "user", "created_at", "updated_at"]


class CartItemCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = CartItem
        fields = ["product", "quantity"]

    def create(self, validated_data):
        request = self.context.get("request")
        user = getattr(request, "user", None)
        # If item already exists for this user/product, update quantity instead of creating duplicate
        cart_item, _created = CartItem.objects.get_or_create(
            user=user,
            product=validated_data["product"],
            defaults={"quantity": validated_data.get("quantity", 1)},
        )
        if not _created:
            cart_item.quantity = validated_data.get(
                "quantity", cart_item.quantity
            )
            cart_item.save()
        return cart_item
