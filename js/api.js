// Talks to the Google Sheet (via Apps Script) or, in demo mode, to localStorage.
(function () {
  const C = window.COOKIE_CONFIG;
  const DEMO = !C.apiUrl;

  function getId(key) {
    let id = localStorage.getItem(key);
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2));
      localStorage.setItem(key, id);
    }
    return id;
  }
  const deviceId = getId("cb_device_id");

  const demoStore = {
    read(k) { try { return JSON.parse(localStorage.getItem("cb_demo_" + k)) || []; } catch { return []; } },
    write(k, v) { localStorage.setItem("cb_demo_" + k, JSON.stringify(v)); },
  };

  async function get(params) {
    const url = C.apiUrl + "?" + new URLSearchParams(params).toString();
    const res = await fetch(url, { method: "GET" });
    if (!res.ok) throw new Error("Network error " + res.status);
    return res.json();
  }

  async function post(body) {
    // text/plain keeps this a "simple" request, which Apps Script accepts without CORS preflight
    const res = await fetch(C.apiUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error("Network error " + res.status);
    return res.json();
  }

  window.CookieAPI = {
    demo: DEMO,
    deviceId,

    // ---- Votes ----
    async submitVote({ name, first, second, third }) {
      const nm = id => (C.cookies.find(c => c.id === id) || {}).name || id;
      const vote = { type: "vote", year: C.year, voterId: deviceId, name, first, second, third,
        firstName: nm(first), secondName: nm(second), thirdName: nm(third) };
      if (DEMO) {
        const votes = demoStore.read("votes").filter(v => !(v.voterId === deviceId && v.year === C.year));
        votes.push({ ...vote, time: new Date().toISOString() });
        demoStore.write("votes", votes);
        return { ok: true };
      }
      return post(vote);
    },

    async getVotes(year) {
      if (DEMO) return { ok: true, votes: demoStore.read("votes").filter(v => Number(v.year) === Number(year)), years: [C.year] };
      return get({ action: "votes", year });
    },

    // ---- Santa letters ----
    async sendLetter({ name, text }) {
      const letter = { type: "letter", year: C.year, senderId: deviceId, name, text };
      if (DEMO) {
        const letters = demoStore.read("letters");
        letters.push({ ...letter, time: new Date().toISOString() });
        demoStore.write("letters", letters);
        return { ok: true, count: letters.length };
      }
      return post(letter);
    },

    // ---- Game leaderboard ----
    async saveGame(state) {
      const row = { type: "game", playerId: deviceId, ...state };
      if (DEMO) {
        const players = demoStore.read("players").filter(p => p.playerId !== deviceId);
        players.push({ ...row, updated: new Date().toISOString() });
        demoStore.write("players", players);
        return { ok: true };
      }
      return post(row);
    },

    async getPlayers() {
      if (DEMO) return { ok: true, players: demoStore.read("players") };
      return get({ action: "players" });
    },
  };
})();
