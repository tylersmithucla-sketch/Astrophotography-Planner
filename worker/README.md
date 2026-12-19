# Thule print shop relay

A tiny Cloudflare Worker that lets the app order prints from Prodigi without ever putting the Prodigi keys on your phone. The app sends it the price request and the print file; it asks Prodigi and replies.

You can set this up entirely from the Cloudflare website on a phone. It is free at this volume.

## Easiest on a phone: deploy from GitHub (no pasting)

In the Worker's **Settings → Builds → Connect**, pick this repository, set the root directory to `worker`, and save. Cloudflare reads `wrangler.jsonc` here, creates the storage space (`ART`) and the two text settings itself. You then only add the three secrets (`APP_TOKEN`, `PRODIGI_LIVE_KEY`, `PRODIGI_SANDBOX_KEY`) under **Settings → Variables and Secrets**. The Worker name in `wrangler.jsonc` must match the Worker's name in Cloudflare.

## Set up by hand (about 10 minutes)

1. Sign up at **dash.cloudflare.com** (free).
2. **Workers & Pages → Create → Start with Hello World**. Name it `thule-shop`, tap **Deploy**, then **Edit code**. Delete everything and paste in all of `worker.js` from this folder (raw link: `https://raw.githubusercontent.com/tylersmithucla-sketch/Astrophotography-Planner/main/worker/worker.js`). Tap **Deploy**.
3. **Storage & databases → KV → Create** a namespace called `thule-art`.
4. Open the Worker → **Bindings → Add → KV namespace**. Variable name **`ART`**, pick `thule-art`.
5. Worker → **Settings → Variables and Secrets**. Add these:

| Name | Type | Value |
|---|---|---|
| `APP_TOKEN` | Secret | a long made-up password (20+ random characters). You type it into the app once. |
| `PRODIGI_LIVE_KEY` | Secret | your key from dashboard.prodigi.com → Settings → API (only used to read prices) |
| `PRODIGI_SANDBOX_KEY` | Secret | your key from sandbox-beta-dashboard.pwinty.com |
| `ALLOW_ORIGIN` | Text | `https://tylersmithucla-sketch.github.io` |
| `MAX_ORDER_USD` | Text | `300` (the most one order may cost) |

6. Copy the Worker's address (it looks like `https://thule-shop.<you>.workers.dev`).
7. In the app: **Studio → Print → Buy it → Set up ordering**. Paste the address, the `APP_TOKEN`, and your shipping address. Leave the mode on **Test**.

## Going live

Test orders go to Prodigi's sandbox: nothing is printed, shipped or charged. When a test order looks right:

1. Add the Worker text variable `ALLOW_LIVE` = `1`.
2. Make sure your Prodigi dashboard has a payment method.
3. In the app, change Mode to **Real orders**.

Prodigi charges your payment method when the order is accepted, and adds US sales tax at that point. The app shows an estimate (state plus average local rate); compare it with the first invoice and tell me if it is off.

## Object labels (optional)

The same Worker can label the galaxies, nebulae and bright stars on your photos. It sends a small copy of the photo to astrometry.net, which works out exactly where in the sky it points.

1. Sign in at **nova.astrometry.net** (free; a Google account works), open **Dashboard → My Profile**, and copy your **API key**.
2. Worker → **Settings → Variables and Secrets → Add**: name **`ASTROMETRY_KEY`**, type **Secret**, paste the key.
3. In the app, open a photo and tap **Labels**. The first solve takes about a minute; after that the labels are saved with the photo.

Photos sent for labelling are marked private on astrometry.net (not shown publicly, no commercial use).

## Safety

- Everything except downloading a print file needs `APP_TOKEN`.
- Real orders are refused unless `ALLOW_LIVE` is `1`.
- The Worker re-prices every order itself and refuses it if the total differs from what you saw, or is over `MAX_ORDER_USD`.
- Print files are kept for 60 days so Prodigi can download them, under a random 192-bit address.

_Deployed from GitHub via Cloudflare Workers Builds._
