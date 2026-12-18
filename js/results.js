// Interactive ranked-vote results chart (5 / 3 / 1 points).
(function () {
  const C = window.COOKIE_CONFIG;
  const { $, $$, esc } = CB;
  // Validated categorical order (red ↔ gold ↔ green keeps red and green apart for colorblind readers)
  const RANK = [
    { label: "🥇 #1 picks", color: "#b3261e" },
    { label: "🥈 #2 picks", color: "#e0a526" },
    { label: "🥉 #3 picks", color: "#1f6f43" },
  ];
  const chart = $("#chart"), tip = $("#chart-tip"), legend = $("#results-legend"), foot = $("#results-foot"), yearSel = $("#results-year");
  let view = "points", rows = [], selected = null, timer = null, totalVoters = 0;

  $$(".pts1").forEach(e => (e.textContent = C.points[0]));
  $$(".pts2").forEach(e => (e.textContent = C.points[1]));
  $$(".pts3").forEach(e => (e.textContent = C.points[2]));

  function tally(votes, year) {
    const map = new Map();
    const ensure = (id, fallback) => {
      if (!id) return null;
      if (!map.has(id)) {
        const c = CB.cookieById(id);
        const art = CookieArt.svg(CookieArt.artFor(c || { name: fallback || id }), { size: 22 });
        map.set(id, { id, name: c ? c.name : (fallback || id), emoji: art, counts: [0, 0, 0] });
      }
      return map.get(id);
    };
    if (Number(year) === Number(C.year)) C.cookies.forEach(c => ensure(c.id));
    votes.forEach(v => {
      [["first", "firstName"], ["second", "secondName"], ["third", "thirdName"]].forEach(([k, nk], i) => {
        const r = ensure(v[k], v[nk]);
        if (r) r.counts[i]++;
      });
    });
    const out = [...map.values()].map(r => ({ ...r, segs: r.counts.map((n, i) => n * C.points[i]), points: r.counts.reduce((s, n, i) => s + n * C.points[i], 0) }));
    out.sort((a, b) => b.points - a.points || b.counts[0] - a.counts[0] || a.name.localeCompare(b.name));
    return out;
  }

  function render() {
    tip.hidden = true;
    chart.after(tip); // park the tip outside the chart before it's rebuilt
    if (!rows.length || totalVoters === 0) {
      legend.innerHTML = "";
      chart.innerHTML = `<div class="chart-empty"><span class="big">🍪</span>No votes yet${rows.length ? " — be the very first!" : " for this year."}<br><a class="btn" style="margin-top:12px" href="#vote">Cast a vote</a></div>`;
      return;
    }
    if (view === "table") {
      legend.innerHTML = "";
      chart.innerHTML = `<table class="res-table"><thead><tr><th>Cookie</th><th>🥇</th><th>🥈</th><th>🥉</th><th>Points</th></tr></thead><tbody>${
        rows.map(r => `<tr><td>${r.emoji} ${esc(r.name)}</td><td>${r.counts[0]}</td><td>${r.counts[1]}</td><td>${r.counts[2]}</td><td><b>${r.points}</b></td></tr>`).join("")
      }</tbody></table>`;
      return;
    }
    const isPts = view === "points";
    const data = isPts ? rows : [...rows].sort((a, b) => b.counts[0] - a.counts[0] || b.points - a.points);
    const val = r => (isPts ? r.points : r.counts[0]);
    const max = Math.max(1, ...data.map(val));
    legend.innerHTML = isPts ? RANK.map(r => `<span><i style="background:${r.color}"></i>${r.label}</span>`).join("") : "";
    chart.innerHTML = data.map((r, idx) => {
      const segs = isPts ? r.segs.map((p, i) => ({ p, c: RANK[i].color })).filter(s => s.p > 0) : (r.counts[0] ? [{ p: r.counts[0], c: RANK[0].color }] : []);
      const w = (val(r) / max) * 82; // leave room for the value label
      return `<div class="bar-row ${selected === r.id ? "sel" : ""}" data-id="${esc(r.id)}" role="button" tabindex="0" aria-label="${esc(r.name)}: ${val(r)} ${isPts ? "points" : "first-place votes"}">
        <div class="bar-label"><span class="rk">${idx + 1}.</span><span class="em">${r.emoji}</span><span>${esc(r.name)}</span></div>
        <div class="bar-track">
          <div class="bar" style="width:${w}%">${segs.map(s => `<span class="seg" style="flex:${s.p} 1 0;background:${s.c}"></span>`).join("")}</div>
          <span class="bar-val">${val(r)}${idx === 0 && val(r) > 0 ? " 👑" : ""}</span>
        </div>
      </div>`;
    }).join("");
    if (selected) showTip(selected);
  }

  function showTip(id) {
    const r = rows.find(x => x.id === id);
    if (!r) return;
    tip.hidden = false;
    const row = [...chart.querySelectorAll(".bar-row")].find(el => el.dataset.id === id);
    if (row) row.after(tip);
    tip.innerHTML = `<b>${r.emoji} ${esc(r.name)}</b> · ${r.points} points
      ${RANK.map((k, i) => `<div class="tip-row"><i style="background:${k.color}"></i>${k.label}: ${r.counts[i]} vote${r.counts[i] === 1 ? "" : "s"} × ${C.points[i]} = <b>${r.segs[i]}</b></div>`).join("")}
      <div class="tip-row">On ${r.counts.reduce((a, b) => a + b, 0)} of ${totalVoters} ballots</div>`;
  }

  chart.addEventListener("click", e => {
    const row = e.target.closest(".bar-row");
    if (!row) return;
    selected = selected === row.dataset.id ? null : row.dataset.id;
    $$(".bar-row", chart).forEach(el => el.classList.toggle("sel", el.dataset.id === selected));
    if (selected) showTip(selected); else tip.hidden = true;
  });
  chart.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.target.click(); } });

  $$(".seg-toggle button").forEach(b => b.addEventListener("click", () => {
    view = b.dataset.view;
    $$(".seg-toggle button").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); });
    render();
  }));

  async function load() {
    const year = yearSel.value || C.year;
    try {
      const res = await CookieAPI.getVotes(year);
      if (!res.ok) throw new Error(res.error || "load failed");
      const years = [...new Set([C.year, ...(res.years || [])].map(Number))].sort((a, b) => b - a);
      if (yearSel.options.length !== years.length) {
        yearSel.innerHTML = years.map(y => `<option ${Number(y) === Number(year) ? "selected" : ""}>${y}</option>`).join("");
      }
      totalVoters = res.votes.length;
      rows = tally(res.votes, year);
      render();
      foot.textContent = `${totalVoters} ballot${totalVoters === 1 ? "" : "s"} · updated ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
    } catch (err) {
      foot.textContent = "Couldn't reach the North Pole servers. Retrying soon…";
    }
  }
  yearSel.addEventListener("change", () => { selected = null; load(); });

  CB.onPage.results = () => {
    load();
    clearInterval(timer);
    timer = setInterval(() => { if (CB.current === "results" && !document.hidden) load(); }, 20000);
  };
})();
