from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Product
from .serializers import ProductSerializer


User = get_user_model()


class ProductModelTests(APITestCase):
	def test_product_str_returns_name(self):
		product = Product.objects.create(
			name="Test Product",
			description="A test product",
			price="9.99",
			stock=10,
		)

		self.assertEqual(str(product), "Test Product")


class ProductSerializerTests(APITestCase):
	def setUp(self):
		self.product = Product.objects.create(
			name="Serialized Product",
			description="Serialized description",
			price="19.99",
			stock=5,
		)

	def test_product_serializer_fields(self):
		serializer = ProductSerializer(instance=self.product)
		data = serializer.data

		self.assertSetEqual(
			set(data.keys()),
			{"id", "name", "description", "price", "stock", "is_active", "created_at", "updated_at"},
		)
		self.assertTrue(data["is_active"])  # default True


class ProductIntegrationTests(APITestCase):
	def setUp(self):
		# Use a seller so product creation is allowed
		self.user = User.objects.create_user(
			username="productuser@example.com",
			email="productuser@example.com",
			password="password123",
			phone="1234567890",
			role="seller",
		)

		# authenticate via existing login endpoint
		login_url = reverse("login")
		response = self.client.post(
			login_url,
			{"email": "productuser@example.com", "password": "password123"},
			format="json",
		)
		self.access = response.data["access"]
		self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.access}")

		self.product_list_url = reverse("product-list-create")

	def test_create_product_authenticated(self):
		payload = {
			"name": "New Product",
			"description": "New description",
			"price": "29.99",
			"stock": 3,
		}

		response = self.client.post(self.product_list_url, payload, format="json")

		self.assertEqual(response.status_code, status.HTTP_201_CREATED)
		self.assertEqual(Product.objects.count(), 1)
		product = Product.objects.first()
		self.assertEqual(product.name, payload["name"])

	def test_customer_cannot_create_product(self):
		# Login as a regular customer and ensure create is forbidden
		customer = User.objects.create_user(
			username="customer@example.com",
			email="customer@example.com",
			password="password123",
			phone="1234567890",
			role="customer",
		)
		login_url = reverse("login")
		response = self.client.post(
			login_url,
			{"email": "customer@example.com", "password": "password123"},
			format="json",
		)
		access = response.data["access"]
		self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

		payload = {
			"name": "Customer Product",
			"description": "Should not be allowed",
			"price": "19.99",
			"stock": 1,
		}
		response = self.client.post(self.product_list_url, payload, format="json")
		self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

	def test_list_products(self):
		Product.objects.create(name="P1", description="D1", price="5.00", stock=1)
		Product.objects.create(name="P2", description="D2", price="10.00", stock=2)

		response = self.client.get(self.product_list_url, format="json")

		self.assertEqual(response.status_code, status.HTTP_200_OK)
		self.assertEqual(len(response.data), 2)

	def test_unauthenticated_user_can_list_products(self):
		"""Public product catalogue should be visible without authentication."""
		self.client.credentials()  # remove auth header
		Product.objects.create(name="P1", description="D1", price="5.00", stock=1)
		response = self.client.get(self.product_list_url, format="json")

		self.assertEqual(response.status_code, status.HTTP_200_OK)
		self.assertGreaterEqual(len(response.data), 1)
