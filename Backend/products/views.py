from rest_framework import generics, permissions

from .models import Product
from .serializers import ProductSerializer


class IsSellerOrAdminForWrite(permissions.BasePermission):
	"""Allow read access to everyone; restrict writes to sellers/admins."""

	def has_permission(self, request, view):
		# Anyone (even unauthenticated) can perform safe (read-only) requests
		if request.method in permissions.SAFE_METHODS:
			return True

		# For write operations, check custom role field on User
		user = request.user
		return bool(
			user
			and user.is_authenticated
			and getattr(user, "role", None) in {"seller", "admin"}
		)


class ProductListCreateView(generics.ListCreateAPIView):
	queryset = Product.objects.all()
	serializer_class = ProductSerializer
	permission_classes = [IsSellerOrAdminForWrite]


class ProductDetailView(generics.RetrieveUpdateDestroyAPIView):
	queryset = Product.objects.all()
	serializer_class = ProductSerializer
	permission_classes = [IsSellerOrAdminForWrite]
