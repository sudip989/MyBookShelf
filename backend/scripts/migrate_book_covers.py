
from pathlib import Path

import cloudinary.uploader
from django.conf import settings
from books.models import Book

media_root = Path(settings.MEDIA_ROOT)

books = Book.objects.exclude(
    cover_image=""
).exclude(
    cover_image__isnull=True
)

print(f"Found {books.count()} books with covers.")

for book in books:
    relative_path = book.cover_image.name
    local_file = media_root / relative_path

    if not local_file.is_file():
        print(f"SKIPPED: {book.title} - local file not found: {local_file}")
        continue

    try:
        with local_file.open("rb") as image_file:
            result = cloudinary.uploader.upload(
                image_file,
                folder="mybookshelf/book_covers",
                resource_type="image",
                use_filename=True,
                unique_filename=True,
                overwrite=False,
            )

        public_id = result["public_id"]

        book.cover_image.name = public_id
        book.save(update_fields=["cover_image"])

        print(f"UPLOADED: {book.title}")
        print(f"Cloudinary ID: {public_id}")
        print(f"URL: {result['secure_url']}")

    except Exception as error:
        print(f"FAILED: {book.title} - {error}")

print("Migration process finished.")
