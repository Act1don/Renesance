from django.test import TestCase
from django.urls import reverse

from ..models import Favorite, ListeningHistory, Track
from .helpers import PASSWORD, make_track, make_user


class FavoriteTests(TestCase):
    def setUp(self):
        self.user = make_user()
        self.track = make_track()
        self.url = reverse("music:favorite_toggle", args=[self.track.pk])

    def test_requires_login_and_can_be_added(self):
        self.assertEqual(self.client.post(self.url).status_code, 302)
        self.assertFalse(Favorite.objects.exists())

        self.client.login(username=self.user.username, password=PASSWORD)
        self.assertEqual(self.client.post(self.url).status_code, 302)
        self.assertTrue(Favorite.objects.filter(user=self.user, track=self.track).exists())


class PlayTests(TestCase):
    def setUp(self):
        self.track = make_track()
        self.url = reverse("music:play_track", args=[self.track.pk])

    def test_anonymous_play_counts_without_history(self):
        self.assertEqual(self.client.post(self.url).status_code, 200)
        self.track.refresh_from_db()
        self.assertEqual(self.track.play_count, 1)
        self.assertFalse(ListeningHistory.objects.exists())

    def test_unpublished_track_cannot_be_played(self):
        Track.objects.filter(pk=self.track.pk).update(status=Track.Status.HIDDEN)
        self.assertEqual(self.client.post(self.url).status_code, 404)
