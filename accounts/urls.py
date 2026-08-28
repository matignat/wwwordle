from django.urls import path, include
from . import views
from django.contrib.auth import views as auth_views

# Create your views here.
urlpatterns = [
    path(
        "login/",
        auth_views.LoginView.as_view(template_name="accounts/login.html"),
        name="login",
    ),
    path("register/", views.register, name="register"),
    path("profile/", views.profile, name="profile"),
]