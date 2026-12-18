// ============================================================
//  🍪 COOKIE BOX SETTINGS — this is the only file you need to edit
// ============================================================
window.COOKIE_CONFIG = {
  // Shown in the header and browser tab
  siteTitle: "The Georges' Cookie Box",
  baker: "Tyler and Alyx",

  // The voting year. Change this each season — old years stay in the sheet
  // and can still be viewed on the Results page.
  year: 2026,

  // Paste your Google Apps Script "Web app" URL here (see README.md).
  // Leave it empty to run in DEMO MODE (everything saves only on this device).
  apiUrl: "https://script.google.com/macros/s/AKfycbw_7Wewnn_u0giuoY8vyUv-4Qd47588LyV162867Ngh623HVAuVLfbthuk7NY8l5Xf7Cg/exec",

  // This year's cookie menu. "id" must be unique and should never change
  // once people start voting.
  //
  // "art" picks the drawing used on the vote cards, the results, and the game.
  // If you leave it out, the site guesses from the cookie's name.
  // Choices:
  //   shapes:  gingerbread, tree, star, snowman, candycane, wreath, ornament,
  //            mitten, stocking, bell, snowflake, heart
  //   rounds:  chocchip, crinkle, snowball, thumbprint, sugar, snickerdoodle,
  //            peppermint, pinwheel, shortbread, blossom, linzer, molasses,
  //            lemon, oatmeal, spritz, brownie, round
  //   bars & treats: gingersnap, scotcheroo, turtle, pretzelbite, chocthumb,
  //            pepbrownie, cranberry, crack, fudge
  cookies: [
    { id: "sugar",      name: "Mini Frosted Sugar Cookies",             art: "tree",        blurb: "Soft cut-outs with icing" },
    { id: "ginger",     name: "Gingersnaps",                            art: "gingersnap",  blurb: "Alyx's specialty" },
    { id: "choc-chip",  name: "Brown Butter Chocolate Chip Cookies",    art: "chocchip",    blurb: "Gooey middle, crispy edge" },
    { id: "scotch",     name: "Scotcheroos",                            art: "scotcheroo",  blurb: "An Iowan classic" },
    { id: "turtle",     name: "Rolo Pretzel Turtles",                   art: "turtle",      blurb: "Rolo + pretzel + pecan = delicious" },
    { id: "choc_thumb", name: "Chocolate Thumbprints",                  art: "chocthumb",   blurb: "Fudgy with a soft center" },
    { id: "peppermint", name: "Peppermint Bark Brownies",               art: "pepbrownie",  blurb: "Minty and chocolatey" },
    { id: "m_m",        name: "Pretzel Hershey's Kiss M&M Bites",       art: "pretzelbite", blurb: "Simple yet delicious" },
    { id: "cran",       name: "Cranberry White Chocolate Chip Cookies", art: "cranberry",   blurb: "An unlikely combo, but yummy!" },
    { id: "biscoff",    name: "Biscoff Christmas Crack",                art: "crack",       blurb: "Who doesn't love cookie butter?" },
    { id: "fudge",      name: "Jet-Puffed Fudge",                       art: "fudge",       blurb: "The more sugar, the better!" },
  ],

  // Ranked-vote points: 1st, 2nd, 3rd choice
  points: [5, 3, 1],
};
