from django.db import models
from cloudinary.models import CloudinaryField


class Bio(models.Model):
    """Singleton model — only one bio record should exist."""
    photo = models.ImageField(upload_to="bio_photos/", blank=True, null=True)
    resume = models.FileField(upload_to="resumes/", blank=True, null=True, help_text="Upload PDF resume")
    bio_text = models.TextField(help_text="Markdown-formatted bio")
    github_url = models.URLField(blank=True, default="")
    linkedin_url = models.URLField(blank=True, default="")
    telegram_url = models.URLField(blank=True, default="")
    youtube_url = models.URLField(blank=True, default="")
    email = models.EmailField(blank=True, default="")

    class Meta:
        verbose_name = "Bio"
        verbose_name_plural = "Bio"

    def __str__(self) -> str:
        """Fixed label, since there is only ever one Bio."""
        return "Site Bio"

    def save(self, *args, **kwargs):
        """Always write to the same row so a second Bio can never exist."""
        # Enforce singleton: always use pk=1
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def load(cls) -> "Bio":
        """Return the Bio, creating an empty one on first use."""
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class Experience(models.Model):
    """A job or role on the /about timeline."""

    title = models.CharField(max_length=200)
    company = models.CharField(max_length=200)
    start_date = models.DateField()
    end_date = models.DateField(blank=True, null=True, help_text="Leave blank if current")
    description = models.TextField(blank=True, default="")
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "-start_date"]

    def __str__(self) -> str:
        """"Title at Company", as shown in the admin."""
        return f"{self.title} at {self.company}"


class Skill(models.Model):
    """A single skill returned with the Bio."""

    name = models.CharField(max_length=100)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "name"]

    def __str__(self) -> str:
        """Skill name, as shown in the admin."""
        return self.name
