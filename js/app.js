// Shared helpers, page router, and falling snow.
(function () {
  const C = window.COOKIE_CONFIG;

  window.CB = {
    $: (s, el = document) => el.querySelector(s),
    $$: (s, el = document) => Array.from(el.querySelectorAll(s)),
    esc(s) {
      return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    },
    cookieById(id) { return C.cookies.find(c => c.id === id); },
    onPage: {}, // page name -> function called when the page is shown
  };

  // ---- fill in names from config ----
  document.title = C.siteTitle;
  CB.$("#site-title").textContent = C.siteTitle;
  CB.$$(".year").forEach(el => (el.textContent = C.year));
  CB.$$(".baker-name").forEach(el => (el.textContent = C.baker));
  if (CookieAPI.demo) CB.$("#demo-banner").hidden = false;

  // ---- hash router (so a QR code can point straight to #vote) ----
  const PAGES = ["home", "vote", "results", "game", "santa"];
  function show() {
    const name = PAGES.includes(location.hash.slice(1)) ? location.hash.slice(1) : "home";
    PAGES.forEach(p => (CB.$("#page-" + p).hidden = p !== name));
    CB.$$("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === name));
    window.scrollTo({ top: 0 });
    CB.current = name;
    if (CB.onPage[name]) CB.onPage[name]();
  }
  window.addEventListener("hashchange", show);
  document.addEventListener("DOMContentLoaded", show);

  // ---- snow ----
  const canvas = CB.$("#snow");
  const ctx = canvas.getContext("2d");
  let flakes = [];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function resize() {
    canvas.width = innerWidth * devicePixelRatio;
    canvas.height = innerHeight * devicePixelRatio;
    const n = Math.min(120, Math.round(innerWidth / 9));
    flakes = Array.from({ length: n }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      r: (Math.random() * 2.2 + .8) * devicePixelRatio, s: Math.random() * .6 + .3, d: Math.random() * Math.PI * 2,
    }));
  }
  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(255,255,255,.8)";
    for (const f of flakes) {
      f.y += f.s * devicePixelRatio; f.d += .01; f.x += Math.sin(f.d) * .4 * devicePixelRatio;
      if (f.y > canvas.height) { f.y = -5; f.x = Math.random() * canvas.width; }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
    }
    if (!reduce) requestAnimationFrame(tick);
  }
  addEventListener("resize", resize);
  resize(); tick();
})();
