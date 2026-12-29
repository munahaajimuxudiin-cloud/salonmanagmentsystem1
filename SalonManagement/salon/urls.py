from django.urls import path

from .views import page

urlpatterns = [
    path("", page, {"section": "dashboard"}, name="dashboard"),
    path("appointments/", page, {"section": "appointments"}, name="appointments"),
    path("clients/", page, {"section": "clients"}, name="clients"),
    path("services/", page, {"section": "services"}, name="services"),
]
