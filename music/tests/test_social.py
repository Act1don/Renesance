from django.test import TestCase
from django.urls import reverse

from ..models import ArtistFollow, Favorite
from .helpers import PASSWORD, make_track, make_user


class LikedStateTests(TestCase):
    def setUp(self):
        self.user = make_user()
        self.track = make_track()
        self.client.login(username=self.user.username, password=PASSWORD)

    def test_liked_heart_is_rendered_on_page_load(self):
        self.assertNotContains(self.client.get(reverse("music:explore")), "heart liked")
        Favorite.objects.create(user=self.user, track=self.track)
        self.assertContains(self.client.get(reverse("music:explore")), "heart liked")

    def test_artist_page_shows_follow_state_and_play_all(self):
        url = reverse("music:artist_detail", args=[self.track.artist.slug])
        self.assertContains(self.client.get(url), "Follow</button>")
        ArtistFollow.objects.create(user=self.user, artist=self.track.artist)
        response = self.client.get(url)
        self.assertContains(response, "Following")
        self.assertContains(response, "data-play-all")
