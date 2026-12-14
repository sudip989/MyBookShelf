
from django.conf import settings
from django.db import models
from django.db.models import Q


class Book(models.Model):

    class ReadingStatus(models.TextChoices):
        WANT_TO_READ = "WANT_TO_READ", "Want to Read"
        READING = "READING", "Reading"
        COMPLETED = "COMPLETED", "Completed"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="books"
    )

    category = models.ForeignKey(
        "categories.Category",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="books"
    )

    title = models.CharField(max_length=200)
    author = models.CharField(max_length=150)
    isbn = models.CharField(max_length=20, blank=True)

    total_pages = models.PositiveIntegerField(default=0)
    current_page = models.PositiveIntegerField(default=0)

    status = models.CharField(
        max_length=20,
        choices=ReadingStatus.choices,
        default=ReadingStatus.WANT_TO_READ
    )

    rating = models.PositiveSmallIntegerField(
        null=True,
        blank=True
    )

    description = models.TextField(blank=True)
    cover_image = models.ImageField(
        upload_to="book_covers/",
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "isbn"],
                condition=~Q(isbn=""),
                name="unique_isbn_per_user"
            )
        ]

    def __str__(self):
        return self.title
