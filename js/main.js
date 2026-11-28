/* =============================================================
   The Final Detail — shared script (loaded on every page)
   Theme · background music · navigation · scroll effects ·
   toasts & modal · petal confetti · "Find the bows" game
   ============================================================= */
"use strict";

const FD = (() => {
  /* ---------- Safe storage (works even if storage is blocked) ---------- */
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
    },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ } }
  };

  /* ---------- Theme (light / candlelight) ---------- */
  const THEME_KEY = "finalDetailTheme";
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.textContent = theme === "dark" ? "☀️" : "🕯️";
      btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to candlelight mode");
      btn.setAttribute("aria-pressed", String(theme === "dark"));
    }
  }
  let theme = "light";
  try { theme = localStorage.getItem(THEME_KEY) || "light"; } catch (e) { /* ignore */ }
  applyTheme(theme);

  /* ---------- Toasts ---------- */
  function toast(title, text = "", icon = "✨") {
    let zone = document.getElementById("toasts");
    if (!zone) { zone = document.createElement("div"); zone.id = "toasts"; zone.setAttribute("aria-live", "polite"); document.body.append(zone); }
    const t = document.createElement("div");
    t.className = "toast";
    const ico = icon.endsWith(".svg") ? `<img src="${icon}" alt="">` : `<span class="ico" aria-hidden="true">${icon}</span>`;
    t.innerHTML = `${ico}<div><b></b><small></small></div>`;
    t.querySelector("b").textContent = title;
    t.querySelector("small").textContent = text;
    zone.append(t);
    setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 400); }, 3600);
  }

  /* ---------- Modal (built in the page, no browser pop-ups) ---------- */
  function modal({ img = "", title = "", html = "", actions = [{ label: "Lovely!" }] }) {
    return new Promise((resolve) => {
      const bg = document.createElement("div");
      bg.className = "modal-bg";
      bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        ${img ? `<img src="${img}" alt="">` : ""}<h2 id="modal-title"></h2><div class="modal-body">${html}</div><div class="actions"></div></div>`;
      bg.querySelector("h2").textContent = title;
      const close = (v) => { bg.remove(); document.removeEventListener("keydown", onKey); resolve(v); };
      const onKey = (e) => { if (e.key === "Escape") close(null); };
      actions.forEach((a, i) => {
        const b = a.href ? document.createElement("a") : document.createElement("button");
        b.className = "btn " + (a.cls || "");
        b.textContent = a.label;
        if (a.href) b.href = a.href; else { b.type = "button"; b.addEventListener("click", () => close(a.value ?? i)); }
        bg.querySelector(".actions").append(b);
      });
      bg.addEventListener("click", (e) => { if (e.target === bg) close(null); });
      document.addEventListener("keydown", onKey);
      document.body.append(bg);
      bg.querySelector(".actions > *")?.focus();
    });
  }

  /* ---------- Petal confetti (canvas) ---------- */
  function petals(amount = 120) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let c = document.getElementById("petals");
    if (!c) { c = document.createElement("canvas"); c.id = "petals"; c.setAttribute("aria-hidden", "true"); document.body.append(c); }
    const g = c.getContext("2d");
    c.width = innerWidth; c.height = innerHeight;
    const colors = ["#70181d", "#ff8fab", "#f3dce2", "#c9a15b", "#ffffff", "#c2304a"];
    const ps = Array.from({ length: amount }, () => ({
      x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.6,
      vx: (Math.random() - 0.5) * 1.5, vy: 1.5 + Math.random() * 2.5, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.08,
      s: 6 + Math.random() * 8, sway: Math.random() * 6, col: colors[(Math.random() * colors.length) | 0]
    }));
    let frame = 0;
    (function draw() {
      g.clearRect(0, 0, c.width, c.height);
      ps.forEach((p) => {
        p.y += p.vy; p.x += p.vx + Math.sin((frame + p.sway * 20) / 25) * 0.8; p.r += p.vr;
        g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.col;
        g.beginPath(); g.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, Math.PI * 2); g.fill(); g.restore();
      });
      if (++frame < 260) requestAnimationFrame(draw); else g.clearRect(0, 0, c.width, c.height);
    })();
  }

  /* ---------- Background music ---------- */
  let audio = null;
  function toggleMusic() {
    const btn = document.getElementById("music-toggle");
    if (!audio) {
      audio = new Audio();
      audio.loop = true; audio.volume = 0.35;
      //audio.src = audio.canPlayType("audio/ogg") ? "media/music-box-waltz.ogg" : "media/music-box-waltz.mp3";
      audio.src = "media/music-box-waltz.mp3";
    }
    if (audio.paused) {
      audio.play().then(() => {
        btn.setAttribute("aria-pressed", "true"); btn.textContent = "🎶";
        toast("Music on", "A little music-box waltz to set the mood.", "🎶");
      }).catch(() => toast("Music couldn't start", "Your browser blocked audio playback.", "🔇"));
    } else {
      audio.pause(); btn.setAttribute("aria-pressed", "false"); btn.textContent = "🎵";
    }
  }

  /* ---------- "Find the bows" game ---------- */
  const BOW_PAGES = { home: "Home", services: "Services", decor: "Décor Options", gallery: "Gallery", build: "Build Your Event", contact: "About & Contact" };
  const BOW_KEY = "fdBows";
  const found = () => store.get(BOW_KEY, []);
  const hasDiscount = () => found().length >= Object.keys(BOW_PAGES).length;

  function renderBowChip(bump) {
    const chip = document.getElementById("bow-chip");
    if (!chip) return;
    const n = found().length, total = Object.keys(BOW_PAGES).length;
    chip.querySelector(".n").textContent = `${n}/${total}`;
    chip.setAttribute("aria-label", `Bows found: ${n} of ${total}. Open the bow hunt.`);
    if (bump) { chip.classList.remove("bump"); void chip.offsetWidth; chip.classList.add("bump"); }
  }

  function collectBow(btn) {
    const id = btn.dataset.bow;
    const list = found();
    btn.classList.add("found");
    if (list.includes(id)) return;
    list.push(id);
    store.set(BOW_KEY, list);
    renderBowChip(true);
    sparkleAt(btn);
    const total = Object.keys(BOW_PAGES).length;
    if (list.length === total) {
      petals(180);
      modal({
        img: "images/bow.svg", title: "You found every bow!",
        html: `<p>Every detail matters — and you noticed them all. Enjoy <strong>10% off</strong> your estimate:</p><span class="code">DETAIL10</span><p class="muted">It's applied automatically on Build Your Event.</p>`,
        actions: [{ label: "Use it now", href: "build-event.html" }, { label: "Later", cls: "btn-outline" }]
      });
    } else {
      toast(`Bow ${list.length} of ${total} found!`, "Find them all to unlock 10% off your estimate.", "images/bow.svg");
    }
  }

  function bowHelp() {
    const list = found();
    const rows = Object.entries(BOW_PAGES).map(([k, name]) => `<li>${list.includes(k) ? "🎀" : "○"} ${name}</li>`).join("");
    modal({
      img: "images/bow.svg", title: "The bow hunt",
      html: `<p>A little burgundy bow is hidden on every page. Find all ${Object.keys(BOW_PAGES).length} to unlock <strong>10% off</strong> your event estimate.</p>
             <ul style="list-style:none;padding:0;text-align:left;display:inline-block">${rows}</ul>`,
      actions: [{ label: "Happy hunting" }]
    });
  }

  /* ---------- Small helpers ---------- */
  function sparkleAt(el) {
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2);
  }
  function burst(x, y, n = 10) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "sparkle";
      const a = (Math.PI * 2 * i) / n, d = 30 + Math.random() * 30;
      s.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;background:${i % 2 ? "#ff8fab" : "#c9a15b"}`;
      document.body.append(s);
      setTimeout(() => s.remove(), 700);
    }
  }
  function countTo(el, to, { duration = 900, prefix = "", suffix = "" } = {}) {
    const from = Number(el.dataset.value || 0);
    el.dataset.value = to;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = prefix + Math.round(to).toLocaleString() + suffix; return; }
    const start = performance.now();
    (function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(from + (to - from) * eased).toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }
  const localToday = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in the visitor's time zone

  /* ---------- Curtain intro (home page, once per visit) ---------- */
  function curtain() {
    const el = document.getElementById("curtain");
    if (!el) return;
    let seen = false;
    try { seen = sessionStorage.getItem("fdCurtain") === "1"; } catch (e) { /* ignore */ }
    if (seen || matchMedia("(prefers-reduced-motion: reduce)").matches) { el.remove(); return; }
    el.hidden = false;
    const open = () => {
      el.classList.add("open");
      try { sessionStorage.setItem("fdCurtain", "1"); } catch (e) { /* ignore */ }
      setTimeout(() => el.remove(), 1700);
    };
    el.addEventListener("click", open);
    setTimeout(open, 2200);
  }

  /* ---------- Page setup ---------- */
  function init() {
    curtain();

    // Menu
    const ham = document.querySelector(".hamburger");
    const links = document.getElementById("nav-links");
    ham?.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      ham.setAttribute("aria-expanded", String(open));
      ham.textContent = open ? "✕" : "☰";
    });
    links?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => { links.classList.remove("open"); ham?.setAttribute("aria-expanded", "false"); if (ham) ham.textContent = "☰"; }));

    document.getElementById("theme-toggle")?.addEventListener("click", (e) => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (err) { /* ignore */ }
      sparkleAt(e.currentTarget);
    });
    applyTheme(document.documentElement.dataset.theme);
    document.getElementById("music-toggle")?.addEventListener("click", toggleMusic);

    // Bows
    renderBowChip();
    document.getElementById("bow-chip")?.addEventListener("click", bowHelp);
    document.querySelectorAll(".hidden-bow").forEach((b) => {
      if (found().includes(b.dataset.bow)) b.remove();
      else b.addEventListener("click", () => collectBow(b));
    });

    // Scroll: progress bar, header hide/show, back-to-top
    const bar = document.getElementById("scroll-progress");
    const header = document.querySelector(".site-header");
    const top = document.getElementById("to-top");
    let lastY = scrollY;
    addEventListener("scroll", () => {
      const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
      header?.classList.toggle("scrolled", y > 10);
      header?.classList.toggle("hide", y > lastY && y > 400 && !links?.classList.contains("open"));
      top?.classList.toggle("show", y > 700);
      lastY = y;
    }, { passive: true });
    top?.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

    // Reveal on scroll
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

    // Sparkles on every button press
    document.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".btn")) burst(e.clientX, e.clientY, 8);
    });

    const yr = document.getElementById("year");
    if (yr) yr.textContent = new Date().getFullYear();
  }

  document.addEventListener("DOMContentLoaded", init);

  return { store, toast, modal, petals, burst, sparkleAt, countTo, localToday, hasDiscount };
})();
