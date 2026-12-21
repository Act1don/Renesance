from django import forms
from django.contrib.auth import get_user_model
from django.contrib.auth.forms import UserCreationForm

from .models import Album, Artist, Playlist, Track
from .utils import unique_slug

MAX_AUDIO_SIZE_MB = 50
MAX_IMAGE_SIZE_MB = 8
ALLOWED_AUDIO_CONTENT_TYPES = {
    "audio/mpeg",
    "audio/wav",
    "audio/ogg",
    "audio/mp4",
    "audio/x-m4a",
    "audio/flac",
    "application/octet-stream",  # some browsers send this for .flac/.m4a
}


class PlaylistForm(forms.ModelForm):
    class Meta:
        model = Playlist
        fields = ["name", "description", "cover", "is_public"]
        widgets = {"description": forms.Textarea(attrs={"rows": 3})}

    def __init__(self, *args, user=None, **kwargs):
        super().__init__(*args, **kwargs)
        self.user = user

    def save(self, commit=True):
        playlist = super().save(commit=False)
        if self.user:
            playlist.owner = self.user
        if not playlist.slug:
            playlist.slug = unique_slug(
                Playlist,
                playlist.name,
                max_length=Playlist._meta.get_field("slug").max_length,
                fallback="playlist",
            )
        if commit:
            playlist.save()
        return playlist


class TrackUploadForm(forms.ModelForm):
    """Upload form for artists. The artist is fixed to the logged-in artist."""

    class Meta:
        model = Track
        fields = [
            "title",
            "artist",
            "album",
            "genre",
            "audio_file",
            "cover",
            "release_date",
            "description",
        ]

    def __init__(self, *args, artist=None, **kwargs):
        super().__init__(*args, **kwargs)
        if artist is not None:
            self.fields["artist"].queryset = Artist.objects.filter(pk=artist.pk)
            self.fields["artist"].initial = artist
            # an artist may only put tracks into their own albums
            self.fields["album"].queryset = Album.objects.filter(artist=artist)

    def clean_audio_file(self):
        audio = self.cleaned_data.get("audio_file")
        if not audio:
            return audio
        if audio.size > MAX_AUDIO_SIZE_MB * 1024 * 1024:
            raise forms.ValidationError(f"Audio files must be {MAX_AUDIO_SIZE_MB} MB or smaller.")
        if getattr(audio, "content_type", "") not in ALLOWED_AUDIO_CONTENT_TYPES:
            raise forms.ValidationError("Please upload a supported audio file.")
        return audio


def _check_image_size(image):
    if image and getattr(image, "size", 0) > MAX_IMAGE_SIZE_MB * 1024 * 1024:
        raise forms.ValidationError(f"Images must be {MAX_IMAGE_SIZE_MB} MB or smaller.")
    return image


class ArtistProfileForm(forms.ModelForm):
    """Lets a signed-in user create (or edit) their own artist profile."""

    class Meta:
        model = Artist
        fields = ["name", "biography", "image"]
        widgets = {"biography": forms.Textarea(attrs={"rows": 4})}

    def __init__(self, *args, user=None, **kwargs):
        super().__init__(*args, **kwargs)
        self.user = user

    def clean_name(self):
        name = self.cleaned_data["name"].strip()
        taken = Artist.objects.filter(name__iexact=name).exclude(pk=self.instance.pk)
        if taken.exists():
            raise forms.ValidationError("An artist with this name already exists.")
        return name

    def clean_image(self):
        return _check_image_size(self.cleaned_data.get("image"))

    def save(self, commit=True):
        artist = super().save(commit=False)
        if self.user is not None and artist.user_id is None:
            artist.user = self.user
        if not artist.slug:
            artist.slug = unique_slug(
                Artist,
                artist.name,
                max_length=Artist._meta.get_field("slug").max_length,
                fallback="artist",
            )
        if commit:
            artist.save()
        return artist


class AlbumForm(forms.ModelForm):
    """Create or edit an album that belongs to the given artist."""

    class Meta:
        model = Album
        fields = ["title", "cover", "release_date", "description"]
        widgets = {
            "release_date": forms.DateInput(attrs={"type": "date"}),
            "description": forms.Textarea(attrs={"rows": 3}),
        }

    def __init__(self, *args, artist, **kwargs):
        super().__init__(*args, **kwargs)
        self.artist = artist

    def clean_title(self):
        title = self.cleaned_data["title"].strip()
        taken = Album.objects.filter(artist=self.artist, title__iexact=title)
        if taken.exclude(pk=self.instance.pk).exists():
            raise forms.ValidationError("You already have an album with this title.")
        return title

    def clean_cover(self):
        return _check_image_size(self.cleaned_data.get("cover"))

    def save(self, commit=True):
        album = super().save(commit=False)
        album.artist = self.artist
        if not album.slug:
            album.slug = unique_slug(
                Album,
                album.title,
                max_length=Album._meta.get_field("slug").max_length,
                fallback="album",
            )
        if commit:
            album.save()
        return album


class SignUpForm(UserCreationForm):
    email = forms.EmailField(required=True)

    class Meta(UserCreationForm.Meta):
        model = get_user_model()
        fields = ("username", "email")

    def save(self, commit=True):
        user = super().save(commit=False)
        user.email = self.cleaned_data["email"]
        if commit:
            user.save()
        return user
