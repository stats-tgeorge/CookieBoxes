// Top-3 ranked voting.
(function () {
  const C = window.COOKIE_CONFIG;
  const { $, esc } = CB;
  const grid = $("#cookie-grid"), picksEl = $("#vote-picks"), submit = $("#vote-submit"), msg = $("#vote-msg");
  const MEDALS = ["🥇", "🥈", "🥉"];
  let picks = []; // cookie ids in rank order

  const votedKey = "cb_voted_" + C.year;
  const prev = JSON.parse(localStorage.getItem(votedKey) || "null");

  function render() {
    grid.innerHTML = C.cookies.map(c => {
      const r = picks.indexOf(c.id);
      return `<button class="cookie-card ${r >= 0 ? "rank-" + (r + 1) : ""}" data-id="${esc(c.id)}" aria-pressed="${r >= 0}">
        ${r >= 0 ? `<span class="badge">#${r + 1}</span>` : ""}
        <span class="c-art">${CookieArt.svg(CookieArt.artFor(c), { size: 58, anim: r >= 0 })}</span>
        <span class="c-name">${esc(c.name)}</span>
        <span class="c-blurb">${esc(c.blurb || "")}</span>
      </button>`;
    }).join("");
    picksEl.innerHTML = [0, 1, 2].map(i => {
      const c = CB.cookieById(picks[i]);
      return `<div class="pick-slot ${c ? "filled" : ""}"><span class="medal">${MEDALS[i]}</span>${c ? esc(c.name) : `Pick #${i + 1}<br>(${C.points[i]} pts)`}</div>`;
    }).join("");
    submit.disabled = picks.length !== 3;
    submit.textContent = picks.length === 3 ? "Send my vote 🎁" : `Pick ${3 - picks.length} more cookie${picks.length === 2 ? "" : "s"}`;
  }

  grid.addEventListener("click", e => {
    const card = e.target.closest(".cookie-card");
    if (!card) return;
    const id = card.dataset.id;
    if (picks.includes(id)) picks = picks.filter(p => p !== id);
    else if (picks.length < 3) picks.push(id);
    else { msg.className = "form-msg err"; msg.textContent = "You already have 3! Tap one to un-pick it."; return; }
    msg.textContent = "";
    render();
  });

  submit.addEventListener("click", async () => {
    if (picks.length !== 3) return;
    submit.disabled = true; submit.textContent = "Sending to the elves…";
    try {
      const name = $("#voter-name").value.trim().slice(0, 40);
      const res = await CookieAPI.submitVote({ name, first: picks[0], second: picks[1], third: picks[2] });
      if (!res.ok) throw new Error(res.error || "Something went wrong");
      localStorage.setItem(votedKey, JSON.stringify({ picks, name }));
      msg.className = "form-msg ok"; msg.textContent = "🎉 Vote counted! Taking you to the results…";
      setTimeout(() => (location.hash = "#results"), 1200);
    } catch (err) {
      msg.className = "form-msg err"; msg.textContent = "Oh no, the reindeer dropped it. Please try again. (" + err.message + ")";
      render();
    }
  });

  if (prev) {
    picks = prev.picks.filter(id => CB.cookieById(id));
    $("#voter-name").value = prev.name || "";
    const note = document.createElement("p");
    note.className = "already";
    note.textContent = "✅ You've already voted this year! Your picks are below. Changing them and sending again replaces your old vote.";
    picksEl.before(note);
  }
  render();
})();
