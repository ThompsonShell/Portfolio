import logging

from django.core.mail import send_mail
from django.conf import settings
from django.utils import timezone
from rest_framework import mixins, viewsets
from rest_framework.permissions import AllowAny
from .models import CoffeeRequest
from .serializers import CoffeeRequestSerializer

logger = logging.getLogger(__name__)


class CoffeeRequestViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    """Create-only endpoint for coffee meeting requests."""
    queryset = CoffeeRequest.objects.all()
    serializer_class = CoffeeRequestSerializer
    permission_classes = [AllowAny]

    def perform_create(self, serializer):
        """Save the request, then notify the site owner."""
        self._notify_owner(serializer.save())

    def _notify_owner(self, instance: CoffeeRequest) -> None:
        """Email the request to ADMIN_NOTIFICATION_EMAIL.

        The request is already saved, so a mail failure is logged rather than
        shown to the visitor.
        """
        if not settings.ADMIN_NOTIFICATION_EMAIL:
            return

        # Mail headers may not contain line breaks, but a submitted name can.
        name = " ".join(instance.name.split())
        when = timezone.localtime(instance.preferred_datetime)
        message = f"""
You have a new coffee meeting request!

Details:
--------
Name: {name}
Email: {instance.email}
Date/Time: {when:%Y-%m-%d %H:%M} ({settings.TIME_ZONE})
Location: {instance.location}

Topic:
{instance.topic}

---
Sent from ThompsonShell Portfolio
"""
        try:
            send_mail(
                f"☕ New Coffee Request from {name}",
                message,
                settings.DEFAULT_FROM_EMAIL,
                [settings.ADMIN_NOTIFICATION_EMAIL],
            )
        except Exception:
            logger.exception("Could not send the notification for coffee request %s", instance.pk)
