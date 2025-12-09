from django.urls import path

from .views import CartItemListCreateView, CartItemDetailView


urlpatterns = [
    path("", CartItemListCreateView.as_view(), name="cartitem-list-create"),
    path("<int:pk>/", CartItemDetailView.as_view(), name="cartitem-detail"),
]
