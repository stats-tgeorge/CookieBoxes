/**
 * 🍪 Cookie Box backend — Google Apps Script
 *
 * Stores votes, Santa letters and game scores in the Google Sheet this
 * script is attached to. See README.md for the 5-minute setup.
 *
 * Tabs are created automatically the first time they're needed:
 *   Votes   – one row per voter per year (re-voting replaces the old row)
 *   Letters – every "Request a Cookie from Santa" letter
 *   Players – one row per game player (updated as they play)
 */

const TABS = {
  Votes:   ['time', 'year', 'voterId', 'name', 'first', 'second', 'third', 'firstName', 'secondName', 'thirdName'],
  Letters: ['time', 'year', 'senderId', 'name', 'text'],
  Players: ['updated', 'playerId', 'name', 'day', 'eaten', 'pct', 'world', 'worldName', 'title'],
};

function doGet(e) {
  const action = (e.parameter.action || '').toLowerCase();
  try {
    if (action === 'votes') {
      const year = Number(e.parameter.year);
      const all = readRows_('Votes');
      const years = [...new Set(all.map(r => Number(r.year)))];
      const votes = all.filter(r => Number(r.year) === year)
        .map(r => ({ year: r.year, first: r.first, second: r.second, third: r.third,
                     firstName: r.firstName, secondName: r.secondName, thirdName: r.thirdName }));
      return json_({ ok: true, votes, years });               // voter names/ids stay private
    }
    if (action === 'players') {
      const players = readRows_('Players')
        .sort((a, b) => b.world - a.world || b.pct - a.pct || b.eaten - a.eaten)
        .slice(0, 100);
      return json_({ ok: true, players });
    }
    return json_({ ok: true, message: 'Cookie Box API is running 🍪' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const now = new Date().toISOString();

    if (d.type === 'vote') {
      const ids = [d.first, d.second, d.third].map(x => clean_(x, 60));
      if (ids.some(x => !x) || new Set(ids).size !== 3) return json_({ ok: false, error: 'Pick 3 different cookies' });
      const row = [now, Number(d.year), clean_(d.voterId, 64), clean_(d.name, 40), ids[0], ids[1], ids[2],
                   clean_(d.firstName, 80), clean_(d.secondName, 80), clean_(d.thirdName, 80)];
      upsert_('Votes', r => r[1] == row[1] && r[2] === row[2], row);
      return json_({ ok: true });
    }

    if (d.type === 'letter') {
      const text = clean_(d.text, 600);
      if (!text) return json_({ ok: false, error: 'Empty letter' });
      sheet_('Letters').appendRow([now, Number(d.year), clean_(d.senderId, 64), clean_(d.name, 40), text]);
      return json_({ ok: true });
    }

    if (d.type === 'game') {
      const row = [now, clean_(d.playerId, 64), clean_(d.name, 24) || 'Anonymous Elf', num_(d.day), num_(d.eaten),
                   num_(d.pct), num_(d.world), clean_(d.worldName, 20), clean_(d.title, 40)];
      upsert_('Players', r => r[1] === row[1], row);
      return json_({ ok: true });
    }

    return json_({ ok: false, error: 'Unknown type' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// ---------- helpers ----------
function sheet_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(TABS[name]);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, TABS[name].length).setFontWeight('bold').setBackground('#b3261e').setFontColor('#ffffff');
  }
  return sh;
}

function readRows_(name) {
  const values = sheet_(name).getDataRange().getValues();
  const head = values.shift() || [];
  return values.map(v => Object.fromEntries(head.map((h, i) => [h, v[i] instanceof Date ? v[i].toISOString() : v[i]])));
}

function upsert_(name, match, row) {
  const sh = sheet_(name);
  const values = sh.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (match(values[i])) { sh.getRange(i + 1, 1, 1, row.length).setValues([row]); return; }
  }
  sh.appendRow(row);
}

// Strips control characters and stops spreadsheet formula injection (=, +, -, @).
function clean_(v, max) {
  let s = String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
function num_(v) { const n = Number(v); return isFinite(n) ? n : 0; }

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
