"""Root URL configuration: the music app owns the site root."""

from django.conf import settings
from django.contrib import admin
from django.contrib.auth.views import LoginView, LogoutView
from django.urls import include, path

from music.views.media import serve_media

urlpatterns = [
    path("admin/", admin.site.urls),
    path("", include("music.urls")),
    path("login/", LoginView.as_view(template_name="music/login.html"), name="login"),
    path("logout/", LogoutView.as_view(), name="logout"),
]

if settings.DEBUG:
    urlpatterns.append(path("media/<path:path>", serve_media))
