// 🎨 Hand-drawn (well, hand-coded) Christmas cookie art.
// Each cookie in config.js picks one with  art: "gingerbread"  (see the list in config.js).
(function () {
  const DOUGH = { sugar: "#f2cf8e", ginger: "#b26a32", choc: "#5a3320", golden: "#e3a85a", tan: "#d9a066", butter: "#f1d39a", dark: "#3e2416" };
  const ICING = "#fffdf6";

  // little helpers ---------------------------------------------------------
  const C = (x, y, r, f, extra = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;
  function wobbleCircle(r, seed, cx = 100, cy = 100) {   // slightly lumpy, homemade edge
    let d = "", n = 28;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = r + Math.sin(a * 5 + seed) * 2.2 + Math.sin(a * 3 + seed * 2) * 1.6;
      d += (i ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(1) + " " + (cy + rr * Math.sin(a)).toFixed(1);
    }
    return d + "Z";
  }
  function starPath(cx, cy, R, r, n = 5) {
    let d = "";
    for (let i = 0; i < n * 2; i++) {
      const rad = i % 2 ? r : R, a = (Math.PI / n) * i - Math.PI / 2;
      d += (i ? "L" : "M") + (cx + rad * Math.cos(a)).toFixed(1) + " " + (cy + rad * Math.sin(a)).toFixed(1);
    }
    return d + "Z";
  }
  function sprinkles(n, seed, area = 70, cx = 100, cy = 100, colors = ["#e0413a", "#2e9e5b", "#f5c542", "#6bb8ff", "#fff"]) {
    let out = "", s = seed;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * area;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      out += `<rect class="tw" style="animation-delay:${(rnd() * 2).toFixed(2)}s" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="9" height="3.4" rx="1.7" fill="${colors[i % colors.length]}" transform="rotate(${(rnd() * 180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }
    return out;
  }
  function dots(n, seed, area, color, rMin, rMax, cx = 100, cy = 100) {
    let out = "", s = seed;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * area;
      out += C((cx + Math.cos(a) * d).toFixed(1), (cy + Math.sin(a) * d).toFixed(1), (rMin + rnd() * (rMax - rMin)).toFixed(1), color);
    }
    return out;
  }
  const round = (seed = 1) => f => `<path d="${wobbleCircle(90, seed)}" fill="${f}" stroke="${f}"/>`;
  const eyes = (x1, x2, y, r = 5) => `<g class="blink" style="transform-origin:100px ${y}px">${C(x1, y, r, "#2b1a10")}${C(x2, y, r, "#2b1a10")}</g>`;

  // shape(f) draws the cookie's silhouette in colour f (also used as the "eaten" mask)
  // decor is everything drawn on top
  const ART = {
    gingerbread: {
      label: "Gingerbread person", dough: DOUGH.ginger,
      shape: f => `<g fill="${f}" stroke="${f}">${C(100, 46, 32, f)}<rect x="18" y="74" width="164" height="36" rx="18"/><rect x="58" y="66" width="84" height="84" rx="26"/>
        <rect x="56" y="118" width="38" height="76" rx="19" transform="rotate(14 75 130)"/><rect x="106" y="118" width="38" height="76" rx="19" transform="rotate(-14 125 130)"/></g>`,
      decor: `${eyes(88, 112, 40, 5)}<path d="M86 56 Q100 68 114 56" stroke="${ICING}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M24 84 q6 8 0 16 M176 84 q-6 8 0 16 M52 180 q8 4 16 0 M132 180 q8 4 16 0" stroke="${ICING}" stroke-width="4" fill="none" stroke-linecap="round"/>
        ${C(100, 90, 7, "#e0413a")}${C(100, 112, 7, "#2e9e5b")}${C(100, 134, 7, "#e0413a")}`,
    },
    tree: {
      label: "Christmas tree", dough: DOUGH.sugar,
      shape: f => `<path d="M100 8 L152 72 L130 72 L174 130 L150 130 L190 182 L10 182 L50 130 L26 130 L70 72 L48 72 Z" fill="${f}" stroke="${f}" stroke-width="10" stroke-linejoin="round"/><rect x="84" y="176" width="32" height="20" rx="4" fill="${f}"/>`,
      decor: `<path d="M100 18 L142 70 L122 70 L164 126 L142 126 L178 176 L22 176 L58 126 L36 126 L78 70 L58 70 Z" fill="#2e9e5b" stroke="#2e9e5b" stroke-width="6" stroke-linejoin="round"/>
        <path d="M70 92 Q100 108 128 88 M58 140 Q100 160 146 134" stroke="${ICING}" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="2 8"/>
        <g class="tw">${C(84, 80, 6, "#e0413a")}${C(120, 112, 6, "#f5c542")}${C(76, 128, 6, "#6bb8ff")}${C(132, 150, 6, "#e0413a")}${C(66, 160, 6, "#f5c542")}${C(104, 140, 6, "#fff")}</g>
        <path d="${starPath(100, 18, 16, 7)}" fill="#f5c542" class="spin"/>`,
    },
    star: {
      label: "Star", dough: DOUGH.butter,
      shape: f => `<path d="${starPath(100, 106, 96, 44)}" fill="${f}" stroke="${f}" stroke-width="12" stroke-linejoin="round"/>`,
      decor: `<path d="${starPath(100, 106, 80, 36)}" fill="#f5c542" stroke="${ICING}" stroke-width="4" stroke-linejoin="round"/>${sprinkles(10, 7, 32, 100, 108, ["#fff", "#e0413a", "#2e9e5b"])}`,
    },
    snowman: {
      label: "Snowman", dough: DOUGH.sugar,
      shape: f => `${C(100, 134, 60, f)}${C(100, 58, 44, f)}`,
      decor: `${C(100, 134, 52, ICING)}${C(100, 58, 37, ICING)}${eyes(88, 112, 50, 4.5)}<path d="M100 60 L128 66 L100 70 Z" fill="#f08a24"/>
        <path d="M64 92 Q100 104 136 92 L138 102 Q100 116 62 102 Z" fill="#e0413a"/><rect x="120" y="96" width="14" height="34" rx="4" fill="#e0413a" transform="rotate(-12 127 100)"/>
        ${C(100, 128, 5, "#2b1a10")}${C(100, 148, 5, "#2b1a10")}${C(100, 168, 5, "#2b1a10")}`,
    },
    candycane: {
      label: "Candy cane", dough: DOUGH.sugar,
      shape: f => `<path d="M76 190 L76 70 A38 38 0 0 1 152 70 L152 92" fill="none" stroke="${f}" stroke-width="44" stroke-linecap="round"/>`,
      decor: `<path d="M76 190 L76 70 A38 38 0 0 1 152 70 L152 92" fill="none" stroke="${ICING}" stroke-width="32" stroke-linecap="round"/>
        <path d="M76 190 L76 70 A38 38 0 0 1 152 70 L152 92" fill="none" stroke="#e0413a" stroke-width="32" stroke-dasharray="14 14" class="march"/>`,
    },
    wreath: {
      label: "Wreath", dough: DOUGH.sugar,
      shape: f => `<path fill-rule="evenodd" d="M10 100 a90 90 0 1 0 180 0 a90 90 0 1 0 -180 0 Z M62 100 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0 Z" fill="${f}"/>`,
      decor: `<path fill-rule="evenodd" d="M18 100 a82 82 0 1 0 164 0 a82 82 0 1 0 -164 0 Z M70 100 a30 30 0 1 1 60 0 a30 30 0 1 1 -60 0 Z" fill="#2e9e5b"/>
        <g class="tw">${[0, 50, 100, 150, 200, 250, 300].map(a => { const r = 56, x = 100 + r * Math.cos(a * Math.PI / 180), y = 100 + r * Math.sin(a * Math.PI / 180); return C(x.toFixed(1), y.toFixed(1), 6, "#e0413a") + C((x + 9).toFixed(1), (y + 3).toFixed(1), 5, "#e0413a"); }).join("")}</g>
        <path d="M100 168 l-26 22 l12 -30 Z M100 168 l26 22 l-12 -30 Z" fill="#e0413a"/>${C(100, 166, 10, "#c62828")}`,
    },
    ornament: {
      label: "Ornament", dough: DOUGH.sugar,
      shape: f => `${C(100, 116, 76, f)}<rect x="80" y="24" width="40" height="28" rx="6" fill="${f}"/>`,
      decor: `${C(100, 116, 68, "#e0413a")}<path d="M34 100 Q100 80 166 100 L168 120 Q100 100 32 120 Z" fill="${ICING}"/><path d="M40 150 Q100 132 160 150" stroke="#f5c542" stroke-width="8" fill="none"/>
        <rect x="84" y="30" width="32" height="20" rx="4" fill="#f5c542"/><g class="tw">${C(70, 140, 4, "#fff")}${C(100, 145, 4, "#fff")}${C(130, 140, 4, "#fff")}</g>`,
    },
    mitten: {
      label: "Mitten", dough: DOUGH.sugar,
      shape: f => `<path d="M52 192 L52 92 Q52 30 102 30 Q148 30 148 88 L148 104 L166 88 Q186 74 192 96 Q194 112 178 126 L148 158 L148 192 Z" fill="${f}" stroke="${f}" stroke-width="6" stroke-linejoin="round"/>`,
      decor: `<path d="M60 160 L60 94 Q60 40 102 40 Q140 40 140 90 L140 110 L166 94 Q180 86 184 100 Q184 110 172 120 L140 152 L140 160 Z" fill="#e0413a"/>
        <rect x="52" y="156" width="96" height="36" rx="10" fill="${ICING}"/>${dots(10, 11, 36, "#fff", 3, 5, 98, 96)}`,
    },
    stocking: {
      label: "Stocking", dough: DOUGH.sugar,
      shape: f => `<path d="M64 14 L140 14 L140 112 Q140 140 168 142 Q196 146 194 172 Q192 196 164 196 L104 196 Q56 196 60 148 L64 112 Z" fill="${f}" stroke="${f}" stroke-width="6" stroke-linejoin="round"/>`,
      decor: `<path d="M70 48 L134 48 L134 114 Q134 146 164 148 Q186 152 186 172 Q184 188 164 188 L106 188 Q64 188 68 148 L70 112 Z" fill="#e0413a"/>
        <rect x="60" y="14" width="84" height="38" rx="10" fill="${ICING}"/><path d="M76 90 L128 90 M76 112 L128 112" stroke="#2e9e5b" stroke-width="6" stroke-dasharray="8 6"/>`,
    },
    bell: {
      label: "Bell", dough: DOUGH.butter,
      shape: f => `<path d="M100 16 Q146 16 150 80 Q152 132 184 160 L16 160 Q48 132 50 80 Q54 16 100 16 Z" fill="${f}" stroke="${f}" stroke-width="10" stroke-linejoin="round"/>${C(100, 176, 18, f)}`,
      decor: `<g class="swing" style="transform-origin:100px 20px"><path d="M100 26 Q138 26 142 82 Q144 128 170 152 L30 152 Q56 128 58 82 Q62 26 100 26 Z" fill="#f5c542"/>
        <path d="M44 134 L156 134" stroke="${ICING}" stroke-width="6" stroke-linecap="round"/>${C(100, 172, 12, "#e0a526")}</g>
        <path d="M80 26 Q100 6 120 26" stroke="#e0413a" stroke-width="8" fill="none" stroke-linecap="round"/>`,
    },
    // ----- round drop cookies -----
    chocchip:  { label: "Chocolate chip", dough: DOUGH.golden, shape: round(1), decor: dots(13, 5, 70, "#4a2a17", 6, 10) },
    crinkle:   { label: "Crinkle", dough: DOUGH.choc, shape: round(2), decor: dots(24, 9, 76, "#fbf7f0", 3, 9) + `<path d="M50 80 l20 10 l-6 18 M120 50 l10 22 l20 -4 M130 130 l-18 10 l4 20 M70 140 l18 -6" stroke="#2b1a10" stroke-width="3" fill="none"/>` },
    snowball:  { label: "Snowball", dough: "#f7f1e6", shape: f => `<path d="${wobbleCircle(86, 4)}" fill="${f}" stroke="${f}"/>`, decor: dots(40, 13, 76, "#ffffff", 2, 6) + dots(8, 3, 60, "#e8dcc6", 4, 8) },
    thumbprint:{ label: "Thumbprint", dough: DOUGH.butter, shape: round(3), decor: `${C(100, 100, 38, "#e8c27a")}${C(100, 100, 30, "#c62828")}${C(90, 90, 8, "#ff8a80", 'class="tw"')}` },
    sugar:     { label: "Frosted sugar cookie", dough: DOUGH.sugar, shape: round(5), decor: `<path d="${wobbleCircle(76, 9)}" fill="#ffd1dc"/>` + sprinkles(26, 3, 62) },
    snickerdoodle: { label: "Snickerdoodle", dough: "#e7c08a", shape: round(6), decor: dots(60, 21, 80, "#a8662e", 1.5, 3.5) + `<path d="M60 80 q20 -10 40 4 M110 130 q20 -8 30 6" stroke="#c49058" stroke-width="3" fill="none"/>` },
    peppermint:{ label: "Peppermint", dough: DOUGH.choc, shape: round(7), decor: `<path d="${wobbleCircle(70, 2)}" fill="${ICING}"/>` + dots(18, 31, 60, "#e0413a", 4, 8) + dots(10, 17, 60, "#2e9e5b", 3, 5) },
    pinwheel:  { label: "Pinwheel", dough: DOUGH.sugar, shape: round(8), decor: `<path class="spin" style="transform-origin:100px 100px" d="M100 100 m0 -8 a8 8 0 1 1 0 16 a20 20 0 1 1 0 -40 a32 32 0 1 1 0 64 a44 44 0 1 1 0 -88 a56 56 0 1 1 0 112 a68 68 0 1 1 0 -136" stroke="#e0413a" stroke-width="10" fill="none"/>` },
    shortbread:{ label: "Shortbread", dough: DOUGH.butter, shape: f => `<path d="${starPath(100, 100, 92, 70, 12)}" fill="${f}" stroke="${f}" stroke-width="8" stroke-linejoin="round"/>`, decor: dots(9, 41, 50, "#c99a52", 3, 4) + C(100, 100, 6, "#c99a52") },
    blossom:   { label: "Peanut butter blossom", dough: "#d39a52", shape: round(9), decor: dots(40, 5, 80, "#fff8e6", 1.5, 3) + `<path d="M100 56 Q132 98 128 120 Q100 136 72 120 Q68 98 100 56 Z" fill="#4a2a17"/><path d="M100 56 l0 -18" stroke="#ddd" stroke-width="4"/>` },
    linzer:    { label: "Linzer", dough: DOUGH.butter, shape: round(10), decor: dots(50, 8, 80, "#fffdf6", 1.5, 3.5) + `<path d="M100 132 L66 98 A20 20 0 0 1 100 68 A20 20 0 0 1 134 98 Z" fill="#c62828"/>` },
    molasses:  { label: "Molasses / ginger crackle", dough: "#8a4e24", shape: round(11), decor: dots(50, 6, 80, "#f5ead2", 2, 4) + `<path d="M50 70 l30 16 l-10 24 l24 14 M120 50 l-6 30 l30 10 M140 120 l-24 20 l6 26" stroke="#5c3015" stroke-width="3" fill="none"/>` },
    lemon:     { label: "Lemon", dough: "#f7e08a", shape: round(12), decor: `<path d="${wobbleCircle(74, 3)}" fill="#fff8d0"/>` + dots(16, 7, 60, "#f5c542", 2, 4) },
    oatmeal:   { label: "Oatmeal", dough: "#c98f52", shape: round(13), decor: dots(26, 2, 74, "#e9c98f", 4, 8) + dots(8, 8, 70, "#7a2e3a", 5, 7) },
    spritz:    { label: "Spritz", dough: DOUGH.butter, shape: f => `<path d="${starPath(100, 100, 92, 66, 8)}" fill="${f}" stroke="${f}" stroke-width="18" stroke-linejoin="round"/>`, decor: `<path d="${starPath(100, 100, 50, 34, 8)}" fill="none" stroke="#d9b06a" stroke-width="5" stroke-linejoin="round"/>${C(100, 100, 12, "#e0413a")}` },
    snowflake: { label: "Snowflake", dough: DOUGH.sugar, shape: f => `<path d="${starPath(100, 100, 94, 56, 6)}" fill="${f}" stroke="${f}" stroke-width="18" stroke-linejoin="round"/>`, decor: `<path d="${starPath(100, 100, 82, 50, 6)}" fill="#bfe3ff" stroke="#bfe3ff" stroke-width="10" stroke-linejoin="round"/><g stroke="${ICING}" stroke-width="5" stroke-linecap="round" class="spin" style="transform-origin:100px 100px">${[0, 60, 120].map(a => `<path d="M100 30 L100 170 M88 46 L100 58 L112 46 M88 154 L100 142 L112 154" transform="rotate(${a} 100 100)"/>`).join("")}</g>` },
    brownie:   { label: "Brownie / fudge", dough: DOUGH.dark, shape: f => `<rect x="20" y="20" width="160" height="160" rx="18" fill="${f}"/>`, decor: `<rect x="28" y="28" width="144" height="144" rx="14" fill="#4b2c1a"/><path d="M40 70 q30 -14 60 0 t60 0 M40 120 q30 -14 60 0 t60 0" stroke="#6b4129" stroke-width="5" fill="none"/>` + sprinkles(12, 4, 55) },
    heart:     { label: "Heart", dough: DOUGH.sugar, shape: f => `<path d="M100 184 L26 106 A40 40 0 0 1 100 46 A40 40 0 0 1 174 106 Z" fill="${f}" stroke="${f}" stroke-width="12" stroke-linejoin="round"/>`, decor: `<path d="M100 170 L36 104 A32 32 0 0 1 100 56 A32 32 0 0 1 164 104 Z" fill="#e0413a"/>${dots(10, 4, 30, "#fff", 2, 4, 100, 104)}` },
    // ----- the Georges' 2026 menu specials -----
    gingersnap: { label: "Gingersnap", dough: "#a5602b", shape: round(15),
      decor: `<path d="M44 76 l28 14 l-8 24 l22 12 M118 44 l-4 30 l30 12 l14 -10 M142 118 l-26 18 l8 26 M74 150 l20 -10 l14 16" stroke="#6e3815" stroke-width="3.5" fill="none" stroke-linecap="round"/>` + dots(46, 19, 80, "#fff6e0", 1.6, 3.4) },
    scotcheroo: { label: "Scotcheroo bar", dough: "#d9a24e",
      shape: f => `<rect x="22" y="30" width="156" height="140" rx="16" fill="${f}"/>`,
      decor: `${dots(34, 23, 70, "#f0c47a", 2.5, 5)}<path d="M22 46 Q22 30 38 30 L162 30 Q178 30 178 46 L178 96 Q140 108 100 98 Q60 88 22 100 Z" fill="#6b3a1c"/>
        <path d="M34 50 Q70 64 100 52 T166 54" stroke="#e8a64a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>
        <path d="M40 74 Q80 86 120 72" stroke="#8a5028" stroke-width="4" fill="none"/><ellipse class="tw" cx="70" cy="44" rx="16" ry="4" fill="#fff" opacity=".35"/>` },
    turtle: { label: "Rolo pretzel turtle", dough: "#c9843f",
      shape: f => `<rect x="18" y="18" width="164" height="164" rx="22" fill="${f}"/>`,
      decor: `<g fill="#fbf3e2">${[52, 100, 148].map(x => [52, 100, 148].map(y => `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" rx="6"/>`).join("")).join("")}</g>
        ${dots(14, 4, 80, "#fff", 2, 3.2)}${C(100, 104, 46, "#5a2f15")}<ellipse cx="100" cy="112" rx="50" ry="14" fill="#c9792b" opacity=".85"/>
        <g transform="rotate(-18 100 92)"><ellipse cx="100" cy="92" rx="34" ry="22" fill="#8b4a1f"/><path d="M70 92 Q100 76 130 92 M76 102 Q100 112 124 102 M100 72 L100 112" stroke="#5c2c0f" stroke-width="4" fill="none" stroke-linecap="round"/></g>
        <ellipse class="tw" cx="84" cy="80" rx="8" ry="4" fill="#fff" opacity=".4"/>` },
    pretzelbite: { label: "Pretzel kiss M&M bite", dough: "#c9843f",
      shape: f => `<rect x="18" y="18" width="164" height="164" rx="22" fill="${f}"/>`,
      decor: `<g fill="#fbf3e2">${[52, 100, 148].map(x => [52, 100, 148].map(y => `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" rx="6"/>`).join("")).join("")}</g>
        ${dots(14, 9, 80, "#fff", 2, 3.2)}<path d="${wobbleCircle(52, 6)}" fill="#4a2615"/><path d="${wobbleCircle(40, 2)}" fill="#5c321b"/>
        ${C(100, 100, 27, "#c62828")}${C(100, 100, 27, "none", 'stroke="#8e1b1b" stroke-width="3"')}<text x="100" y="111" font-family="Arial, sans-serif" font-weight="900" font-size="30" text-anchor="middle" fill="#fff">m</text>
        <ellipse class="tw" cx="90" cy="86" rx="9" ry="5" fill="#fff" opacity=".5"/>` },
    chocthumb: { label: "Chocolate thumbprint", dough: "#5a3320", shape: round(16),
      decor: dots(30, 12, 80, "#4a2818", 2, 5) + `${C(100, 100, 40, "#3c1f10")}${C(100, 100, 32, "#2a1408")}<path d="M80 88 Q92 76 108 80" stroke="#7a4a30" stroke-width="5" fill="none" stroke-linecap="round" class="tw"/>` },
    pepbrownie: { label: "Peppermint bark brownie", dough: "#3e2416",
      shape: f => `<rect x="20" y="20" width="160" height="160" rx="14" fill="${f}"/>`,
      decor: `<rect x="20" y="20" width="160" height="70" rx="14" fill="#fffdf6"/><rect x="20" y="76" width="160" height="14" fill="#fffdf6"/>
        <path d="M20 90 Q60 100 100 90 T180 92" stroke="#fffdf6" stroke-width="8" fill="none"/>${sprinkles(18, 8, 40, 100, 52, ["#e0413a", "#fff", "#e0413a", "#2e9e5b"])}
        ${dots(8, 4, 26, "#5c3420", 3, 5, 100, 136)}` },
    cranberry: { label: "Cranberry white chocolate chip", dough: "#e3a85a", shape: round(17),
      decor: dots(10, 27, 70, "#b3122e", 6, 9) + dots(11, 33, 70, "#fffaf0", 6, 9) + dots(4, 3, 60, "#ffffff", 2, 3) },
    crack: { label: "Biscoff Christmas crack", dough: "#c8874a",
      shape: f => `<path d="M14 64 L76 22 L150 30 L190 92 L168 168 L92 186 L30 150 Z" fill="${f}" stroke="${f}" stroke-width="6" stroke-linejoin="round"/>`,
      decor: `<path d="M24 66 L78 30 L146 38 L182 94 L162 160 L92 176 L36 144 Z" fill="#4a2615"/>
        <path d="M40 80 Q70 60 100 82 T160 80 M44 120 Q80 100 110 122 T170 118 M60 150 Q90 136 130 152" stroke="#d99a55" stroke-width="6" fill="none" stroke-linecap="round"/>
        ${sprinkles(16, 5, 56, 104, 104, ["#e0413a", "#2e9e5b", "#fff"])}<ellipse class="tw" cx="80" cy="54" rx="16" ry="5" fill="#fff" opacity=".25" transform="rotate(-20 80 54)"/>` },
    fudge: { label: "Fudge", dough: "#4b2716",
      shape: f => `<path d="M28 40 Q28 24 46 24 L156 26 Q174 26 174 44 L172 158 Q172 176 154 176 L44 174 Q26 174 26 156 Z" fill="${f}"/>`,
      decor: `<path d="M36 44 Q36 32 50 32 L152 34 Q164 34 164 46 L164 152 Q164 166 150 166 L48 164 Q34 164 34 150 Z" fill="#5e321b"/>
        <path d="M50 70 Q100 50 150 72 M48 110 Q100 90 152 112 M52 146 Q100 128 148 148" stroke="#714028" stroke-width="5" fill="none" stroke-linecap="round"/>
        <ellipse class="tw" cx="72" cy="50" rx="22" ry="6" fill="#fff" opacity=".3" transform="rotate(-8 72 50)"/>${sprinkles(8, 13, 50, 100, 110, ["#e0413a", "#2e9e5b", "#fff"])}` },
    round:     { label: "Plain round", dough: DOUGH.golden, shape: round(14), decor: dots(6, 3, 60, "#c4823e", 3, 5) },
  };

  // shadow + dough + decorations
  function body(kind) {
    const a = ART[kind] || ART.round;
    return `<g transform="translate(0 6)" opacity=".2">${a.shape("#000")}</g>${a.shape(a.dough)}${a.decor}`;
  }
  // Full cookie as a standalone <svg>. size: CSS px. anim: add idle animations.
  function svg(kind, { size = 64, anim = false, cls = "" } = {}) {
    const a = ART[kind] || ART.round;
    return `<svg class="cookie-art ${anim ? "animated" : ""} ${cls}" viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true">
      <g class="cookie-body">${body(kind)}</g></svg>`;
  }

  // Pick art for a menu cookie: its own "art" setting, otherwise a guess from its name.
  const GUESS = [
    [/gingersnap/i, "gingersnap"], [/scotcheroo/i, "scotcheroo"], [/turtle|rolo/i, "turtle"], [/pretzel/i, "pretzelbite"],
    [/chocolate thumbprint/i, "chocthumb"], [/bark brownie|peppermint brownie/i, "pepbrownie"], [/cranberry/i, "cranberry"],
    [/crack|bark/i, "crack"], [/fudge/i, "fudge"],
    [/ginger ?bread/i, "gingerbread"], [/tree/i, "tree"], [/snow ?man/i, "snowman"], [/candy ?cane/i, "candycane"], [/wreath/i, "wreath"],
    [/ornament/i, "ornament"], [/mitten/i, "mitten"], [/stocking/i, "stocking"], [/bell/i, "bell"], [/snowflake/i, "snowflake"], [/heart/i, "heart"],
    [/crinkle/i, "crinkle"], [/snowball|russian|wedding|mexican/i, "snowball"], [/thumbprint|jam/i, "thumbprint"], [/snicker/i, "snickerdoodle"],
    [/peppermint|mint/i, "peppermint"], [/pinwheel|swirl/i, "pinwheel"], [/shortbread/i, "shortbread"], [/blossom|peanut|kiss/i, "blossom"],
    [/linzer/i, "linzer"], [/molasses|ginger|spice/i, "molasses"], [/lemon|citrus|orange/i, "lemon"], [/oat/i, "oatmeal"], [/spritz|press/i, "spritz"],
    [/brownie|fudge|bar|blondie|toffee/i, "brownie"], [/star/i, "star"], [/chip|chocolate/i, "chocchip"], [/sugar|cut.?out|frosted|iced/i, "sugar"],
  ];
  function artFor(cookie) {
    if (!cookie) return "round";
    if (cookie.art && ART[cookie.art]) return cookie.art;
    const hit = GUESS.find(([re]) => re.test(cookie.name || ""));
    return hit ? hit[1] : "round";
  }

  window.CookieArt = { artFor, ART, svg, body, shape: (kind, f) => (ART[kind] || ART.round).shape(f), kinds: Object.keys(ART) };
})();
