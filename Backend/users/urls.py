from django.urls import path
from .views import (
    RegisterView,
    SellerRegisterView,
    MeView,
    LoginView,
    SellerLoginView,
    LogoutView,
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('seller/register/', SellerRegisterView.as_view(), name='seller-register'),
    path('me/', MeView.as_view(), name='me'),
    path('login/', LoginView.as_view(), name='login'),
    path('seller/login/', SellerLoginView.as_view(), name='seller-login'),
    path('logout/', LogoutView.as_view(), name='logout'),
]
