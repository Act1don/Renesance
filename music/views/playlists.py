from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.http import HttpResponseForbidden
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST

from ..forms import PlaylistForm
from ..models import Playlist, PlaylistTrack, Track
from ..services import add_track_to_playlist

AVAILABLE_TRACKS_LIMIT = 30


@login_required
def playlist_create(request):
    form = PlaylistForm(request.POST or None, request.FILES or None, user=request.user)
    if request.method == "POST" and form.is_valid():
        playlist = form.save()
        messages.success(request, "Playlist created.")
        return redirect("music:playlist_detail", slug=playlist.slug)
    return render(request, "music/playlist_form.html", {"form": form})


def playlist_detail(request, slug):
    playlist = get_object_or_404(Playlist.objects.select_related("owner"), slug=slug)
    is_owner = playlist.owner_id == getattr(request.user, "id", None)

    if not playlist.is_public and not is_owner:
        return HttpResponseForbidden()

    available_tracks = []
    if is_owner:
        available_tracks = (
            Track.objects.published()
            .exclude(playlists=playlist)
            .select_related("artist")[:AVAILABLE_TRACKS_LIMIT]
        )

    return render(
        request,
        "music/playlist_detail.html",
        {
            "playlist": playlist,
            "tracks": playlist.tracks.published().select_related("artist"),
            "available_tracks": available_tracks,
        },
    )


@login_required
@require_POST
def playlist_add_track(request, slug, track_id):
    playlist = get_object_or_404(Playlist, slug=slug, owner=request.user)
    track = get_object_or_404(Track.objects.published(), id=track_id)
    add_track_to_playlist(playlist, track)
    messages.success(request, "Track added to playlist.")
    return redirect("music:playlist_detail", slug=slug)


@login_required
@require_POST
def playlist_remove_track(request, slug, track_id):
    playlist = get_object_or_404(Playlist, slug=slug, owner=request.user)
    PlaylistTrack.objects.filter(playlist=playlist, track_id=track_id).delete()
    messages.success(request, "Track removed from playlist.")
    return redirect("music:playlist_detail", slug=slug)
