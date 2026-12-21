/**
 * RESONANCE persistent player.
 *
 * Any element with [data-track-id][data-audio] acts as a "play" button.
 * The queue is every such button found on the current page. The current
 * track and position are kept in sessionStorage so playback can resume
 * after a page navigation.
 *
 * Keyboard:  ←/→ previous/next track · Shift+←/→ seek ∓/±10 s
 *            ↑/↓ volume · Space play/pause · N/P next/previous
 *            S shuffle · R repeat · M mute · Q queue · L like
 */
(() => {
  "use strict";

  const audio = document.getElementById("audio");
  if (!audio) return;

  const STORAGE_KEY = "resonance-player";
  const PLAY_SELECTOR = "[data-track-id][data-audio]";
  const DEFAULT_VOLUME = 0.75;
  const VOLUME_STEP = 0.05;
  const SEEK_STEP = 10;
  const RESTART_AFTER = 3;
  const SAVE_INTERVAL = 1000;
  const TOAST_TIME = 1100;
  const PLACEHOLDER_ART = "♫";

  const REPEAT_OFF = 0;
  const REPEAT_ALL = 1;
  const REPEAT_ONE = 2;
  const REPEAT_TOASTS = ["Repeat off", "Repeat all", "Repeat one"];

  /* Everything where typing must NOT trigger shortcuts. */
  const TEXT_FIELD =
    'input:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]), textarea, select, [contenteditable=""], [contenteditable="true"]';

  const $ = (id) => document.getElementById(id);
  const ui = {
    player: $("player"),
    nowPlaying: $("now-playing"),
    art: $("player-art"),
    title: $("player-title"),
    artist: $("player-artist"),
    playPause: $("play-pause"),
    previous: $("previous"),
    next: $("next"),
    shuffle: $("shuffle"),
    repeat: $("repeat"),
    progress: $("progress"),
    volume: $("volume"),
    mute: $("mute"),
    currentTime: $("current-time"),
    duration: $("duration"),
    queueToggle: $("queue-toggle"),
    queuePanel: $("queue-panel"),
    queueList: $("queue-list"),
    toast: $("toast"),
  };

  const state = {
    queue: [],
    index: -1,
    repeat: REPEAT_OFF,
    shuffle: false,
  };

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  /* ---------- helpers ---------- */

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const rest = String(Math.floor(seconds % 60)).padStart(2, "0");
    return `${minutes}:${rest}`;
  }

  function getCookie(name) {
    const entry = document.cookie.split("; ").find((c) => c.startsWith(`${name}=`));
    return entry ? entry.split("=")[1] : "";
  }

  function trackFromButton(button) {
    const { trackId, audio, title, artist, cover, playUrl } = button.dataset;
    return { id: trackId, audio, title, artist, cover, playUrl };
  }

  /* ---------- toast ---------- */

  let toastTimer = 0;
  function showToast(message) {
    if (!ui.toast) return;
    ui.toast.textContent = message;
    ui.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ui.toast.classList.remove("show"), TOAST_TIME);
  }

  /* ---------- sliders (progress + volume) ---------- */

  function setSliderVars(el, ratio) {
    el.style.setProperty("--ratio", ratio);
    el.style.setProperty("--progress", `${ratio * 100}%`);
  }

  /**
   * Pointer-driven slider: click, mouse drag and touch drag all work.
   * onPreview(r) fires continuously, onCommit(r) once on release,
   * label(r) gives the tooltip text for a position.
   */
  function makeSlider(el, { onPreview, onCommit, label }) {
    const tip = el.querySelector(".seek-tip");
    const api = { dragging: false };

    const ratioOf = (event) => {
      const rect = el.getBoundingClientRect();
      return rect.width ? clamp((event.clientX - rect.left) / rect.width, 0, 1) : 0;
    };
    const showTip = (ratio) => {
      el.style.setProperty("--hover", `${ratio * 100}%`);
      if (tip && label) tip.textContent = label(ratio);
    };
    const stop = () => {
      api.dragging = false;
      el.classList.remove("dragging");
    };

    el.addEventListener("pointerdown", (event) => {
      if (event.button) return;
      api.dragging = true;
      el.classList.add("dragging");
      try {
        el.setPointerCapture(event.pointerId);
      } catch (error) {
        /* not critical */
      }
      const ratio = ratioOf(event);
      showTip(ratio);
      onPreview(ratio);
    });
    el.addEventListener("pointermove", (event) => {
      const ratio = ratioOf(event);
      showTip(ratio);
      if (api.dragging) onPreview(ratio);
    });
    el.addEventListener("pointerup", (event) => {
      if (!api.dragging) return;
      const ratio = ratioOf(event);
      stop();
      onCommit(ratio);
    });
    el.addEventListener("pointercancel", stop);
    return api;
  }

  /* ---------- UI ---------- */

  function setMarquee(el, text) {
    el.textContent = "";
    el.classList.remove("is-scrolling");
    const inner = document.createElement("em");
    inner.className = "mq";
    inner.textContent = text;
    el.append(inner);
    requestAnimationFrame(() => {
      const overflow = inner.scrollWidth - el.clientWidth;
      if (overflow > 2) {
        const shift = overflow + 24;
        el.style.setProperty("--shift", `-${shift}px`);
        el.style.setProperty("--mq-dur", `${Math.max(7, shift / 18)}s`);
        el.classList.add("is-scrolling");
      }
    });
  }

  function applyCoverGlow(cover) {
    if (!cover) {
      ui.art.style.removeProperty("--cover-glow");
      return;
    }
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, 1, 1);
        const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
        const lift = (v) => Math.round(v + (255 - v) * 0.3);
        ui.art.style.setProperty("--cover-glow", `${lift(r)},${lift(g)},${lift(b)}`);
      } catch (error) {
        /* tainted canvas etc. — keep the default glow */
      }
    };
    img.src = cover;
  }

  function renderArt(cover) {
    ui.art.innerHTML = "";
    if (cover) {
      const img = document.createElement("img");
      img.src = cover;
      img.alt = "";
      ui.art.appendChild(img);
    } else {
      ui.art.textContent = PLACEHOLDER_ART;
    }
    applyCoverGlow(cover);
  }

  function renderTrackInfo({ title, artist, cover }) {
    setMarquee(ui.title, title);
    ui.artist.textContent = artist;
    renderArt(cover);
    ui.nowPlaying.classList.remove("swap");
    void ui.nowPlaying.offsetWidth; // restart the animation
    ui.nowPlaying.classList.add("swap");
    setTimeout(() => ui.nowPlaying.classList.remove("swap"), 600);
  }

  function renderPlayState() {
    ui.playPause.classList.toggle("paused", audio.paused);
    const label = audio.paused ? "Play" : "Pause";
    ui.playPause.title = `${label} (Space)`;
    ui.playPause.setAttribute("aria-label", label);
  }

  function renderProgress(time = audio.currentTime) {
    const duration = audio.duration;
    const ratio = duration ? clamp(time / duration, 0, 1) : 0;
    setSliderVars(ui.progress, ratio);
    ui.progress.setAttribute("aria-valuenow", Math.round(ratio * 100));
    ui.currentTime.textContent = formatTime(time);
    ui.duration.textContent = formatTime(duration);
  }

  function renderBuffered() {
    const duration = audio.duration;
    let end = 0;
    const ranges = audio.buffered;
    for (let i = 0; i < ranges.length; i++) {
      if (ranges.start(i) <= audio.currentTime + 0.5 && ranges.end(i) >= audio.currentTime) {
        end = ranges.end(i);
      }
    }
    ui.progress.style.setProperty("--buf", duration ? clamp(end / duration, 0, 1) : 0);
  }

  function renderVolume() {
    const volume = audio.muted ? 0 : audio.volume;
    setSliderVars(ui.volume, volume);
    ui.volume.setAttribute("aria-valuenow", Math.round(volume * 100));
    ui.mute.dataset.level = volume === 0 ? "0" : volume < 0.5 ? "1" : "2";
    const label = volume === 0 ? "Unmute" : "Mute";
    ui.mute.title = `${label} (M)`;
    ui.mute.setAttribute("aria-label", label);
  }

  /* ---------- session persistence ---------- */

  let lastSave = 0;
  function saveState(force = false) {
    const now = Date.now();
    if (!force && now - lastSave < SAVE_INTERVAL) return;
    lastSave = now;
    try {
      const img = ui.art.querySelector("img");
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          src: audio.src,
          time: audio.currentTime,
          volume: audio.volume,
          muted: audio.muted,
          paused: audio.paused,
          title: ui.title.textContent,
          artist: ui.artist.textContent,
          cover: img ? img.src : "",
          queue: state.queue,
          index: state.index,
        })
      );
    } catch (error) {
      /* storage may be unavailable (private mode, quota) — ignore */
    }
  }

  function restoreState() {
    let saved = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
    } catch (error) {
      return;
    }
    if (!saved || !saved.src) return;

    audio.src = saved.src;
    audio.volume = saved.volume ?? DEFAULT_VOLUME;
    audio.muted = Boolean(saved.muted);
    renderVolume();
    if (Array.isArray(saved.queue)) {
      state.queue = saved.queue;
      state.index = saved.index ?? -1;
      renderQueue();
    }
    renderTrackInfo({
      title: saved.title || "Continue listening",
      artist: saved.artist || "",
      cover: saved.cover,
    });

    audio.addEventListener(
      "loadedmetadata",
      () => {
        audio.currentTime = Math.min(saved.time || 0, audio.duration || 0);
        renderProgress();
        if (!saved.paused) audio.play().catch(() => {});
      },
      { once: true }
    );
  }

  /* ---------- playback ---------- */

  function setTrack(track, autoplay = true) {
    audio.src = track.audio;
    renderTrackInfo(track);
    renderProgress(0);
    renderBuffered();
    updateMediaSession(track);
    renderQueue();
    saveState(true);
    if (autoplay) audio.play().catch(() => {});
  }

  function reportPlay(track) {
    if (!track.playUrl || !window.fetch) return;
    fetch(track.playUrl, {
      method: "POST",
      headers: {
        "X-CSRFToken": getCookie("csrftoken"),
        "X-Requested-With": "XMLHttpRequest",
      },
    }).catch(() => {});
  }

  function playFromButton(button) {
    const track = trackFromButton(button);
    if (!track.audio) return;

    state.queue = [...document.querySelectorAll(PLAY_SELECTOR)].map(trackFromButton);
    state.index = state.queue.findIndex((item) => item.id === track.id);
    if (state.index < 0) {
      state.queue = [track];
      state.index = 0;
    }

    setTrack(track);
    reportPlay(track);
  }

  function playNext(announce = false) {
    if (!state.queue.length) return false;
    if (state.shuffle && state.queue.length > 1) {
      let next = state.index;
      while (next === state.index) next = Math.floor(Math.random() * state.queue.length);
      state.index = next;
    } else {
      state.index = (state.index + 1) % state.queue.length;
    }
    setTrack(state.queue[state.index]);
    if (announce) showToast("Next track");
    return true;
  }

  function playPrevious(announce = false) {
    // Like most players: restart the track first, go back only if it just began.
    if (audio.currentTime > RESTART_AFTER) {
      audio.currentTime = 0;
      if (announce) showToast("Restart track");
      return;
    }
    if (!state.queue.length) return;
    state.index = (state.index - 1 + state.queue.length) % state.queue.length;
    setTrack(state.queue[state.index]);
    if (announce) showToast("Previous track");
  }

  function togglePlayPause() {
    if (!audio.src) {
      const first = document.querySelector(PLAY_SELECTOR);
      if (first) playFromButton(first);
      return;
    }
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  }

  function setRepeat(mode, announce = false) {
    state.repeat = mode;
    audio.loop = mode === REPEAT_ONE;
    ui.repeat.dataset.mode = String(mode);
    ui.repeat.classList.toggle("active", mode !== REPEAT_OFF);
    if (announce) showToast(REPEAT_TOASTS[mode]);
  }

  function cycleRepeat() {
    setRepeat((state.repeat + 1) % REPEAT_TOASTS.length, true);
  }

  function toggleShuffle() {
    state.shuffle = !state.shuffle;
    ui.shuffle.classList.toggle("active", state.shuffle);
    ui.shuffle.setAttribute("aria-pressed", String(state.shuffle));
    showToast(state.shuffle ? "Shuffle on" : "Shuffle off");
  }

  function handleEnded() {
    if (state.repeat === REPEAT_ONE) return; // handled by audio.loop
    const isLast = state.index >= state.queue.length - 1;
    if (state.repeat === REPEAT_ALL || state.shuffle || !isLast) playNext();
  }

  /* ---------- seeking ---------- */

  const progressSlider = makeSlider(ui.progress, {
    label: (ratio) => formatTime(ratio * (audio.duration || 0)),
    onPreview: (ratio) => {
      if (audio.duration) renderProgress(ratio * audio.duration);
    },
    onCommit: (ratio) => {
      if (!audio.duration) return;
      audio.currentTime = ratio * audio.duration;
      renderProgress();
      updatePositionState();
      saveState(true);
    },
  });

  function seekBy(seconds) {
    if (!audio.duration) return false;
    audio.currentTime = clamp(audio.currentTime + seconds, 0, audio.duration);
    renderProgress();
    updatePositionState();
    return true;
  }

  function handleTimeUpdate() {
    if (!progressSlider.dragging) renderProgress();
    renderBuffered();
    updatePositionState(true);
    saveState();
  }

  /* ---------- volume ---------- */

  const volumeSlider = makeSlider(ui.volume, {
    label: (ratio) => `${Math.round(ratio * 100)}%`,
    onPreview: (ratio) => {
      audio.volume = ratio;
      if (audio.muted && ratio > 0) audio.muted = false;
    },
    onCommit: () => saveState(true),
  });

  function changeVolume(delta) {
    audio.muted = false;
    audio.volume = clamp(Math.round((audio.volume + delta) * 100) / 100, 0, 1);
    saveState(true);
    showToast(`Volume ${Math.round(audio.volume * 100)}%`);
  }

  function toggleMute() {
    audio.muted = !audio.muted;
    if (!audio.muted && audio.volume === 0) audio.volume = DEFAULT_VOLUME;
    saveState(true);
    showToast(audio.muted ? "Muted" : `Volume ${Math.round(audio.volume * 100)}%`);
  }

  /* ---------- queue ("Up next") ---------- */

  function renderQueue() {
    if (!ui.queueList) return;
    ui.queueList.innerHTML = "";
    state.queue.forEach((track, i) => {
      const item = document.createElement("li");
      item.classList.toggle("current", i === state.index);

      const play = document.createElement("button");
      play.type = "button";
      play.className = "q-play";

      const thumb = document.createElement("span");
      thumb.className = "q-thumb";
      if (track.cover) {
        const img = document.createElement("img");
        img.src = track.cover;
        img.alt = "";
        img.loading = "lazy";
        thumb.append(img);
      } else {
        thumb.textContent = PLACEHOLDER_ART;
      }

      const text = document.createElement("span");
      text.className = "q-text";
      const name = document.createElement("b");
      name.textContent = track.title;
      const by = document.createElement("small");
      by.textContent = track.artist;
      text.append(name, by);

      play.append(thumb, text);
      if (i === state.index) {
        const bars = document.createElement("span");
        bars.className = "q-eq";
        bars.innerHTML = "<i></i><i></i><i></i>";
        play.append(bars);
      }
      play.addEventListener("click", () => {
        state.index = i;
        setTrack(track);
      });

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "q-remove";
      remove.textContent = "✕";
      remove.title = "Remove from queue";
      remove.setAttribute("aria-label", "Remove from queue");
      remove.addEventListener("click", () => removeFromQueue(i));

      item.append(play, remove);
      ui.queueList.append(item);
    });
  }

  function removeFromQueue(i) {
    state.queue.splice(i, 1);
    if (i <= state.index) state.index -= 1; // keep pointing at the playing track
    renderQueue();
    saveState(true);
  }

  function enqueue(button, playNextFirst) {
    const at = playNextFirst ? state.index + 1 : state.queue.length;
    state.queue.splice(at, 0, trackFromButton(button));
    renderQueue();
    saveState(true);
    showToast(playNextFirst ? "Plays next" : "Added to queue");
  }

  function setQueueOpen(open) {
    if (!ui.queuePanel) return;
    ui.queuePanel.classList.toggle("open", open);
    if (ui.queueToggle) ui.queueToggle.setAttribute("aria-pressed", String(open));
    if (open) {
      const current = ui.queueList.querySelector(".current");
      if (current) current.scrollIntoView({ block: "nearest" });
    }
  }

  /* ---------- OS media controls ---------- */

  function updateMediaSession(track) {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.artist,
      artwork: track.cover ? [{ src: track.cover }] : [],
    });
  }

  let lastPositionUpdate = 0;
  function updatePositionState(throttled = false) {
    if (!("mediaSession" in navigator) || !navigator.mediaSession.setPositionState) return;
    const now = Date.now();
    if (throttled && now - lastPositionUpdate < 1000) return;
    lastPositionUpdate = now;
    if (!isFinite(audio.duration) || !audio.duration) return;
    try {
      navigator.mediaSession.setPositionState({
        duration: audio.duration,
        playbackRate: audio.playbackRate || 1,
        position: clamp(audio.currentTime, 0, audio.duration),
      });
    } catch (error) {
      /* invalid state — ignore */
    }
  }

  if ("mediaSession" in navigator) {
    const handlers = {
      play: () => audio.play(),
      pause: () => audio.pause(),
      nexttrack: () => playNext(),
      previoustrack: () => playPrevious(),
      seekbackward: (details) => seekBy(-(details.seekOffset || SEEK_STEP)),
      seekforward: (details) => seekBy(details.seekOffset || SEEK_STEP),
      seekto: (details) => {
        if (details.fastSeek && "fastSeek" in audio) audio.fastSeek(details.seekTime);
        else audio.currentTime = details.seekTime;
        renderProgress();
        updatePositionState();
      },
    };
    for (const [name, handler] of Object.entries(handlers)) {
      try {
        navigator.mediaSession.setActionHandler(name, handler);
      } catch (error) {
        /* action not supported by this browser */
      }
    }
  }

  /* ---------- keyboard ---------- */

  const SHORTCUTS = {
    " ": togglePlayPause,
    ArrowUp: () => changeVolume(VOLUME_STEP),
    ArrowDown: () => changeVolume(-VOLUME_STEP),
    n: () => playNext(true),
    p: () => playPrevious(true),
    s: toggleShuffle,
    r: cycleRepeat,
    m: toggleMute,
    q: () => setQueueOpen(!ui.queuePanel.classList.contains("open")),
    Escape: () => setQueueOpen(false),
    l: () => {
      const heart = document.querySelector(".track-row.playing .heart");
      if (heart) heart.click();
    },
  };

  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    // Typing in a text field never triggers shortcuts. Buttons and range
    // sliders do NOT block them, so arrows keep working after a click.
    if (target.closest && target.closest(TEXT_FIELD)) return;

    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

    if (key === "ArrowLeft" || key === "ArrowRight") {
      event.preventDefault();
      const direction = key === "ArrowRight" ? 1 : -1;
      if (event.shiftKey) {
        if (seekBy(direction * SEEK_STEP)) {
          showToast(direction > 0 ? `+${SEEK_STEP} s` : `−${SEEK_STEP} s`);
        }
      } else if (!event.repeat) {
        // Holding the key must not skip through the whole queue.
        if (direction > 0) playNext(true);
        else playPrevious(true);
      }
      return;
    }

    // Space on a focused button/link/checkbox keeps its native meaning.
    if (key === " " && target.closest && target.closest("button, a, summary, input")) return;

    const action = SHORTCUTS[key];
    if (action) {
      event.preventDefault();
      action();
    }
  });

  /* ---------- wiring ---------- */

  document.addEventListener("click", (event) => {
    const button = event.target.closest(PLAY_SELECTOR);
    if (button) playFromButton(button);
  });

  document.addEventListener("click", (event) => {
    const action = event.target.closest("[data-queue]");
    if (action) {
      const button = action.closest(".track-row")?.querySelector(".track-play");
      if (button) enqueue(button, action.dataset.queue === "next");
    }
    if (event.target.closest("[data-play-all]")) {
      const first = document.querySelector(".main-content .track-play");
      if (first) playFromButton(first);
    }
  });

  // After a mouse click on a player button drop the focus, so the arrow
  // keys never get "stuck" on a control.
  ui.player.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button && event.detail > 0) button.blur();
  });

  ui.playPause.addEventListener("click", togglePlayPause);
  ui.next.addEventListener("click", () => playNext());
  ui.previous.addEventListener("click", () => playPrevious());
  ui.shuffle.addEventListener("click", toggleShuffle);
  ui.repeat.addEventListener("click", cycleRepeat);
  ui.mute.addEventListener("click", toggleMute);
  if (ui.queueToggle) {
    ui.queueToggle.addEventListener("click", () =>
      setQueueOpen(!ui.queuePanel.classList.contains("open"))
    );
  }

  // Compact mobile player: tap the track info to expand / collapse.
  const compact = matchMedia("(max-width: 600px)");
  ui.nowPlaying.addEventListener("click", () => {
    if (compact.matches) ui.player.classList.toggle("expanded");
  });

  audio.addEventListener("play", () => {
    renderPlayState();
    updatePositionState();
    saveState(true);
  });
  audio.addEventListener("pause", () => {
    renderPlayState();
    saveState(true);
  });
  audio.addEventListener("timeupdate", handleTimeUpdate);
  audio.addEventListener("progress", renderBuffered);
  audio.addEventListener("seeked", () => {
    renderBuffered();
    updatePositionState();
  });
  audio.addEventListener("loadedmetadata", () => {
    renderProgress();
    updatePositionState();
  });
  audio.addEventListener("durationchange", () => renderProgress());
  audio.addEventListener("volumechange", renderVolume);
  audio.addEventListener("ended", handleEnded);
  addEventListener("pagehide", () => saveState(true));

  audio.volume = DEFAULT_VOLUME;
  renderVolume();
  renderPlayState();
  renderProgress(0);
  restoreState();
})();
