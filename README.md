# Mazulis — baby sleep & feeding diary

A small, offline-first home-screen app for tracking a newborn's sleep, feeds, meals and diapers,
with age-based guidance (Latvian + English). All data is stored on the device (`localStorage`);
nothing is sent anywhere.

## Features

- **Today** — live status: sleeping/awake timer, time since last feed, predicted next feed
  (median interval of the last 3 days), quick buttons for breast / bottle / diaper / meal,
  daily totals vs. age-appropriate targets.
- **Breastfeeding timer** — left/right start, switch sides mid-feed (time keeps running), manual backfill.
- **Bottle** — ml stepper with suggested per-feed amount for the baby's age, breast milk vs. formula.
- **Diaper** — pee / poo / both; **Meal** — solids with hint about the right age.
- **History** — 7-day charts (sleep hours, bottled milk, feeds) with target bands and tap tooltips,
  day-by-day log; tap any entry to edit or delete.
- **Guide** — recommendations that follow the baby's age (and weight): feeds per 24 h, ml per feed,
  total ml per day (120–180 ml/kg), sleep hours per 24 h, wake windows, naps, night wakings,
  typical weekly weight gain, safe-sleep basics, when to call a doctor. General information only —
  not medical advice.
- **Settings** — baby name / birth date, weight log, language (LV/EN), appearance (auto/light/dark),
  JSON export/import, erase all data.
- Add to Home Screen on iPhone: Safari → Share → Add to Home Screen. Works offline (service worker).

## Files

- `index.html`, `styles.css`, `app.js` — the whole app (no build step, no dependencies).
- `manifest.webmanifest`, `sw.js`, `icons/` — PWA install + offline cache.
- `tools/make_icons.py` — regenerates the icons.

## Run locally

```sh
python3 -m http.server 8765   # then open http://localhost:8765
```

## Deploy

Hosted with GitHub Pages from the `main` branch (`https://igraikstis.github.io/mazulis/`).
After changing files, bump `VER` in `sw.js` so installed phones pick up the new version.
