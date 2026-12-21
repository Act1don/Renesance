from django.utils.functional import SimpleLazyObject

from .models import Favorite


def liked_tracks(request):
    """``liked_ids``: ids of the signed-in user's favorites (queried only if a template uses it)."""
    user = getattr(request, "user", None)

    def load():
        if user is None or not user.is_authenticated:
            return set()
        return set(Favorite.objects.filter(user=user).values_list("track_id", flat=True))

    return {"liked_ids": SimpleLazyObject(load)}
