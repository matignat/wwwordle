from django.urls import path
from . import views

# Potrzebne endpointy do obsługi zapisywania wyniku gry i pobierania danych do leaderboarda.
urlpatterns = [
    path("submit/", views.submit_result, name="submit_result"),
    path("data/", views.leaderboard_data, name="leaderboard_data"),
]