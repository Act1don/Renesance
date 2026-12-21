from django.contrib import admin

from .models import (
    Album,
    Artist,
    ArtistFollow,
    Favorite,
    Genre,
    ListeningHistory,
    Playlist,
    PlaylistTrack,
    Track,
)


@admin.register(Genre)
class GenreAdmin(admin.ModelAdmin):
    list_display = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Artist)
class ArtistAdmin(admin.ModelAdmin):
    list_display = ("name", "verified", "user")
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Album)
class AlbumAdmin(admin.ModelAdmin):
    list_display = ("title", "artist", "release_date")
    search_fields = ("title", "artist__name")


@admin.register(Track)
class TrackAdmin(admin.ModelAdmin):
    list_display = ("title", "artist", "genre", "status", "play_count", "uploaded_at")
    list_filter = ("status", "genre", "uploaded_at")
    search_fields = ("title", "artist__name", "album__title")
    prepopulated_fields = {"slug": ("title",)}
    actions = ["publish_selected"]

    @admin.action(description="Publish selected tracks")
    def publish_selected(self, request, queryset):
        updated = queryset.update(status=Track.Status.PUBLISHED)
        self.message_user(request, f"{updated} track(s) published.")


class PlaylistTrackInline(admin.TabularInline):
    model = PlaylistTrack
    extra = 0


@admin.register(Playlist)
class PlaylistAdmin(admin.ModelAdmin):
    list_display = ("name", "owner", "is_public", "updated_at")
    inlines = [PlaylistTrackInline]


admin.site.register((Favorite, ListeningHistory, ArtistFollow))
