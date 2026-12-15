
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class CategoryAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="categoryuser",
            email="category@example.com",
            password="TestPassword123!"
        )
        self.client.force_authenticate(user=self.user)
        self.url = "/api/v1/categories/"

    def test_create_category(self):
        data = {
            "name": "Programming",
            "description": "Programming books"
        }
        response = self.client.post(self.url, data, format="json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["name"], "Programming")

    def test_list_categories(self):
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("results", response.data)

    def test_reject_duplicate_category(self):
        self.client.post(
            self.url,
            {"name": "Programming"},
            format="json"
        )

        response = self.client.post(
            self.url,
            {"name": "programming"},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


    
    def test_user_cannot_see_another_users_categories(self):
        self.client.post(
            self.url,
            {"name": "Programming"},
            format="json"
        )

        another_user = User.objects.create_user(
            username="anothercategoryuser",
            email="anothercategory@example.com",
            password="TestPassword123!"
        )

        self.client.force_authenticate(user=another_user)

        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 0)

    def test_user_cannot_access_another_users_category(self):
        create_response = self.client.post(
            self.url,
            {"name": "Programming"},
            format="json"
        )

        category_id = create_response.data["id"]

        another_user = User.objects.create_user(
            username="anothercategoryuser2",
            email="anothercategory2@example.com",
            password="TestPassword123!"
        )

        self.client.force_authenticate(user=another_user)

        response = self.client.get(f"{self.url}{category_id}/")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)



    def test_unauthenticated_user_cannot_access_categories(self):
        self.client.force_authenticate(user=None)

        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_user_cannot_update_another_users_category(self):
        create_response = self.client.post(
            self.url,
            {"name": "Programming"},
            format="json"
        )

        category_id = create_response.data["id"]

        another_user = User.objects.create_user(
            username="updatecategory",
            email="updatecategory@example.com",
            password="TestPassword123!"
        )

        self.client.force_authenticate(user=another_user)

        response = self.client.patch(
            f"{self.url}{category_id}/",
            {"name": "Hacked Category"},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_user_cannot_delete_another_users_category(self):
        create_response = self.client.post(
            self.url,
            {"name": "Programming"},
            format="json"
        )

        category_id = create_response.data["id"]

        another_user = User.objects.create_user(
            username="deletecategory",
            email="deletecategory@example.com",
            password="TestPassword123!"
        )

        self.client.force_authenticate(user=another_user)

        response = self.client.delete(f"{self.url}{category_id}/")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)