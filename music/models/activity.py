"""What users do with the catalog: favorites, listening history, follows."""

from django.conf import settings
from django.db import models

from .catalog import Artist, Track


class Favorite(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="music_favorites"
    )
    track = models.ForeignKey(Track, on_delete=models.CASCADE, related_name="favorited_by")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(fields=["user", "track"], name="unique_user_favorite")
        ]


class ListeningHistory(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="music_history"
    )
    track = models.ForeignKey(Track, on_delete=models.CASCADE, related_name="listening_events")
    played_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-played_at"]


class ArtistFollow(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="artist_follows"
    )
    artist = models.ForeignKey(Artist, on_delete=models.CASCADE, related_name="followers")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["user", "artist"], name="unique_artist_follow")
        ]
