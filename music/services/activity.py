"""Business logic that is shared by views and kept out of them."""

from django.db.models import F

from ..models import (
    ArtistFollow,
    Favorite,
    ListeningHistory,
    PlaylistTrack,
    Track,
)


def record_play(track, user=None):
    """Increment the play counter and log the play for authenticated users."""
    Track.objects.filter(pk=track.pk).update(play_count=F("play_count") + 1)
    if user is not None and user.is_authenticated:
        ListeningHistory.objects.create(user=user, track=track)


def toggle_favorite(user, track):
    """Add the track to favorites, or remove it. Returns True if now a favorite."""
    favorite, created = Favorite.objects.get_or_create(user=user, track=track)
    if not created:
        favorite.delete()
    return created


def toggle_follow(user, artist):
    """Follow the artist, or unfollow. Returns True if now following."""
    follow, created = ArtistFollow.objects.get_or_create(user=user, artist=artist)
    if not created:
        follow.delete()
    return created


def add_track_to_playlist(playlist, track):
    """Append the track to the end of the playlist (no-op if already there)."""
    PlaylistTrack.objects.get_or_create(
        playlist=playlist,
        track=track,
        defaults={"position": playlist.playlisttrack_set.count()},
    )


def recommended_tracks(user, limit=6):
    """Published tracks in genres the user listens to, excluding already heard ones."""
    listened_genres = ListeningHistory.objects.filter(user=user).values_list(
        "track__genre_id", flat=True
    )
    return (
        Track.objects.published()
        .select_related("artist", "album", "genre")
        .filter(genre_id__in=listened_genres)
        .exclude(listening_events__user=user)
        .distinct()[:limit]
    )
