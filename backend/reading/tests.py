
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



    def test_user_cannot_create_session_for_another_users_book(self):
        another_user = User.objects.create_user(
            username="foreignreader",
            email="foreignreader@example.com",
            password="TestPassword123!"
        )

        another_book = Book.objects.create(
            user=another_user,
            title="Foreign Book",
            author="Another Author",
            total_pages=150,
            current_page=0,
            status="WANT_TO_READ"
        )

        response = self.client.post(
            self.url,
            {
                "book": another_book.id,
                "pages_read": 10,
                "duration_minutes": 30,
                "reading_date": "2026-12-15",
                "notes": "Test session"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_user_cannot_view_another_users_session_detail(self):
        from reading.models import ReadingSession

        another_user = User.objects.create_user(
            username="foreignreader2",
            email="foreignreader2@example.com",
            password="TestPassword123!"
        )

        another_book = Book.objects.create(
            user=another_user,
            title="Foreign Book 2",
            author="Another Author",
            total_pages=150,
            current_page=0,
            status="WANT_TO_READ"
        )

        session = ReadingSession.objects.create(
            user=another_user,
            book=another_book,
            pages_read=10,
            duration_minutes=30,
            reading_date="2026-12-15"
        )

        response = self.client.get(
            f"{self.url}{session.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_user_cannot_update_another_users_session(self):
        from reading.models import ReadingSession

        another_user = User.objects.create_user(
            username="foreignreader3",
            email="foreignreader3@example.com",
            password="TestPassword123!"
        )

        another_book = Book.objects.create(
            user=another_user,
            title="Foreign Book 3",
            author="Another Author",
            total_pages=150,
            current_page=0,
            status="WANT_TO_READ"
        )

        session = ReadingSession.objects.create(
            user=another_user,
            book=another_book,
            pages_read=10,
            duration_minutes=30,
            reading_date="2026-12-15"
        )

        response = self.client.patch(
            f"{self.url}{session.id}/",
            {"pages_read": 20},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_user_cannot_delete_another_users_session(self):
        from reading.models import ReadingSession

        another_user = User.objects.create_user(
            username="foreignreader4",
            email="foreignreader4@example.com",
            password="TestPassword123!"
        )

        another_book = Book.objects.create(
            user=another_user,
            title="Foreign Book 4",
            author="Another Author",
            total_pages=150,
            current_page=0,
            status="WANT_TO_READ"
        )

        session = ReadingSession.objects.create(
            user=another_user,
            book=another_book,
            pages_read=10,
            duration_minutes=30,
            reading_date="2026-12-15"
        )

        response = self.client.delete(
            f"{self.url}{session.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )



    def test_create_session_updates_book_progress(self):
        response = self.client.post(
            self.url,
            {
                "book": self.book.id,
                "pages_read": 30,
                "duration_minutes": 45,
                "reading_date": "2026-12-15",
                "notes": "Morning reading"
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        self.book.refresh_from_db()

        self.assertEqual(self.book.current_page, 30)
        self.assertEqual(self.book.status, "READING")

    def test_update_session_adjusts_book_progress(self):
        response = self.client.post(
            self.url,
            {
                "book": self.book.id,
                "pages_read": 30,
                "duration_minutes": 45,
                "reading_date": "2026-12-15"
            },
            format="json"
        )

        session_id = response.data["id"]

        response = self.client.patch(
            f"{self.url}{session_id}/",
            {"pages_read": 50},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.book.refresh_from_db()

        self.assertEqual(self.book.current_page, 50)

    def test_delete_session_reduces_book_progress(self):
        response = self.client.post(
            self.url,
            {
                "book": self.book.id,
                "pages_read": 40,
                "duration_minutes": 60,
                "reading_date": "2026-12-15"
            },
            format="json"
        )

        session_id = response.data["id"]

        self.book.refresh_from_db()
        self.assertEqual(self.book.current_page, 40)

        response = self.client.delete(
            f"{self.url}{session_id}/"
        )

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

        self.book.refresh_from_db()

        self.assertEqual(self.book.current_page, 0)
        self.assertEqual(self.book.status, "WANT_TO_READ")

    def test_reading_goal_can_be_created_and_updated(self):
        goal_url = "/api/v1/reading-goal/"

        response = self.client.get(goal_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["daily_page_target"], 30)

        response = self.client.put(
            goal_url,
            {"daily_page_target": 50},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["daily_page_target"], 50)
