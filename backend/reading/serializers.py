
from rest_framework import serializers

from .models import ReadingSession, ReadingGoal
from books.models import Book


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

        duration_minutes = data.get(
            "duration_minutes",
            getattr(self.instance, "duration_minutes", 0)
        )

        book = data.get(
            "book",
            getattr(self.instance, "book", None)
        )

        if self.instance and book != self.instance.book:
            raise serializers.ValidationError({
                "book": "You cannot change the book of an existing reading session."
            })

        if pages_read <= 0:
            raise serializers.ValidationError({
                "pages_read": "Pages read must be greater than zero."
            })

        is_auto_generated_session = (
            self.instance is not None
            and self.instance.duration_minutes == 0
        )

        if duration_minutes < 0 or (
            duration_minutes == 0 and not is_auto_generated_session
        ):
            raise serializers.ValidationError({
                "duration_minutes": "Duration must be greater than zero for manual sessions."
            })

        if book:
            remaining_pages = (
                book.total_pages - book.current_page
            )

            if self.instance:
                remaining_pages += self.instance.pages_read

            if pages_read > remaining_pages:
                raise serializers.ValidationError({
                    "pages_read": "Pages read cannot exceed the remaining pages of the book."
                })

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
