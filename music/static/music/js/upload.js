/** Drag & drop batch upload with per-file progress (artist studio). */
(() => {
  "use strict";

  const zone = document.getElementById("dropzone");
  if (!zone) return;

  const input = document.getElementById("drop-input");
  const list = document.getElementById("drop-list");
  const album = document.getElementById("drop-album");
  const albumId = document.getElementById("drop-album-id");
  const cover = document.getElementById("drop-cover");
  const token = document.querySelector("[name=csrfmiddlewaretoken]").value;

  function addRow(file) {
    const row = document.createElement("div");
    row.className = "drop-row";
    row.innerHTML = '<span class="drop-name"></span><progress max="100" value="0"></progress><b></b>';
    row.querySelector(".drop-name").textContent = file.name;
    list.append(row);
    return row;
  }

  function upload(file) {
    const row = addRow(file);
    const bar = row.querySelector("progress");
    const status = row.querySelector("b");
    const data = new FormData();
    data.append("files", file);
    data.append("album", album.value);
    if (albumId && albumId.value) data.append("album_id", albumId.value);
    if (cover.files[0]) data.append("cover", cover.files[0]);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", zone.dataset.url);
    xhr.setRequestHeader("X-CSRFToken", token);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) bar.value = (e.loaded / e.total) * 100;
    };
    xhr.onload = () => {
      let body = {};
      try { body = JSON.parse(xhr.responseText); } catch (error) { /* non-JSON error page */ }
      const result = (body.results || [])[0] || {};
      row.classList.add(result.ok ? "ok" : "fail");
      status.textContent = result.ok
        ? (body.pending ? "Sent for review" : "Published")
        : result.error || body.error || "Upload failed";
    };
    xhr.onerror = () => {
      row.classList.add("fail");
      status.textContent = "Network error";
    };
    xhr.send(data);
  }

  const handleFiles = (files) => [...files].forEach(upload);

  zone.addEventListener("click", () => input.click());
  input.addEventListener("change", () => handleFiles(input.files));
  zone.addEventListener("dragover", (e) => { e.preventDefault(); zone.classList.add("over"); });
  zone.addEventListener("dragleave", () => zone.classList.remove("over"));
  zone.addEventListener("drop", (e) => {
    e.preventDefault();
    zone.classList.remove("over");
    handleFiles(e.dataTransfer.files);
  });
})();
