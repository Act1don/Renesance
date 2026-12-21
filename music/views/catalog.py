"""Public browsing of the catalog."""

from django.db.models import Q
from django.shortcuts import get_object_or_404, render

from ..models import Album, Artist, ArtistFollow, Genre, ListeningHistory, Playlist, Track
from ..services import recommended_tracks

HOME_SECTION_SIZE = 8
HOME_PERSONAL_SIZE = 6
SEARCH_TRACKS_LIMIT = 30
SEARCH_OTHER_LIMIT = 12


def home(request):
    tracks = Track.objects.published().select_related("artist", "album", "genre")
    context = {
        "trending": tracks.order_by("-play_count")[:HOME_SECTION_SIZE],
        "new_releases": tracks[:HOME_SECTION_SIZE],
        "artists": Artist.objects.all()[:HOME_SECTION_SIZE],
        "genres": Genre.objects.all()[:10],
    }
    if request.user.is_authenticated:
        context["recommended"] = recommended_tracks(request.user, HOME_PERSONAL_SIZE)
        context["recently_played"] = ListeningHistory.objects.filter(
            user=request.user
        ).select_related("track__artist")[:HOME_PERSONAL_SIZE]
    return render(request, "music/home.html", context)


def explore(request):
    tracks = Track.objects.published().select_related("artist", "album")
    selected_genre = request.GET.get("genre")
    if selected_genre:
        tracks = tracks.filter(genre__slug=selected_genre)
    return render(
        request,
        "music/explore.html",
        {
            "tracks": tracks,
            "genres": Genre.objects.all(),
            "selected_genre": selected_genre,
        },
    )


def search(request):
    query = request.GET.get("q", "").strip()

    if query:
        tracks = Track.objects.published().filter(
            Q(title__icontains=query)
            | Q(artist__name__icontains=query)
            | Q(album__title__icontains=query)
        )
        artists = Artist.objects.filter(name__icontains=query)
        albums = Album.objects.with_published_tracks().filter(title__icontains=query)
        playlists = Playlist.objects.filter(is_public=True, name__icontains=query)
    else:
        tracks = Track.objects.none()
        artists = Artist.objects.none()
        albums = Album.objects.none()
        playlists = Playlist.objects.none()

    return render(
        request,
        "music/search.html",
        {
            "q": query,
            "tracks": tracks[:SEARCH_TRACKS_LIMIT],
            "artists": artists[:SEARCH_OTHER_LIMIT],
            "albums": albums[:SEARCH_OTHER_LIMIT],
            "playlists": playlists[:SEARCH_OTHER_LIMIT],
        },
    )


def track_detail(request, slug):
    track = get_object_or_404(
        Track.objects.published().select_related("artist", "album", "genre"), slug=slug
    )
    return render(request, "music/track_detail.html", {"track": track})


def artist_detail(request, slug):
    artist = get_object_or_404(Artist, slug=slug)
    tracks = artist.tracks.published().select_related("album", "genre")
    return render(
        request,
        "music/artist_detail.html",
        {
            "artist": artist,
            "tracks": tracks,
            "albums": artist.albums.with_published_tracks(),
            "following": request.user.is_authenticated
            and ArtistFollow.objects.filter(user=request.user, artist=artist).exists(),
        },
    )


def album_detail(request, slug):
    album = get_object_or_404(Album.objects.select_related("artist"), slug=slug)
    return render(
        request,
        "music/album_detail.html",
        {"album": album, "tracks": album.tracks.published().order_by("track_number", "title")},
    )
