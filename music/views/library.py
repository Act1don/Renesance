from django.contrib.auth.decorators import login_required
from django.shortcuts import render

from ..models import Favorite, ListeningHistory, Playlist

HISTORY_LIMIT = 12


@login_required
def library(request):
    return render(
        request,
        "music/library.html",
        {
            "favorites": Favorite.objects.filter(user=request.user).select_related(
                "track__artist", "track__album"
            ),
            "playlists": Playlist.objects.filter(owner=request.user),
            "history": ListeningHistory.objects.filter(user=request.user).select_related(
                "track__artist"
            )[:HISTORY_LIMIT],
        },
    )
