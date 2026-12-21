from django.test import TestCase

from .. import services
from ..models import Favorite, ListeningHistory, Playlist
from .helpers import make_track, make_user


class ServicesTests(TestCase):
    def setUp(self):
        self.user = make_user("u")
        self.track = make_track()

    def test_toggle_favorite_adds_then_removes(self):
        self.assertTrue(services.toggle_favorite(self.user, self.track))
        self.assertFalse(services.toggle_favorite(self.user, self.track))
        self.assertFalse(Favorite.objects.exists())

    def test_record_play_counts_and_logs_history(self):
        services.record_play(self.track, self.user)
        self.track.refresh_from_db()
        self.assertEqual(self.track.play_count, 1)
        self.assertEqual(ListeningHistory.objects.filter(user=self.user).count(), 1)

    def test_add_to_playlist_is_idempotent(self):
        playlist = Playlist.objects.create(owner=self.user, name="P", slug="p")
        services.add_track_to_playlist(playlist, self.track)
        services.add_track_to_playlist(playlist, self.track)
        self.assertEqual(playlist.tracks.count(), 1)
