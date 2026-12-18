# FloodSabi

**Flood risk, flood reports and heat advice for every community in Nigeria, in English, Pidgin, Hausa, Yoruba and Igbo.**

Built with Next.js for Zura Hack: Beta Edition, December 2026. Track: **Social impact**.

## The problem

Flood forecasts exist, but mostly on dashboards that need data, a smartphone and good English. People nearest the water often have none of these, and what they see on the ground rarely reaches anyone else. FloodSabi gives anyone with a phone the forecast in their own language, and lets any village report a flood that everyone else can see.

## What it does

- **Finds you:** checks flood risk for your own area automatically, anywhere in Nigeria. You can also search for a place.
- **Risk:** Low, Watch, Warning or Severe for the next 7 days, drawn as a river gauge.
- **Report a flood from anywhere:** type any town or village, even one that is not on the map. Everyone using the app sees it. With no network, the report waits on the phone and is sent later.
- **Map:** a globe that turns to Nigeria, with forecasts for riverside communities and blue drops for resident reports.
- **Heat map:** switch the Map from Flood to Heat. Every town shows its heat level and "feels like" temperature. Tap a place to see a heat wave around it in its heat colour (red only for severe heat) and what to do. The advice grows stronger with each level: Normal, Caution, Danger, Extreme. It still opens offline with the last saved copy.
- **Welcome and install screen:** on a phone's first visit, a welcome screen explains the app and offers "Install the app". Android uses the browser's install prompt; iPhone shows the Share → Add to Home Screen steps. It never shows inside the installed app or after "Use in browser for now".
- **Five languages:** English, Pidgin, Hausa, Yoruba and Igbo, including the report form.
- **Heat:** the hottest "feels like" temperature in the next 7 days, a heat level and what to do, plus whether El Niño or La Niña is happening now.
- **Safety:** what to do in floods and very hot weather, and one-tap calls to 112 and NEMA.
- **Replay:** watch a river rise in its highest recorded flood, clearly marked as practice.
- **Installs like an app and opens offline** with the last saved forecast.

## How it decides the risk

1. Finds the river grid square with the most water near the place.
2. Reads 20 years of modelled daily river flow (2002 to 2021) and works out the flow this river reaches about once in 2, 5 and 10 years.
3. Compares the next 7 days with those levels.

| Level | River flow reaches | Or daily rain reaches |
|---|---|---|
| Watch | 1 in 2 year level | 50 mm |
| Warning | 1 in 5 year level | 100 mm |
| Severe | 1 in 10 year level | - |

The rain limits are our own starting values, not an official standard. Far from any big river, the app uses the rain forecast alone and says so. If data is missing it says **"Cannot tell"**, never "Low risk".

## How heat is checked

The rain forecast request also returns the daily "feels like" temperature (air temperature with humidity), so heat costs no extra request.

| Heat level | Feels like reaches |
|---|---|
| Caution | 32°C |
| Danger | 41°C |
| Extreme heat | 54°C |

These are our own starting values, based on the US National Weather Service heat index bands, not a Nigerian standard. Missing data shows "Cannot tell". Heat never changes the flood level. Advice is shown from Caution up.

**The heat map** uses about 86 points across Nigeria, about 100 km apart (`lib/heat-grid.js`). `GET /api/heatmap` asks Open-Meteo for all of them in one request and shares the answer for 3 hours, so many users do not use up the free limit. A place takes the heat of the nearest point within 110 km; "Check this spot" gives the exact forecast for that place.

**El Niño and La Niña** come from NOAA's Oceanic Niño Index. `GET /api/climate` reads it on the server, because NOAA's site cannot be read from a browser, and shares the answer for a day. +0.5 or more is El Niño, -0.5 or less is La Niña, and 1.5 or more either way is strong. The app says this is a world-wide pattern, not a forecast for the town.

## How reports work

- `POST /api/reports` checks a report and saves it. `GET /api/reports` returns the last 48 hours.
- Reports are kept in one private file in Vercel Blob. Writes use a version check, so two people reporting at once do not erase each other.
- No names or accounts. Positions are rounded to about 1 km. Links and phone numbers are refused.
- Each connection can send 5 reports an hour. For this, a one-way code made from the internet address is stored. It is never shown to anyone, and is cleared the next time someone reports after that hour.
- Reports are labelled "not checked by officials" and never change the forecast level.

**Remove a false report:** add `ADMIN_KEY` (12 or more characters) in the Vercel project settings and redeploy. Then find the report's `id` at `/api/reports` and run:

```
curl -X DELETE -H "x-admin-key: YOUR_KEY" "https://YOUR-SITE/api/reports?id=REPORT_ID"
```

## Run it

Needs [Node.js](https://nodejs.org) 20.9 or newer.

```
npm install
npm run dev      # open http://localhost:3000
npm test         # check the flood and report rules
npm run check    # test the real river, rain and search services
```

**On a Mac:** double-click `Test FloodSabi.command` to run the app and test everything with real data.

On your own computer, reports are saved in `.data/reports.json`.

## Publish it

**On a Mac:** double-click `Publish FloodSabi.command`. It uploads the code to GitHub, creates the Vercel project and its private report storage, and puts the app live. Run it again after changes.

**By hand:** push to GitHub, import the repository at vercel.com/new, then open Storage, create a **private** Blob store, connect it to the project and redeploy.

If you move the repository, change `lib/config.js`.

## Automatic jobs on GitHub

- **River records** collects 20 years of records for the map communities whenever `lib/communities.js` changes. Until it finishes, those communities show "Not checked yet". Checking your own area works without it.
- **Daily flood check** posts to a Telegram channel when a map community reaches Watch or higher. To turn it on, create a bot with @BotFather and add it to your channel as an admin. Then, under Settings > Secrets and variables > Actions, add the secrets `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` and the variable `ALERTS_ON` = `yes`.

Never put a token in the code.

## Code map

| Folder | What is there |
|---|---|
| `app/` | Page, styles, app manifest and the reports API |
| `components/` | The four screens and shared parts |
| `lib/` | Flood rules, data calls, words in three languages, map drawing, report rules |
| `public/` | Offline worker, icons, map outlines and town names |
| `scripts/`, `tests/` | Automatic jobs and checks |

## Data

No API keys are needed.

| Used for | Service |
|---|---|
| River forecast and river records | [Open-Meteo Flood API](https://open-meteo.com/en/docs/flood-api), using GloFAS from Copernicus |
| Rain and heat forecast | [Open-Meteo Forecast API](https://open-meteo.com/en/docs) |
| El Niño and La Niña | [NOAA Oceanic Niño Index](https://www.cpc.ncep.noaa.gov/data/indices/oni.ascii.txt) |
| Finding small villages | [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) |
| Town names | [GeoNames](https://www.geonames.org), CC BY 4.0 |
| Map outlines | [Natural Earth](https://www.naturalearthdata.com), public domain |

Open-Meteo is free for non-commercial use, within its request limits.

## Limits

- This is an early guide, **not an official warning**. Follow NIHSA, NEMA and local officials.
- It shows river **flow**, not water depth at a house, on a grid about 5 km wide.
- It does not see blocked drains, small streams, dam releases or dam failures. Resident reports help fill that gap.
- Anyone can send a report, so some may be wrong.
- Pidgin, Hausa, Yoruba and Igbo text must be checked by fluent speakers before real use.

AI tools were used to help build this project.
