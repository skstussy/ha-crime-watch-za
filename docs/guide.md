# Crime Watch ZA user manual

[Installation](../README.md#install) · [Source notes](sources.md) · [Troubleshooting](troubleshooting.md)

## First use

Confirm your Home Assistant location in **Settings → System → General**. The Home watch follows those coordinates. The card starts with a 7-day view and a hidden Home pin. The integration starts with a 5 km Home radius, all categories, a Low minimum severity, equal quiet times, persistent notifications enabled, and no scheduled summaries or external input.

Seeing **Local only** and **No matching reports** is normal after installation. The historical SAPS panel works immediately. A blank map cannot establish safety. This tool has no connection to emergency dispatch.

## Overview and Crime Map

Choose a watch, period, category and severity. The selected watch limits results to its categories and radius. **All reports** removes both limits. Severity selects one level for viewing. It does not change alert thresholds. The cards count matching reports and High or Critical reports, and show the shortest distance to Home. The last update is the last saved local submission or successful file check, even when that file was unchanged. Times use South African Standard Time (UTC+2).

**Explore** opens Crime Map. Drag or pinch, use the zoom buttons or enter fullscreen. Tap a numbered cluster to expand it and a coloured category marker for details. Toggle the radius, Home pin, incident markers and heatmap independently. The heatmap shows relative concentration in the current view. Its colours are unrelated to severity.

Search at least two letters of a place name. Choose a result to centre the map and switch to All reports. The other filters remain in effect. Select Home again to return. Search and map clicks never change your HA location. **Online streets** requests map tiles from OpenStreetMap for the currently viewed area. Leaving it off keeps map requests within HA.

## Enter or remove an incident

As an administrator, open Crime Map and tap the approximate location, then **Add report**. The header shortcut starts at the selected watch centre. Confirm the coordinates, category, severity and occurrence time in SAST. Save only genuine reports that you have permission to record. This may trigger notifications immediately. To remove a local entry, open its detail view and confirm **Remove**. Previous alerts cannot be recalled.

The form accepts no narrative, victim information, photos or suspect details. Coordinates are rounded to 0.01 degrees before storage and matching. This can shift a point by hundreds of metres, including across a radius boundary. The geographic input bounds are a rectangular regional check, not legal borders. Never rely on map pins for a precise location.

The Incidents tab orders reports by occurrence. Tap a row to compare received and occurrence times. Reports received over an hour late are marked delayed. A direction such as NE is a compass bearing from Home. A blank bearing indicates nearly coincident points.

## My Watch Areas

Edit Home or add Work, School or Custom locations. You can also start a watch by tapping Crime Map. Use generic labels, such as Work. Choose 1–100 km and at least one category. Up to 25 watches including Home are supported. Removing a watch leaves the underlying reports intact.

Set a minimum severity from Low, Moderate, High or Critical. Quiet hours begin at the first time and end just before the second. For example, 22:00 to 06:00 crosses midnight. Equal times turn quiet hours off. A disabled watch still appears in filters. Watch settings apply to notifications and incident triggers. Metric changes remain available for independent automations.

## Alerts and summaries

Settings and the native integration options share the same delivery configuration. Choose Home Assistant for persistent notifications or a registered mobile_app notification service. If a selected service disappears or fails, the integration attempts a persistent notification. All processing continues while the card is closed, as long as HA and the integration are running.

* New reports at most one hour old can alert. At least one enabled watch must match distance, category, severity and current quiet-hour rules. Suppressed alerts are not replayed.
* High and Critical reports trigger both the general incident event and the urgent event, with a single built-in notification. Avoid subscribing one automation to both if it should run once. Phone notification delivery and operating-system priority remain device dependent.
* Provider IDs are hashed. A second report of the same category in the same rounded cell within five minutes is also suppressed. This heuristic can combine distinct reports or miss duplicates across cells. Batches combine notifications and show up to six messages plus a remainder count.
* An increase requires at least 28 reports in the preceding 28 days outside the latest 24 hours, activity in at least 14 of those daily buckets, a fresh report, and at least five reports in the latest 24 hours reaching three times the baseline daily mean. One increase alert per area per SAST date. This is a reporting-volume heuristic.
* Daily and Monday summaries cover a rolling 24 or 168 hours. They run at the first eligible check at or after the configured SAST hour that day. They count each report once across enabled, non-quiet watches. Summaries and increase checks include every severity in the watch categories. Quiet watches are omitted. No eligible watch means no summary until a later eligible check that day.
* Turning off notification delivery leaves device events enabled. Delivery keys are persisted before dispatch to avoid repeats after restart. A shutdown during delivery can lose a notification. There is no guaranteed delivery or catch-up for missed days.

## Statistics

The report period can be 24 hours, 7, 30, 90 or 365 days. Trends group by SAST calendar days, Monday weeks or months. Edge buckets can be partial. The comparison uses the preceding window of equal length where retention allows. Empty intervals can represent missing input. No correction for coverage, population or overlapping watches is applied.

Hotspots require at least three reports in one rounded cell. Area comparisons require two watches with at least 20 reports each after matching. These are display thresholds, not significance tests. The time-of-day chart uses four-hour blocks. The fixed SAPS rates use the police publication's own population denominator and periods. They are independent of the local report filters.

## Home Assistant automations

Select **Settings → Automations & scenes → Create automation → Add trigger → Device → Crime Watch ZA**. Choose one of nine metric changes or five watch events. Use a numeric state trigger on a sensor for a custom threshold. The integration device lists all sensors, even if entity IDs have been renamed.

| Sensor and matching change trigger | Meaning |
|---|---|
| Recent reported incidents | All reports less than 24 hours old |
| Incidents within radius | Home watch category and distance matches in 24 hours |
| Nearest reported incident | Nearest matching Home report in km, or unknown |
| Latest incident category | Most recent matching Home category, or unknown |
| Latest incident time | Most recent matching Home occurrence timestamp, or unknown |
| High-priority incident count | High and Critical Home matches in 24 hours |
| Monitored areas | All saved watches including Home |
| Data source availability | Local only, Waiting, Available, Delayed or Unavailable |
| Last successful update | Last local submission or successful file check, or unknown |

The five additional triggers are new incident, high-priority incident, unusual increase, daily summary and weekly summary. HA displays timestamp sensors in the viewer's configured timezone. The dashboard uses SAST.

## Authorised file import

Only enable this if a trusted operator has granted permission to process these records. The integration has no remote access to a watch network. Arrange for the operator or a separate authorised exporter to replace `/config/crime_watch_za.json` atomically. The file belongs beside configuration.yaml. No YAML changes are needed. An empty JSON array `[]` is a safe connectivity check and creates no reports.

Use UTF-8 JSON with a top-level array, at most 1 MiB and 1,000 objects. Each object has these fields.

| Key | Expected value |
|---|---|
| id | Optional stable opaque string of 1–128 characters. No personal data. |
| time | Actual occurrence time as ISO 8601 with offset or Unix seconds, within the last 365 days |
| lat, lon | Numeric approximate latitude and longitude in South Africa |
| severity | Low, Moderate, High or Critical |
| category | One of the codes below |

`housebreaking`, `armed_robbery`, `vehicle_theft`, `hijacking`, `theft_from_vehicle`, `assault`, `vandalism`, `suspicious`, `fraud`, `disturbance`, `other`.

The coordinator runs roughly once a minute and checks the file at most every five minutes. It skips unchanged content using modification time and size. A file older than 24 hours is delayed. Invalid records reject the whole batch. The last successful records remain available. Correct the file and replace it with a new modification time. This is an append-only import. Removing a row from the input does not delete a stored report. Disabling import stops new checks. Previously imported reports retain their source labels.

## Retention and removal

The private HA store holds up to 5,000 newest reports for up to 365 days, plus watches, source metadata and deduplication keys. Keys expire after 366 days. The file is not encrypted by this integration. Secure the HA host, backups and import directory. Limit dashboard sharing. Removing the config entry clears its local store. Remove the operator file and any retained backups separately if appropriate. Uninstall the integration through HACS or remove its directory and restart HA.
