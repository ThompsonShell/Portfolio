from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from analytics.mixins import ViewCountMixin

from .models import Post
from .serializers import PostDetailSerializer, PostListSerializer


class PostViewSet(ViewCountMixin, viewsets.ReadOnlyModelViewSet):
    """/api/blog/ — read-only list and detail by slug, plus view counting."""

    permission_classes = [AllowAny]
    lookup_field = "slug"
    view_content_type = "post"

    def get_queryset(self):
        """Only posts whose publication time has arrived."""
        return Post.objects.published()

    def get_serializer_class(self):
        """Send the article body only on the detail endpoint."""
        if self.action == "retrieve":
            return PostDetailSerializer
        return PostListSerializer
