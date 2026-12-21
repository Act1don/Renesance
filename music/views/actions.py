"""Small POST endpoints called by the player and the track/artist buttons."""

from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect
from django.urls import reverse
from django.utils.http import url_has_allowed_host_and_scheme
from django.views.decorators.http import require_POST

from ..models import Artist, Track
from ..services import record_play, toggle_favorite, toggle_follow


def _is_ajax(request):
    return request.headers.get("x-requested-with") == "XMLHttpRequest"


def _redirect_back(request, default="music:home"):
    referer = request.META.get("HTTP_REFERER")
    if referer and url_has_allowed_host_and_scheme(referer, allowed_hosts={request.get_host()}):
        return redirect(referer)
    return redirect(reverse(default))


@require_POST
def play_track(request, track_id):
    track = get_object_or_404(Track.objects.published(), id=track_id)
    record_play(track, request.user)
    artwork = track.artwork
    return JsonResponse(
        {
            "ok": True,
            "audio_url": track.audio_file.url,
            "title": track.title,
            "artist": track.artist.name,
            "cover": artwork.url if artwork else "",
        }
    )


@login_required
@require_POST
def favorite_toggle(request, track_id):
    track = get_object_or_404(Track.objects.published(), id=track_id)
    favorited = toggle_favorite(request.user, track)
    if _is_ajax(request):
        return JsonResponse({"favorited": favorited})
    return _redirect_back(request)


@login_required
@require_POST
def follow_artist(request, artist_id):
    artist = get_object_or_404(Artist, pk=artist_id)
    return JsonResponse({"following": toggle_follow(request.user, artist)})
