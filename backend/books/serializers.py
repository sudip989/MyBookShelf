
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
        if obj.total_pages == 0:
            return 0

        return round((obj.current_page / obj.total_pages) * 100, 2)

    def get_pages_remaining(self, obj):
        return max(obj.total_pages - obj.current_page, 0)

    def validate(self, data):
        total_pages = data.get(
            "total_pages",
            getattr(self.instance, "total_pages", 0)
        )

        current_page = data.get(
            "current_page",
            getattr(self.instance, "current_page", 0)
        )

        if current_page > total_pages:
            raise serializers.ValidationError(
                "Current page cannot exceed total pages."
            )

        rating = data.get(
            "rating",
            getattr(self.instance, "rating", None)
        )

        if rating is not None and not 1 <= rating <= 5:
            raise serializers.ValidationError(
                "Rating must be between 1 and 5."
            )

        return data
