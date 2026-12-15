
import os
import cloudinary
import cloudinary.uploader

from django.core.files.storage import Storage
from django.conf import settings


class CloudinaryMediaStorage(Storage):

    def _save(self, name, content):
        content.seek(0)

        result = cloudinary.uploader.upload(
            content,
            folder="mybookshelf/book_covers",
            resource_type="image",
            use_filename=True,
            unique_filename=True,
            overwrite=False,
        )

        return result["public_id"]

    def _open(self, name, mode="rb"):
        raise NotImplementedError(
            "Opening files directly from Cloudinary is not supported."
        )

    def exists(self, name):
        return False

    def url(self, name):
        return cloudinary.utils.cloudinary_url(
            name,
            secure=True,
        )[0]

    def delete(self, name):
        if name:
            cloudinary.uploader.destroy(
                name,
                resource_type="image",
            )

    def get_available_name(self, name, max_length=None):
        return os.path.basename(name)
