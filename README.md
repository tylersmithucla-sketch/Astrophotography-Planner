# Thule

A night-sky planner for astrophotography and visual observing, in memory of David Thuleen, physics teacher at Fallbrook Union High School.

A self-contained web app: no server code, no build step, no API keys.

On its own HTTPS address it:
- finds your location each time it opens (you allow it once) and names the place
- pulls a 7-night cloud, humidity, wind and dew forecast from Open-Meteo, hourly
- keeps the last forecast for when you're offline at a dark site
- installs to your phone's home screen and works offline

## Put it online (pick one, all free)

**Netlify Drop (about 2 minutes, no git)**
1. Go to https://app.netlify.com/drop and sign in (a free account keeps the site permanently).
2. Drag this whole folder onto the page.
3. Open the https://….netlify.app address it gives you. Rename it under Site settings if you like.
   To update later: Deploys → drag the folder again.

**GitHub Pages** (this repository: make it public first; live at https://tylersmithucla-sketch.github.io/Astrophotography-Planner/)
1. Create a new repository on github.com and upload every file in this folder (Add file → Upload files).
2. Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Your app is at https://YOUR-NAME.github.io/REPO-NAME/ about a minute later.

**Cloudflare Pages**: Workers & Pages → Create → Pages → Upload assets → drop this folder.

## On your phone
Open the address, allow location when asked, then:
- iPhone (Safari): Share → Add to Home Screen
- Android (Chrome): ⋮ → Install app

## Notes
- Your site, rigs and capture log are stored in that browser. Use Log → "Copy backup" and
  "Import backup" to move them between devices or from the Claude-hosted copy.
- Location follows you by default; turn it off in Setup to keep a fixed site. Sky brightness
  (Bortle) can't be detected, so check it when you travel (lightpollutionmap.info helps).
- Services contacted: api.open-meteo.com (forecast) and api.bigdatacloud.net (place name).
  Both receive your coordinates; neither needs an account.
