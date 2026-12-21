"""Artist-facing pages."""

from pathlib import Path

from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.db.models import Count
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST

from ..forms import AlbumForm, ArtistProfileForm, TrackUploadForm
from ..models import Album, Artist, Track
from ..services.upload import (
    AUDIO_EXTENSIONS,
    MAX_AUDIO_SIZE,
    create_track,
    read_metadata,
)
from ..utils import unique_slug

SLUG_MAX_LENGTH = Track._meta.get_field("slug").max_length


def _artist_of(user):
    return Artist.objects.filter(user=user).first()


@login_required
def artist_profile(request):
    """Create the signed-in user's artist profile, or edit it if it already exists."""
    artist = _artist_of(request.user)
    form = ArtistProfileForm(
        request.POST or None, request.FILES or None, instance=artist, user=request.user
    )
    if request.method == "POST" and form.is_valid():
        form.save()
        messages.success(
            request, "Artist profile saved." if artist else "You are an artist now. Upload your music!"
        )
        return redirect("music:artist_dashboard")
    return render(request, "music/artist_profile.html", {"form": form, "artist": artist})


@login_required
def artist_dashboard(request):
    artist = _artist_of(request.user)
    if artist is None:
        messages.info(request, "Create your artist profile to start uploading music.")
        return redirect("music:artist_profile")

    form = TrackUploadForm(request.POST or None, request.FILES or None, artist=artist)
    if request.method == "POST" and form.is_valid():
        track = form.save(commit=False)
        track.artist = artist
        track.status = Track.Status.PENDING  # goes live only after admin approval
        track.slug = unique_slug(Track, track.title, max_length=SLUG_MAX_LENGTH)
        # длина песни определяется по самому файлу
        track.duration = read_metadata(form.cleaned_data["audio_file"], track.audio_file.name).duration
        track.save()
        messages.success(request, "Track uploaded and sent for moderation.")
        return redirect("music:artist_dashboard")

    return render(
        request,
        "music/artist_dashboard.html",
        {
            "artist": artist,
            "form": form,
            "tracks": artist.tracks.select_related("album"),
            "albums": artist.albums.annotate(track_count=Count("tracks")),
        },
    )


@login_required
def album_create(request):
    artist = _artist_of(request.user)
    if artist is None:
        return redirect("music:artist_profile")
    form = AlbumForm(request.POST or None, request.FILES or None, artist=artist)
    if request.method == "POST" and form.is_valid():
        form.save()
        messages.success(request, "Album created. Now add tracks to it.")
        return redirect("music:artist_dashboard")
    return render(request, "music/album_form.html", {"form": form, "album": None})


@login_required
def album_edit(request, slug):
    artist = _artist_of(request.user)
    if artist is None:
        return redirect("music:artist_profile")
    album = get_object_or_404(Album, slug=slug, artist=artist)  # only your own albums
    form = AlbumForm(request.POST or None, request.FILES or None, instance=album, artist=artist)
    if request.method == "POST" and form.is_valid():
        form.save()
        messages.success(request, "Album saved.")
        return redirect("music:artist_dashboard")
    return render(request, "music/album_form.html", {"form": form, "album": album})


def _save_upload(upload, artist, album, cover, status):
    """Store one uploaded file; returns a JSON-friendly result for the upload widget."""
    result = {"name": upload.name, "ok": False}
    if Path(upload.name).suffix.lower() not in AUDIO_EXTENSIONS:
        result["error"] = "Unsupported file type."
    elif upload.size > MAX_AUDIO_SIZE:
        result["error"] = "File is larger than 50 MB."
    else:
        meta = read_metadata(upload, upload.name)
        track, created = create_track(
            meta, upload, artist=artist, album_title=album, cover=cover, status=status
        )
        result.update(ok=created, title=meta.title)
        if not created:
            result["error"] = "Already uploaded."
    return result


@login_required
@require_POST
def upload_batch(request):
    """Accept many audio files (+ optional album name and cover) in one request."""
    artist = _artist_of(request.user)
    if artist is None and not request.user.is_staff:
        return JsonResponse({"error": "Your account is not linked to an artist."}, status=403)

    status = Track.Status.PUBLISHED if request.user.is_staff else Track.Status.PENDING
    cover = request.FILES["cover"].read() if "cover" in request.FILES else None
    album = request.POST.get("album", "").strip()
    album_id = request.POST.get("album_id", "")
    if artist is not None and album_id.isdigit():
        chosen = Album.objects.filter(pk=album_id, artist=artist).first()
        if chosen is None:
            return JsonResponse({"error": "Album not found."}, status=400)
        album = chosen.title
    results = [
        _save_upload(upload, artist, album, cover, status)
        for upload in request.FILES.getlist("files")
    ]
    return JsonResponse({"results": results, "pending": status == Track.Status.PENDING})
