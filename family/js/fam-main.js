/* ==========================================================================
   Action Adventure Divers — Family Demo · interaction layer (namespaced: fam-)
   All effects degrade gracefully (reduced-motion, coarse pointers, no WebAudio).
   ========================================================================== */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /* ---------- Year ---------- */
  const yearEl = $("#fam-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Nav toggle ---------- */
  const navToggle = $("#fam-navToggle");
  const navLinks = $("#fam-navLinks");
  if (navToggle && navLinks) {
    const closeNav = () => {
      navLinks.classList.remove("open");
      navToggle.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    };
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.classList.toggle("open", open);
      navToggle.setAttribute("aria-expanded", String(open));
    });
    $$("a", navLinks).forEach((a) => a.addEventListener("click", closeNav));
    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) closeNav();
    });
  }

  /* ---------- Navbar scrolled state ---------- */
  const navbar = $("#fam-navbar");
  const onScrollNav = () => {
    if (!navbar) return;
    navbar.classList.toggle("scrolled", window.scrollY > 30);
  };
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  /* ---------- Scroll progress + depth gauge ---------- */
  const scrollBar = $("#fam-scrollBar");
  const depthFill = $("#fam-depthFill");
  const depthMarker = $("#fam-depthMarker");
  const depthValue = $("#fam-depthValue");

  const onScrollGauge = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const progress = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    if (scrollBar) scrollBar.style.width = (progress * 100).toFixed(2) + "%";
    if (depthFill) depthFill.style.height = (progress * 100).toFixed(2) + "%";
    if (depthMarker) depthMarker.style.top = (progress * 100).toFixed(2) + "%";
    if (depthValue) depthValue.textContent = String(Math.round(progress * 30));
  };
  window.addEventListener("scroll", onScrollGauge, { passive: true });
  window.addEventListener("resize", onScrollGauge);
  onScrollGauge();

  /* ---------- Active nav link ---------- */
  const navAnchors = navLinks ? $$("a[href^='#']", navLinks) : [];
  const sections = navAnchors
    .map((a) => document.getElementById(a.getAttribute("href").slice(1)))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const setActive = (id) => {
      navAnchors.forEach((a) =>
        a.classList.toggle("active", a.getAttribute("href") === "#" + id)
      );
    };
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$("[data-fam-reveal]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("in"));
  } else {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  }

  /* ---------- Count-up stats ---------- */
  const counters = $$("[data-fam-count]");
  const animateCount = (el) => {
    const target = parseFloat(el.getAttribute("data-fam-count")) || 0;
    const prefix = el.getAttribute("data-fam-prefix") || "";
    const suffix = el.getAttribute("data-fam-suffix") || "";
    if (reduceMotion) {
      el.textContent = prefix + target + suffix;
      return;
    }
    const dur = 1400;
    const start = performance.now();
    const tick = (now) => {
      const p = clamp((now - start) / dur, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (counters.length) {
    if (!("IntersectionObserver" in window)) {
      counters.forEach(animateCount);
    } else {
      const countObs = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              animateCount(e.target);
              obs.unobserve(e.target);
            }
          });
        },
        { threshold: 0.6 }
      );
      counters.forEach((c) => countObs.observe(c));
    }
  }

  /* ---------- Hero playback + parallax ---------- */
  const hero = $(".fam-hero");
  const heroVideo = $("#fam-heroVideo");
  const heroCopy = $(".fam-hero-copy");
  const bandVideo = $(".fam-band-video");

  // Ensure the footage actually plays. Autoplay can be blocked or left paused
  // (notably after a reduced-motion preference previously hid the video), so
  // retry on load, on return to the tab, and on the first user gesture.
  const ensurePlayback = (video) => {
    if (!video) return;
    video.muted = true;
    const attempt = video.play();
    if (attempt && typeof attempt.catch === "function") attempt.catch(() => {});
  };
  [heroVideo, bandVideo].forEach(ensurePlayback);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) [heroVideo, bandVideo].forEach(ensurePlayback);
  });
  const unlockPlayback = () => {
    [heroVideo, bandVideo].forEach(ensurePlayback);
    window.removeEventListener("pointerdown", unlockPlayback);
    window.removeEventListener("keydown", unlockPlayback);
  };
  window.addEventListener("pointerdown", unlockPlayback, { once: true });
  window.addEventListener("keydown", unlockPlayback, { once: true });

  if (!reduceMotion && hero && window.innerWidth > 768) {
    // Match the original cinematic hero: the pointer moves the footage by a
    // few pixels and drags the sun-through-water light across the scene.
    let heroFrame = 0;
    const updateHeroPointer = (clientX, clientY) => {
      if (heroFrame) return;
      heroFrame = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const x = clamp((clientX - rect.left) / rect.width, 0, 1);
        const y = clamp((clientY - rect.top) / rect.height, 0, 1);
        hero.style.setProperty("--fam-hero-x", `${(x * 100).toFixed(1)}%`);
        hero.style.setProperty("--fam-hero-y", `${(y * 100).toFixed(1)}%`);
        hero.style.setProperty("--fam-hero-shift-x", `${((0.5 - x) * 12).toFixed(1)}px`);
        hero.style.setProperty("--fam-hero-shift-y", `${((0.5 - y) * 9).toFixed(1)}px`);
        heroFrame = 0;
      });
    };

    hero.addEventListener("pointermove", (e) => updateHeroPointer(e.clientX, e.clientY), { passive: true });
    hero.addEventListener("pointerleave", () => {
      hero.style.setProperty("--fam-hero-x", "50%");
      hero.style.setProperty("--fam-hero-y", "38%");
      hero.style.setProperty("--fam-hero-shift-x", "0px");
      hero.style.setProperty("--fam-hero-shift-y", "0px");
    });

    // A restrained scroll drift keeps the hero alive when the pointer is idle.
    let raf = null;
    const parallax = () => {
      raf = null;
      const y = window.scrollY;
      if (y > window.innerHeight * 1.2) return;
      hero.style.setProperty("--fam-hero-scroll-y", `${Math.min(y * 0.12, 72).toFixed(1)}px`);
      if (heroCopy) {
        heroCopy.style.transform = `translateY(${(y * 0.06).toFixed(1)}px)`;
        heroCopy.style.opacity = String(clamp(1 - y / (window.innerHeight * 0.9), 0.15, 1));
      }
    };
    window.addEventListener(
      "scroll",
      () => {
        if (raf === null) raf = requestAnimationFrame(parallax);
      },
      { passive: true }
    );
  }

  /* ---------- Cursor glow ---------- */
  const glow = $("#fam-cursorGlow");
  if (glow && finePointer && !reduceMotion) {
    document.body.classList.add("has-pointer");
    let gx = window.innerWidth / 2;
    let gy = window.innerHeight / 2;
    let tx = gx;
    let ty = gy;
    window.addEventListener("pointermove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
    });
    const lerp = () => {
      gx += (tx - gx) * 0.12;
      gy += (ty - gy) * 0.12;
      glow.style.transform = `translate(${gx}px, ${gy}px)`;
      requestAnimationFrame(lerp);
    };
    requestAnimationFrame(lerp);
  }

  /* ---------- Tilt + spotlight on glass cards ---------- */
  if (finePointer && !reduceMotion) {
    $$(".fam-glow-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--fam-ry", ((px - 0.5) * 8).toFixed(2) + "deg");
        card.style.setProperty("--fam-rx", ((0.5 - py) * 8).toFixed(2) + "deg");
        card.style.setProperty("--fam-mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--fam-my", (py * 100).toFixed(1) + "%");
        card.classList.add("tilting");
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--fam-rx", "0deg");
        card.style.setProperty("--fam-ry", "0deg");
        card.classList.remove("tilting");
      });
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (finePointer && !reduceMotion) {
    $$("[data-fam-magnetic]").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        btn.style.transform = `translate(${(dx * 8).toFixed(1)}px, ${(dy * 8).toFixed(1)}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ---------- Steppers (calculator) ---------- */
  $$(".fam-step-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.getAttribute("data-fam-target"));
      if (!input) return;
      const step = parseInt(btn.getAttribute("data-fam-step"), 10) || 0;
      const min = input.min !== "" ? parseInt(input.min, 10) : 0;
      const max = input.max !== "" ? parseInt(input.max, 10) : 99;
      const next = clamp((parseInt(input.value, 10) || 0) + step, min, max);
      input.value = String(next);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
  });

  /* ---------- Lightbox gallery ---------- */
  const galleryItems = $$(".fam-gallery-item");
  const lightbox = $("#fam-lightbox");
  if (galleryItems.length && lightbox) {
    const lbImg = $("#fam-lbImg");
    const lbCap = $("#fam-lbCap");
    let current = 0;
    let lastFocus = null;

    const show = (i) => {
      current = (i + galleryItems.length) % galleryItems.length;
      const item = galleryItems[current];
      const img = $("img", item);
      lbImg.src = item.getAttribute("data-fam-full");
      lbImg.alt = img ? img.alt : "";
      lbCap.textContent = item.getAttribute("data-fam-caption") || "";
    };
    const open = (i) => {
      lastFocus = document.activeElement;
      show(i);
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      $("#fam-lbClose").focus();
    };
    const close = () => {
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      lbImg.src = "";
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };

    galleryItems.forEach((item, i) => {
      item.addEventListener("click", () => open(i));
    });
    $("#fam-lbClose").addEventListener("click", close);
    $("#fam-lbPrev").addEventListener("click", () => show(current - 1));
    $("#fam-lbNext").addEventListener("click", () => show(current + 1));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) close();
    });
    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(current - 1);
      else if (e.key === "ArrowRight") show(current + 1);
    });
  }

  /* ---------- Toast + confetti ---------- */
  const toast = $("#fam-toast");
  let toastTimer = null;
  const showToast = (msg, icon) => {
    if (!toast) return;
    toast.innerHTML = (icon ? `<i class="fas ${icon}"></i>` : "") + msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 4200);
  };

  const bubbleBurst = () => {
    if (reduceMotion) return;
    const n = 26;
    for (let i = 0; i < n; i++) {
      const b = document.createElement("span");
      const size = 8 + Math.random() * 26;
      b.className = "fam-confetti-bubble";
      b.style.width = size + "px";
      b.style.height = size + "px";
      b.style.left = 50 + (Math.random() - 0.5) * 46 + "%";
      b.style.bottom = 14 + Math.random() * 20 + "%";
      b.style.setProperty("--fam-rise", 260 + Math.random() * 360 + "px");
      b.style.setProperty("--fam-dur", 1.3 + Math.random() * 1.1 + "s");
      document.body.appendChild(b);
      setTimeout(() => b.remove(), 2600);
    }
  };

  /* ---------- Inquiry form (demo) ---------- */
  const form = $("#fam-inquiryForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.elements["name"];
      const email = form.elements["email"];
      if ((name && !name.value.trim()) || (email && !email.value.trim())) {
        showToast("Add your name and email so we can picture your day.", "fa-circle-exclamation");
        return;
      }
      bubbleBurst();
      showToast("Demo only — your inquiry was not sent. Call or email to book!", "fa-bubbles");
    });
  }

  /* ---------- Ambient underwater soundscape (WebAudio, synthesized) ---------- */
  const ambientBtn = $("#fam-ambientToggle");
  const ambientLabel = $("#fam-ambientLabel");
  if (ambientBtn) {
    let ctx = null;
    let master = null;
    let playing = false;

    const build = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) throw new Error("WebAudio unsupported");
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);

      // filtered noise = distant water movement
      const len = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02; // brown-ish noise
        data[i] = last * 3.2;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 640;
      lp.Q.value = 0.7;
      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.5;
      noise.connect(lp).connect(noiseGain).connect(master);
      noise.start();

      // slow LFO breathing on the filter
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.08;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 220;
      lfo.connect(lfoGain).connect(lp.frequency);
      lfo.start();

      // two soft low tones = far-off hull / whale-ish hum
      [92.5, 138.6].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = f;
        const g = ctx.createGain();
        g.gain.value = idx === 0 ? 0.05 : 0.03;
        const trem = ctx.createOscillator();
        trem.frequency.value = 0.12 + idx * 0.05;
        const tremGain = ctx.createGain();
        tremGain.gain.value = 0.02;
        trem.connect(tremGain).connect(g.gain);
        trem.start();
        osc.connect(g).connect(master);
        osc.start();
      });
    };

    const setPlaying = (on) => {
      playing = on;
      ambientBtn.setAttribute("aria-pressed", String(on));
      ambientBtn.setAttribute("aria-label", on ? "Turn underwater soundscape off" : "Turn underwater soundscape on");
      if (ambientLabel) ambientLabel.textContent = on ? "Soundscape on" : "Soundscape off";
      if (ctx && master) {
        const t = ctx.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(master.gain.value, t);
        master.gain.linearRampToValueAtTime(on ? 0.16 : 0, t + (on ? 1.4 : 0.5));
      }
    };

    ambientBtn.addEventListener("click", async () => {
      try {
        if (!ctx) build();
        if (ctx.state === "suspended") await ctx.resume();
        setPlaying(!playing);
      } catch (err) {
        showToast("Audio isn't available in this browser.", "fa-volume-xmark");
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden && playing) ctx.suspend();
      else if (!document.hidden && playing) ctx.resume();
    });
  }

  /* ---------- Hero bubble canvas ---------- */
  const canvas = $("#fam-bubbleCanvas");
  if (canvas && canvas.getContext && !reduceMotion) {
    const ctx2d = canvas.getContext("2d");
    let bubbles = [];
    let w = 0;
    let h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let running = false;
    let rafId = null;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(clamp(w / 26, 16, 64));
      bubbles = Array.from({ length: count }, () => spawn(true));
    };

    const spawn = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 20,
      r: 1.2 + Math.random() * 4.2,
      speed: 0.25 + Math.random() * 0.85,
      drift: (Math.random() - 0.5) * 0.5,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.08 + Math.random() * 0.35,
    });

    const draw = () => {
      ctx2d.clearRect(0, 0, w, h);
      for (const b of bubbles) {
        b.y -= b.speed;
        b.phase += 0.01;
        b.x += Math.sin(b.phase) * b.drift;
        if (b.y < -10 || b.x < -20 || b.x > w + 20) {
          const nb = spawn(false);
          Object.assign(b, nb);
        }
        ctx2d.beginPath();
        ctx2d.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx2d.fillStyle = `rgba(190, 245, 255, ${b.alpha})`;
        ctx2d.fill();
        ctx2d.lineWidth = 0.6;
        ctx2d.strokeStyle = `rgba(230, 252, 255, ${b.alpha * 0.8})`;
        ctx2d.stroke();
      }
      rafId = requestAnimationFrame(draw);
    };

    const start = () => {
      if (running) return;
      running = true;
      rafId = requestAnimationFrame(draw);
    };
    const stop = () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    };

    resize();
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(() => resize());
      ro.observe(canvas);
    } else {
      window.addEventListener("resize", resize);
    }

    if ("IntersectionObserver" in window) {
      const vis = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => (e.isIntersecting ? start() : stop()));
        },
        { threshold: 0 }
      );
      vis.observe(canvas);
    } else {
      start();
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    });
  }
})();