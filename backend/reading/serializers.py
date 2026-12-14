
from rest_framework import serializers
from .models import ReadingSession
from books.models import Book
from .models import ReadingGoal


class ReadingSessionSerializer(serializers.ModelSerializer):

    book = serializers.PrimaryKeyRelatedField(
        queryset=Book.objects.none()
    )

    class Meta:
        model = ReadingSession
        fields = [
            "id",
            "book",
            "pages_read",
            "duration_minutes",
            "reading_date",
            "notes",
            "created_at"
        ]
        read_only_fields = ["id", "created_at"]

    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get("request")

        if request and request.user.is_authenticated:
            fields["book"].queryset = Book.objects.filter(
                user=request.user
            )

        return fields

    
    def validate(self, data):
        pages_read = data.get(
            "pages_read",
            getattr(self.instance, "pages_read", 0)
        )

        duration = data.get(
            "duration_minutes",
            getattr(self.instance, "duration_minutes", 0)
        )

        if pages_read <= 0:
            raise serializers.ValidationError(
                "Pages read must be greater than zero."
            )

        if duration <= 0:
            raise serializers.ValidationError(
                "Reading duration must be greater than zero."
            )

        book = data.get(
            "book",
            self.instance.book if self.instance else None
        )

        if self.instance and book != self.instance.book:
            raise serializers.ValidationError(
                "Changing the book of an existing session is not allowed."
            )

        if book:
            previous_pages = (
                self.instance.pages_read if self.instance else 0
            )

            available_pages = book.total_pages - book.current_page + previous_pages

            if pages_read > available_pages:
                raise serializers.ValidationError(
                    "Pages read cannot exceed the remaining pages of the book."
                )

        return data




class ReadingGoalSerializer(serializers.ModelSerializer):

    class Meta:
        model = ReadingGoal
        fields = [
            "id",
            "daily_page_target",
            "created_at",
            "updated_at"
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_daily_page_target(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "Daily page target must be at least 1."
            )

        return value
