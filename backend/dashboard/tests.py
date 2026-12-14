
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from books.models import Book

User = get_user_model()


class DashboardSecurityTests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="dashboarduser",
            email="dashboard@example.com",
            password="TestPassword123!"
        )

        self.url = "/api/v1/dashboard/"

    def test_unauthenticated_user_cannot_access_dashboard(self):
        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_dashboard_shows_only_logged_in_users_books(self):
        another_user = User.objects.create_user(
            username="otherdashboarduser",
            email="otherdashboard@example.com",
            password="TestPassword123!"
        )

        Book.objects.create(
            user=self.user,
            title="My Book",
            author="Author One",
            total_pages=200,
            current_page=0,
            status="WANT_TO_READ"
        )

        Book.objects.create(
            user=another_user,
            title="Other User Book",
            author="Author Two",
            total_pages=300,
            current_page=0,
            status="WANT_TO_READ"
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            response.data["book_statistics"]["total_books"],
            1
        )
