
from django.conf import settings
from django.db import models


class ReadingSession(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="reading_sessions"
    )

    book = models.ForeignKey(
        "books.Book",
        on_delete=models.CASCADE,
        related_name="reading_sessions"
    )

    pages_read = models.PositiveIntegerField()
    duration_minutes = models.PositiveIntegerField()
    reading_date = models.DateField()
    notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-reading_date", "-created_at"]

    def __str__(self):
        return f"{self.book.title} - {self.reading_date}"



class ReadingGoal(models.Model):
    user = models.OneToOneField(
        "accounts.User",
        on_delete=models.CASCADE,
        related_name="reading_goal"
    )
    daily_page_target = models.PositiveIntegerField(default=30)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} - {self.daily_page_target} pages"
