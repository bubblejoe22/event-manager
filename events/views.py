from rest_framework import viewsets, generics, permissions
from django.contrib.auth.models import User
from django.core.mail import send_mail
from .models import Event
from .serializers import EventSerializer, UserSerializer

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = UserSerializer

class EventViewSet(viewsets.ModelViewSet):
    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Users can only see/modify their own events
        return Event.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # Link the event to the current logged-in user
        event = serializer.save(user=self.request.user)
        
        # Trigger Email Notification
        if self.request.user.email:
            send_mail(
                subject=f"Event Confirmed: {event.title}",
                message=f"Hello {self.request.user.username},\n\nYour event '{event.title}' is scheduled for {event.scheduled_time}.\n\nBest,\nEvent Manager Team",
                from_email=None,
                recipient_list=[self.request.user.email],
                fail_silently=True,
            )