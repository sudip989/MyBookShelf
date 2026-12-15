
from django.db import transaction

from rest_framework import status, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ReadingSession, ReadingGoal
from .serializers import ReadingSessionSerializer, ReadingGoalSerializer
from books.models import Book


class ReadingSessionViewSet(viewsets.ModelViewSet):
    serializer_class = ReadingSessionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ReadingSession.objects.filter(
            user=self.request.user
        ).select_related("book")

    def update_book_progress(self, book):
        book.current_page = min(
            max(book.current_page, 0),
            book.total_pages
        )

        if book.current_page >= book.total_pages:
            book.current_page = book.total_pages
            book.status = Book.ReadingStatus.COMPLETED

        elif book.current_page > 0:
            book.status = Book.ReadingStatus.READING

        else:
            book.status = Book.ReadingStatus.WANT_TO_READ

        book.save(
            update_fields=[
                "current_page",
                "status",
                "updated_at"
            ]
        )

    @transaction.atomic
    def perform_create(self, serializer):
        session = serializer.save(user=self.request.user)

        book = Book.objects.select_for_update().get(
            pk=session.book_id,
            user=self.request.user
        )

        book.current_page += session.pages_read

        self.update_book_progress(book)

    @transaction.atomic
    def perform_update(self, serializer):
        old_session = self.get_object()
        old_pages = old_session.pages_read
        book_id = old_session.book_id

        book = Book.objects.select_for_update().get(
            pk=book_id,
            user=self.request.user
        )

        session = serializer.save()

        book.current_page += session.pages_read - old_pages

        self.update_book_progress(book)

    @transaction.atomic
    def perform_destroy(self, instance):
        book = Book.objects.select_for_update().get(
            pk=instance.book_id,
            user=self.request.user
        )

        book.current_page -= instance.pages_read
        book.current_page = max(book.current_page, 0)

        instance.delete()

        self.update_book_progress(book)


class ReadingGoalView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        goal, created = ReadingGoal.objects.get_or_create(
            user=request.user
        )

        serializer = ReadingGoalSerializer(goal)

        return Response(serializer.data)

    def put(self, request):
        goal, created = ReadingGoal.objects.get_or_create(
            user=request.user
        )

        serializer = ReadingGoalSerializer(
            goal,
            data=request.data
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
