import io
import tempfile
from pathlib import Path

from django.core.files.base import ContentFile
from django.core.management import call_command
from django.test import TestCase, override_settings
from django.urls import reverse
from PIL import Image

from ..models import Album, Track
from ..services.upload import TrackMeta, create_track, make_cover, read_metadata
from .helpers import PASSWORD, audio_file, make_artist, make_user


def png_bytes(size=(300, 200)):
    buffer = io.BytesIO()
    Image.new("RGB", size, "purple").save(buffer, "PNG")
    return buffer.getvalue()


class MetadataTests(TestCase):
    def test_filename_pattern_is_used_when_there_are_no_tags(self):
        meta = read_metadata(io.BytesIO(b"not audio"), "Aurora Echo - Northern Lights.mp3")
        self.assertEqual((meta.artist, meta.title), ("Aurora Echo", "Northern Lights"))

    def test_bare_filename_becomes_the_title(self):
        meta = read_metadata(io.BytesIO(b"x"), "Just A Song.flac")
        self.assertEqual((meta.artist, meta.title), ("", "Just A Song"))


class CoverTests(TestCase):
    def test_cover_is_cropped_to_a_square_jpeg(self):
        cover = make_cover(png_bytes((300, 200)))
        self.assertEqual(Image.open(cover).size, (200, 200))

    def test_invalid_image_is_rejected(self):
        self.assertIsNone(make_cover(b"definitely not an image"))


@override_settings(MEDIA_ROOT=tempfile.mkdtemp())
class CreateTrackTests(TestCase):
    def test_tracks_of_one_album_share_it_and_get_the_cover(self):
        artist = make_artist()
        for number, title in enumerate(["One", "Two"], start=1):
            meta = TrackMeta(title=title, album="Winter", track_number=number, year=2020)
            create_track(meta, audio_file(f"{title}.mp3"), artist=artist, cover=png_bytes())
        album = Album.objects.get(title="Winter")
        self.assertEqual(album.tracks.count(), 2)
        self.assertEqual(album.release_date.year, 2020)
        self.assertTrue(album.cover)

    def test_duplicate_title_is_skipped(self):
        artist = make_artist()
        create_track(TrackMeta(title="One"), audio_file(), artist=artist)
        track, created = create_track(TrackMeta(title="one"), audio_file(), artist=artist)
        self.assertFalse(created)
        self.assertIsNone(track)


@override_settings(MEDIA_ROOT=tempfile.mkdtemp())
class ImportCommandTests(TestCase):
    def test_import_builds_albums_and_is_idempotent(self):
        with tempfile.TemporaryDirectory() as folder:
            album_dir = Path(folder) / "Frozen Lake"
            album_dir.mkdir()
            for title in ("One", "Two"):
                (album_dir / f"Aurora Echo - {title}.mp3").write_bytes(b"fake")
            (album_dir / "cover.png").write_bytes(png_bytes())

            call_command("import_music", folder, verbosity=0)
            call_command("import_music", folder, verbosity=0)

        self.assertEqual(Track.objects.count(), 2)
        album = Album.objects.get(title="Frozen Lake")
        self.assertTrue(album.cover)
        self.assertTrue(all(t.status == Track.Status.PUBLISHED for t in Track.objects.all()))


@override_settings(MEDIA_ROOT=tempfile.mkdtemp())
class UploadViewTests(TestCase):
    url = reverse("music:upload_batch")

    def post(self, user, names, **extra):
        self.client.login(username=user.username, password=PASSWORD)
        files = [ContentFile(b"fake", name=name) for name in names]
        return self.client.post(self.url, {"files": files, **extra})

    def test_staff_upload_is_published_and_grouped_into_an_album(self):
        staff = make_user("staff")
        staff.is_staff = True
        staff.save()
        response = self.post(staff, ["A - One.mp3", "A - Two.mp3"], album="Winter")
        self.assertEqual([r["ok"] for r in response.json()["results"]], [True, True])
        self.assertEqual(Album.objects.get(title="Winter").tracks.count(), 2)
        self.assertEqual(Track.objects.filter(status=Track.Status.PUBLISHED).count(), 2)

    def test_artist_upload_waits_for_moderation(self):
        user = make_user("band")
        make_artist("Band", "band", user=user)
        self.post(user, ["Band - Song.mp3"])
        self.assertEqual(Track.objects.get().status, Track.Status.PENDING)

    def test_user_without_artist_is_forbidden_and_bad_files_rejected(self):
        self.assertEqual(self.post(make_user("fan"), ["x.mp3"]).status_code, 403)
        user = make_user("band")
        make_artist("Band", "band", user=user)
        result = self.post(user, ["notes.txt"]).json()["results"][0]
        self.assertFalse(result["ok"])
