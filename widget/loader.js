// Thule widget for Scriptable. Paste this whole script into a new Scriptable script.
// It downloads the latest widget from your planner site each time (and keeps a copy for offline use).
const url = 'https://tylersmithucla-sketch.github.io/Astrophotography-Planner/widget/astro-night-widget.js';
const fm = FileManager.local(), path = fm.joinPath(fm.cacheDirectory(), 'astro-night-widget.js');
let code = null;
try { const r = new Request(url + '?v=' + Date.now()); r.headers = { 'Cache-Control': 'no-cache' }; r.timeoutInterval = 15; code = await r.loadString(); if (!code.includes('ANP_WIDGET')) throw 0; fm.writeString(path, code); }
catch (e) { if (fm.fileExists(path)) code = fm.readString(path); }
if (!code) throw new Error('Couldn’t download the Thule widget. Check your connection and run it again.');
await new (Object.getPrototypeOf(async function () {}).constructor)(code)();
