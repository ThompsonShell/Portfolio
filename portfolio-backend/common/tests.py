"""Regression tests for the public API. Run with: python manage.py test"""
from datetime import timedelta
from unittest import mock

from django.contrib.auth import get_user_model
from django.core import mail
from django.core.management import CommandError, call_command
from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework_simplejwt.tokens import AccessToken

from about.models import Bio
from blog.models import Post
from coffee.models import CoffeeRequest
from lectures.models import extract_youtube_video_id


def make_post(slug, **kwargs):
    """Create a minimal post."""
    return Post.objects.create(title=slug, slug=slug, content="text", **kwargs)


class SeedDataTests(TestCase):
    """`seed_data` must never wipe real content by accident."""

    def seed(self, **options):
        """Run the command without printing its progress."""
        call_command("seed_data", stdout=mock.Mock(), **options)

    def test_refuses_when_content_exists(self):
        """Existing posts survive and the command reports why it stopped."""
        make_post("real")
        with self.assertRaises(CommandError):
            self.seed()
        self.assertEqual(list(Post.objects.values_list("slug", flat=True)), ["real"])

    def test_seeds_a_fresh_database(self):
        """The empty Bio row that the API creates does not count as content."""
        Bio.load()
        self.seed()
        self.assertTrue(Post.objects.exists())

    def test_force_replaces_content(self):
        """`--force` is the explicit way to overwrite."""
        make_post("real")
        self.seed(force=True)
        self.assertFalse(Post.objects.filter(slug="real").exists())


class PublishedPostTests(TestCase):
    """Drafts and scheduled posts stay private."""

    def test_only_published_posts_are_public(self):
        """List, detail and site totals agree on what is published."""
        make_post("live", published_at=timezone.now() - timedelta(minutes=1))
        make_post("scheduled", published_at=timezone.now() + timedelta(days=1))
        make_post("draft")

        results = self.client.get("/api/blog/").json()["results"]
        self.assertEqual([post["slug"] for post in results], ["live"])
        self.assertEqual(self.client.get("/api/blog/scheduled/").status_code, 404)
        self.assertEqual(self.client.get("/api/stats/").json()["posts"], 1)

    def test_view_is_counted_once_per_visitor(self):
        """A repeat view from the same visitor leaves the total unchanged."""
        make_post("live", published_at=timezone.now())
        first = self.client.post("/api/blog/live/view/").json()
        second = self.client.post("/api/blog/live/view/").json()
        self.assertEqual(first, {"views_count": 1, "counted": True})
        self.assertEqual(second, {"views_count": 1, "counted": False})


class UploadAuthTests(TestCase):
    """Only a current admin can start an upload."""

    def start_upload(self, token):
        """Request a new upload with the given JWT."""
        return self.client.post(
            "/api/upload/tus/", HTTP_AUTHORIZATION=f"Bearer {token}", HTTP_UPLOAD_LENGTH="5"
        )

    def test_token_of_deleted_user_is_rejected(self):
        """A still-valid token of a removed user gives 401, not a server error."""
        user = get_user_model().objects.create_user("gone", is_staff=True)
        token = AccessToken.for_user(user)
        user.delete()
        self.assertEqual(self.start_upload(token).status_code, 401)

    def test_non_admin_is_rejected(self):
        """A normal account cannot upload."""
        user = get_user_model().objects.create_user("reader")
        self.assertEqual(self.start_upload(AccessToken.for_user(user)).status_code, 401)


@override_settings(ADMIN_NOTIFICATION_EMAIL="owner@example.com")
class CoffeeRequestTests(TestCase):
    """The owner is notified, and mail problems never lose a request."""

    payload = {
        "name": "Ali\nBcc: someone@example.com",
        "email": "ali@example.com",
        "preferred_datetime": "2030-01-01T09:00:00Z",
        "location": "Online",
        "topic": "I would like to talk about backend work.",
    }

    def submit(self):
        """Post the sample request."""
        return self.client.post("/api/coffee-requests/", self.payload, "application/json")

    def test_owner_is_notified(self):
        """The mail shows Tashkent time, and a line break in the name is harmless."""
        self.assertEqual(self.submit().status_code, 201)
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].recipients(), ["owner@example.com"])
        self.assertNotIn("\n", mail.outbox[0].subject)
        self.assertIn("2030-01-01 14:00", mail.outbox[0].body)

    def test_request_is_kept_when_mail_fails(self):
        """The visitor still gets a success response."""
        with mock.patch("coffee.views.send_mail", side_effect=OSError), self.assertLogs(
            "coffee.views", "ERROR"
        ):
            self.assertEqual(self.submit().status_code, 201)
        self.assertEqual(CoffeeRequest.objects.count(), 1)


class YoutubeIdTests(TestCase):
    """Every common link format is reduced to the video ID."""

    def test_link_formats(self):
        """Links with and without a scheme, short links, live streams and bare IDs."""
        for value in (
            "dQw4w9WgXcQ",
            "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10",
            "youtube.com/watch?v=dQw4w9WgXcQ",
            "youtu.be/dQw4w9WgXcQ?si=abc",
            "https://www.youtube.com/live/dQw4w9WgXcQ?feature=share",
            "https://www.youtube.com/shorts/dQw4w9WgXcQ",
        ):
            with self.subTest(value=value):
                self.assertEqual(extract_youtube_video_id(value), "dQw4w9WgXcQ")
