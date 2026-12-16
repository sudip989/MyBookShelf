
from django.db import transaction
from django.utils import timezone

from rest_framework import viewsets, filters
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend

from .models import Book
from .serializers import BookSerializer
from reading.models import ReadingSession


class BookViewSet(viewsets.ModelViewSet):
    serializer_class = BookSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    filterset_fields = [
        "status",
        "rating",
        "author",
        "category",
    ]

    search_fields = [
        "title",
        "author",
        "isbn",
        "description",
    ]

    ordering_fields = [
        "title",
        "author",
        "rating",
        "created_at",
        "updated_at",
    ]

    ordering = ["-created_at"]

    def get_queryset(self):
        return Book.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @transaction.atomic
    def perform_update(self, serializer):
        book = Book.objects.select_for_update().get(
            pk=serializer.instance.pk,
            user=self.request.user,
        )

        old_current_page = book.current_page

        current_page_was_submitted = (
            "current_page" in self.request.data
        )

        serializer.instance = book
        updated_book = serializer.save()

        new_current_page = updated_book.current_page

        if (
            current_page_was_submitted
            and new_current_page > old_current_page
        ):
            pages_read = new_current_page - old_current_page

            ReadingSession.objects.create(
                user=self.request.user,
                book=updated_book,
                pages_read=pages_read,
                duration_minutes=0,
                reading_date=timezone.localdate(),
                notes="Automatically recorded from My Books progress update.",
            )
