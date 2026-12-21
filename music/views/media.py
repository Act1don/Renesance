"""Отдаёт загруженные файлы по частям (Range), чтобы в плеере работала перемотка."""

import re

from django.conf import settings
from django.http import HttpResponse
from django.utils._os import safe_join
from django.views.static import serve


def serve_media(request, path):
    # обычный ответ Django: проверяет путь и отдаёт 404, если файла нет
    response = serve(request, path, document_root=settings.MEDIA_ROOT)
    response["Accept-Ranges"] = "bytes"

    # браузер просит кусок файла в виде "bytes=начало-конец"
    match = re.fullmatch(r"bytes=(\d*)-(\d*)", request.headers.get("Range", ""))
    if response.status_code != 200 or not match or match.groups() == ("", ""):
        return response

    file_path = safe_join(settings.MEDIA_ROOT, path)
    size = int(response["Content-Length"])
    first, last = match.groups()
    if first:
        start = int(first)
        end = min(int(last), size - 1) if last else size - 1
    else:  # "последние N байт"
        start = max(size - int(last), 0)
        end = size - 1
    response.close()

    if start > end:
        error = HttpResponse(status=416)
        error["Content-Range"] = f"bytes */{size}"
        return error

    with open(file_path, "rb") as file:
        file.seek(start)
        data = file.read(end - start + 1)

    part = HttpResponse(data, status=206, content_type=response["Content-Type"])
    part["Content-Range"] = f"bytes {start}-{end}/{size}"
    part["Accept-Ranges"] = "bytes"
    return part
