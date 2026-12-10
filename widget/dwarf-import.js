// THULE_DWARF_IMPORT: copies new astro sessions from a DWARF smart telescope into Thule, through the GitHub sync repo.
// Loaded by widget/dwarf-loader.js (paste that one into Scriptable). Run it by hand or from a Shortcuts automation.
//
// Run it as often as you like (on leaving DwarfLab, on joining Wi-Fi): it does nothing when there is nothing to do.
// What it does, each run:
//  1. Finds the Dwarf: the address it found last time, the Dwarf's own hotspot (192.168.88.1), the address it had on
//     this network before, then a search of this network (the Shortcut passes the phone's local IP as the parameter).
//  2. Lists the astro sessions on the Dwarf and downloads the stacked FITS of each one it hasn't seen, with its details.
//     (On the Dwarf's hotspot there is no internet, so these wait on the phone.)
//  3. When GitHub is reachable, uploads waiting sessions: the FITS to photos/dw<key>-original.fits, DwarfLab's own
//     picture (stacked.jpg, shown as it is) to photos/dw<key>-dwarf.jpg and the details to inbox/<key>.json. Thule picks the inbox up on its next sync, builds the photo and logs the session.
// The Dwarf's HTTP API is community-documented (port 8082 JSON, port 80 files); nothing on the Dwarf is changed or deleted.

const VERSION = 1;
const KC_GH = 'thule.gh', KC_IP = 'thule.dwarf.ip';
const fm = FileManager.local();
const root = fm.joinPath(fm.documentsDirectory(), 'thule-dwarf');
const pend = fm.joinPath(root, 'pending');
for (const d of [root, pend]) if (!fm.fileExists(d)) fm.createDirectory(d, true);
const statePath = fm.joinPath(root, 'state.json'), netsPath = fm.joinPath(root, 'nets.json'), lockPath = fm.joinPath(root, 'running');
const SETTLE = 120e3; // a session written to in the last 2 minutes may still be capturing
// the phone's local IP from the Shortcut: older Scriptable actions pass it as the Parameter, newer ones as Text input
const phoneIp = (() => { let raw = ''; try { const a = typeof args !== 'undefined' && args ? args : {}; raw = [a.shortcutParameter, a.plainTexts, a.queryParameters, a.urls].map(x => x == null ? '' : typeof x === 'string' ? x : JSON.stringify(x)).join(' '); } catch (e) {} const m = raw.match(/\b(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\b/); return m ? m[1] : null; })();
const interactive = config.runsInApp; // false when a Shortcuts automation runs it: then it reports by notification

const loadState = () => { try { const s = JSON.parse(fm.readString(statePath)); return s && s.seen ? s : null; } catch (e) { return null; } };
const saveState = s => fm.writeString(statePath, JSON.stringify(s));
// (Scriptable's readString gives null for a file that doesn't exist yet, rather than throwing)
const loadNets = () => { let n = null; try { n = JSON.parse(fm.readString(netsPath)); } catch (e) {} n = n && typeof n === 'object' ? n : {}; n.at = n.at || {}; n.miss = n.miss || {}; return n; };
const saveNets = n => fm.writeString(netsPath, JSON.stringify(n));
const beat = () => fm.writeString(lockPath, String(Date.now()));
const sleep = ms => new Promise(r => Timer.schedule(ms, false, r));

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
const baseOf = ip => { const m = String(ip || '').match(/^(\d+\.\d+\.\d+)\.\d+$/); return m ? m[1] : null; };
// only search networks a Dwarf can be on: private Wi-Fi ranges, never a cellular or public address
const isLan = ip => /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip || '');
// Without the phone's address (Shortcuts can lose it), work out which network the phone is on: the router at
// <network>.1 of the phone's own network answers (or refuses) at once, while other networks' addresses go
// nowhere and time out. Networks seen before first, then the usual home-router ranges.
const COMMON = ['192.168.1', '192.168.0', '10.0.0', '10.0.1', '192.168.86', '192.168.68', '192.168.50', '192.168.4', '192.168.2', '192.168.10', '192.168.100', '10.1.10', '172.16.0'];
async function whichNet(known) {
  const bases = [...new Set([...known, ...COMMON])].filter(b => b !== '192.168.88');
  const t0 = Date.now();
  const res = await Promise.all(bases.map(async b => { const t = Date.now(); try { await req(`http://${b}.1/`, { secs: 2, kind: 'text' }); return Date.now() - t; } catch (e) { const ms = Date.now() - t; return ms < 1500 ? ms : null; } }));
  const hit = bases.map((b, i) => [b, res[i]]).filter(x => x[1] != null).sort((a, b) => a[1] - b[1])[0];
  return hit ? hit[0] : null;
}
async function findDwarf() {
  const nets = loadNets(); let here = isLan(phoneIp) ? baseOf(phoneIp) : null;
  const found = (ip, info) => {
    const sta = info.staIpAddress && info.wifiConnectedMode === 1 ? info.staIpAddress : null;
    if (sta) { Keychain.set(KC_IP, sta); if (baseOf(sta)) nets.at[baseOf(sta)] = sta; }
    if (here) delete nets.miss[here];
    saveNets(nets); return { ip, info };
  };
  const tried = [];
  for (const ip of [here && nets.at[here], Keychain.contains(KC_IP) ? Keychain.get(KC_IP) : null, '192.168.88.1']) {
    if (!ip || tried.includes(ip)) continue; tried.push(ip);
    const info = await dwarfAt(ip, 4);
    if (info) return found(ip, info);
  }
  // a new network (an Airbnb, a friend's house), or the Dwarf got a new address: search this network, and if it
  // isn't there (off, or on its own hotspot) don't search again for 10 minutes (6 hours on a network it knows)
  if (!here) here = await whichNet(Object.keys(nets.at));
  if (!here || here === '192.168.88' || Date.now() - (nets.miss[here] || 0) < (nets.at[here] ? 6 * 3600e3 : 10 * 60e3)) return null;
  const hosts = []; for (let i = 1; i < 255; i++) { const h = `${here}.${i}`; if (h !== phoneIp && !tried.includes(h)) hosts.push(h); }
  for (let i = 0; i < hosts.length; i += 32) {
    const batch = hosts.slice(i, i + 32);
    const res = await Promise.all(batch.map(h => dwarfAt(h, 1.5)));
    const k = res.findIndex(Boolean);
    if (k >= 0) return found(batch[k], res[k]);
  }
  nets.miss[here] = Date.now(); saveNets(nets);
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
const modOf = it => (it && it.modificationTime ? it.modificationTime * 1000 : 0);
function startOf(name) { const m = String(name).match(/(20\d\d)-(\d\d)-(\d\d)-(\d\d)-(\d\d)/); return m ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}` : null; }
function metaOf(it) {
  const d = it.astroImageDetails || it.astroMultiImageDetails || {};
  const p = d.params || {};
  let main = null; try { main = JSON.parse(d.annoInfo || '{}').mainTarget || null; } catch (e) {}
  const restack = !!it.astroMultiImageDetails || it.astroSubType === 2;
  let sources = []; try { sources = JSON.parse(d.srcStackedPath || '[]').map(s => keyOf(folderOf(s))); } catch (e) {}
  let srcStart = null; try { srcStart = JSON.parse(d.srcStackedPath || '[]').map(s => startOf(folderOf(s))).filter(Boolean).sort().pop() || null; } catch (e) {}
  const fits = (it.downloadInfos || []).find(x => x.type === 2 || /\.fits?$/i.test(x.path || ''));
  const jpg = (it.downloadInfos || []).find(x => x.type === 0 || /\.jpe?g$/i.test(x.path || '')) || (/\.jpe?g$/i.test(it.filePath || '') ? { path: it.filePath } : null);
  return {
    v: VERSION, key: keyOf(it.fileName), name: it.fileName, kind: restack ? 'restack' : 'session',
    target: d.target || it.astroTargetName || null, mainTarget: main,
    ra: d.floatHourRa != null ? +d.floatHourRa : null, dec: d.floatDegreeDec != null ? +d.floatDegreeDec : null,
    sub: p.exp != null ? +p.exp : null, gain: p.gain != null ? +p.gain : null, filter: p.filter || null,
    count: d.shotsStacked || null, taken: d.shotsTaken || null, totalExp: d.totalExp || null, eq: !!d.eq,
    tmin: d.minTemp != null ? d.minTemp : null, tmax: d.maxTemp != null ? d.maxTemp : null,
    start: restack ? srcStart : startOf(it.fileName), modified: it.modificationTime ? it.modificationTime * 1000 : null,
    sources: restack ? sources : [],
    dwarfFits: fits ? fits.path : null, dwarfFitsSize: fits ? fits.fileSize : null, dwarfJpg: jpg ? jpg.path : null,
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
  // two automations can fire together (leaving DwarfLab as the phone joins Wi-Fi): let one run at a time
  // (the stamp is renewed as it works, so a run iOS stopped part way doesn't block the next one for long)
  if (!interactive && fm.fileExists(lockPath) && Date.now() - (+fm.readString(lockPath) || 0) < 4 * 60e3) return;
  beat();
  try { await run(); } finally { if (fm.fileExists(lockPath)) fm.remove(lockPath); }
}
async function run() {
  let c = ghCfg();
  if (!c) {
    if (!interactive) { await say('Thule Dwarf import', 'Open the script in Scriptable once to connect it to GitHub.'); return; }
    try { c = await ghSetup(); } catch (e) { await say('No internet', 'Connect the importer to GitHub once while you have internet (at home is easiest), then it also works on the Dwarf’s hotspot.'); return; }
    if (!c) return;
  }
  let state = loadState();
  let fetched = 0, sentNow = 0, lookSent = 0, on = null;
  const failed = [];
  const log = t => console.log(t);
  // send one copied session to GitHub; 'stop' when GitHub refuses (token, network), so the rest wait
  async function upload(k) {
    const dir = fm.joinPath(pend, k);
    if (!fm.fileExists(fm.joinPath(dir, 'meta.json'))) return 'skip'; beat();
    const m = JSON.parse(fm.readString(fm.joinPath(dir, 'meta.json')));
    try {
      const out = { ...m };
      if (fm.fileExists(fm.joinPath(dir, 'stacked.fits'))) { out.fits = `photos/dw${m.key}-original.fits`; out.fitsSha = await ghPut(c, out.fits, fm.read(fm.joinPath(dir, 'stacked.fits')).toBase64String()); }
      if (fm.fileExists(fm.joinPath(dir, 'stacked.jpg'))) { out.jpg = `photos/dw${m.key}-dwarf.jpg`; out.jpgSha = await ghPut(c, out.jpg, fm.read(fm.joinPath(dir, 'stacked.jpg')).toBase64String()); }
      await ghPut(c, `inbox/${m.key}.json`, Data.fromString(JSON.stringify(out)).toBase64String());
      fm.remove(dir); if (m.kind === 'look') lookSent++; else sentNow++; return 'ok';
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
      if (pick === 1) items.forEach(it => { state.seen[keyOf(it.fileName)] = modOf(it) || 1; });
      saveState(state);
    }
    // older copies of this script stored 1 for "seen": take the session as it is now as the one sent
    let upg = false; for (const it of items) { const k = keyOf(it.fileName); if (state.seen[k] === 1 && modOf(it)) { state.seen[k] = modOf(it); upg = true; } }
    if (upg) saveState(state);
    // new sessions, and sessions that changed since they were sent (stacking went on after an earlier run)
    const wanted = list => list.filter(it => { const s = state.seen[keyOf(it.fileName)]; return !s || (modOf(it) && modOf(it) > s); });
    let todo = wanted(items);
    // a session written to in the last 2 minutes may be capturing right now, or have just stopped: look again.
    // If it changes it is still capturing, so leave it for a later run; once it has sat still for 45 s, take it.
    // (If a long exposure fools this, the next run sends the finished stack as an update.)
    let still = 0;
    const recent = () => todo.filter(it => Date.now() - modOf(it) < SETTLE);
    while (recent().length && still < 45e3) {
      await sleep(15e3); beat(); still += 15e3;
      const again = new Map((await listSessions(dw.ip)).map(it => [it.fileName, it]));
      const moving = recent().filter(it => again.has(it.fileName) && modOf(again.get(it.fileName)) !== modOf(it));
      if (moving.length) { const drop = new Set(moving.map(it => it.fileName)); todo = todo.filter(it => !drop.has(it.fileName)); if (interactive) log(`Still capturing: ${moving.map(it => metaOf(it).target || it.fileName).join(', ')}. It will be imported once it stops.`); }
    }
    // once: sessions sent by earlier versions were shown with Thule's automatic enhancement. Send DwarfLab's own
    // picture for each one still on the Dwarf; Thule swaps it in unless you've edited or deleted that photo.
    let looks = 0;
    if (!state.looks) {
      const sentBefore = items.filter(it => state.seen[keyOf(it.fileName)] && !todo.includes(it)).map(metaOf).filter(m => m.dwarfJpg);
      let ok = true;
      for (const m of sentBefore) {
        if (fm.fileExists(fm.joinPath(pend, m.key))) continue; beat();
        if (interactive) log(`DwarfLab picture ${++looks} of ${sentBefore.length}: ${m.target || m.name}`); else looks++;
        try {
          const j = await req(`http://${dw.ip}${encodeURI(m.dwarfJpg)}`, { kind: 'data', secs: 120 });
          if (j.status !== 200) throw new Error('the Dwarf answered ' + j.status);
          const dir = fm.joinPath(pend, m.key); fm.createDirectory(dir, true);
          fm.write(fm.joinPath(dir, 'stacked.jpg'), j.data);
          fm.writeString(fm.joinPath(dir, 'meta.json'), JSON.stringify({ v: VERSION, key: m.key, name: m.name, target: m.target, kind: 'look' }));
        } catch (e) { ok = false; }
      }
      if (ok) { state.looks = 1; saveState(state); }
    }
    const fresh = todo.map(it => ({ ...metaOf(it), update: !!state.seen[keyOf(it.fileName)] })).filter(m => m.dwarfFits)
      .sort((a, b) => (a.kind === 'restack') - (b.kind === 'restack') || String(a.start).localeCompare(String(b.start)));
    on = await online(c);
    let n = 0;
    for (const m of fresh) {
      n++; beat();
      if (interactive) log(`Session ${n} of ${fresh.length}: ${m.target || m.name}`);
      try {
        const r = await req(`http://${dw.ip}${encodeURI(m.dwarfFits)}`, { kind: 'data', secs: 300 });
        if (r.status !== 200) throw new Error('the Dwarf answered ' + r.status);
        // DwarfLab's own picture is what Thule shows; the FITS stays for Enhance. A missing JPG isn't fatal.
        let jd = null; if (m.dwarfJpg) { try { const j = await req(`http://${dw.ip}${encodeURI(m.dwarfJpg)}`, { kind: 'data', secs: 120 }); if (j.status === 200) jd = j.data; } catch (e) {} }
        const dir = fm.joinPath(pend, m.key); if (!fm.fileExists(dir)) fm.createDirectory(dir, true);
        fm.write(fm.joinPath(dir, 'stacked.fits'), r.data);
        if (jd) fm.write(fm.joinPath(dir, 'stacked.jpg'), jd);
        fm.writeString(fm.joinPath(dir, 'meta.json'), JSON.stringify(m));
        state.seen[m.key] = m.modified || 1; saveState(state); fetched++;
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
  // run from an automation: say nothing unless something came in, went out, or needs you
  if (!interactive && !fetched && !sentNow && !lookSent && !failed.some(f => !/^Upload paused/.test(f))) return;
  const parts = [];
  if (fetched) parts.push(`${fetched} session${fetched === 1 ? '' : 's'} copied from the Dwarf`);
  if (lookSent) parts.push(`DwarfLab’s own picture sent for ${lookSent} earlier session${lookSent === 1 ? '' : 's'}; Thule shows ${lookSent === 1 ? 'it' : 'them'} as they are`);
  if (sentNow) parts.push(`${sentNow} sent to Thule; open Thule to see ${sentNow === 1 ? 'it' : 'them'}`);
  if (left) parts.push(`${left} waiting to upload when you’re back online`);
  if (failed.length) parts.push(failed.slice(0, 4).join('. ') + (failed.length > 4 ? ` (and ${failed.length - 4} more)` : ''));
  if (parts.length) await say('Thule Dwarf import', parts.join('. ') + '.');
  else if (interactive) await say('Thule Dwarf import', dw ? 'No new sessions on the Dwarf.' : 'The Dwarf isn’t reachable right now, and nothing is waiting to upload.');
}

await main();
Script.complete();
