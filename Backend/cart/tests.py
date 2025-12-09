from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from products.models import Product

from .models import CartItem
from .serializers import CartItemSerializer


User = get_user_model()


class CartItemModelTests(APITestCase):
    def test_cartitem_str_contains_ids_and_quantity(self):
        user = User.objects.create_user(
            username="cartuser@example.com",
            email="cartuser@example.com",
            password="password123",
            phone="1234567890",
        )
        product = Product.objects.create(
            name="Test Product",
            description="A test product",
            price="9.99",
            stock=10,
        )
        cart_item = CartItem.objects.create(user=user, product=product, quantity=2)

        self.assertIn(str(user.id), str(cart_item))
        self.assertIn(str(product.id), str(cart_item))
        self.assertIn("2", str(cart_item))


class CartItemSerializerTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="cartserializer@example.com",
            email="cartserializer@example.com",
            password="password123",
            phone="1234567890",
        )
        self.product = Product.objects.create(
            name="Serialized Product",
            description="Serialized description",
            price="19.99",
            stock=5,
        )
        self.cart_item = CartItem.objects.create(
            user=self.user,
            product=self.product,
            quantity=3,
        )

    def test_cartitem_serializer_fields(self):
        serializer = CartItemSerializer(instance=self.cart_item)
        data = serializer.data

        self.assertSetEqual(
            set(data.keys()),
            {"id", "user", "product", "quantity", "created_at", "updated_at"},
        )


class CartIntegrationTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="cartint@example.com",
            email="cartint@example.com",
            password="password123",
            phone="1234567890",
        )
        self.product = Product.objects.create(
            name="Cart Product",
            description="Cart description",
            price="29.99",
            stock=3,
        )

        login_url = reverse("login")
        response = self.client.post(
            login_url,
            {"email": "cartint@example.com", "password": "password123"},
            format="json",
        )
        self.access = response.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.access}")

        self.cart_list_url = reverse("cartitem-list-create")

    def test_add_item_to_cart_authenticated(self):
        payload = {"product": self.product.id, "quantity": 2}

        response = self.client.post(self.cart_list_url, payload, format="json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(CartItem.objects.count(), 1)
        item = CartItem.objects.first()
        self.assertEqual(item.user, self.user)
        self.assertEqual(item.product, self.product)
        self.assertEqual(item.quantity, 2)

    def test_list_cart_items_for_user(self):
        other_user = User.objects.create_user(
            username="other@example.com",
            email="other@example.com",
            password="password123",
            phone="1234567890",
        )
        other_product = Product.objects.create(
            name="Other Product",
            description="Other desc",
            price="39.99",
            stock=1,
        )

        CartItem.objects.create(user=self.user, product=self.product, quantity=1)
        CartItem.objects.create(user=other_user, product=other_product, quantity=1)

        response = self.client.get(self.cart_list_url, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["product"], self.product.id)

    def test_unauthenticated_user_cannot_access_cart(self):
        self.client.credentials()
        response = self.client.get(self.cart_list_url, format="json")

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
