from django.urls import path

from .views import OrderListView, OrderDetailView, CheckoutFromCartView


urlpatterns = [
    path("", OrderListView.as_view(), name="order-list"),
    path("checkout/", CheckoutFromCartView.as_view(), name="order-checkout"),
    path("<int:pk>/", OrderDetailView.as_view(), name="order-detail"),
]
