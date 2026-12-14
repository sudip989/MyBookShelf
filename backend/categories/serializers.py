
from rest_framework import serializers
from .models import Category


class CategorySerializer(serializers.ModelSerializer):
    name = serializers.CharField(
        error_messages={
            "blank": "Category name cannot be empty."
        }
    )
    
    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "description",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def validate_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Category name cannot be empty."
            )

        request = self.context.get("request")

        if request and request.user.is_authenticated:
            existing_category = Category.objects.filter(
                user=request.user,
                name__iexact=value
            )

            if self.instance:
                existing_category = existing_category.exclude(
                    id=self.instance.id
                )

            if existing_category.exists():
                raise serializers.ValidationError(
                    "You already have a category with this name."
                )

        return value
