from django.db import models
from django.utils import timezone
from cloudinary.models import CloudinaryField


class PostQuerySet(models.QuerySet):
    """Query helpers for blog posts."""

    def published(self):
        """Posts readers may see: drafts and future-dated posts are left out."""
        return self.filter(published_at__lte=timezone.now())


class Post(models.Model):
    """A blog article. No `published_at` means draft; a future one means scheduled."""

    title = models.CharField(max_length=300)
    slug = models.SlugField(max_length=300, unique=True)
    cover_image = models.ImageField(upload_to="blog_covers/", blank=True, null=True)
    content = models.TextField(help_text="Markdown content")
    excerpt = models.CharField(max_length=500, blank=True, default="")
    reading_time = models.PositiveIntegerField(default=5, help_text="Estimated reading time in minutes")
    views_count = models.PositiveIntegerField(
        default=0, editable=False,
        help_text="Avtomatik hisoblanadi — har bir tashrifchi bir marta",
    )
    published_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    objects = PostQuerySet.as_manager()

    class Meta:
        ordering = ["-published_at"]

    def __str__(self) -> str:
        """Post title, as shown in the admin."""
        return self.title
