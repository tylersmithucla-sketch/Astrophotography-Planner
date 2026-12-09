// Thule: Dwarf probe for Scriptable (iOS). READ-ONLY: it lists what the telescope reports and downloads nothing big.
// 1. Connect the iPhone to the Dwarf's Wi-Fi (or the same Wi-Fi the Dwarf joined).
// 2. Run this script. On the Dwarf's hotspot keep 192.168.88.1. At home, type your iPhone's own Wi-Fi address
//    (Settings > Wi-Fi > the (i) next to your network > IP Address) and it searches that network for the Dwarf.
// 3. At the end, share the report back so the importer can be built against your real Dwarf mini.
// Passwords and keys in the replies are removed, and locations are rounded to about 10 km.

// Remove secrets from raw reply text too (e.g. "devicePwd": "..." inside a JSON snippet).
const scrubText = t => t.replace(/("[^"]*(?:pass|pwd|psk|secret|token|key)[^"]*"\s*:\s*)"[^"]*"/gi, '$1"(removed)"');
// Ask one address something and note what came back (status, a bit of the reply, or the error).
async function hit(url, secs, post) {
  const r = new Request(url);
  r.timeoutInterval = secs;
  if (post) { r.method = 'POST'; r.headers = { 'Content-Type': 'application/json' }; r.body = '{}'; }
  const t0 = Date.now();
  try {
    const txt = await r.loadString();
    const res = r.response || {};
    const h = res.headers || {};
    return { ok: true, status: res.statusCode, ms: Date.now() - t0, server: h.Server || h.server, text: scrubText(String(txt || '')).slice(0, 300) };
  } catch (e) { return { ok: false, ms: Date.now() - t0, error: String(e && e.message || e).slice(0, 200) }; }
}
// A Dwarf's JSON API answers /deviceInfo on port 8082 with {"code":..,"data":..}.
const looksDwarf = x => x.ok && (/"code"\s*:/.test(x.text) || /dwarf/i.test(x.text));
const tally = arr => { const t = {}; arr.forEach(x => { const k = x.ok ? `answered ${x.status}` : x.error.replace(/\d+\.\d+\.\d+\.\d+/g, 'x'); t[k] = (t[k] || 0) + 1; }); return t; };
async function scan(hosts, mk, secs, post) {
  const out = [];
  for (let i = 0; i < hosts.length; i += 32) {
    const batch = hosts.slice(i, i + 32);
    const res = await Promise.all(batch.map(h => hit(mk(h), secs, post)));
    res.forEach((x, k) => out.push(Object.assign({ host: batch[k] }, x)));
  }
  return out;
}
// Try the typed address; if it is not a Dwarf (e.g. the phone's own address), search its /24.
// Whatever happens, keep enough detail in the report to see why.
async function findDwarf(typed, report) {
  const t0 = Date.now();
  const first = await hit(`http://${typed}:8082/deviceInfo`, 4, true);
  report.typedCheck = first;
  if (looksDwarf(first)) return typed;
  const m = typed.match(/^(\d+\.\d+\.\d+)\.(\d+)$/);
  if (!m) return null;
  const base = m[1];
  // can Scriptable reach the router at all? (rules out Local Network permission / iOS blocking plain http)
  report.routerCheck = await hit(`http://${base}.1/`, 4);
  const hosts = [];
  for (let i = 1; i < 255; i++) if (String(i) !== m[2]) hosts.push(`${base}.${i}`);
  report.searched = `${base}.1-254`;
  const api = await scan(hosts, h => `http://${h}:8082/deviceInfo`, 1.5, true);
  report.port8082 = { results: tally(api), answered: api.filter(x => x.ok).map(({ host, status, server, text }) => ({ host, status, server, text })) };
  const found = api.find(looksDwarf);
  if (found) { report.seconds = Math.round((Date.now() - t0) / 1000); return found.host; }
  // nothing on 8082: list everything that answers web requests, so the Dwarf can be spotted another way
  const web = await scan(hosts, h => `http://${h}/`, 1.5);
  report.port80 = { results: tally(web), answered: web.filter(x => x.ok).map(({ host, status, server, text }) => ({ host, status, server, title: (text.match(/<title>([^<]*)/i) || [])[1] || text.slice(0, 80) })) };
  report.seconds = Math.round((Date.now() - t0) / 1000);
  return null;
}
async function share(report) {
  const txt = JSON.stringify(report, null, 2);
  try { const fm = FileManager.iCloud(); fm.writeString(fm.joinPath(fm.documentsDirectory(), 'dwarf-probe.json'), txt); }
  catch (e) { const fm = FileManager.local(); fm.writeString(fm.joinPath(fm.documentsDirectory(), 'dwarf-probe.json'), txt); }
  return txt;
}

async function main() {
const a = new Alert();
a.title = 'Dwarf probe';
a.message = 'On the Dwarf’s hotspot keep 192.168.88.1.\n\nAt home, type your iPhone’s Wi-Fi address (Settings › Wi-Fi › ⓘ next to your network › IP Address) and the script searches your Wi-Fi for the Dwarf.';
const KEY = 'thule.dwarf.ip', last = Keychain.contains(KEY) ? Keychain.get(KEY) : '';
a.addTextField('IP address', last || '192.168.88.1');
a.addAction('Probe');
a.addCancelAction('Cancel');
if (await a.presentAlert() === -1) return;
const typed = a.textFieldValue(0).trim() || '192.168.88.1';
const report = { at: new Date().toISOString(), typed, steps: [] };
const ip = await findDwarf(typed, report);
if (!ip) {
  const no = new Alert();
  no.title = 'No Dwarf found';
  no.message = `Nothing answered like a Dwarf at ${typed}${report.searched ? ' or elsewhere on that network' : ''}. The report says why; please share it.`;
  no.addAction('Share report');
  no.addCancelAction('Close');
  const txt = await share(report);
  if (await no.presentAlert() === 0) await ShareSheet.present([txt]);
  return;
}
report.ip = ip;
Keychain.set(KEY, ip);
const API = `http://${ip}:8082`, FILES = `http://${ip}`;

const scrub = v => {
  if (Array.isArray(v)) return v.map(scrub);
  if (v && typeof v === 'object') {
    const o = {};
    for (const [k, x] of Object.entries(v)) {
      if (/pass|pwd|psk|secret|token|key/i.test(k)) o[k] = '(removed)';
      else if (/^(lat|latitude|lon|lng|longitude)$/i.test(k) && isFinite(+x)) o[k] = Math.round(+x * 10) / 10;
      else o[k] = scrub(x);
    }
    return o;
  }
  return v;
};

async function call(name, url, body) {
  const r = new Request(url);
  r.timeoutInterval = 10;
  if (body !== undefined) { r.method = 'POST'; r.headers = { 'Content-Type': 'application/json' }; r.body = JSON.stringify(body); }
  const step = { name, url, body };
  try {
    const txt = await r.loadString();
    step.status = r.response && r.response.statusCode;
    step.headers = r.response && r.response.headers;
    try { step.json = scrub(JSON.parse(txt)); } catch (e) { step.text = scrubText(txt).slice(0, 4000); }
  } catch (e) { step.error = String(e); }
  report.steps.push(step);
  return step;
}

await call('deviceInfo', `${API}/deviceInfo`, {});
await call('mediaCounts', `${API}/album/list/mediaCounts`, {});
// the Dwarf mini wants {mediaType, pageIndex, pageSize}; pages may count from 0 or 1
let astro = null, items = [], d = null;
for (const pageIndex of [0, 1]) {
  astro = await call('astroSessions', `${API}/album/list/mediaInfos`, { mediaType: 4, pageIndex, pageSize: 20 });
  d = astro.json && astro.json.data;
  items = Array.isArray(d) ? d : d && typeof d === 'object' ? (d.list || d.mediaInfos || d.items || []) : [];
  if (items.length) break;
}
if (!items.length) await call('astroSessionsOldStyle', `${API}/album/list/mediaInfos`, { mediaTypeList: [4] });
report.sessionCount = items.length;
if (items.length > 3) { astro.json.data = Array.isArray(d) ? items.slice(0, 3) : astro.json.data; astro.note = `showing 3 of ${items.length}`; }

const it = items[0];
if (it) {
  const src = (it.astroImageDetails && it.astroImageDetails.srcDir) || (it.filePath || '').replace(/[^/]*$/, '');
  report.newest = { fileName: it.fileName, filePath: it.filePath, thumbnailPath: it.thumbnailPath, srcDir: src };
  // can the phone fetch the small thumbnail and the folder listing on port 80?
  for (const [name, p] of [['thumbnail', it.thumbnailPath], ['folder', src]]) {
    if (!p) continue;
    const r = new Request(FILES + encodeURI(p.startsWith('/') ? p : '/' + p));
    r.timeoutInterval = 10;
    const step = { name, url: r.url };
    try {
      const data = await r.load();
      step.status = r.response && r.response.statusCode;
      step.bytes = data.getBytes().length;
      step.type = r.response && r.response.mimeType;
      if (name === 'folder') step.text = (data.toRawString() || '').slice(0, 6000);
    } catch (e) { step.error = String(e); }
    report.steps.push(step);
  }
  const fl = await call('fitsList', `${API}/album/astro/fitsList`, { srcDir: src });
  const fd = fl.json && fl.json.data, fi = Array.isArray(fd) ? fd : fd && fd.fitsInfo;
  if (Array.isArray(fi)) { fl.fitsCount = fi.length; if (Array.isArray(fd)) fl.json.data = fi.slice(0, 3); else fd.fitsInfo = fi.slice(0, 3); }
}

const txt = JSON.stringify(report, null, 2);
let saved = '';
try {
  const fm = FileManager.iCloud(), p = fm.joinPath(fm.documentsDirectory(), 'dwarf-probe.json');
  fm.writeString(p, txt); saved = 'Saved as dwarf-probe.json in the Scriptable folder in Files.';
} catch (e) {
  const fm = FileManager.local(), p = fm.joinPath(fm.documentsDirectory(), 'dwarf-probe.json');
  fm.writeString(p, txt); saved = 'Saved as dwarf-probe.json on this iPhone (Scriptable folder).';
}
const ok = report.steps.filter(s => s.status === 200).length;
const done = new Alert();
done.title = report.sessionCount ? `Found ${report.sessionCount} astro session${report.sessionCount === 1 ? '' : 's'}` : (ok ? 'Connected, no astro sessions listed' : 'Could not reach the Dwarf');
done.message = `${ok} of ${report.steps.length} requests answered. ${saved}\nShare the report to send it back.`;
done.addAction('Share report');
done.addCancelAction('Close');
if (await done.presentAlert() === 0) await ShareSheet.present([txt]);
}
await main();
Script.complete();
