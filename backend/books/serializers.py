
import re

from rest_framework import serializers

from .models import Book
from categories.models import Category


class BookSerializer(serializers.ModelSerializer):
    progress_percentage = serializers.SerializerMethodField()
    pages_remaining = serializers.SerializerMethodField()

    category = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.none(),
        required=False,
        allow_null=True
    )

    class Meta:
        model = Book
        fields = [
            "id",
            "title",
            "author",
            "isbn",
            "total_pages",
            "current_page",
            "pages_remaining",
            "progress_percentage",
            "status",
            "rating",
            "description",
            "category",
            "cover_image",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
            "pages_remaining",
            "progress_percentage",
        ]

    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get("request")

        if request and request.user.is_authenticated:
            fields["category"].queryset = Category.objects.filter(
                user=request.user
            )

        return fields

    def get_progress_percentage(self, obj):
        if obj.total_pages <= 0:
            return 0

        return round(
            (obj.current_page / obj.total_pages) * 100,
            2
        )

    def get_pages_remaining(self, obj):
        return max(obj.total_pages - obj.current_page, 0)

    def validate_isbn(self, value):
        isbn = re.sub(r"[\s-]", "", value).upper()

        if not isbn:
            return ""

        if len(isbn) == 10:
            if not re.fullmatch(r"\d{9}[\dX]", isbn):
                raise serializers.ValidationError(
                    "Enter a valid ISBN-10."
                )

            total = sum(
                (10 - index) * (
                    10 if char == "X" else int(char)
                )
                for index, char in enumerate(isbn)
            )

            if total % 11 != 0:
                raise serializers.ValidationError(
                    "Invalid ISBN-10 checksum."
                )

        elif len(isbn) == 13:
            if not isbn.isdigit():
                raise serializers.ValidationError(
                    "Enter a valid ISBN-13."
                )

            total = sum(
                int(char) * (
                    1 if index % 2 == 0 else 3
                )
                for index, char in enumerate(isbn)
            )

            if total % 10 != 0:
                raise serializers.ValidationError(
                    "Invalid ISBN-13 checksum."
                )

        else:
            raise serializers.ValidationError(
                "ISBN must contain 10 or 13 characters."
            )

        return isbn

    def validate(self, data):
        total_pages = data.get(
            "total_pages",
            getattr(self.instance, "total_pages", 0)
        )

        current_page = data.get(
            "current_page",
            getattr(self.instance, "current_page", 0)
        )

        status_value = data.get(
            "status",
            getattr(
                self.instance,
                "status",
                Book.ReadingStatus.WANT_TO_READ
            )
        )

        # Validate total pages
        if total_pages <= 0:
            raise serializers.ValidationError({
                "total_pages": "Total pages must be greater than zero."
            })

        # Validate current page
        if current_page < 0:
            raise serializers.ValidationError({
                "current_page": "Current page cannot be negative."
            })

        if current_page > total_pages:
            raise serializers.ValidationError({
                "current_page": "Current page cannot exceed total pages."
            })

        # Automatically synchronize status and page progress
        if status_value == Book.ReadingStatus.COMPLETED:
            data["current_page"] = total_pages
            data["status"] = Book.ReadingStatus.COMPLETED

        elif current_page == total_pages:
            data["status"] = Book.ReadingStatus.COMPLETED

        elif current_page > 0:
            data["status"] = Book.ReadingStatus.READING

        else:
            data["status"] = Book.ReadingStatus.WANT_TO_READ

        # Validate rating
        rating = data.get(
            "rating",
            getattr(self.instance, "rating", None)
        )

        if rating is not None and not 1 <= rating <= 5:
            raise serializers.ValidationError({
                "rating": "Rating must be between 1 and 5."
            })

        # Validate duplicate ISBN for the current user
        isbn = data.get(
            "isbn",
            getattr(self.instance, "isbn", "")
        )

        if isbn:
            existing_books = Book.objects.filter(
                user=self.context["request"].user,
                isbn=isbn
            )

            if self.instance:
                existing_books = existing_books.exclude(
                    pk=self.instance.pk
                )

            if existing_books.exists():
                raise serializers.ValidationError({
                    "isbn": "You already have a book with this ISBN."
                })

        return data

    def validate_cover_image(self, value):
        if value and value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError(
                "Image size cannot exceed 5 MB."
            )

        return value
