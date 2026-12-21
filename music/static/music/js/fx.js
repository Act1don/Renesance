/** RESONANCE visual effects: snow, hero equalizer, audio visualizer, likes, ripples. */
(() => {
  "use strict";

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const audio = $("#audio");

  /* ---------- falling snow ---------- */
  function initSnow() {
    const canvas = $("#snow");
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext("2d");
    let flakes = [];

    const resize = () => {
      canvas.width = innerWidth;
      canvas.height = innerHeight;
      flakes = Array.from({ length: Math.min(80, innerWidth / 14) }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2 + 0.6,
        speed: Math.random() * 0.6 + 0.25,
        drift: Math.random() * Math.PI * 2,
      }));
    };

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#cfe8ff";
      for (const f of flakes) {
        f.y += f.speed;
        f.drift += 0.01;
        f.x += Math.sin(f.drift) * 0.4;
        if (f.y > canvas.height) { f.y = -5; f.x = Math.random() * canvas.width; }
        ctx.globalAlpha = 0.25 + f.r / 4;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    };

    resize();
    addEventListener("resize", resize);
    tick();
  }

  /* ---------- hero equalizer bars ---------- */
  function initHeroEqualizer() {
    const hero = $(".hero-art");
    if (!hero) return;
    const eq = document.createElement("div");
    eq.className = "eq";
    for (let i = 0; i < 28; i++) {
      const bar = document.createElement("span");
      bar.style.setProperty("--h", `${30 + Math.random() * 70}%`);
      bar.style.animationDuration = `${0.7 + Math.random() * 0.9}s`;
      bar.style.animationDelay = `${-Math.random()}s`;
      eq.append(bar);
    }
    hero.append(eq);
  }

  /* ---------- audio-reactive visualizer in the player bar ---------- */
  function initVisualizer() {
    const canvas = $("#viz");
    if (!audio || !canvas) return;
    const ctx = canvas.getContext("2d");
    let analyser = null;
    let audioCtx = null;
    let bins = null;
    let fill = null;

    function connect() {
      if (analyser) return;
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      audioCtx = new AudioContext();
      const source = audioCtx.createMediaElementSource(audio);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      bins = new Uint8Array(analyser.frequencyBinCount);
    }

    function markPlayingRow() {
      $$(".track-row").forEach((row) => {
        const button = $(".track-play", row);
        const active = button && !audio.paused && audio.src.endsWith(button.dataset.audio);
        row.classList.toggle("playing", Boolean(active));
      });
    }

    function onPlayStateChange() {
      document.body.classList.toggle("is-playing", !audio.paused);
      markPlayingRow();
    }

    function draw() {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);
      if (analyser && !audio.paused) {
        analyser.getByteFrequencyData(bins);
        const barWidth = width / bins.length;
        ctx.fillStyle = fill;
        bins.forEach((value, i) => {
          const barHeight = (value / 255) * height * 0.9;
          ctx.fillRect(i * barWidth + 1, height - barHeight, barWidth - 2, barHeight);
        });
      }
      requestAnimationFrame(draw);
    }

    function resize() {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      fill = ctx.createLinearGradient(0, canvas.height, 0, 0);
      fill.addColorStop(0, "#a78bfa");
      fill.addColorStop(1, "#80dfff");
    }

    audio.addEventListener("play", () => {
      if (!reduceMotion) {
        connect();
        if (audioCtx) audioCtx.resume();
      }
      onPlayStateChange();
    });
    audio.addEventListener("pause", onPlayStateChange);
    document.addEventListener("resonance:navigated", markPlayingRow);
    audio.addEventListener("ended", onPlayStateChange);
    addEventListener("resize", resize);
    resize();
    draw();
  }

  /* ---------- likes without page reload ---------- */
  function initLikes() {
    document.addEventListener("submit", async (event) => {
      const form = event.target.closest('form[action*="/favorite/"]');
      if (!form) return;
      event.preventDefault();
      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { "X-Requested-With": "XMLHttpRequest" },
        });
        const { favorited } = await response.json();
        const heart = $(".heart", form);
        heart.textContent = favorited ? "♥" : "♡";
        heart.classList.toggle("liked", favorited);
        heart.classList.remove("pop");
        void heart.offsetWidth; // restart the animation
        heart.classList.add("pop");
      } catch (error) {
        form.submit(); // fall back to a normal request
      }
    });
  }

  /* ---------- button ripple ---------- */
  function initRipples() {
    document.addEventListener("pointerdown", (event) => {
      const target = event.target.closest(".primary-btn, .chip, .track-play, .play-button");
      if (!target || reduceMotion) return;
      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      Object.assign(ripple.style, {
        width: `${size}px`,
        height: `${size}px`,
        left: `${event.clientX - rect.left - size / 2}px`,
        top: `${event.clientY - rect.top - size / 2}px`,
      });
      target.append(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  }

  /* ---------- follow / unfollow an artist ---------- */
  function initFollow() {
    document.addEventListener("click", async (event) => {
      const button = event.target.closest("[data-follow]");
      if (!button) return;
      const token = $("[name=csrfmiddlewaretoken]").value;
      const response = await fetch(button.dataset.follow, {
        method: "POST",
        headers: { "X-CSRFToken": token, "X-Requested-With": "XMLHttpRequest" },
      });
      const { following } = await response.json();
      const counter = $("#follower-count");
      if (counter) counter.textContent = Number(counter.textContent) + (following ? 1 : -1);
      button.textContent = following ? "Following" : "Follow";
    });
  }

  /* ---------- staggered entrance of cards and rows ---------- */
  function initStagger() {
    const groups = new Map();
    $$(".main-content .entity-card, .main-content .track-row, .main-content .genre-grid a").forEach((el) => {
      const index = groups.get(el.parentElement) || 0;
      groups.set(el.parentElement, index + 1);
      el.style.setProperty("--i", Math.min(index, 12));
    });
  }

  /* ---------- gentle 3D tilt on cards ---------- */
  function initTilt() {
    if (reduceMotion || !matchMedia("(hover: hover)").matches) return;
    document.addEventListener("pointermove", (event) => {
      const card = event.target.closest(".entity-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
      card.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
    });
    document.addEventListener("pointerout", (event) => {
      const card = event.target.closest && event.target.closest(".entity-card");
      if (card && !card.contains(event.relatedTarget)) {
        card.style.removeProperty("--rx");
        card.style.removeProperty("--ry");
      }
    });
  }

  initSnow();
  initHeroEqualizer();
  document.addEventListener("resonance:navigated", initHeroEqualizer);
  initFollow();
  initVisualizer();
  initLikes();
  initRipples();
  initStagger();
  document.addEventListener("resonance:navigated", initStagger);
  initTilt();
})();
