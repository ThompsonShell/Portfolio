from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from .models import Mentor
from .serializers import MentorSerializer


class MentorViewSet(viewsets.ReadOnlyModelViewSet):
    """/api/mentors/ — read-only list and detail."""

    serializer_class = MentorSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        """All mentors, or only featured ones when `?featured` is present."""
        qs = Mentor.objects.all()
        if self.request.query_params.get("featured") is not None:
            qs = qs.filter(is_featured=True)
        return qs
