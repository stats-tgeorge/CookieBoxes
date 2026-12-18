// 😋 EAT EVERY COOKIE ON EARTH — an incremental (idle) game.
(function () {
  // =============================================================
  //  GAME DATA
  // =============================================================
  const DAY_MS = 4000;              // one in-game day = 4 real seconds
  const SAVE_KEY = "cb_game_v1";

  const WORLDS = [
    { name: "Earth",   icon: "🌍", start: 2.4e13, bake: 6e9,   note: "8 billion people. Uncountable cookie jars." },
    { name: "the Moon", icon: "🌙", start: 5e16,  bake: 2e12,  note: "Turns out it was cookie dough the whole time." },
    { name: "Mars",    icon: "🔴", start: 4e18,  bake: 9e14,  note: "The red planet is… red velvet." },
    { name: "Jupiter", icon: "🪐", start: 2e22,  bake: 5e18,  note: "A gas giant of whipped frosting." },
    { name: "the Sun", icon: "☀️", start: 1e27,  bake: 2e23,  note: "One enormous, very warm snickerdoodle." },
  ];

  const HELPERS = [
    { id: "elf",      icon: "🧝", name: "Hungry Elf",                 eats: 8,     cost: 25,     desc: "Clocked out of the workshop. Clocked into snacks." },
    { id: "reindeer", icon: "🦌", name: "Reindeer Snack Squad",       eats: 55,    cost: 280,    desc: "Dasher dashes. Straight to the cookie tin." },
    { id: "snowman",  icon: "⛄", name: "Big-Mouth Snowman",          eats: 360,   cost: 3200,   desc: "Coal smile, bottomless appetite." },
    { id: "grandma",  icon: "👵", name: "Grandma's Bottomless Belly", eats: 2400,  cost: 38000,  desc: "\"Just one more, sweetie.\" Forever." },
    { id: "ginger",   icon: "🧑‍🎄", name: "Gingerbread Army",           eats: 16000, cost: 450000, desc: "Cannibalism? Let's not think about it." },
    { id: "sleigh",   icon: "🛷", name: "Sleigh Cookie Vacuum",       eats: 1.1e5, cost: 5.5e6,  desc: "Flies over towns. Leaves only crumbs." },
    { id: "bear",     icon: "🐻‍❄️", name: "Polar Bear Milk Dunkers",    eats: 8e5,   cost: 7e7,    desc: "They dunk the whole carton." },
    { id: "chomp",    icon: "🤖", name: "Chomp-o-Tron 3000",          eats: 6e6,   cost: 9e8,    desc: "Santa's R&D department went rogue." },
    { id: "volcano",  icon: "🌋", name: "Reverse Cookie Volcano",     eats: 5e7,   cost: 1.3e10, desc: "Sucks cookies in. Erupts satisfaction." },
    { id: "hole",     icon: "🕳️", name: "North Pole Black Hole",      eats: 4.5e8, cost: 2e11,   desc: "Not even sprinkles escape." },
    { id: "cosmic",   icon: "👾", name: "Cosmic Cookie Monster",      eats: 4.5e9, cost: 3.5e12, desc: "Om nom nom across the galaxy." },
    { id: "multi",    icon: "🌀", name: "Multiverse You",             eats: 5e10,  cost: 6e13,   desc: "Infinite yous. Infinite hunger." },
  ];

  // effect types: self (your appetite ×), all (everything ×), tap (tap ×), helper (one helper ×), speed (day length ×), golden (golden spawn ×)
  const UPGRADES = [
    { id: "pjs",      icon: "🩳", name: "Stretchy Pajama Pants",     cost: 60,     fx: { self: 2 },  desc: "Your appetite ×2.",                      unlock: s => s.totalEaten >= 30 },
    { id: "straw",    icon: "🍬", name: "Candy Cane Straw",          cost: 400,    fx: { tap: 3 },   desc: "Taps eat ×3 and slurp 2% of your daily total.", unlock: s => s.totalEaten >= 200 },
    { id: "milk",     icon: "🥛", name: "Big Glass of Milk",         cost: 1500,   fx: { all: 1.5 }, desc: "Everything eats ×1.5. Classic pairing.", unlock: s => s.totalEaten >= 800 },
    { id: "candle",   icon: "🕯️", name: "Cookie-Scented Candle",     cost: 9000,   fx: { golden: 1.8 }, desc: "Golden Gingerbread shows up more often.", unlock: s => s.totalEaten >= 4000 },
    { id: "stocking", icon: "🧦", name: "Stocking-Stuffer Stomach",  cost: 25000,  fx: { self: 10 }, desc: "Your own appetite ×10.",               unlock: s => s.totalEaten >= 12000 },
    { id: "cocoa",    icon: "☕", name: "Hot Cocoa Turbo",           cost: 120000, fx: { speed: 0.75 }, desc: "Days go by 25% faster. Wheee.",      unlock: s => s.totalEaten >= 60000 },
    { id: "sweater",  icon: "🧶", name: "Elastic Ugly Sweater",      cost: 1.5e6,  fx: { all: 2 },   desc: "Everything eats ×2. Tasteful? No.",     unlock: s => s.totalEaten >= 6e5 },
    { id: "belly",    icon: "🎅", name: "Santa's Belly Transplant",  cost: 4e7,    fx: { all: 2, self: 5 }, desc: "Everything ×2, your appetite ×5 more.", unlock: s => s.totalEaten >= 1.5e7 },
    { id: "fruitcake",icon: "🎂", name: "Fruitcake Repellent",       cost: 8e8,    fx: { all: 2 },   desc: "Bakers stop wasting ovens on fruitcake. ×2 all.", unlock: s => s.totalEaten >= 3e8 },
    { id: "miracle",  icon: "🌟", name: "Christmas Miracle",         cost: 3e10,   fx: { all: 3 },   desc: "Everything ×3. It's a miracle!",        unlock: s => s.totalEaten >= 1e10 },
    { id: "sprinkle", icon: "🎊", name: "Sprinkle Singularity",      cost: 2e12,   fx: { all: 3 },   desc: "Everything ×3 again. Physics is crying.", unlock: s => s.totalEaten >= 6e11 },
  ];
  // Every helper gets two boosts: one when you own 1, another at 15.
  const BOOST_NAMES = {
    elf: ["Elf Elastic Waistbands", "Elf Union Snack Breaks"], reindeer: ["Reindeer Antacids", "Rudolph's Nose-Guided Snacking"],
    snowman: ["Carrot-Nose Dip", "Blizzard Belly"], grandma: ["Grandma's Secret Recipe", "Bingo-Night Buffet"],
    ginger: ["Gumdrop Armor", "Royal Icing Reinforcements"], sleigh: ["Turbo Sleigh Bags", "Hyperdrive Jingle Bells"],
    bear: ["Bigger Mugs", "Arctic Milk Pipeline"], chomp: ["Chomp-o-Tron Overclock", "Chomp-o-Tron 4000"],
    volcano: ["Molten Milk Core", "Magma Marshmallows"], hole: ["Event Horizon Napkins", "Wormhole Cookie Jar"],
    cosmic: ["Galaxy-Sized Bib", "Nebula Napkins"], multi: ["Interdimensional Plates", "Infinite Milk Theory"],
  };
  HELPERS.forEach(h => {
    [[1, 10, 3], [15, 120, 3]].forEach(([need, costMul, mult], tier) => {
      UPGRADES.push({
        id: `boost-${h.id}-${tier}`, icon: h.icon, name: BOOST_NAMES[h.id][tier], cost: h.cost * costMul,
        fx: { helper: [h.id, mult] }, desc: `${h.name}s eat ×${mult}.`, unlock: s => (s.helpers[h.id] || 0) >= need,
      });
    });
  });
  UPGRADES.sort((a, b) => a.cost - b.cost);

  const TITLES = [
    [0, "Cookie Nibbler"], [500, "Snack Apprentice"], [1e4, "Crumb Collector"], [2e5, "Gingerbread Gobbler"],
    [5e6, "Sugar Plum Glutton"], [1e8, "Jolly Jaw of the North"], [5e9, "Continental Cruncher"],
    [2e11, "Planetary Muncher"], [5e12, "Cookie Apocalypse"], [1e15, "Cosmic Cookie Monster"], [1e18, "Devourer of Worlds"],
  ];

  const TROPHIES = [
    { id: "first",   icon: "🍪", name: "First Bite",          desc: "Eat your first cookie.",            test: s => s.totalEaten >= 1 },
    { id: "k",       icon: "🥉", name: "Dozen Dozens",        desc: "Eat 1,000 cookies.",                 test: s => s.totalEaten >= 1e3 },
    { id: "m",       icon: "🥈", name: "Millionaire Muncher", desc: "Eat 1 million cookies.",             test: s => s.totalEaten >= 1e6 },
    { id: "b",       icon: "🥇", name: "Billion Bites",       desc: "Eat 1 billion cookies.",             test: s => s.totalEaten >= 1e9 },
    { id: "t",       icon: "💎", name: "Trillionaire Tummy",  desc: "Eat 1 trillion cookies.",            test: s => s.totalEaten >= 1e12 },
    { id: "taps",    icon: "👆", name: "Tap Dancer",          desc: "Tap the cookie 500 times.",          test: s => s.taps >= 500 },
    { id: "golden",  icon: "✨", name: "Run Run As Fast…",    desc: "Catch a Golden Gingerbread.",        test: s => s.golden >= 1 },
    { id: "golden10",icon: "🏃", name: "…As You Can",         desc: "Catch 10 Golden Gingerbreads.",      test: s => s.golden >= 10 },
    { id: "elves",   icon: "🧝", name: "Elf Overtime",        desc: "Own 25 Hungry Elves.",               test: s => (s.helpers.elf || 0) >= 25 },
    { id: "d100",    icon: "📅", name: "100 Days of Cookies", desc: "Reach day 100.",                     test: s => s.day >= 100 },
    { id: "d365",    icon: "🎆", name: "A Whole Year",        desc: "Reach day 365.",                     test: s => s.day >= 365 },
    { id: "pct1",    icon: "📉", name: "Making a Dent",       desc: "Eat 1% of the world's cookies.",     test: s => pctEaten(s) >= 1 },
    { id: "pct50",   icon: "🌗", name: "Half-Baked Plan",     desc: "Get the world to half its cookies.", test: s => pctEaten(s) >= 50 },
    { id: "earth",   icon: "🌍", name: "Earth Cleared",       desc: "Eat every cookie on Earth.",         test: s => s.world >= 1 },
    { id: "moon",    icon: "🌙", name: "Moon Muncher",        desc: "Eat the Moon.",                      test: s => s.world >= 2 },
  ];

  const NEWS = [
    "Breaking: Bakers report record holiday output. \"We'll never run out,\" says baker, nervously.",
    "Santa denies rumors that cookies are disappearing faster this year.",
    "Mrs. Claus hides emergency snickerdoodles in the sleigh garage.",
    "Local milk prices skyrocket. Economists baffled.",
    "Survey: 9 out of 10 dentists are \"concerned about one specific person.\"",
    "Rudolph files complaint: \"Someone ate my carrot AND my cookie.\"",
    "Elves form union. Demand cookies be locked in a vault.",
    "Scientists confirm: the crumbs are visible from space.",
    "Grandma's group chat in uproar after cookie jar found empty again.",
    "Cookie Monster issues statement: \"Me impressed. Also me scared.\"",
    "Gingerbread houses now being built with locks.",
    "Weather report: 80% chance of powdered sugar flurries.",
    "Frosty the Snowman spotted asking for a cookie-free diet plan.",
    "North Pole declares National Emergency Bake Day.",
  ];
  const EVENTS = [
    { w: 3, text: "🎄 Grandma Bake-Off! The world baked a huge extra batch.", fx: s => { s.remaining += bakeToday(s) * 3; } },
    { w: 3, text: "🛷 Santa's sleigh spilled cookies into the ocean. Soggy. Gone. (Fewer to eat!)", fx: s => { s.remaining = Math.max(1, s.remaining - baseRate(s) * 2); } },
    { w: 3, text: "🤩 SUGAR RUSH! You eat ×3 for the next 3 days!", fx: s => { s.buffs.push({ mult: 3, days: 3, label: "Sugar rush" }); } },
    { w: 1, text: "🤢 Tummy ache. You eat half as much today. Worth it.", fx: s => { s.buffs.push({ mult: 0.5, days: 1, label: "Tummy ache" }); } },
    { w: 2, text: "🎁 A secret Santa left you a pile of crumbs!", fx: s => { const g = Math.max(20, totalRate(s) * 2); s.crumbs += g; s.totalEaten += g; } },
    { w: 2, text: "🏭 A new cookie factory opened. Bakers are baking extra this week.", fx: s => { s.remaining += bakeToday(s) * 2; } },
    { w: 2, text: "❄️ Blizzard! Bakers stayed home. No new cookies today.", fx: s => { s.noBake = true; } },
  ];

  // =============================================================
  //  CORE MATH (no DOM here)
  // =============================================================
  function freshState(name, world = 0, moonBonus = 0) {
    const W = WORLDS[Math.min(world, WORLDS.length - 1)];
    return {
      v: 1, name, world, moonBonus, day: 1, dayT: 0, crumbs: 0, totalEaten: 0, lifetime: 0,
      remaining: W.start, start: W.start, helpers: {}, upgrades: [], trophies: [], buffs: [],
      taps: 0, golden: 0, frenzy: null, wonDays: [], started: Date.now(), lastSeen: Date.now(), cookieId: pickCookieId(),
    };
  }
  // Each game (and each new world) is played with one of this year's menu cookies.
  function pickCookieId(not) {
    const list = (typeof window !== "undefined" && window.COOKIE_CONFIG && window.COOKIE_CONFIG.cookies) || [];
    const pool = list.filter(c => c.id !== not);
    const pick = (pool.length ? pool : list)[Math.floor(Math.random() * (pool.length || list.length))];
    return pick ? pick.id : null;
  }
  function fxProduct(s, key) {
    return s.upgrades.reduce((m, id) => {
      const u = UPGRADES.find(x => x.id === id);
      return m * (u && u.fx[key] ? u.fx[key] : 1);
    }, 1);
  }
  function helperMult(s, hid) {
    return s.upgrades.reduce((m, id) => {
      const u = UPGRADES.find(x => x.id === id);
      return u && u.fx.helper && u.fx.helper[0] === hid ? m * u.fx.helper[1] : m;
    }, 1);
  }
  const stretch = s => Math.floor((s.day - 1) / 3);             // +1 appetite every 3 days
  const selfRate = s => (10 + stretch(s)) * fxProduct(s, "self");
  function buffMult(s) {
    let m = s.buffs.reduce((a, b) => a * b.mult, 1);
    if (s.frenzy && s.frenzy.until > Date.now()) m *= s.frenzy.mult;
    return m;
  }
  const globalMult = s => fxProduct(s, "all") * (1 + s.moonBonus);
  function helpersRate(s) {
    return HELPERS.reduce((sum, h) => sum + (s.helpers[h.id] || 0) * h.eats * helperMult(s, h.id), 0);
  }
  const baseRate = s => (selfRate(s) + helpersRate(s)) * globalMult(s);   // cookies per day, before buffs
  const totalRate = s => baseRate(s) * buffMult(s);
  const tapValue = s => Math.max(1, fxProduct(s, "tap") + (s.upgrades.includes("straw") ? totalRate(s) * 0.02 : 0)) * (s.frenzy && s.frenzy.until > Date.now() ? s.frenzy.mult : 1);
  const dayLength = s => DAY_MS * fxProduct(s, "speed");
  const helperCost = (s, h) => Math.ceil(h.cost * Math.pow(1.15, s.helpers[h.id] || 0));
  const worldOf = s => WORLDS[Math.min(s.world, WORLDS.length - 1)];
  // Bakers bake more as the days go on, but never quite as fast as you eat (so the cookie always slowly empties).
  function bakeToday(s) { return Math.min(worldOf(s).bake * (1 + s.day / 150), baseRate(s) * 0.6); }
  function pctEaten(s) { return Math.max(0, Math.min(100, (1 - s.remaining / s.start) * 100)); }
  function titleOf(s) {
    const t = s.lifetime + s.totalEaten;
    let title = TITLES[0][1];
    for (const [n, name] of TITLES) if (t >= n) title = name;
    return title;
  }

  function eat(s, n) {
    n = Math.min(n, s.remaining);
    s.remaining -= n; s.crumbs += n; s.totalEaten += n;
    return n;
  }

  // Called once at the end of every in-game day. Returns a news string (or null).
  function endOfDay(s, rnd = Math.random) {
    s.day++;
    s.buffs = s.buffs.map(b => ({ ...b, days: b.days - 1 })).filter(b => b.days > 0);
    let news = null;
    if (s.day % 3 === 1) news = `📈 Day ${s.day}: Your stomach stretched! You can now eat ${fmt(10 + stretch(s))} on your own.`;
    if (rnd() < 0.09) {
      const total = EVENTS.reduce((a, e) => a + e.w, 0);
      let r = rnd() * total;
      const ev = EVENTS.find(e => (r -= e.w) < 0) || EVENTS[0];
      ev.fx(s); news = ev.text;
    }
    if (!s.noBake && s.remaining > 0) s.remaining += bakeToday(s) * (0.4 + rnd() * 1.2);   // bakers keep baking, randomly
    s.noBake = false;
    return news;
  }

  function fmt(n) {
    n = Math.floor(n);
    if (n < 1e4) return n.toLocaleString();
    const units = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];
    let i = 0;
    while (n >= 1000 && i < units.length - 1) { n /= 1000; i++; }
    return (n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2)) + units[i];
  }
  function fmtLong(n) {
    n = Math.floor(n);
    if (n < 1e15) return n.toLocaleString();
    return fmt(n);
  }

  const Core = { WORLDS, HELPERS, UPGRADES, TROPHIES, freshState, totalRate, baseRate, helperCost, endOfDay, eat, pctEaten, titleOf, tapValue, dayLength, fmt, bakeToday };
  if (typeof window !== "undefined") window.CookieGameCore = Core;
  if (typeof document === "undefined" || !document.getElementById("page-game")) return;

  // =============================================================
  //  UI
  // =============================================================
  const { $, $$, esc } = CB;
  let s = null, shopTab = "helpers", lastFrame = 0, lastSaveRemote = 0, goldenTimer = null, newsIdx = 0, lastShopSig = "";

  function load() {
    try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch { return null; }
  }
  function save() { if (s) { s.lastSeen = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } }

  function pushRemote(force) {
    if (!s || (!force && Date.now() - lastSaveRemote < 30000)) return;
    lastSaveRemote = Date.now();
    CookieAPI.saveGame({
      name: s.name, day: s.day, eaten: Math.floor(s.totalEaten + s.lifetime), pct: +pctEaten(s).toFixed(3),
      world: s.world, worldName: worldOf(s).name, title: titleOf(s), wins: s.world,
    }).then(loadPlayers).catch(() => {});
  }

  async function loadPlayers() {
    try {
      const res = await CookieAPI.getPlayers();
      const list = (res.players || []).slice().sort((a, b) => (b.world - a.world) || (b.pct - a.pct) || (b.eaten - a.eaten));
      const el = $("#players");
      if (!list.length) { el.innerHTML = `<li><span class="p-rank">🎅</span><span>No one yet. You could be the first legend!</span></li>`; return; }
      el.innerHTML = list.slice(0, 50).map((p, i) => {
        const w = WORLDS[Math.min(+p.world || 0, WORLDS.length - 1)];
        const ago = p.updated ? timeAgo(new Date(p.updated)) : "";
        return `<li class="${p.playerId === CookieAPI.deviceId ? "me" : ""}">
          <span class="p-rank">${i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</span>
          <div><div class="p-name">${esc(p.name || "Anonymous Elf")}</div>
          <div class="p-meta">${esc(p.title || "")} · Day ${fmt(+p.day || 1)} · ${fmt(+p.eaten || 0)} eaten</div>
          <div class="p-meta">${w.icon} ${(+p.pct || 0).toFixed(1)}% of ${esc(w.name)} eaten${ago ? " · " + ago : ""}</div>
          <div class="p-bar"><i style="width:${Math.min(100, +p.pct || 0)}%"></i></div></div>
        </li>`;
      }).join("");
    } catch { /* offline, keep last list */ }
  }
  function timeAgo(d) {
    const m = Math.round((Date.now() - d) / 60000);
    if (m < 2) return "playing now";
    if (m < 60) return m + "m ago";
    if (m < 1440) return Math.round(m / 60) + "h ago";
    return Math.round(m / 1440) + "d ago";
  }

  // ---- giant cookie pie ----
  let drawnCookie = null;
  function drawCookie() {
    let c = CB.cookieById(s.cookieId);
    if (!c) { s.cookieId = pickCookieId(); c = CB.cookieById(s.cookieId); }
    const kind = CookieArt.artFor(c);
    if (drawnCookie === kind + s.cookieId) return;
    drawnCookie = kind + s.cookieId;
    $("#big-cookie-svg").innerHTML = `<defs><mask id="cookie-mask" maskUnits="userSpaceOnUse" x="-20" y="-20" width="240" height="240">${CookieArt.shape(kind, "#fff")}</mask></defs>
      <g class="cookie-art animated" style="overflow:visible"><g class="cookie-body">${CookieArt.body(kind)}
      <path id="eaten-wedge" d="" fill="#fbf3e2" opacity=".93" mask="url(#cookie-mask)"/></g></g>`;
    $("#big-cookie-svg").classList.add("cookie-art", "animated");
    $("#g-cookie-name").textContent = c ? `Today's cookie: ${c.name}` : "";
    $("#big-cookie").setAttribute("aria-label", `Eat a ${c ? c.name : "cookie"}`);
  }

  function wedgePath(frac) {
    if (frac <= 0) return "";
    if (frac >= 0.9999) return "M-20,-20 H220 V220 H-20 Z";
    const a = frac * Math.PI * 2, r = 150;
    const x = 100 + r * Math.sin(a), y = 100 - r * Math.cos(a);
    return `M100,100 L100,${100 - r} A${r},${r} 0 ${frac > 0.5 ? 1 : 0},1 ${x.toFixed(2)},${y.toFixed(2)} Z`;
  }

  function news(text) {
    const el = $("#g-news");
    el.textContent = text;
    el.style.animation = "none"; void el.offsetWidth; el.style.animation = "";
  }

  function floater(text, x, y) {
    const f = document.createElement("span");
    f.className = "floater"; f.textContent = text;
    f.style.left = x + "px"; f.style.top = y + "px";
    $("#float-layer").appendChild(f);
    setTimeout(() => f.remove(), 1000);
  }

  function crumbs(x, y) {
    const layer = $("#float-layer"), colors = ["#c98a45", "#8a5428", "#e8b874", "#fff3d6"];
    for (let i = 0; i < 6; i++) {
      const c = document.createElement("span");
      c.className = "crumb";
      c.style.left = x + "px"; c.style.top = y + "px"; c.style.background = colors[i % 4];
      c.style.setProperty("--dx", (Math.random() * 90 - 45) + "px");
      c.style.setProperty("--dy", (Math.random() * 60 + 20) + "px");
      layer.appendChild(c);
      setTimeout(() => c.remove(), 700);
    }
  }

  function render() {
    const W = worldOf(s);
    $("#g-day").textContent = fmt(s.day);
    $("#g-crumbs").textContent = fmt(s.crumbs);
    $("#g-wallet").textContent = fmtLong(s.crumbs);
    $("#g-remaining-m").textContent = fmt(s.remaining);
    $("#g-left-lbl").textContent = `Left on ${W.name.replace(/^the /, "")}`;
    $("#g-rate").textContent = fmt(totalRate(s));
    $("#g-remaining").textContent = fmtLong(s.remaining);
    $(".cookie-count small").textContent = `cookies left on ${W.name}`;
    const pct = pctEaten(s);
    $("#g-pct").textContent = pct <= 0 ? "0%" : pct < 1e-6 ? "<0.000001%" : pct < 1 ? pct.toFixed(Math.ceil(-Math.log10(pct)) + 1) + "%" : pct.toFixed(2) + "%";
    $("#g-pct-txt").textContent = ` of ${W.name}'s cookies eaten ${W.icon}`;
    $("#g-title").textContent = titleOf(s) + (s.buffs.length || (s.frenzy && s.frenzy.until > Date.now()) ? " 🔥" : "");
    drawCookie();
    $("#eaten-wedge").setAttribute("d", wedgePath(pctEaten(s) / 100));
    $("#g-daybar").style.width = (s.dayT / dayLength(s)) * 100 + "%";
    renderShop();
  }

  function renderShop(force) {
    const list = $("#shop-list");
    let items;
    if (shopTab === "helpers") {
      const visible = HELPERS.filter((h, i) => i === 0 || (s.helpers[HELPERS[i - 1].id] || 0) > 0 || s.crumbs >= h.cost * 0.5 || (s.helpers[h.id] || 0) > 0);
      const next = HELPERS[visible.length];
      items = visible.map(h => {
        const c = helperCost(s, h), own = s.helpers[h.id] || 0;
        return { key: h.id, can: s.crumbs >= c, html: `<span class="s-ico">${h.icon}</span><span><span class="s-name">${esc(h.name)}</span><br><span class="s-desc">${esc(h.desc)} Eats ${fmt(h.eats * helperMultUI(h.id))}/day each.</span></span><span class="s-cost">🍪 ${fmt(c)}<span class="s-own">own ${own}</span></span>` };
      });
      if (next) items.push({ key: "locked", can: false, locked: true, html: `<span class="s-ico">❓</span><span><span class="s-name">???</span><br><span class="s-desc">Keep eating to discover…</span></span><span class="s-cost">🍪 ${fmt(next.cost)}</span>` });
    } else if (shopTab === "upgrades") {
      const avail = UPGRADES.filter(u => !s.upgrades.includes(u.id) && u.unlock(s)).slice(0, 12);
      items = avail.map(u => ({ key: u.id, can: s.crumbs >= u.cost, html: `<span class="s-ico">${u.icon}</span><span><span class="s-name">${esc(u.name)}</span><br><span class="s-desc">${esc(u.desc)}</span></span><span class="s-cost">🍪 ${fmt(u.cost)}</span>` }));
      if (!items.length) items.push({ key: "none", can: false, locked: true, html: `<span class="s-ico">🎁</span><span><span class="s-name">Nothing yet</span><br><span class="s-desc">Eat more cookies to unwrap new upgrades.</span></span><span></span>` });
      const owned = s.upgrades.length;
      if (owned) items.push({ key: "owned", can: false, locked: true, html: `<span class="s-ico">✅</span><span><span class="s-name">${owned} upgrade${owned > 1 ? "s" : ""} owned</span></span><span></span>` });
    } else {
      list.innerHTML = TROPHIES.map(t => `<div class="trophy ${s.trophies.includes(t.id) ? "" : "no"}"><span class="s-ico">${t.icon}</span><span><b>${esc(t.name)}</b><small>${esc(t.desc)}</small></span></div>`).join("");
      lastShopSig = "";
      return;
    }
    // only rebuild DOM when something visible changes (keeps taps on buttons reliable)
    const sig = shopTab + items.map(i => i.key + i.can + i.html.length).join("|") + Object.values(s.helpers).join(",");
    if (!force && sig === lastShopSig) return;
    lastShopSig = sig;
    list.innerHTML = items.map(i => `<button class="shop-item ${i.can ? "affordable" : ""} ${i.locked ? "locked" : ""}" data-key="${i.key}" ${i.can ? "" : "disabled"}>${i.html}</button>`).join("");
  }
  const helperMultUI = hid => s.upgrades.reduce((m, id) => { const u = UPGRADES.find(x => x.id === id); return u && u.fx.helper && u.fx.helper[0] === hid ? m * u.fx.helper[1] : m; }, 1) * fxProduct(s, "all") * (1 + s.moonBonus);

  function checkTrophies() {
    TROPHIES.forEach(t => {
      if (!s.trophies.includes(t.id) && t.test(s)) { s.trophies.push(t.id); news(`🏆 Trophy unlocked: ${t.icon} ${t.name}!`); }
    });
  }

  function frame(now) {
    if (!s || s.paused) { lastFrame = now; requestAnimationFrame(frame); return; }
    const dt = Math.min(1000, now - (lastFrame || now));
    lastFrame = now;
    if (CB.current === "game") {
      eat(s, totalRate(s) * dt / dayLength(s));
      s.dayT += dt;
      if (s.dayT >= dayLength(s)) {
        s.dayT = 0;
        const n = endOfDay(s);
        if (n) news(n);
        else if (s.day % 5 === 0) news(NEWS[newsIdx++ % NEWS.length]);
        checkTrophies();
        save();
        pushRemote();
      }
      if (s.remaining <= 0.5) win();
      render();
    }
    requestAnimationFrame(frame);
  }

  function win() {
    s.paused = true;
    s.remaining = 0;
    checkTrophies();
    const W = worldOf(s), nextW = WORLDS[s.world + 1];
    pushRemote(true);
    const o = document.createElement("div");
    o.className = "overlay";
    o.innerHTML = `<div class="card"><div class="big">${W.icon}🎉</div><h2>You ate every cookie on ${esc(W.name)}!</h2>
      <p>It took <b>${fmt(s.day)} days</b> and <b>${fmt(s.totalEaten)}</b> cookies. The bakers have retired. Milk is sold out worldwide.</p>
      ${nextW ? `<p><b>…but wait.</b> ${esc(nextW.note)}</p><button class="btn btn-big" id="go-next">Onward to ${esc(nextW.name)} ${nextW.icon}</button>`
              : `<p>There is nothing left in the universe to eat. You are the Cookie Legend. 👑</p><button class="btn btn-big" id="go-next">Start a whole new universe</button>`}
    </div>`;
    document.body.appendChild(o);
    $("#go-next", o).onclick = () => {
      const nextWorld = nextW ? s.world + 1 : 0;
      const keep = { lifetime: s.lifetime + s.totalEaten, trophies: s.trophies, golden: s.golden, taps: s.taps };
      const lastCookie = s.cookieId;
      s = Object.assign(freshState(s.name, nextWorld, nextWorld * 1.5), keep);
      s.cookieId = pickCookieId(lastCookie);
      // every world you clear gives a permanent bonus ("Moon Milk")
      news(`🚀 Welcome to ${worldOf(s).name}! Your legendary appetite gives you a permanent ×${(1 + s.moonBonus).toFixed(1)} bonus.`);
      o.remove(); save(); pushRemote(true); renderShop(true);
    };
  }

  // ---- golden gingerbread ----
  function scheduleGolden() {
    clearTimeout(goldenTimer);
    const base = (45 + Math.random() * 75) * 1000 / (s ? fxProduct(s, "golden") : 1);
    goldenTimer = setTimeout(spawnGolden, base);
  }
  function spawnGolden() {
    if (!s || CB.current !== "game" || document.hidden || s.paused) return scheduleGolden();
    const g = $("#golden-ginger");
    g.textContent = "🧑‍🎄";
    g.style.left = (10 + Math.random() * (innerWidth - 100)) + "px";
    g.style.top = (90 + Math.random() * (innerHeight - 260)) + "px";
    g.hidden = false;
    g.style.animation = "none"; void g.offsetWidth; g.style.animation = "";
    clearTimeout(g._t);
    g._t = setTimeout(() => { g.hidden = true; scheduleGolden(); }, 7000);
  }
  $("#golden-ginger").addEventListener("click", e => {
    const g = e.currentTarget;
    g.hidden = true; clearTimeout(g._t);
    s.golden++;
    const roll = Math.random();
    if (roll < 0.45) { s.frenzy = { mult: 7, until: Date.now() + 15000 }; news("✨ COOKIE FRENZY! Everything eats ×7 for 15 seconds!"); }
    else if (roll < 0.85) { const bonus = Math.max(77, totalRate(s) * 4); eat(s, bonus); news(`✨ Lucky gingerbread! You found ${fmt(bonus)} cookies in its pocket.`); }
    else { s.buffs.push({ mult: 2, days: 10, label: "Milk flood" }); news("✨ MILK FLOOD! Everything eats ×2 for 10 days!"); }
    checkTrophies(); scheduleGolden();
  });

  // ---- input ----
  $("#big-cookie").addEventListener("click", e => {
    if (!s || s.paused) return;
    const v = eat(s, tapValue(s));
    s.taps++;
    const r = e.currentTarget.getBoundingClientRect(), wrap = $(".big-cookie-wrap").getBoundingClientRect();
    const x = (e.clientX || r.left + r.width / 2) - wrap.left - 10 + (Math.random() * 30 - 15);
    const y = (e.clientY || r.top + r.height / 2) - wrap.top - 20;
    floater("+" + fmt(v), x, y);
    crumbs(x + 10, y + 20);
    const b = e.currentTarget;
    b.classList.remove("crunch"); void b.offsetWidth; b.classList.add("crunch");
    if (s.taps % 50 === 0) checkTrophies();
  });

  $("#shop-list").addEventListener("click", e => {
    const btn = e.target.closest(".shop-item");
    if (!btn || btn.disabled) return;
    const key = btn.dataset.key;
    const h = HELPERS.find(x => x.id === key);
    if (h) {
      const c = helperCost(s, h);
      if (s.crumbs < c) return;
      s.crumbs -= c; s.helpers[h.id] = (s.helpers[h.id] || 0) + 1;
      if (s.helpers[h.id] === 1) news(`${h.icon} A ${h.name} joined your Cookie Crew!`);
    }
    const u = UPGRADES.find(x => x.id === key);
    if (u && !s.upgrades.includes(u.id) && s.crumbs >= u.cost) {
      s.crumbs -= u.cost; s.upgrades.push(u.id); news(`${u.icon} Upgrade: ${u.name}! ${u.desc}`);
    }
    const w = $(".wallet"); w.classList.remove("bump"); void w.offsetWidth; w.classList.add("bump");
    checkTrophies(); save(); render(); renderShop(true);
  });

  $$(".shop-tabs button").forEach(b => b.addEventListener("click", () => {
    shopTab = b.dataset.shop;
    $$(".shop-tabs button").forEach(x => x.classList.toggle("on", x === b));
    renderShop(true);
  }));

  function startGame(state, isNew) {
    s = state;
    $("#game-start").hidden = true;
    $("#game-play").hidden = false;
    if (!isNew) {
      // offline progress: half speed, up to 2 hours away
      const away = Math.min(2 * 3600e3, Date.now() - (s.lastSeen || Date.now()));
      const days = Math.floor(away / dayLength(s) * 0.5);
      if (days >= 3 && s.remaining > 0) {
        const before = s.totalEaten;
        for (let i = 0; i < days && s.remaining > 0; i++) { eat(s, totalRate(s)); endOfDay(s); }
        news(`💤 While you were away (${days} days), your crew ate ${fmt(s.totalEaten - before)} cookies!`);
      } else news(`👋 Welcome back, ${s.name}! The cookies missed you. (Not really.)`);
    } else news(`🍪 ${s.name} has vowed to eat every cookie on Earth. Tap the cookie to start!`);
    save(); render(); renderShop(true); pushRemote(true); scheduleGolden();
  }

  $("#game-begin").addEventListener("click", () => {
    const name = $("#player-name").value.trim().slice(0, 24) || "Anonymous Elf";
    startGame(freshState(name), true);
  });
  $("#player-name").addEventListener("keydown", e => { if (e.key === "Enter") $("#game-begin").click(); });
  $("#game-reset").addEventListener("click", () => {
    if (!s) return;
    if (!$("#game-reset").dataset.armed) {
      $("#game-reset").dataset.armed = "1"; $("#game-reset").textContent = "Tap again to really start over";
      setTimeout(() => { delete $("#game-reset").dataset.armed; $("#game-reset").textContent = "Start over"; }, 4000);
      return;
    }
    delete $("#game-reset").dataset.armed; $("#game-reset").textContent = "Start over";
    localStorage.removeItem(SAVE_KEY);
    $("#player-name").value = s.name;
    s = null;
    $("#game-start").hidden = false; $("#game-play").hidden = true;
  });

  $("#game-save").addEventListener("click", () => {
    if (!s) return;
    save(); pushRemote(true);
    const t = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    $("#game-save").textContent = "✅ Saved!";
    $("#save-note").textContent = `Saved at ${t}. It also saves itself as you play.`;
    setTimeout(() => ($("#game-save").textContent = "💾 Save game"), 2000);
  });

  addEventListener("visibilitychange", () => { if (document.hidden) save(); else if (s) s.lastSeen = Date.now(); });
  addEventListener("pagehide", save);

  CB.game = { get state() { return s; }, set state(v) { s = v; } }; // handy for testing in the console
  CB.onPage.game = () => { loadPlayers(); if (s) { renderShop(true); scheduleGolden(); } };
  const saved = load();
  if (saved && saved.v === 1) startGame(saved, false);
  setInterval(() => { if (CB.current === "game") loadPlayers(); }, 45000);
  requestAnimationFrame(frame);
})();
