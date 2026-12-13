
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/auth/", include("accounts.urls")),
    path("api/v1/", include("books.urls")),
    path("api/v1/", include("categories.urls")),
    path("api/v1/", include("reading.urls")),
]
