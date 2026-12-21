from django.urls import path

from .views import accounts, actions, catalog, library, playlists, studio

app_name = "music"

urlpatterns = [
    # catalog
    path("", catalog.home, name="home"),
    path("explore/", catalog.explore, name="explore"),
    path("search/", catalog.search, name="search"),
    path("track/<slug:slug>/", catalog.track_detail, name="track_detail"),
    path("artist/<slug:slug>/", catalog.artist_detail, name="artist_detail"),
    path("album/<slug:slug>/", catalog.album_detail, name="album_detail"),
    # accounts
    path("register/", accounts.register, name="register"),
    # user library
    path("library/", library.library, name="library"),
    # playlists
    path("playlists/new/", playlists.playlist_create, name="playlist_create"),
    path("playlist/<slug:slug>/", playlists.playlist_detail, name="playlist_detail"),
    path(
        "playlist/<slug:slug>/add/<int:track_id>/",
        playlists.playlist_add_track,
        name="playlist_add_track",
    ),
    path(
        "playlist/<slug:slug>/remove/<int:track_id>/",
        playlists.playlist_remove_track,
        name="playlist_remove_track",
    ),
    # player / button actions
    path("play/<int:track_id>/", actions.play_track, name="play_track"),
    path("favorite/<int:track_id>/", actions.favorite_toggle, name="favorite_toggle"),
    path("follow/<int:artist_id>/", actions.follow_artist, name="follow_artist"),
    # artist studio
    path("artist-dashboard/", studio.artist_dashboard, name="artist_dashboard"),
    path("artist-dashboard/upload/", studio.upload_batch, name="upload_batch"),
    path("artist-dashboard/profile/", studio.artist_profile, name="artist_profile"),
    path("artist-dashboard/albums/new/", studio.album_create, name="album_create"),
    path("artist-dashboard/albums/<slug:slug>/edit/", studio.album_edit, name="album_edit"),
]
