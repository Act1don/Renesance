"""Music catalog: genres, artists, albums and tracks."""

from django.conf import settings
from django.core.validators import FileExtensionValidator
from django.db import models
from django.urls import reverse

AUDIO_EXTENSIONS = ["mp3", "wav", "ogg", "m4a", "flac"]


class Genre(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=90, unique=True)
    description = models.TextField(blank=True)

    def __str__(self):
        return self.name


class Artist(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="music_artist",
        null=True,
        blank=True,
    )
    name = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140, unique=True)
    biography = models.TextField(blank=True)
    image = models.ImageField(upload_to="artists/", blank=True, null=True)
    banner = models.ImageField(upload_to="artists/banners/", blank=True, null=True)
    verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class AlbumQuerySet(models.QuerySet):
    def with_published_tracks(self):
        """Albums a listener can see: at least one published track."""
        return self.filter(tracks__status="published").distinct()


class Album(models.Model):
    title = models.CharField(max_length=180)
    slug = models.SlugField(max_length=200, unique=True)
    artist = models.ForeignKey(Artist, on_delete=models.CASCADE, related_name="albums")
    cover = models.ImageField(upload_to="albums/", blank=True, null=True)
    release_date = models.DateField(blank=True, null=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    objects = AlbumQuerySet.as_manager()

    class Meta:
        ordering = ["-release_date", "-created_at"]

    def __str__(self):
        return f"{self.title} — {self.artist.name}"


class TrackQuerySet(models.QuerySet):
    def published(self):
        """Tracks visible to listeners (moderation passed)."""
        return self.filter(status=Track.Status.PUBLISHED)


class Track(models.Model):
    class Status(models.TextChoices):
        PUBLISHED = "published", "Published"
        PENDING = "pending", "Pending"
        HIDDEN = "hidden", "Hidden"

    title = models.CharField(max_length=180)
    slug = models.SlugField(max_length=200, unique=True)
    artist = models.ForeignKey(Artist, on_delete=models.CASCADE, related_name="tracks")
    album = models.ForeignKey(
        Album, on_delete=models.SET_NULL, related_name="tracks", null=True, blank=True
    )
    genre = models.ForeignKey(
        Genre, on_delete=models.SET_NULL, related_name="tracks", null=True, blank=True
    )
    audio_file = models.FileField(
        upload_to="tracks/", validators=[FileExtensionValidator(AUDIO_EXTENSIONS)]
    )
    cover = models.ImageField(upload_to="tracks/covers/", blank=True, null=True)
    duration = models.PositiveIntegerField(default=0, help_text="Duration in seconds")
    track_number = models.PositiveSmallIntegerField(default=0)
    release_date = models.DateField(blank=True, null=True)
    description = models.TextField(blank=True)
    play_count = models.PositiveBigIntegerField(default=0, db_index=True)
    status = models.CharField(
        max_length=12, choices=Status.choices, default=Status.PENDING, db_index=True
    )
    uploaded_at = models.DateTimeField(auto_now_add=True)

    objects = TrackQuerySet.as_manager()

    class Meta:
        ordering = ["-uploaded_at"]
        indexes = [
            models.Index(fields=["status", "-play_count"], name="track_status_plays_idx"),
            models.Index(fields=["artist", "status"], name="track_artist_status_idx"),
        ]

    def __str__(self):
        return f"{self.title} — {self.artist.name}"

    def get_absolute_url(self):
        return reverse("music:track_detail", args=[self.slug])

    @property
    def artwork(self):
        """Best available image: track cover → album cover → artist photo."""
        return (
            self.cover
            or (self.album.cover if self.album_id else None)
            or (self.artist.image if self.artist_id else None)
        )
