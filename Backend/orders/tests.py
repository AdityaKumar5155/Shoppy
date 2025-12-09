from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Order, OrderStatus, OrderItem
from .serializers import OrderSerializer


User = get_user_model()


class OrderModelTests(APITestCase):
    def test_order_str(self):
        user = User.objects.create_user(
            username="orderuser@example.com",
            email="orderuser@example.com",
            password="password123",
            phone="1234567890",
        )
        order = Order.objects.create(user=user, total_amount="100.00")

        self.assertIn(str(order.pk), str(order))
        self.assertIn(user.username, str(order))

    def test_default_status_is_pending(self):
        user = User.objects.create_user(
            username="orderuser2@example.com",
            email="orderuser2@example.com",
            password="password123",
            phone="1234567890",
        )
        order = Order.objects.create(user=user, total_amount="50.00")

        self.assertEqual(order.status, OrderStatus.PENDING)


class OrderSerializerTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="serializer@example.com",
            email="serializer@example.com",
            password="password123",
            phone="1234567890",
        )
        self.order = Order.objects.create(
            user=self.user,
            total_amount="150.00",
            status=OrderStatus.PAID,
        )

    def test_order_serializer_fields(self):
        serializer = OrderSerializer(instance=self.order)
        data = serializer.data

        self.assertSetEqual(
            set(data.keys()),
            {"id", "items", "user", "status", "total_amount", "created_at", "updated_at"},
        )


class OrderIntegrationTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="customer@example.com",
            email="customer@example.com",
            password="password123",
            phone="1234567890",
        )
        # authenticate via JWT like in users tests
        login_url = reverse("login")
        response = self.client.post(
            login_url,
            {"email": "customer@example.com", "password": "password123"},
            format="json",
        )
        self.access = response.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.access}")

        self.order_list_url = reverse("order-list")
        self.checkout_url = reverse("order-checkout")

    def test_create_order_authenticated(self):
        # Create some products and corresponding cart items then checkout
        from products.models import Product
        from cart.models import CartItem

        product1 = Product.objects.create(
            name="P1", description="D1", price="10.00", stock=5
        )
        product2 = Product.objects.create(
            name="P2", description="D2", price="20.00", stock=3
        )
        CartItem.objects.create(user=self.user, product=product1, quantity=2)
        CartItem.objects.create(user=self.user, product=product2, quantity=1)

        response = self.client.post(self.checkout_url, {}, format="json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Order.objects.count(), 1)
        order = Order.objects.first()
        # total = 2*10 + 1*20 = 40
        self.assertEqual(str(order.total_amount), "40.00")
        self.assertEqual(order.user, self.user)
        self.assertEqual(order.items.count(), 2)
        # cart should be cleared
        self.assertEqual(CartItem.objects.filter(user=self.user).count(), 0)

    def test_list_orders_returns_only_user_orders(self):
        other_user = User.objects.create_user(
            username="other@example.com",
            email="other@example.com",
            password="password123",
            phone="1234567890",
        )
        Order.objects.create(user=self.user, total_amount="10.00")
        Order.objects.create(user=other_user, total_amount="20.00")

        response = self.client.get(self.order_list_url, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(str(response.data[0]["total_amount"]), "10.00")

    def test_unauthenticated_user_cannot_access_orders(self):
        self.client.credentials()  # remove auth header
        response = self.client.get(self.order_list_url, format="json")

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
