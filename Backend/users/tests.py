from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .serializers import (
	UserSerializer,
	RegisterSerializer,
	LoginSerializer,
)


User = get_user_model()


class UserModelTests(APITestCase):
	def test_user_str_returns_username(self):
		user = User.objects.create_user(
			username="john@example.com",
			email="john@example.com",
			password="password123",
			phone="1234567890",
		)

		self.assertEqual(str(user), "john@example.com")

	def test_default_role_is_customer(self):
		user = User.objects.create_user(
			username="jane@example.com",
			email="jane@example.com",
			password="password123",
			phone="1234567890",
		)

		self.assertEqual(user.role, "customer")


class UserSerializerTests(APITestCase):
	def setUp(self):
		self.user = User.objects.create_user(
			username="user@example.com",
			email="user@example.com",
			password="password123",
			phone="1234567890",
			first_name="Test",
			last_name="User",
		)

	def test_user_serializer_fields_and_read_only(self):
		serializer = UserSerializer(instance=self.user)
		data = serializer.data

		# Check expected keys
		self.assertSetEqual(
			set(data.keys()),
			{"id", "email", "phone", "first_name", "last_name", "role"},
		)

		# read_only_fields are id and role (cannot be changed via serializer input)
		self.assertIn("id", data)
		self.assertIn("role", data)


class RegisterSerializerTests(APITestCase):
	def test_register_serializer_creates_user_correctly(self):
		payload = {
			"first_name": "John",
			"last_name": "Doe",
			"email": "newuser@example.com",
			"password": "strongpassword123",
			"phone": "1234567890",
		}

		serializer = RegisterSerializer(data=payload)
		self.assertTrue(serializer.is_valid(), serializer.errors)

		user = serializer.save()

		# username should be set to email
		self.assertEqual(user.username, payload["email"])
		self.assertEqual(user.email, payload["email"])
		self.assertEqual(user.phone, payload["phone"])

		# password must be hashed, not stored in plaintext
		self.assertNotEqual(user.password, payload["password"])
		self.assertTrue(user.check_password(payload["password"]))

	def test_register_serializer_requires_phone(self):
		payload = {
			"first_name": "John",
			"last_name": "Doe",
			"email": "newuser2@example.com",
			"password": "strongpassword123",
		}

		serializer = RegisterSerializer(data=payload)
		self.assertFalse(serializer.is_valid())
		self.assertIn("phone", serializer.errors)


class LoginSerializerTests(APITestCase):
	def setUp(self):
		self.password = "password123"
		self.user = User.objects.create_user(
			username="login@example.com",
			email="login@example.com",
			password=self.password,
			phone="1234567890",
		)

	def test_login_serializer_valid_credentials(self):
		serializer = LoginSerializer(
			data={"email": "login@example.com", "password": self.password}
		)
		self.assertTrue(serializer.is_valid(), serializer.errors)

		validated_user = serializer.validated_data["user"]
		self.assertEqual(validated_user, self.user)

	def test_login_serializer_invalid_credentials(self):
		serializer = LoginSerializer(
			data={"email": "login@example.com", "password": "wrongpass"}
		)
		self.assertFalse(serializer.is_valid())
		self.assertIn("non_field_errors", serializer.errors)

	def test_login_serializer_requires_both_fields(self):
		serializer = LoginSerializer(data={"email": "login@example.com"})
		self.assertFalse(serializer.is_valid())
		self.assertIn("This field is required.", serializer.errors.get("password", []))


class UserIntegrationTests(APITestCase):
	def setUp(self):
		self.register_url = reverse("register")
		self.seller_register_url = reverse("seller-register")
		self.login_url = reverse("login")
		self.seller_login_url = reverse("seller-login")
		self.me_url = reverse("me")
		self.logout_url = reverse("logout")

		self.password = "password123"
		self.user = User.objects.create_user(
			username="existing@example.com",
			email="existing@example.com",
			password=self.password,
			phone="1234567890",
		)

	def test_register_endpoint_creates_user_and_returns_data(self):
		payload = {
			"first_name": "New",
			"last_name": "User",
			"email": "brandnew@example.com",
			"password": "strongpassword123",
			"phone": "0123456789",
		}

		response = self.client.post(self.register_url, payload, format="json")

		self.assertEqual(response.status_code, status.HTTP_201_CREATED)
		self.assertIn("user", response.data)
		self.assertIn("message", response.data)
		self.assertEqual(response.data["message"], "User registered successfully")

		user_data = response.data["user"]
		self.assertEqual(user_data["email"], payload["email"])
		self.assertEqual(user_data["phone"], payload["phone"])

		# Ensure user exists in database
		self.assertTrue(User.objects.filter(email=payload["email"]).exists())

	def test_login_endpoint_returns_tokens_and_user_info(self):
		payload = {"email": "existing@example.com", "password": self.password}

		response = self.client.post(self.login_url, payload, format="json")

		self.assertEqual(response.status_code, status.HTTP_200_OK)
		self.assertIn("access", response.data)
		self.assertIn("refresh", response.data)
		self.assertIn("user", response.data)

		user_data = response.data["user"]
		self.assertEqual(user_data["email"], self.user.email)
		self.assertEqual(user_data["phone"], self.user.phone)
		self.assertEqual(user_data["role"], self.user.role)

	def test_seller_register_endpoint_creates_seller_user(self):
		payload = {
			"first_name": "Seller",
			"last_name": "User",
			"email": "seller@example.com",
			"password": "strongpassword123",
			"phone": "0987654321",
		}

		response = self.client.post(self.seller_register_url, payload, format="json")

		self.assertEqual(response.status_code, status.HTTP_201_CREATED)
		self.assertIn("user", response.data)
		user_data = response.data["user"]
		self.assertEqual(user_data["email"], payload["email"])
		self.assertEqual(user_data["role"], "seller")
		# Ensure DB record has seller role
		user = User.objects.get(email=payload["email"])
		self.assertEqual(user.role, "seller")

	def test_seller_login_endpoint_returns_seller_role(self):
		# Create a seller
		seller = User.objects.create_user(
			username="sellerlogin@example.com",
			email="sellerlogin@example.com",
			password=self.password,
			phone="1234567890",
			role="seller",
		)

		payload = {"email": "sellerlogin@example.com", "password": self.password}
		response = self.client.post(self.seller_login_url, payload, format="json")

		self.assertEqual(response.status_code, status.HTTP_200_OK)
		self.assertIn("access", response.data)
		user_data = response.data["user"]
		self.assertEqual(user_data["email"], seller.email)
		self.assertEqual(user_data["role"], "seller")

	def test_me_endpoint_returns_authenticated_user(self):
		# First login to obtain JWT access token
		login_response = self.client.post(
			self.login_url,
			{"email": "existing@example.com", "password": self.password},
			format="json",
		)

		access = login_response.data["access"]

		# Authenticated request to /me/
		self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
		response = self.client.get(self.me_url, format="json")

		self.assertEqual(response.status_code, status.HTTP_200_OK)
		self.assertEqual(response.data["email"], self.user.email)
		self.assertEqual(response.data["phone"], self.user.phone)

	def test_me_endpoint_requires_authentication(self):
		response = self.client.get(self.me_url, format="json")
		self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

	def test_logout_endpoint_blacklists_refresh_token(self):
		# Obtain refresh token by logging in
		login_response = self.client.post(
			self.login_url,
			{"email": "existing@example.com", "password": self.password},
			format="json",
		)

		refresh = login_response.data["refresh"]

		# Authenticate the user with access token
		access = login_response.data["access"]
		self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

		response = self.client.post(
			self.logout_url, {"refresh": refresh}, format="json"
		)

		self.assertEqual(response.status_code, status.HTTP_205_RESET_CONTENT)
		self.assertEqual(response.data["detail"], "Logout successful")

	def test_logout_endpoint_with_invalid_token_returns_400(self):
		# Authenticate with valid access token
		login_response = self.client.post(
			self.login_url,
			{"email": "existing@example.com", "password": self.password},
			format="json",
		)

		access = login_response.data["access"]
		self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

		response = self.client.post(
			self.logout_url, {"refresh": "invalid-token"}, format="json"
		)

		self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
		self.assertIn("error", response.data)

