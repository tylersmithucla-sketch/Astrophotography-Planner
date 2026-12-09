// Thule: Dwarf probe for Scriptable (iOS). READ-ONLY: it lists what the telescope reports and downloads nothing big.
// 1. Connect the iPhone to the Dwarf's Wi-Fi (or the same Wi-Fi the Dwarf joined).
// 2. Run this script. It asks for the Dwarf's address (192.168.88.1 when you are on the Dwarf's own Wi-Fi).
// 3. At the end, share the report back so the importer can be built against your real Dwarf mini.
// Passwords and keys in the replies are removed, and locations are rounded to about 10 km.

async function main() {
const a = new Alert();
a.title = 'Dwarf probe';
a.message = 'Address of the Dwarf. Use 192.168.88.1 when the phone is on the Dwarf’s own Wi-Fi.';
a.addTextField('IP address', '192.168.88.1');
a.addAction('Probe');
a.addCancelAction('Cancel');
if (await a.presentAlert() === -1) return;
const ip = a.textFieldValue(0).trim() || '192.168.88.1';
const API = `http://${ip}:8082`, FILES = `http://${ip}`;
const report = { at: new Date().toISOString(), ip, steps: [] };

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
    try { step.json = scrub(JSON.parse(txt)); } catch (e) { step.text = txt.slice(0, 4000); }
  } catch (e) { step.error = String(e); }
  report.steps.push(step);
  return step;
}

await call('deviceInfo', `${API}/deviceInfo`, {});
await call('firmwareVersion', `${API}/firmwareVersion`);
await call('mediaCounts', `${API}/album/list/mediaCounts`, {});
const astro = await call('astroSessions', `${API}/album/list/mediaInfos`, { mediaTypeList: [4] });

let items = [];
const d = astro.json && astro.json.data;
if (Array.isArray(d)) items = d; else if (d && typeof d === 'object') items = d.list || d.mediaInfos || d.items || [];
report.sessionCount = items.length;
if (items.length > 3) { const s = report.steps.find(x => x.name === 'astroSessions'); s.json.data = Array.isArray(d) ? items.slice(0, 3) : s.json.data; s.note = `showing 3 of ${items.length}`; }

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
  const fi = fl.json && fl.json.data && fl.json.data.fitsInfo;
  if (Array.isArray(fi)) { fl.fitsCount = fi.length; fl.json.data.fitsInfo = fi.slice(0, 3); }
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
