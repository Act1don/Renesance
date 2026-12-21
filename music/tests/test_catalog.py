from django.test import TestCase
from django.urls import reverse

from .helpers import make_track


class CatalogPagesTests(TestCase):
    def setUp(self):
        self.track = make_track()

    def test_homepage_loads(self):
        response = self.client.get(reverse("music:home"))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "RESONANCE")

    def test_search_finds_track(self):
        response = self.client.get(reverse("music:search"), {"q": "Northern"})
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Northern Lights")

    def test_play_button_carries_play_url(self):
        response = self.client.get(reverse("music:track_detail", args=[self.track.slug]))
        self.assertContains(response, reverse("music:play_track", args=[self.track.pk]))
