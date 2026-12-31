from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from .models import Project
from .serializers import ProjectSerializer


class ProjectViewSet(viewsets.ReadOnlyModelViewSet):
    """/api/projects/ — deprecated, use /api/works/ instead."""

    serializer_class = ProjectSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        """Apply the `?tag=` and `?featured` filters."""
        qs = Project.objects.all()
        tag = self.request.query_params.get("tag")
        featured = self.request.query_params.get("featured")
        if tag:
            qs = qs.filter(tech_tags__icontains=tag)
        if featured is not None:
            qs = qs.filter(is_featured=True)
        return qs
