// ============================================================
//  🍪 COOKIE BOX SETTINGS — this is the only file you need to edit
// ============================================================
window.COOKIE_CONFIG = {
  // Shown in the header and browser tab
  siteTitle: "The Cookie Box",
  baker: "Tyler and Alyx",

  // The voting year. Change this each season — old years stay in the sheet
  // and can still be viewed on the Results page.
  year: 2026,

  // Paste your Google Apps Script "Web app" URL here (see README.md).
  // Leave it empty to run in DEMO MODE (everything saves only on this device).
  apiUrl: "https://script.google.com/macros/s/AKfycbw_7Wewnn_u0giuoY8vyUv-4Qd47588LyV162867Ngh623HVAuVLfbthuk7NY8l5Xf7Cg/exec",

  // This year's cookie menu. "id" must be unique and should never change
  // once people start voting. Emoji + a short blurb make the cards cute.
  cookies: [
    { id: "sugar",       name: "Mini Frosted Sugar Cookies",     emoji: "⛄", blurb: "Soft cut-outs with icing" },
    { id: "ginger", name: "Gingersnaps",        emoji: "🧑‍🎄", blurb: "Alyx's Specialty" },
    { id: "choc-chip",   name: "Brown Butter Chocolate Chip", emoji: "🍪", blurb: "Gooey middle, crispy edge" },
    { id: "scotch", name: "Scotcheroos",         emoji: "✨", blurb: "An Iowian Classic" },
    { id: "turtle",  name: "Rolo Pretzel Turtles",     emoji: "❤️", blurb: "Rolo + Pretzle + Pecan = Delicious" },
    { id: "choc_thumb",     name: "Chocolate Thumbprints",        emoji: "❄️", blurb: "Fudgy with a soft center" },
    { id: "peppermint",  name: "Peppermint Bark Brownies",   emoji: "🍬", blurb: "Minty and chocolaty" },
    { id: "m_m",  name: "Pretzel Hershey Kiss M&M Bites",          emoji: "⭐", blurb: "Simple yet delicious" },
    { id: "cran", name: "Cranberry White Chocolate Chip Cookies",          emoji: "⚪", blurb: "Unlikely combination, but yummy!" },
    { id: "biscoff", name: "Biscoff Christmas Crack",          emoji: "⚪", blurb: "Who doesn't love cookie butter?" },
    { id: "fudge", name: "Jet-puffed fudge",          emoji: "⚪", blurb: "The more sugar, the better!" },
  ],

  // Ranked-vote points: 1st, 2nd, 3rd choice
  points: [5, 3, 1],
};
