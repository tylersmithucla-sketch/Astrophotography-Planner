"""Fetch comets worth showing from COBS (Comet OBServation database, https://cobs.si)
and write comets.json for the app. Standard library only; run daily by GitHub Actions."""
import json, urllib.request, datetime, time

API = 'https://cobs.si/api/'
UA = {'User-Agent': 'astro-night-planner/1.0 (comet list for a personal observing planner)'}

def get(path):
    req = urllib.request.Request(API + path, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)

def num(x):
    try:
        return float(x)
    except (TypeError, ValueError):
        return None

now = datetime.datetime.now(datetime.timezone.utc)
jd_now = now.timestamp() / 86400 + 2440587.5
lst = get('comet_list.api?cur-mag=18&page=1')['objects']
keep = []
for c in lst:
    cur, peak = num(c.get('current_mag')), num(c.get('peak_mag'))
    try:
        pd = datetime.datetime.fromisoformat(c['peak_mag_date']).replace(tzinfo=datetime.timezone.utc)
    except Exception:
        pd = None
    bright_now = cur is not None and cur <= 14
    coming = peak is not None and 0 <= peak <= 11 and pd and -30 <= (pd - now).days <= 365
    if c.get('is_active') and (bright_now or coming):
        keep.append((c, bright_now, coming))
out = []
for c, bright_now, coming in sorted(keep, key=lambda k: num(k[0].get('current_mag')) or 99)[:40]:
    try:
        d = get(f"comet.api?id={c['id']}&orbit=true&phys-par=true&full-prec=true")
    except Exception as e:
        print('skip', c['name'], e); continue
    o, p = d.get('orbit') or {}, d.get('phys-par') or {}
    if not o or num(o.get('q')) is None or num(o.get('tp')) is None:
        continue
    src = str(p.get('source') or '')
    H, n = num(p.get('H0')), num(p.get('n'))
    fitted = src.startswith('COBS')                      # brightness fitted to recent observations
    placeholder = H == 9.0 and n == 4.0                  # default values, not a real forecast
    if placeholder or H is None or n is None:
        continue
    if not (fitted and bright_now and (num(c.get('current_mag')) or 99) <= 13) and not coming:
        continue
    out.append({
        'id': c['name'], 'name': c['fullname'], 'cobs': c['id'],
        'cur': num(c.get('current_mag')), 'peak': num(c.get('peak_mag')), 'peakDate': c.get('peak_mag_date'),
        'peri': c.get('perihelion_date'),
        'orb': {k: num(o.get(k)) for k in ('e', 'q', 'i', 'om', 'w', 'tp')},
        'H': H, 'n': n, 'fit': src,
    })
    time.sleep(0.5)
json.dump({'updated': now.strftime('%Y-%m-%dT%H:%MZ'), 'source': 'COBS Comet OBServation database (cobs.si)', 'comets': out},
          open('comets.json', 'w'), indent=1)
print(len(out), 'comets')
