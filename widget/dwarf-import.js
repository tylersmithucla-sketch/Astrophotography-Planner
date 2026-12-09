// THULE_DWARF_IMPORT: copies new astro sessions from a DWARF smart telescope into Thule, through the GitHub sync repo.
// Loaded by widget/dwarf-loader.js (paste that one into Scriptable). Run it by hand or from a Shortcuts automation.
//
// What it does, each run:
//  1. Finds the Dwarf: the address it found last time, then the Dwarf's own hotspot (192.168.88.1).
//  2. Lists the astro sessions on the Dwarf and downloads the stacked FITS of each one it hasn't seen, with its details.
//     (On the Dwarf's hotspot there is no internet, so these wait on the phone.)
//  3. When GitHub is reachable, uploads waiting sessions: the FITS to photos/dw<key>-original.fits and the details to
//     inbox/<key>.json. Thule picks the inbox up on its next sync, builds the photo and logs the session.
// The Dwarf's HTTP API is community-documented (port 8082 JSON, port 80 files); nothing on the Dwarf is changed or deleted.

const VERSION = 1;
const KC_GH = 'thule.gh', KC_IP = 'thule.dwarf.ip';
const fm = FileManager.local();
const root = fm.joinPath(fm.documentsDirectory(), 'thule-dwarf');
const pend = fm.joinPath(root, 'pending');
for (const d of [root, pend]) if (!fm.fileExists(d)) fm.createDirectory(d, true);
const statePath = fm.joinPath(root, 'state.json');
const interactive = config.runsInApp; // false when a Shortcuts automation runs it: then it reports by notification

const loadState = () => { try { return JSON.parse(fm.readString(statePath)); } catch (e) { return null; } };
const saveState = s => fm.writeString(statePath, JSON.stringify(s));

// short stable id for a session, from its folder name
function keyOf(name) { let h = 0x811c9dc5; for (const ch of String(name)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); }
const folderOf = p => String(p || '').replace(/\/+$/, '').split('/').pop();

async function req(url, { method = 'GET', body, headers = {}, secs = 10, kind = 'json' } = {}) {
  const r = new Request(url);
  r.method = method; r.timeoutInterval = secs; r.headers = headers;
  if (body !== undefined) { r.body = typeof body === 'string' ? body : JSON.stringify(body); if (!headers['Content-Type']) r.headers = { ...headers, 'Content-Type': 'application/json' }; }
  const out = kind === 'data' ? await r.load() : await r.loadString();
  const status = r.response && r.response.statusCode;
  if (kind === 'data') return { status, data: out };
  let json = null; try { json = JSON.parse(out); } catch (e) {}
  return { status, json, text: out };
}

/* ---------- the Dwarf ---------- */
async function dwarfAt(ip, secs) {
  try { const r = await req(`http://${ip}:8082/deviceInfo`, { method: 'POST', body: {}, secs }); return r.json && r.json.code === 0 && r.json.data ? r.json.data : null; } catch (e) { return null; }
}
async function findDwarf() {
  const tried = [];
  for (const ip of [Keychain.contains(KC_IP) ? Keychain.get(KC_IP) : null, '192.168.88.1']) {
    if (!ip || tried.includes(ip)) continue; tried.push(ip);
    const info = await dwarfAt(ip, 4);
    if (info) { const home = info.staIpAddress && info.wifiConnectedMode === 1 ? info.staIpAddress : null; if (home) Keychain.set(KC_IP, home); return { ip, info }; }
  }
  return null;
}
// The Dwarf mini ignores pageIndex/pageSize and returns every session each time, so keep asking only
// while a page brings sessions not seen yet, and never count one twice.
async function listSessions(ip) {
  const byName = new Map();
  for (let page = 0; page < 50; page++) {
    const r = await req(`http://${ip}:8082/album/list/mediaInfos`, { method: 'POST', body: { mediaType: 4, pageIndex: page, pageSize: 20 }, secs: 30 });
    const d = r.json && r.json.data; const items = Array.isArray(d) ? d : [];
    let added = 0;
    for (const it of items) if (it && it.fileName && !byName.has(it.fileName)) { byName.set(it.fileName, it); added++; }
    if (!added || items.length < 20) break;
  }
  return [...byName.values()];
}
// "DWARF_RAW_TELE_M 33_EXP_30_GAIN_60_2026-12-05-20-04-39-729" -> "2026-12-05T20:04"
function startOf(name) { const m = String(name).match(/(20\d\d)-(\d\d)-(\d\d)-(\d\d)-(\d\d)/); return m ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}` : null; }
function metaOf(it) {
  const d = it.astroImageDetails || it.astroMultiImageDetails || {};
  const p = d.params || {};
  let main = null; try { main = JSON.parse(d.annoInfo || '{}').mainTarget || null; } catch (e) {}
  const restack = !!it.astroMultiImageDetails || it.astroSubType === 2;
  let sources = []; try { sources = JSON.parse(d.srcStackedPath || '[]').map(s => keyOf(folderOf(s))); } catch (e) {}
  let srcStart = null; try { srcStart = JSON.parse(d.srcStackedPath || '[]').map(s => startOf(folderOf(s))).filter(Boolean).sort().pop() || null; } catch (e) {}
  const fits = (it.downloadInfos || []).find(x => x.type === 2 || /\.fits?$/i.test(x.path || ''));
  return {
    v: VERSION, key: keyOf(it.fileName), name: it.fileName, kind: restack ? 'restack' : 'session',
    target: d.target || it.astroTargetName || null, mainTarget: main,
    ra: d.floatHourRa != null ? +d.floatHourRa : null, dec: d.floatDegreeDec != null ? +d.floatDegreeDec : null,
    sub: p.exp != null ? +p.exp : null, gain: p.gain != null ? +p.gain : null, filter: p.filter || null,
    count: d.shotsStacked || null, taken: d.shotsTaken || null, totalExp: d.totalExp || null, eq: !!d.eq,
    tmin: d.minTemp != null ? d.minTemp : null, tmax: d.maxTemp != null ? d.maxTemp : null,
    start: restack ? srcStart : startOf(it.fileName), modified: it.modificationTime ? it.modificationTime * 1000 : null,
    sources: restack ? sources : [],
    dwarfFits: fits ? fits.path : null, dwarfFitsSize: fits ? fits.fileSize : null,
  };
}

/* ---------- GitHub ---------- */
function ghCfg() { try { return Keychain.contains(KC_GH) ? JSON.parse(Keychain.get(KC_GH)) : null; } catch (e) { return null; } }
const ghH = c => ({ Authorization: 'Bearer ' + c.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' });
async function ghSetup() {
  const a = new Alert();
  a.title = 'Connect to your Thule sync';
  a.message = 'Paste the same GitHub token you used in Thule (Setup › Backup and sync). It is kept in this iPhone’s Keychain.';
  a.addSecureTextField('github_pat_…', '');
  a.addTextField('Repository', 'thule-data');
  a.addAction('Connect'); a.addCancelAction('Cancel');
  if (await a.presentAlert() === -1) return null;
  const token = a.textFieldValue(0).trim(); let repo = a.textFieldValue(1).trim() || 'thule-data', owner = '';
  if (repo.includes('/')) [owner, repo] = repo.split('/');
  const c = { token, owner, repo };
  if (!owner) { const u = await req('https://api.github.com/user', { headers: ghH(c) }); if (u.status !== 200) { await say('GitHub didn’t accept that token', 'Copy it again from the Passwords app and try again.'); return null; } c.owner = u.json.login; }
  const r = await req(`https://api.github.com/repos/${c.owner}/${c.repo}`, { headers: ghH(c) });
  if (r.status !== 200) { await say('Repository not found', `The token can’t open ${c.owner}/${c.repo}. Check it has that repository with Contents: Read and write.`); return null; }
  Keychain.set(KC_GH, JSON.stringify(c));
  return c;
}
async function ghPut(c, path, b64) {
  const url = `https://api.github.com/repos/${c.owner}/${c.repo}/contents/${path}`;
  const put = sha => req(url, { method: 'PUT', headers: ghH(c), secs: 120, body: { message: 'Thule Dwarf import: ' + path, content: b64, ...(sha ? { sha } : {}) } });
  let r = await put();
  if (r.status === 422 || r.status === 409) { const g = await req(url, { headers: ghH(c) }); r = await put(g.json && g.json.sha); }
  if (r.status !== 200 && r.status !== 201) { const e = new Error(r.status === 401 ? 'GitHub turned the token down' : `GitHub answered ${r.status}`); e.status = r.status; throw e; }
  return r.json.content.sha;
}
async function online(c) { try { const r = await req(`https://api.github.com/repos/${c.owner}/${c.repo}`, { headers: ghH(c), secs: 8 }); return r.status === 200 ? true : r.status; } catch (e) { return false; } }

/* ---------- messages ---------- */
async function say(title, message) {
  if (interactive) { const a = new Alert(); a.title = title; a.message = message; a.addAction('OK'); await a.presentAlert(); }
  else { const n = new Notification(); n.title = title; n.body = message; n.threadIdentifier = 'thule-dwarf'; await n.schedule(); }
}
async function ask(title, message, buttons) {
  const a = new Alert(); a.title = title; a.message = message; buttons.forEach(b => a.addAction(b)); a.addCancelAction('Cancel'); return a.presentAlert();
}

/* ---------- run ---------- */
async function main() {
  let c = ghCfg();
  if (!c) {
    if (!interactive) { await say('Thule Dwarf import', 'Open the script in Scriptable once to connect it to GitHub.'); return; }
    try { c = await ghSetup(); } catch (e) { await say('No internet', 'Connect the importer to GitHub once while you have internet (at home is easiest), then it also works on the Dwarf’s hotspot.'); return; }
    if (!c) return;
  }
  let state = loadState();
  let fetched = 0, sentNow = 0, on = null;
  const failed = [];
  const log = t => console.log(t);
  // send one copied session to GitHub; 'stop' when GitHub refuses (token, network), so the rest wait
  async function upload(k) {
    const dir = fm.joinPath(pend, k);
    if (!fm.fileExists(fm.joinPath(dir, 'meta.json'))) return 'skip';
    const m = JSON.parse(fm.readString(fm.joinPath(dir, 'meta.json')));
    try {
      const fitsPath = `photos/dw${m.key}-original.fits`;
      const fitsSha = await ghPut(c, fitsPath, fm.read(fm.joinPath(dir, 'stacked.fits')).toBase64String());
      await ghPut(c, `inbox/${m.key}.json`, Data.fromString(JSON.stringify({ ...m, fits: fitsPath, fitsSha })).toBase64String());
      fm.remove(dir); sentNow++; return 'ok';
    } catch (e) {
      if (e.status === 401) { Keychain.remove(KC_GH); failed.push('GitHub turned the token down; run the script in Scriptable to paste a new one'); return 'stop'; }
      if (!e.status) { failed.push(`Upload paused (${e.message || e}); the rest go next time`); return 'stop'; }
      failed.push(`${m.target || m.name}: couldn’t upload (${e.message || e}); it will be tried again`); return 'next';
    }
  }

  // 1-2. new sessions from the Dwarf
  const dw = await findDwarf();
  if (dw) {
    const items = await listSessions(dw.ip);
    if (!state) {
      // first run: the card already holds earlier sessions
      const mb = Math.round(items.reduce((s, it) => s + ((metaOf(it).dwarfFitsSize || 13e6)), 0) / 1e6);
      const pick = interactive ? await ask(`Found ${items.length} sessions on your Dwarf`, `Import all of them into Thule (about ${mb} MB to your GitHub repository), or only sessions you shoot from now on?`, ['Import all', 'Only new ones']) : 1;
      if (pick === -1) return;
      state = { seen: {}, since: Date.now() };
      if (pick === 1) items.forEach(it => { state.seen[keyOf(it.fileName)] = 1; });
      saveState(state);
    }
    const fresh = items.filter(it => !state.seen[keyOf(it.fileName)]).map(metaOf).filter(m => m.dwarfFits)
      .sort((a, b) => (a.kind === 'restack') - (b.kind === 'restack') || String(a.start).localeCompare(String(b.start)));
    on = await online(c);
    let n = 0;
    for (const m of fresh) {
      n++;
      if (interactive) log(`Session ${n} of ${fresh.length}: ${m.target || m.name}`);
      try {
        const r = await req(`http://${dw.ip}${encodeURI(m.dwarfFits)}`, { kind: 'data', secs: 300 });
        if (r.status !== 200) throw new Error('the Dwarf answered ' + r.status);
        const dir = fm.joinPath(pend, m.key); if (!fm.fileExists(dir)) fm.createDirectory(dir, true);
        fm.write(fm.joinPath(dir, 'stacked.fits'), r.data);
        fm.writeString(fm.joinPath(dir, 'meta.json'), JSON.stringify(m));
        state.seen[m.key] = 1; saveState(state); fetched++;
      } catch (e) { failed.push(`${m.target || m.name}: couldn’t download (${e.message || e})`); continue; }
      // upload straight away when GitHub is reachable, so Thule can start on it
      if (on === true) { const u = await upload(m.key); if (u === 'stop') on = false; }
    }
  } else if (!state) {
    await say('Dwarf not found', 'Turn the Dwarf on and join the same Wi‑Fi (or its hotspot), then run this again.');
    return;
  }

  // 3. anything still waiting (copied on the hotspot, or from an earlier run)
  const waiting = fm.listContents(pend).filter(k => fm.fileExists(fm.joinPath(pend, k, 'meta.json')));
  if (waiting.length) {
    if (on === null) on = await online(c);
    if (on === true) { for (const k of waiting) if (await upload(k) === 'stop') break; }
    else if (on !== false) failed.push(`GitHub answered ${on}. Check the token in Thule’s Backup and sync`);
  }

  const left = fm.listContents(pend).length;
  const parts = [];
  if (fetched) parts.push(`${fetched} new session${fetched === 1 ? '' : 's'} copied from the Dwarf`);
  if (sentNow) parts.push(`${sentNow} sent to Thule; open Thule to see ${sentNow === 1 ? 'it' : 'them'}`);
  if (left) parts.push(`${left} waiting to upload when you’re back online`);
  if (failed.length) parts.push(failed.slice(0, 4).join('. ') + (failed.length > 4 ? ` (and ${failed.length - 4} more)` : ''));
  if (parts.length) await say('Thule Dwarf import', parts.join('. ') + '.');
  else if (interactive) await say('Thule Dwarf import', dw ? 'No new sessions on the Dwarf.' : 'The Dwarf isn’t reachable right now, and nothing is waiting to upload.');
}

await main();
Script.complete();
