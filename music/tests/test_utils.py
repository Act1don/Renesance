from django.test import TestCase

from ..models import Artist
from ..utils import unique_slug


class UniqueSlugTests(TestCase):
    def test_slug_gets_numeric_suffix_when_taken(self):
        Artist.objects.create(name="A", slug="winter-mix")
        self.assertEqual(unique_slug(Artist, "Winter Mix", max_length=140), "winter-mix-2")
        self.assertEqual(unique_slug(Artist, "Brand New", max_length=140), "brand-new")

    def test_empty_title_uses_fallback(self):
        self.assertEqual(unique_slug(Artist, "!!!", max_length=140, fallback="x"), "x")
