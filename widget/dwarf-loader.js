// Thule Dwarf import for Scriptable. Paste this whole script into a new Scriptable script (name it "Thule Dwarf import").
// It fetches the latest importer from the Thule site when online, and uses the saved copy on the Dwarf's hotspot.
const url = 'https://tylersmithucla-sketch.github.io/Astrophotography-Planner/widget/dwarf-import.js';
const fm = FileManager.local(), path = fm.joinPath(fm.documentsDirectory(), 'thule-dwarf-import.js');
let code = null;
try { const r = new Request(url + '?v=' + Date.now()); r.headers = { 'Cache-Control': 'no-cache' }; r.timeoutInterval = 6; code = await r.loadString(); if (!code.includes('THULE_DWARF_IMPORT')) throw 0; fm.writeString(path, code); }
catch (e) { if (fm.fileExists(path)) code = fm.readString(path); }
if (!code) throw new Error('Couldn’t download the Thule Dwarf importer. Run it once while you have internet.');
await new (Object.getPrototypeOf(async function () {}).constructor)(code)();
