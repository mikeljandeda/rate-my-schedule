from django.contrib import admin
from django.urls import path, include
from django.views.generic.base import RedirectView

from . import views

urlpatterns = [
    path('csrf-token/', views.get_csrf_token, name='get-csrf-token'),
    path('signup/', views.SignUpProcessClient, name='signup_endpoint'),
    path('login/', views.LogInProcess, name='login_endpoint')
]
