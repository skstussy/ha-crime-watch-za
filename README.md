<p align="center"><img src="custom_components/crime_watch_za/brand/icon.png" width="100" alt="Shield and map pin"></p>

# Crime Watch ZA

[![Validate](https://github.com/skstussy/ha-crime-watch-za/actions/workflows/validate.yml/badge.svg)](https://github.com/skstussy/ha-crime-watch-za/actions/workflows/validate.yml) · [Latest release](https://github.com/skstussy/ha-crime-watch-za/releases/latest)

<p align="center">
  <strong>☕ Tip Me</strong> · <a href="https://ko-fi.com/skstussy43571">Ko-fi</a> · <a href="https://www.paypal.com/donate/?hosted_button_id=G2PU9CH6A53HU">PayPal</a>
</p>

**A South African neighbourhood watch dashboard for Home Assistant.** Review reports, monitor Home and other areas, and receive alerts even when the dashboard is closed. No YAML, subscription, API key or cloud account is needed for local operation.

[User manual](docs/guide.md) · [Source assessment](docs/sources.md) · [Troubleshooting](docs/troubleshooting.md) · [MIT licence](LICENSE)

![Desktop overview with simulated locations and reports](docs/overview.png)

[Phone](docs/mobile.png) · [Heatmap](docs/map.png) · [Tablet statistics](docs/statistics.png) · [Light mode](docs/empty.png)

All screenshots use a local test harness with simulated locations, reports and devices. **Synthetic test reports are excluded from the installation.**

## New in 1.17.0

**How recent is the information near you?** Open **Live Intelligence** (Live on a phone) to see when reports occurred, when news was published and when Crime Watch first saw it. Switch between Home, a monitored area, a saved watch, Near me and the national view.

* **Fresher news.** Choose adaptive checks, a 6–48 hour publication window and separate delayed notices. All eight topics now have a rolling 30-day index including supported archives. Older archive pages stay silent.
* **Better local matching.** The reader understands more English and Afrikaans phrases, structured security bulletins and public landmarks. A better location can qualify after an earlier unmatched story.
* **Optional discovery.** Try nationwide GDELT search or connect a dedicated Home Assistant IMAP folder for approved bulletins. These channels have separate administrator-only timelines. Search is experimental and can time out.
* **GPS controls.** Set a destination radius, distance-based priority, entry alerts and a single reminder for eligible recent timed reports.
* **Source performance.** Inspect feed delays, unplaced matches, exclusions and local yield over 30 and 90 days. Tracking begins on upgrade.

[Live Intelligence preview with simulated data](docs/intelligence.png) · [Configuration and limits](docs/guide.md#live-intelligence) · [Installation ZIP](https://github.com/skstussy/ha-crime-watch-za/releases/download/v1.17.0/crime-watch-za-v1.17.0.zip)

New external sources and notification behaviours are opt-in. Local news can be delayed or incomplete. Nothing in the feed establishes that a neighbourhood is safe.

## Features introduced in 1.16.0

* **Choose alerts for eight news topics.** Set separate choices for the monitoring area and phone, choose priority and allow specific topics through quiet hours. Alerts label news as unverified. New subscriptions start off.
* **See what the feeds cover.** Expand Monitoring status for seven-day and 30-day matches, publishers, freshness and gaps. English and Afrikaans matching filters more follow-ups and repeated headlines.
* **Follow a consenting phone.** Show GPS accuracy, expand the radius while travelling and opt into arrival briefings or paused GPS warnings. Configure up to three additional phones with their own destinations.
* **Customise Overview and the map.** Reorder widgets, adjust motion and map layers, try wall display mode or add small GPS, coverage and alert cards.
* **Review Home briefings and alert decisions.** Compare daily and weekly counts, use new automation entities and run a GPS simulation without sending a notification. Optional private history expires after seven days.

[Configure monitoring and alerts](docs/guide.md#monitoring-and-alerts) · [Download installation ZIP](https://github.com/skstussy/ha-crime-watch-za/releases/download/v1.17.0/crime-watch-za-v1.17.0.zip)

## Features introduced in 1.15.0

* **Overview** adds a skyline, animated report charts and a radar sweep. Hover over a recent report or focus it using the keyboard to highlight its marker or cluster on the map.
* **News mentions** has eight illustrated shortcuts. Choose a topic to see the matching places. On phones, expand **Serious crime** to see the six additional categories.
* **Latest news by place** appears when there are matching publications but no timed reports for your selection. It shows up to three entries with sources and publication times in SAST. The **Delayed** label marks publications older than 24 hours. A publication date does not establish when an incident happened.

[Watch the animated preview with simulated data](docs/visual-overview.gif) · [Dashboard guide](docs/guide.md#overview-and-crime-map)

The dashboard follows your device’s reduced motion setting. Existing watches, feed schedules and alert rules carry over. Restart Home Assistant Core after updating and refresh the dashboard.

## Features introduced in 1.14.0

**Serious crime** adds six shortcuts under **Overview → News mentions** for murder, home invasion / robbery, kidnapping, shooting, hijacking and armed robbery. Select a count to open its map. Choose a watch, a monitoring area or **Near me** to filter by radius. On small screens, expand **Serious crime** to see all six categories.

Counts reflect unverified mentions of named places in publications from the past 30 days. Stories can leave public feeds earlier. Several mentions can refer to the same event. Home and armed robberies also appear in the overall robbery count. The shortcuts leave notification rules unchanged.

[Preview with simulated data](docs/serious-crime.png) · [Dashboard guide](docs/guide.md#overview-and-crime-map)

Restart Home Assistant Core after updating and refresh the dashboard.

## Features introduced in 1.13.0

* **Overview** brings the map and recent incidents closer to the top. The report cards show activity, priority, distance and direction. Break-in and robbery counts open separate news map views for the selected area.
* **Near me** switches from a watch to the phone view. **Back to watch** returns to the previous area. **Filters** keeps active choices visible when collapsed.
* **High contrast** joins the existing colour themes. The dashboard supports keyboard focus during refresh, reduced motion and shorter tab labels on small cards.
* **Settings** includes a section menu and feedback for unsaved and saved changes.

Restart Home Assistant after updating and refresh the dashboard. Existing settings carry over. [Dashboard guide](docs/guide.md#overview-and-crime-map)

## Features introduced in 1.12.0

* **Local crime coverage** now draws on 70 free public RSS feeds, with 19 supporting archive checks. The reader looks for break-ins and robberies in English and Afrikaans in the text publishers include with their feeds. [Coverage test and sources](docs/sources.md#national-feed-check-in-1120)
* **Near me** lists robbery mentions separately from break-ins. On **Crime Map → News by place**, select all robberies, home robberies or armed robberies. Choose **All reports** for national coverage. Circles show public place centres. A publication may refer to an older event.
* **Feeds with local mentions** shows which sources actually covered the monitored area. The **Nearby robbery mentions 30d** sensor supports local automations.
* **Archive scheduling** favours relevant regional sources on alternate turns where available. Gentle still checks one older page every two minutes across all publishers. Current feeds refresh hourly. Your monitoring area and GPS stay out of publisher requests.

After updating, restart Core and refresh the dashboard. Existing settings carry over. With news enabled, older pages are rechecked in the background. Archived mentions stay silent. No matches can mean a gap in public reporting.

## Features introduced in 1.11.0

**Optional local news alerts.** Open **My Watch Areas → Guided setup** to choose a public place, radius, news topics and delivery. Break-in and robbery notices are off by default, even after an upgrade. Optionally include the surrounding police precincts or a consenting phone’s background radius. Only recent publications on the latest feed pages qualify. An unverified news alert can describe an older event.

* **60 RSS feeds and 16 archives.** Choose individual feeds and select gentle, catch-up or paused archive checks. Latest pages still refresh hourly. [Coverage test and sources](docs/sources.md#national-feed-check-in-1110)
* **Local coverage.** See how many feeds mentioned a break-in or robbery locally and how many mentions were published in the past week. No matches can mean missing coverage.
* **Timeline and layout.** Review reports and news together, choose overview widgets, switch layouts and reduce mobile spacing.
* **Test delivery.** Send a clearly marked notification to the saved destination without creating a report. [Setup and alert rules](docs/guide.md#local-news-alerts)

## Features introduced in 1.10.0

**More local reporting.** The optional news reader checks 50 public RSS feeds across all nine provinces and looks back through 14 of them. It now includes Marshall Security and more community papers. Existing news users receive the new feeds automatically after updating. [Sources and live test results](docs/sources.md#national-feed-check-in-1100)

**Which mentions are recent?** Open **Overview → Local break-in check → Local bulletin dates** to see the past 7 and 30 days for the selected place and nearby centres. A recent story can concern an older case. Undated mentions remain separate. The reader recognises more English and Afrikaans forced-entry wording and filters out additional advice and tool references.

**Separate robbery mentions** keeps matching reports visible after they leave the latest news feed. Robbery reports never count as break-ins.

RSS requests contain no monitoring area or GPS data. News remains separate from verified events. Optional news notifications are available from 1.11.0. A blank local list can mean no publisher covered the incident.

## Features introduced in 1.9.0

**Choose your monitoring area.** In **My Watch Areas → Set monitoring area**, search offline for a town or suburb, select its province and set a radius of 1–100 km. Check exact place matches separately from nearby mentions. [Setup and privacy](docs/guide.md#monitoring-area) · [Simulated example](docs/breakins.png)

The area starts unset and is stored in Home Assistant. Administrators can edit or clear it. Home, existing watches and background GPS alerts remain unchanged. The separate reporting portal also starts without a location.

## Features introduced in 1.8.0

* **35 public RSS feeds and seven archives.** The existing national news switch adds regional newspapers and public security bulletins. No key, subscription or messaging group is required. Use for personal non-commercial monitoring.
* **Dated break-in bulletins.** The reader recognises supported security report formats, separates entries in a multi-event bulletin and checks text supplied inside RSS for place names missing from short headlines.
* **News map filters.** Choose all break-in mentions, those with an explicit recent date or possible residential mentions.
* **Local coverage.** Check which archives reached the 30-day cutoff and see when a place name might refer to an institution. The nearby list uses your configured radius in 1.9.0.

Public feeds can miss local incidents. [How to check coverage](docs/guide.md#checking-local-coverage)

## Features introduced in 1.7.0

* **Home Assistant · Native** follows the dashboard’s theme. New cards use it by default. For a card saved with Deep navy, edit the card and change **Colour theme**. Light, Midnight black and Custom colours are also available. [Native theme preview](docs/native.png)
* **25 built-in public RSS feeds** and alerts.live include all nine IOL provincial sections, Fidelity Services Group and dedicated crime categories. The existing news switch carries over. Four feeds support bounded history checks. Overview separates connectivity, publication age and local mentions.
* **Near me** can remember a phone and radius on this browser. Separate opt-in background GPS monitoring for local reports works with the card closed. No phone location is sent to publishers. [Setup and privacy](docs/guide.md#near-me)
* **Map and statistics** add layer controls, a combined timeline, district comparisons, rolling 12-month counts and a residential burglary heatmap. The latest fixed provincial comparison covers July–September 2026. The district archive ends in September 2025.

## Features introduced in 1.5.0

* **Break-in monitoring** — Review reported break-ins, possible residential references, nearby suburbs and feed availability.
* **Nine public RSS feeds** — The existing national news setting now includes IOL Crime & Courts, The Citizen, Gov.za, Table Talk, TygerBurger and Cape Town ETC. Enable it only for personal non-commercial use. No new account, subscription or messaging app is needed.
* **Two distinct map layers** — **News by place** groups mentions at public place centres. **FORGE Map · Date only** shows qualifying reports with a recorded date and unknown time, separately from timed reports and notifications.
* **Coverage and history** — Inspect source age and availability, seasonal district comparisons and provincial hotspots by recorded counts. Community Wolf shows score age and key or quota errors when configured.

[Historical hotspots](docs/hotspots.png) · [Source limitations](docs/sources.md)

## Features introduced in 1.4.0

* **Free national monitoring** — In Settings, enable **National news and regional alerts** for hourly checks of TimesLIVE, SAnews, IOL and [Data: alerts.live](https://alerts.live/). Overview shows topic counts, the province mentioned and feed health. Keep FORGE Map enabled separately for qualifying geolocated reports.
* **Community Wolf** — Administrators can select a public place and provide their own partner key via Home Assistant’s **Reconfigure** menu. The optional [Powered by SIA](https://safetyintelligence.communitywolf.com/) map shows model scores. Quotas and fees may apply.
* **Historical district statistics** — Start from Home, a watch or Near me. Review eight quarters of recorded crime, changes from prior periods and provincial and national totals with reporting coverage.
* **Private security events** — Receive structured signals from HA automations and iPhone Shortcuts without publishing them or creating crime alerts.

[Setup and limitations](docs/guide.md#national-monitoring) · [District trends](docs/districts.png)

Fresh installations start with online sources disabled. Upgrades retain existing choices, including the expanded list of publishers when national news is enabled. There is no live SAPS incident API connected. Missing news or reports cannot establish safety. Use regional monitoring for personal non-commercial purposes only.

## Community reporting

**Community reporting network** — The [optional operator portal](docs/network.md) supports all nine provinces, invited contributors, moderation, withdrawals and automated polling of up to 18 authorised JSON or GeoJSON exports. Home Assistant can read a [private local mirror](docs/network.md#private-home-assistant-connection) or an approved HTTPS feed every five minutes. No reports, coordinates or credentials are uploaded by the integration.

There is no hosted national inbox or preconfigured operator in this release. The portal starts empty on loopback. Only an operator with permission can enable a partner feed. Community reports are unverified and display only. A blank map may indicate missing coverage.

Install **crime-watch-za-v1.17.0.zip** in Home Assistant or update with HACS, restart Core and refresh the dashboard. The [separate operator ZIP](https://github.com/skstussy/ha-crime-watch-za/releases/download/v1.17.0/cwza-network-v1.17.0.zip) runs independently on a computer with Python 3.14. Keep it outside Home Assistant.

## New in 1.2.0

* **Settings → Automatic incident feeds** adds optional [FORGE Map](https://forgemap.co.za/records) news reports and one authorised HTTPS JSON or GeoJSON export. Both start off. Home Assistant checks enabled sources in the background.
* **Near me** filters these snapshots locally. Compare feed totals with matching reports, inspect the latest occurrence in each province, and widen the time window when older matches exist.
* Search for a suburb offline. When a watch has no matches, open **Historical district statistics** for the police district containing its centre.

**Coverage is partial.** FORGE Map is an editorial selection. It can be weeks behind and does not identify individual break-ins by category. Both online sources are unverified and display only. Incident alerts continue to use your local reports, authorised file and HA sensor.

Upgrade with HACS, restart Home Assistant and reload the dashboard. See [automatic feeds](docs/guide.md#automatic-incident-feeds) and the [operator guide](docs/watch-feed.md).

## New in 1.1.2

The map now waits for Home Assistant to finish sizing the card before it draws. This fixes the blank map on dashboards that load the card in stages.

The GPS picker shows the unique part of each entity ID first, alongside its name, reported accuracy and update time. You can distinguish phones with the same name and see which trackers are stale or unavailable.

**[Near me](docs/guide.md#near-me)** lets you choose your Companion App GPS tracker and see reports within 1–100 km of your phone. The default selection lasts for the current view. Saved watches stay unchanged. [See the phone layout](docs/nearby.png).

The map now keeps its centre as the dashboard resizes. Searching a suburb and switching quarters keeps the same police district in view.

**Upgrading from 1.1.x** — Update with HACS or replace the component folder, restart Home Assistant and refresh the dashboard. No migration or new location permission is required to keep using your existing watches.

## Historical mapping and alerts

![SAPS district totals for residential burglary with prior-year comparison](docs/districts.png)

**Explore your suburb in context.** Open Crime Map and select Historical SAPS districts. Search a suburb, select a calendar quarter and compare nine categories across 1,167 police districts. The bundled archive covers January 2020 to September 2025. The map shows recorded counts for whole districts. The separate suburb density layer uses only approximate local reports. See [how the map works](docs/guide.md#historical-map-and-playback).

* Weekly automated checks for new [SAPS-derived monthly data](https://github.com/afrith/crime-stats). Enable **Check GitHub for district updates** for automatic retrieval when opening the layer. The app also works offline with its shipped snapshot.
* Authorised JSON, GeoJSON and HA sensor input, with an activity indicator that calls out sparse or delayed coverage.
* Watch centres that follow Home Assistant zones. Companion App actions open a report or acknowledge it.
* Play and scrub the incident timeline, enable one-tap suspicious activity reporting, or select the [compact card](docs/compact.png) for the main dashboard.
* English and Afrikaans dashboard and setup options. Choose the language in the visual editor.

**Upgrading from 1.0.0** — Update with HACS or replace the component folder, restart Home Assistant and reload the dashboard. Your existing watch settings and reports are retained. The new external checks and one-tap reporting default to off.

## What data will I see?

The integration opens with an empty incident list. An administrator can add local reports immediately. A watch operator with permission can also supply a [structured local file or HA sensor](docs/guide.md#authorised-file-import). The integration does not join groups, log into services or republish headlines. Local coverage depends on participating providers and the reports they share. Use independent judgement and official reporting channels. This is not an emergency service.

All incident reports are labelled unverified. The separate historical comparison includes [July–September 2025 and 2026](https://www.saps.gov.za/services/downloads/2026/2026-2027_-_2nd_Quarter_WEB.pdf#page=20) and selected [SAPS provincial rates](https://www.saps.gov.za/services/downloads/2025/2025-2026_-_4th_Quarter_WEB.pdf#page=19) for January–March 2025 and 2026. These never create alerts or map pins.

The map covers Eastern Cape, Free State, Gauteng, KwaZulu-Natal, Limpopo, Mpumalanga, North West, Northern Cape and Western Cape. Search runs locally with 13,535 place and province entries. Street tiles are optional. The bundled regional map is generalised and unsuitable for navigation.

## Install

Use Home Assistant Core 2026.12 or later. Tested with 2026.12.2. Back up your configuration before upgrading.

1. Download and extract [crime-watch-za-v1.17.0.zip](https://github.com/skstussy/ha-crime-watch-za/releases/download/v1.17.0/crime-watch-za-v1.17.0.zip) into your Home Assistant configuration directory. Check that the resulting path is `/config/custom_components/crime_watch_za/manifest.json`. The source ZIP is for development.
2. Restart Home Assistant. Under **Settings → Devices & services → Add integration**, search for **Crime Watch ZA**. Set your Home radius and notification preferences. Leave file import off unless you have an authorised file.
3. Refresh the browser or Companion App. Edit a dashboard, choose **Add card → Crime Watch ZA**, then select a theme, starting tab, default period and home marker preference. A wide section or panel view gives the map more space.
4. Open **My Watch Areas**. Check Home against the location configured in Home Assistant. Choose categories, severity and quiet hours. No manual resource entry is needed.

### HACS custom repository

Add `https://github.com/skstussy/ha-crime-watch-za` under **HACS → Custom repositories** as type **Integration**. Download Crime Watch ZA, restart, then follow steps 2–4. The repository root must contain `hacs.json` and `custom_components/`. HACS support does not imply inclusion in its default catalogue.

## Features

* Six responsive tabs, a visual editor, six colour themes including High contrast, and a local map with pan, zoom, fullscreen, clustering, heatmap, approximate pins and filters.
* Eleven incident categories, four severity levels, a 1–100 km radius per area, and up to 25 areas including Home. Distance and bearing use Home unless you select Near me.
* Day, week and month charts, rolling comparisons, day of week, time of day, hotspots, and count comparisons for areas with sufficient reports.
* Home Assistant persistent notifications or a registered Companion App target, plus daily and Monday summaries and unusual activity alerts.
* Sixteen sensors, one GPS binary sensor and 14 native device triggers on one Crime Watch ZA device. The [guide](docs/guide.md) explains the different time windows and alert rules.

## Privacy

The dashboard defaults to administrators. Enabling shared viewing gives all signed-in HA users access to reports and watch coordinates including Home. Hiding the pin is visual only. Sensors, service calls, events, notification history, backups and Recorder have their own Home Assistant access and retention rules. Avoid private labels. The report model has no description, name or street address field.

## Development

The asynchronous integration lives in `custom_components/crime_watch_za`. A DataUpdateCoordinator schedules imports and summaries. The model handles minimisation, matching, time windows and duplicate suppression. Providers return validated records and cache metadata. Dashboard requests use the authenticated Home Assistant WebSocket connection. The frontend and all runtime JavaScript dependencies ship together. No build is necessary to install.

Use Python 3.14.2+ and Node 24 from the repository root. In an isolated environment run the following commands. The full Core test uses a temporary configuration directory.

```sh
python -m pip install -r requirements-test.txt
python -m playwright install chromium --only-shell
npm ci
node frontend/build.mjs
ruff check .
ruff format --check .
python -m pytest -q
python -m tests.core_smoke
python tests/setup_smoke.py
python tests/browser.py
python tools/package.py
python tests/portal.py
```

On Windows the browser test uses installed Microsoft Edge. The browser test regenerates the labelled screenshots. To update the gazetteer run `python tools/places.py /path/to/ZA.zip`. To update the regional layer, install pyshp 3 and Shapely 2, then run `python tools/geography.py /path/to/folder` with Natural Earth 1:10m cultural files named `roads.zip`, `urban_areas.zip` and `admin_1_states_provinces.zip`. Run `python tools/brand.py` to regenerate the PNGs from the shield SVG.

The validation workflow checks the bundle, lint, tests, archive, HACS and hassfest. For a release, match the manifest version to the resource URL, rebuild and run the tests, then run the packaging script. The versioned installation and source ZIPs plus SHA-256 checksums appear under `dist/`.

## Licensing

Original code and shield artwork are MIT licensed. [Third-party notices](custom_components/crime_watch_za/www/NOTICE.txt) cover Leaflet, Leaflet.markercluster, Leaflet.heat, Lucide and h3-js. Modified GeoNames data is CC BY 4.0. Natural Earth geography is public domain. See [source notes](docs/sources.md) for attribution and limitations.

<p align="center">
  <strong>☕ Tip Me</strong> · <a href="https://ko-fi.com/skstussy43571">Ko-fi</a> · <a href="https://www.paypal.com/donate/?hosted_button_id=G2PU9CH6A53HU">PayPal</a>
</p>
