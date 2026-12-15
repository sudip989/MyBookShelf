
import io

from PIL import Image
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework import status
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model



User = get_user_model()


class BookAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="testuser",
            email="test@example.com",
            password="TestPassword123!"
        )
        self.client.force_authenticate(user=self.user)
        self.url = "/api/v1/books/"

    def test_create_book(self):
        data = {
            "title": "Test Book",
            "author": "Test Author",
            "total_pages": 200,
            "current_page": 50,
            "status": "READING",
            "rating": 5
        }

        response = self.client.post(self.url, data, format="json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["title"], "Test Book")

    def test_reject_invalid_total_pages(self):
        data = {
            "title": "Invalid Book",
            "author": "Test Author",
            "total_pages": 0,
            "current_page": 0,
            "status": "WANT_TO_READ",
            "rating": 5
        }

        response = self.client.post(self.url, data, format="json")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_list_books(self):
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("results", response.data)



    def test_user_cannot_see_another_users_books(self):
        self.client.post(
            self.url,
            {
                "title": "Private Book",
                "author": "Test Author",
                "total_pages": 200,
                "current_page": 0,
                "status": "WANT_TO_READ",
                "rating": 5
            },
            format="json"
        )

        another_user = User.objects.create_user(
            username="anotheruser",
            email="another@example.com",
            password="TestPassword123!"
        )

        self.client.force_authenticate(user=another_user)

        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 0)

    def test_user_cannot_access_another_users_book_detail(self):
        create_response = self.client.post(
            self.url,
            {
                "title": "Private Book",
                "author": "Test Author",
                "total_pages": 200,
                "current_page": 0,
                "status": "WANT_TO_READ",
                "rating": 5
            },
            format="json"
        )

        book_id = create_response.data["id"]

        another_user = User.objects.create_user(
            username="anotheruser2",
            email="another2@example.com",
            password="TestPassword123!"
        )

        self.client.force_authenticate(user=another_user)

        response = self.client.get(f"{self.url}{book_id}/")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)



    def test_unauthenticated_user_cannot_access_books(self):
        self.client.force_authenticate(user=None)

        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )


    def test_create_book_with_valid_isbn(self):
        data = {
            "title": "ISBN Test Book",
            "author": "Test Author",
            "isbn": "978-1-59327-928-8",
            "total_pages": 200,
            "current_page": 0,
            "status": "WANT_TO_READ",
            "rating": 5
        }

        response = self.client.post(self.url, data, format="json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["isbn"], "9781593279288")

    def test_reject_invalid_isbn(self):
        data = {
            "title": "Invalid ISBN Book",
            "author": "Test Author",
            "isbn": "1234567890123",
            "total_pages": 200,
            "current_page": 0,
            "status": "WANT_TO_READ",
            "rating": 5
        }

        response = self.client.post(self.url, data, format="json")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_reject_duplicate_isbn(self):
        data = {
            "title": "First ISBN Book",
            "author": "Test Author",
            "isbn": "9781593279288",
            "total_pages": 200,
            "current_page": 0,
            "status": "WANT_TO_READ",
            "rating": 5
        }

        self.client.post(self.url, data, format="json")

        data["title"] = "Second ISBN Book"

        response = self.client.post(self.url, data, format="json")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)




class BookCoverImageTests(APITestCase):

    def setUp(self):
        User = get_user_model()
        self.user = User.objects.create_user(
            username="coveruser",
            email="coveruser@example.com",
            password="TestPassword123!"
        )
        self.client.force_authenticate(user=self.user)

        self.url = "/api/v1/books/"

        self.book_data = {
            "title": "Image Test Book",
            "author": "Test Author",
            "total_pages": 200,
            "current_page": 0,
            "status": "WANT_TO_READ",
            "rating": 5
        }

    def test_reject_invalid_image_file(self):
        invalid_file = SimpleUploadedFile(
            "document.txt",
            b"This is not an image",
            content_type="text/plain"
        )

        response = self.client.post(
            self.url,
            {**self.book_data, "cover_image": invalid_file},
            format="multipart"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("cover_image", response.data)

    def test_reject_image_larger_than_5mb(self):
        image = Image.effect_noise((2500, 2500), 100).convert("RGB")

        image_buffer = io.BytesIO()
        image.save(image_buffer, format="PNG", compress_level=0)

        image_file = SimpleUploadedFile(
            "large_cover.png",
            image_buffer.getvalue(),
            content_type="image/png"
        )

        self.assertGreater(len(image_file.read()), 5 * 1024 * 1024)
        image_file.seek(0)

        response = self.client.post(
            self.url,
            {**self.book_data, "cover_image": image_file},
            format="multipart"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("cover_image", response.data)


    def test_user_cannot_update_another_users_book(self):
        create_response = self.client.post(
            self.url,
            {
                "title": "Private Book",
                "author": "Test Author",
                "total_pages": 200,
                "current_page": 0,
                "status": "WANT_TO_READ",
                "rating": 5
            },
            format="json"
        )

        book_id = create_response.data["id"]

        another_user = User.objects.create_user(
            username="updateuser",
            email="update@example.com",
            password="TestPassword123!"
        )

        self.client.force_authenticate(user=another_user)

        response = self.client.patch(
            f"{self.url}{book_id}/",
            {"title": "Hacked Book"},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_user_cannot_delete_another_users_book(self):
        create_response = self.client.post(
            self.url,
            {
                "title": "Private Book",
                "author": "Test Author",
                "total_pages": 200,
                "current_page": 0,
                "status": "WANT_TO_READ",
                "rating": 5
            },
            format="json"
        )

        book_id = create_response.data["id"]

        another_user = User.objects.create_user(
            username="deleteuser",
            email="delete@example.com",
            password="TestPassword123!"
        )

        self.client.force_authenticate(user=another_user)

        response = self.client.delete(f"{self.url}{book_id}/")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)