from django.test import TestCase
from django.urls import reverse

from ..models import Playlist
from .helpers import PASSWORD, make_user


class PlaylistTests(TestCase):
    def test_playlist_page_is_public_by_default(self):
        user = make_user()
        playlist = Playlist.objects.create(owner=user, name="Winter Mix", slug="winter-mix")
        response = self.client.get(reverse("music:playlist_detail", args=[playlist.slug]))
        self.assertEqual(response.status_code, 200)

    def test_two_playlists_with_same_name_do_not_collide(self):
        user = make_user("dj")
        self.client.login(username="dj", password=PASSWORD)
        for _ in range(2):
            response = self.client.post(
                reverse("music:playlist_create"), {"name": "Mix", "is_public": "on"}
            )
            self.assertEqual(response.status_code, 302)
        slugs = Playlist.objects.filter(owner=user).values_list("slug", flat=True)
        self.assertEqual(sorted(slugs), ["mix", "mix-2"])
