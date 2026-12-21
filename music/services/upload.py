"""Music intake: read tags, build covers, create Artist/Album/Genre/Track records."""

import io
import re
from dataclasses import dataclass
from datetime import date
from pathlib import Path

import mutagen
from django.core.files.base import ContentFile
from PIL import Image

from ..models import Album, Artist, Genre, Track
from ..utils import unique_slug

AUDIO_EXTENSIONS = {".mp3", ".wav", ".ogg", ".m4a", ".flac"}
MAX_AUDIO_SIZE = 50 * 1024 * 1024
MAX_COVER_SIZE = 8 * 1024 * 1024
COVER_PIXELS = 600


@dataclass
class TrackMeta:
    title: str
    artist: str = ""
    album: str = ""
    genre: str = ""
    track_number: int = 0
    year: int | None = None
    duration: int = 0
    cover: bytes | None = None


# --- reading tags ------------------------------------------------------------


def _first(tags, key):
    values = tags.get(key) if tags else None
    return str(values[0]).strip() if values else ""


def _number(text):
    """'3/12' -> 3, '2019-05-01' -> 2019, '' -> 0."""
    match = re.match(r"\d+", text)
    return int(match.group()) if match else 0


def _from_filename(filename):
    """'Artist - Title.mp3' -> ('Artist', 'Title'); otherwise ('', stem)."""
    stem = Path(filename).stem
    artist, separator, title = stem.partition(" - ")
    if separator and title.strip():
        return artist.strip(), title.strip()
    return "", stem.strip()


def _embedded_cover(raw):
    if getattr(raw, "pictures", None):  # FLAC
        return raw.pictures[0].data
    tags = getattr(raw, "tags", None)
    if tags is None:
        return None
    if hasattr(tags, "getall"):  # ID3 (mp3)
        pictures = tags.getall("APIC")
        return pictures[0].data if pictures else None
    covers = tags.get("covr")  # MP4 / m4a
    return bytes(covers[0]) if covers else None


def read_metadata(source, filename):
    """Tags first, then the ``Artist - Title`` filename pattern, then the bare filename."""
    artist, title = _from_filename(filename)
    meta = TrackMeta(title=title, artist=artist)
    easy = raw = None
    try:
        easy = mutagen.File(source, easy=True)
        source.seek(0)
        raw = mutagen.File(source)
    except Exception:  # unreadable or unsupported tags: keep the filename fallback
        pass
    finally:
        if hasattr(source, "seek"):
            source.seek(0)

    if easy is not None:
        tags = easy.tags
        meta.title = _first(tags, "title") or meta.title
        meta.artist = _first(tags, "artist") or meta.artist
        meta.album = _first(tags, "album")
        meta.genre = _first(tags, "genre")
        meta.track_number = _number(_first(tags, "tracknumber"))
        meta.year = _number(_first(tags, "date")[:4]) or None
        meta.duration = int(getattr(easy.info, "length", 0) or 0)
    if raw is not None:
        meta.cover = _embedded_cover(raw)
    return meta


# --- covers ------------------------------------------------------------------


def make_cover(data):
    """Validate image bytes and return a square JPEG ``ContentFile`` (or None)."""
    if not data or len(data) > MAX_COVER_SIZE:
        return None
    try:
        image = Image.open(io.BytesIO(data))
        image.load()
    except Exception:
        return None
    image = image.convert("RGB")
    width, height = image.size
    side = min(width, height)
    left, top = (width - side) // 2, (height - side) // 2
    image = image.crop((left, top, left + side, top + side))
    image = image.resize((min(side, COVER_PIXELS),) * 2)
    buffer = io.BytesIO()
    image.save(buffer, "JPEG", quality=88)
    return ContentFile(buffer.getvalue(), name="cover.jpg")


# --- records -----------------------------------------------------------------


def get_or_create_artist(name):
    artist = Artist.objects.filter(name__iexact=name).first()
    if artist is None:
        slug = unique_slug(Artist, name, max_length=Artist._meta.get_field("slug").max_length)
        artist = Artist.objects.create(name=name, slug=slug)
    return artist


def get_or_create_genre(name):
    genre = Genre.objects.filter(name__iexact=name).first()
    if genre is None:
        slug = unique_slug(Genre, name, max_length=Genre._meta.get_field("slug").max_length)
        genre = Genre.objects.create(name=name, slug=slug)
    return genre


def get_or_create_album(artist, title, year=None, cover=None):
    album = Album.objects.filter(artist=artist, title__iexact=title).first()
    if album is None:
        album = Album.objects.create(
            artist=artist,
            title=title,
            slug=unique_slug(Album, title, max_length=Album._meta.get_field("slug").max_length),
            release_date=date(year, 1, 1) if year else None,
        )
    if cover is not None and not album.cover:
        album.cover.save(f"{album.slug}.jpg", cover)
    return album


def create_track(
    meta, audio_file, *, artist=None, album_title="", cover=None, status=Track.Status.PENDING
):
    """Create a track (and its artist/album/genre). Returns ``(track, created)``.

    A track with the same title for the same artist is skipped, which makes
    re-importing a folder safe. ``cover`` (bytes) beats the embedded cover.
    """
    artist = artist or get_or_create_artist(meta.artist or "Unknown artist")
    if Track.objects.filter(artist=artist, title__iexact=meta.title).exists():
        return None, False

    cover_file = make_cover(cover or meta.cover)
    album_name = album_title or meta.album
    album = get_or_create_album(artist, album_name, meta.year, cover_file) if album_name else None
    track = Track.objects.create(
        title=meta.title,
        slug=unique_slug(Track, meta.title, max_length=Track._meta.get_field("slug").max_length),
        artist=artist,
        album=album,
        genre=get_or_create_genre(meta.genre) if meta.genre else None,
        audio_file=audio_file,
        duration=meta.duration,
        track_number=meta.track_number,
        release_date=date(meta.year, 1, 1) if meta.year else None,
        status=status,
    )
    if cover_file is not None and album is None:
        track.cover.save(f"{track.slug}.jpg", ContentFile(cover_file.read()))
    return track, True
