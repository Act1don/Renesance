import os
from pathlib import Path

from django.core.files import File
from django.core.management.base import BaseCommand, CommandError

from music.models import Track
from music.services.upload import AUDIO_EXTENSIONS, create_track, read_metadata

COVER_NAMES = ("cover", "folder", "front")
COVER_SUFFIXES = (".jpg", ".jpeg", ".png")


def folder_cover(directory):
    """Bytes of cover.jpg / folder.jpg / front.png in the directory, if any."""
    for path in sorted(directory.iterdir()):
        if path.stem.lower() in COVER_NAMES and path.suffix.lower() in COVER_SUFFIXES:
            return path.read_bytes()
    return None


class Command(BaseCommand):
    help = "Import a folder of audio files (named 'Artist - Title.ext') as published tracks."

    def add_arguments(self, parser):
        parser.add_argument("folder", help="Folder to scan recursively")

    def handle(self, *args, **options):
        root = Path(options["folder"])
        if not root.is_dir():
            raise CommandError(f"Not a folder: {root}")

        created = skipped = 0
        for current, _dirs, names in sorted(os.walk(root)):
            directory = Path(current)
            audio_names = sorted(n for n in names if Path(n).suffix.lower() in AUDIO_EXTENSIONS)
            if not audio_names:
                continue
            cover = folder_cover(directory)
            for name in audio_names:
                with (directory / name).open("rb") as handle:
                    meta = read_metadata(handle, name)
                    if not meta.album and directory != root:
                        meta.album = directory.name  # sub-folder = album
                    track, was_created = create_track(
                        meta,
                        File(handle, name=name),
                        cover=cover,
                        status=Track.Status.PUBLISHED,
                    )
                if was_created:
                    created += 1
                    self.stdout.write(f"+ {track}")
                else:
                    skipped += 1
        self.stdout.write(self.style.SUCCESS(f"Imported {created}, skipped {skipped} duplicates."))
