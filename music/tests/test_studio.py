import tempfile

from django.core.files.base import ContentFile
from django.test import TestCase, override_settings
from django.urls import reverse

from ..forms import TrackUploadForm
from ..models import Album, Artist, Track
from .helpers import PASSWORD, audio_file, make_artist, make_track, make_user


class ArtistUploadTests(TestCase):
    def test_upload_creates_pending_track_with_unique_slug(self):
        user = make_user("band")
        artist = make_artist("Band", "band", user=user)
        self.client.login(username="band", password=PASSWORD)

        for _ in range(2):
            self.client.post(
                reverse("music:artist_dashboard"),
                {
                    "title": "Song",
                    "artist": artist.pk,
                    "duration": 100,
                    "audio_file": audio_file("s.mp3"),
                },
            )

        tracks = Track.objects.filter(artist=artist)
        self.assertEqual(sorted(t.slug for t in tracks), ["song", "song-2"])
        self.assertTrue(all(t.status == Track.Status.PENDING for t in tracks))


class ArtistProfileTests(TestCase):
    url = reverse("music:artist_profile")

    def test_user_without_artist_is_sent_to_profile_creation(self):
        make_user("fan")
        self.client.login(username="fan", password=PASSWORD)
        self.assertRedirects(self.client.get(reverse("music:artist_dashboard")), self.url)

    def test_user_can_create_own_artist_profile(self):
        user = make_user("newband")
        self.client.login(username="newband", password=PASSWORD)
        response = self.client.post(self.url, {"name": "New Band", "biography": "Hi"})
        self.assertRedirects(response, reverse("music:artist_dashboard"))
        artist = Artist.objects.get(user=user)
        self.assertEqual((artist.name, artist.slug), ("New Band", "new-band"))

    def test_two_users_become_separate_artists(self):
        for username, name in [("one", "Band One"), ("two", "Band Two")]:
            make_user(username)
            self.client.login(username=username, password=PASSWORD)
            self.client.post(self.url, {"name": name})
            self.client.logout()
        self.assertEqual(Artist.objects.filter(user__isnull=False).count(), 2)

    def test_artist_name_must_be_unique(self):
        make_artist("Taken", "taken")
        make_user("copycat")
        self.client.login(username="copycat", password=PASSWORD)
        response = self.client.post(self.url, {"name": "taken"})
        self.assertContains(response, "already exists")
        self.assertFalse(Artist.objects.filter(user__username="copycat").exists())

    def test_existing_artist_can_edit_profile(self):
        user = make_user("band")
        artist = make_artist("Band", "band", user=user)
        self.client.login(username="band", password=PASSWORD)
        self.client.post(self.url, {"name": "Band", "biography": "New bio"})
        artist.refresh_from_db()
        self.assertEqual(artist.biography, "New bio")
        self.assertEqual(Artist.objects.count(), 1)


class AlbumTests(TestCase):
    def setUp(self):
        self.user = make_user("band")
        self.artist = make_artist("Band", "band", user=self.user)
        self.client.login(username="band", password=PASSWORD)

    def test_artist_creates_album_with_unique_slug(self):
        for _ in range(2):
            self.client.post(reverse("music:album_create"), {"title": "Debut"})
        # second one is a duplicate title for the same artist and is rejected
        self.assertEqual(Album.objects.filter(artist=self.artist).count(), 1)
        other = make_artist("Other", "other")
        Album.objects.create(title="Debut", slug="debut-x", artist=other)
        self.client.post(reverse("music:album_create"), {"title": "Debut "})  # still a duplicate
        self.assertEqual(Album.objects.filter(artist=self.artist).count(), 1)

    def test_different_artists_can_use_the_same_album_title(self):
        Album.objects.create(title="Debut", slug="debut", artist=make_artist("Other", "other"))
        self.client.post(reverse("music:album_create"), {"title": "Debut"})
        album = Album.objects.get(artist=self.artist)
        self.assertEqual(album.slug, "debut-2")

    def test_non_artist_cannot_create_album(self):
        make_user("fan")
        self.client.logout()
        self.client.login(username="fan", password=PASSWORD)
        response = self.client.post(reverse("music:album_create"), {"title": "X"})
        self.assertRedirects(response, reverse("music:artist_profile"))
        self.assertFalse(Album.objects.exists())

    def test_cannot_edit_someone_elses_album(self):
        other = make_artist("Other", "other")
        album = Album.objects.create(title="Theirs", slug="theirs", artist=other)
        response = self.client.post(
            reverse("music:album_edit", args=[album.slug]), {"title": "Hacked"}
        )
        self.assertEqual(response.status_code, 404)
        album.refresh_from_db()
        self.assertEqual(album.title, "Theirs")

    def test_artist_edits_own_album(self):
        album = Album.objects.create(title="Mine", slug="mine", artist=self.artist)
        self.client.post(reverse("music:album_edit", args=[album.slug]), {"title": "Mine v2"})
        album.refresh_from_db()
        self.assertEqual((album.title, album.slug), ("Mine v2", "mine"))

    def test_track_form_only_offers_own_albums(self):
        mine = Album.objects.create(title="Mine", slug="mine", artist=self.artist)
        theirs = Album.objects.create(title="Theirs", slug="theirs", artist=make_artist("O", "o"))
        form = TrackUploadForm(artist=self.artist)
        self.assertEqual(list(form.fields["album"].queryset), [mine])
        self.assertNotIn(theirs, form.fields["album"].queryset)

    def test_track_cannot_be_added_to_foreign_album(self):
        theirs = Album.objects.create(title="Theirs", slug="theirs", artist=make_artist("O", "o"))
        self.client.post(
            reverse("music:artist_dashboard"),
            {
                "title": "Song",
                "artist": self.artist.pk,
                "album": theirs.pk,
                "duration": 10,
                "audio_file": audio_file("s.mp3"),
            },
        )
        self.assertFalse(Track.objects.exists())

    @override_settings(MEDIA_ROOT=tempfile.mkdtemp())
    def test_batch_upload_into_chosen_album(self):
        album = Album.objects.create(title="Mine", slug="mine", artist=self.artist)
        files = [ContentFile(b"fake", name="Band - One.mp3")]
        response = self.client.post(
            reverse("music:upload_batch"), {"files": files, "album_id": album.pk}
        )
        self.assertTrue(response.json()["results"][0]["ok"])
        self.assertEqual(album.tracks.count(), 1)
        self.assertEqual(Album.objects.count(), 1)

    def test_batch_upload_rejects_foreign_album_id(self):
        theirs = Album.objects.create(title="Theirs", slug="theirs", artist=make_artist("O", "o"))
        files = [ContentFile(b"fake", name="Band - One.mp3")]
        response = self.client.post(
            reverse("music:upload_batch"), {"files": files, "album_id": theirs.pk}
        )
        self.assertEqual(response.status_code, 400)
        self.assertFalse(Track.objects.exists())

    def test_albums_without_published_tracks_are_hidden_publicly(self):
        empty = Album.objects.create(title="Empty", slug="empty", artist=self.artist)
        live = Album.objects.create(title="Live", slug="live", artist=self.artist)
        make_track(self.artist, album=live)
        page = self.client.get(reverse("music:artist_detail", args=[self.artist.slug]))
        self.assertContains(page, "Live")
        self.assertNotContains(page, empty.title)
        self.assertNotContains(self.client.get(reverse("music:search"), {"q": "Empty"}), "Empty —")


class StudioPagesRenderTests(TestCase):
    def test_studio_pages_render_for_an_artist(self):
        user = make_user("band")
        artist = make_artist("Band", "band", user=user)
        album = Album.objects.create(title="Mine", slug="mine", artist=artist)
        make_track(artist, album=album)
        self.client.login(username="band", password=PASSWORD)

        dashboard = self.client.get(reverse("music:artist_dashboard"))
        self.assertContains(dashboard, "Your albums")
        self.assertContains(dashboard, 'id="drop-album-id"')
        self.assertContains(dashboard, "Mine")
        self.assertContains(self.client.get(reverse("music:artist_profile")), "Edit artist profile")
        self.assertContains(self.client.get(reverse("music:album_create")), "New album")
        self.assertContains(self.client.get(reverse("music:album_edit", args=["mine"])), "Edit album")
        self.assertContains(self.client.get(reverse("music:album_detail", args=["mine"])), "Edit album")

    def test_become_artist_page_renders_for_new_user(self):
        make_user("fan")
        self.client.login(username="fan", password=PASSWORD)
        self.assertContains(self.client.get(reverse("music:artist_profile")), "Become an artist")
