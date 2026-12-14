
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from books.models import Book

User = get_user_model()


class ReadingSessionSecurityTests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="readinguser",
            email="reading@example.com",
            password="TestPassword123!"
        )

        self.client.force_authenticate(user=self.user)

        self.book = Book.objects.create(
            user=self.user,
            title="Test Reading Book",
            author="Test Author",
            total_pages=200,
            current_page=0,
            status="WANT_TO_READ"
        )

        self.url = "/api/v1/reading-sessions/"

    def test_user_cannot_see_another_users_sessions(self):
        another_user = User.objects.create_user(
            username="anotherreader",
            email="anotherreader@example.com",
            password="TestPassword123!"
        )

        another_book = Book.objects.create(
            user=another_user,
            title="Another User Book",
            author="Another Author",
            total_pages=150,
            current_page=0,
            status="WANT_TO_READ"
        )

        from reading.models import ReadingSession

        ReadingSession.objects.create(
            user=another_user,
            book=another_book,
            pages_read=10,
            duration_minutes=30,
            reading_date="2026-12-14"
        )

        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 0)
