from django.utils.text import slugify


def unique_slug(model, value, *, max_length, fallback="item"):
    """Return a slug for ``value`` that no ``model`` row uses yet.

    "Winter Mix" -> "winter-mix", then "winter-mix-2", "winter-mix-3", ...
    """
    base = slugify(value)[: max_length - 8] or fallback
    candidate, number = base, 1
    while model.objects.filter(slug=candidate).exists():
        number += 1
        candidate = f"{base}-{number}"
    return candidate
