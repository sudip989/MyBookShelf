
from django.db import models
from django.db.models import Count, Sum, Avg, Q, F
from django.db.models.functions import TruncMonth
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from books.models import Book
from reading.models import ReadingSession, ReadingGoal


class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        user_books = Book.objects.filter(user=user)

        
        completed_condition = (
            Q(
                total_pages__gt=0,
                current_page__gte=F("total_pages")
            ) |
            Q(
                current_page=0,
                status="COMPLETED"
            )
        )

        reading_condition = (
            Q(current_page__gt=0) |
            Q(
                current_page=0,
                status="READING"
            )
        ) & ~completed_condition

        want_to_read_condition = (
            Q(
                current_page=0,
                status="WANT_TO_READ"
            )
        ) & ~completed_condition

        book_stats = user_books.aggregate(
            total_books=Count("id"),
            completed_books=Count(
                "id",
                filter=completed_condition
            ),
            currently_reading=Count(
                "id",
                filter=reading_condition
            ),
            want_to_read=Count(
                "id",
                filter=want_to_read_condition
            )
        )

        reading_stats = ReadingSession.objects.filter(
            user=user
        ).aggregate(
            total_pages_read=Sum("pages_read"),
            total_reading_minutes=Sum("duration_minutes")
        )

        recent_sessions = ReadingSession.objects.filter(
            user=user
        ).select_related("book").order_by("-reading_date", "-id")[:5]

        recent_activity = [
            {
                "book": session.book.title,
                "pages_read": session.pages_read,
                "duration_minutes": session.duration_minutes,
                "reading_date": session.reading_date,
            }
            for session in recent_sessions
        ]

        return Response({
            "book_statistics": book_stats,

            "reading_statistics": {
                "total_pages_read": reading_stats["total_pages_read"] or 0,
                "total_reading_minutes": reading_stats["total_reading_minutes"] or 0,
                "total_reading_hours": round(
                    (reading_stats["total_reading_minutes"] or 0) / 60,
                    2
                )
            },

            "recent_activity": recent_activity,

            "daily_reading_goal": self.get_daily_reading_progress(user),

            "monthly_statistics": self.get_monthly_statistics(user),

            "library_insights": self.get_library_insights(user),
        })

    def get_monthly_statistics(self, user):
        monthly_data = (
            ReadingSession.objects
            .filter(user=user)
            .annotate(month=TruncMonth("reading_date"))
            .values("month")
            .annotate(
                total_pages=Sum("pages_read"),
                total_minutes=Sum("duration_minutes")
            )
            .order_by("month")
        )

        return [
            {
                "month": item["month"].strftime("%Y-%m"),
                "total_pages": item["total_pages"] or 0,
                "total_minutes": item["total_minutes"] or 0,
                "total_hours": round(
                    (item["total_minutes"] or 0) / 60,
                    2
                )
            }
            for item in monthly_data
        ]

    def get_library_insights(self, user):
        books = Book.objects.filter(user=user)

        total_books = books.count()

        completed_condition = (
            Q(status="COMPLETED") |
            Q(
                total_pages__gt=0,
                current_page__gte=F("total_pages")
            )
        )

        completed_books = books.filter(
            completed_condition
        ).count()

        average_rating = books.aggregate(
            average_rating=Avg("rating")
        )["average_rating"]

        completion_rate = (
            round((completed_books / total_books) * 100, 2)
            if total_books > 0 else 0
        )

        return {
            "completion_rate": completion_rate,
            "average_rating": round(average_rating, 2)
            if average_rating is not None else 0
        }

    def get_daily_reading_progress(self, user):
        today = timezone.localdate()

        goal, created = ReadingGoal.objects.get_or_create(
            user=user
        )

        pages_read_today = ReadingSession.objects.filter(
            user=user,
            reading_date=today
        ).aggregate(
            total_pages=Sum("pages_read")
        )["total_pages"] or 0

        target_pages = goal.daily_page_target

        remaining_pages = max(
            target_pages - pages_read_today,
            0
        )

        progress_percentage = (
            round((pages_read_today / target_pages) * 100, 2)
            if target_pages > 0 else 0
        )

        return {
            "target_pages": target_pages,
            "pages_read_today": pages_read_today,
            "remaining_pages": remaining_pages,
            "progress_percentage": progress_percentage
        }
