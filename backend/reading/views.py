
from django.db import transaction
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import ReadingSession
from .serializers import ReadingSessionSerializer


class ReadingSessionViewSet(viewsets.ModelViewSet):
    serializer_class = ReadingSessionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ReadingSession.objects.filter(
            user=self.request.user
        ).select_related("book")

    def update_book_progress(self, book):
        if book.current_page >= book.total_pages:
            book.current_page = book.total_pages
            book.status = "COMPLETED"
        elif book.current_page > 0:
            book.status = "READING"
        else:
            book.status = "WANT_TO_READ"

        book.save(
            update_fields=["current_page", "status", "updated_at"]
        )

    @transaction.atomic
    def perform_create(self, serializer):
        session = serializer.save(user=self.request.user)

        book = session.book
        book.current_page += session.pages_read

        self.update_book_progress(book)

    @transaction.atomic
    def perform_update(self, serializer):
        old_session = self.get_object()
        book = old_session.book
        old_pages = old_session.pages_read

        session = serializer.save()

        book.current_page += session.pages_read - old_pages

        self.update_book_progress(book)

    @transaction.atomic
    def perform_destroy(self, instance):
        book = instance.book

        book.current_page -= instance.pages_read
        book.current_page = max(book.current_page, 0)

        instance.delete()

        self.update_book_progress(book)
