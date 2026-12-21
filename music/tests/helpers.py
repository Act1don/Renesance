"""Shared builders for the test-suite."""

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile

from ..models import Artist, Track

PASSWORD = "safe-password-123"


def make_user(username="listener"):
    return get_user_model().objects.create_user(username=username, password=PASSWORD)


def make_artist(name="Aurora Echo", slug="aurora-echo", **extra):
    return Artist.objects.create(name=name, slug=slug, **extra)


def audio_file(name="demo.mp3"):
    return SimpleUploadedFile(name, b"fake-audio", content_type="audio/mpeg")


def make_track(artist=None, title="Northern Lights", slug="northern-lights", **extra):
    extra.setdefault("status", Track.Status.PUBLISHED)
    return Track.objects.create(
        title=title,
        slug=slug,
        artist=artist or make_artist(),
        audio_file=audio_file(),
        **extra,
    )
