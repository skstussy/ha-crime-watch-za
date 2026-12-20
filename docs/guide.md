# Crime Watch ZA user manual

[Installation](../README.md#install) · [Source notes](sources.md) · [Troubleshooting](troubleshooting.md)

## First use

Confirm your Home Assistant location in **Settings → System → General**. The Home watch follows those coordinates. The card starts with a 7-day view and a hidden Home pin. The integration starts with a 5 km Home radius, all categories, a Low minimum severity, equal quiet times, persistent notifications enabled, and no scheduled summaries or external input.

Seeing **Local only** and **No matching reports** is normal after installation. The historical SAPS panel works immediately. A blank map cannot establish safety. This tool has no connection to emergency dispatch.

## Live Intelligence

After updating, restart Home Assistant Core and refresh the dashboard. Open **Live Intelligence** or **Live** on narrow screens. Select Home, a watch, the monitored area, Near me or All reports. The timeline follows that selection and always spans up to 30 days. Incident list filters apply separately. The source performance table always uses the saved monitoring area, falling back to Home.

* **Timed reports** show the reported occurrence and first receipt where available. A provider may supply an approximate time.
* **RSS mentions** show the publication time. A separate reported date appears only when supported by the bulletin. First seen is when this installation found the item. For older imports that time may be unknown.
* **National search** uses GDELT's indexing time. **Private bulletins** use the sender's message date. These dates cannot establish when an event happened. Both views require an administrator.

Expand a source to see freshness, exclusions, repeated classifications, failures and the next scheduled attempt. The percentage describes the share of current classifications with named places. A name may lack a unique map centre. Daily counters measure first detections on front pages over 30 and 90 SAST calendar days, including possible follow-ups. They exclude archive imports. The mean delay measures publication to first detection on this installation. The initial baseline can include older items. Counters accumulate from upgrade and reset on a scope change. Two publishers can repeat a single event. Off, failed and stale feeds can all hide incidents.

### Discovery and freshness

In **Settings → Discovery and freshness** choose a publication window of 6 (default), 12, 24 or 48 hours. Older eligible items beyond six hours receive a Delayed label. The integration never promotes them to Critical. Existing switches carry over. The upgraded parser and changes to the window establish a silent first check. News counts are separate from incident totals.

**Adaptive RSS checks** start off. When enabled, active local or regional feeds with an ETag or advertised interval can be checked in about 15–30 minutes. National checks stay near an hour. Quiet feeds can move to two or six hours. Checks are staggered after initial loading. RSS time-to-live values and retry delays can extend the interval. Polling cannot make an unpublished event visible. Archive pace is a separate control.

**Experimental national search** sends a fixed country-wide crime query to [GDELT DOC](https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/) at most hourly, with backoff on failure. It examines up to 100 indexed headlines from the last 24 hours. No GPS, watch or saved place is sent. The provider sees the request IP. Only resolved classifications are retained. Results can be sparse, delayed, rate limited or unavailable. This source never sends alerts.

**Security bulletins.** Use the authorised RSS input for a publisher-approved RSS 2.0 feed. For multi-event reports the reader recognises bulletin headings and two or more separate, numbered, bulleted, timed or ISO-date-prefixed lines. Include the topic and public suburb together on each line. Avoid addresses, names and links. Very long entries, ambiguous places and some formatting will be skipped. An administrator can map alternate public estate, centre or development names to supported suburbs. Exact private locations are unnecessary.

### Private bulletins

1. If you receive permitted email bulletins, use a dedicated mailbox or folder with a trusted provider-side filter. Set up [Home Assistant IMAP](https://www.home-assistant.io/integrations/imap/) with a narrow search and matching folder. Optional [Google Alerts](https://support.google.com/websearch/answer/4815696?hl=en) can arrive this way. Search terms you enter there are shared with Google. Prefer general terms and match areas locally.
2. Under **Settings → Private bulletins**, choose the IMAP entry, enter the exact folder and a single approved sender address, then save. Use the entry ID suffix to distinguish integrations. Crime Watch never requests mail credentials. A sender address alone is not proof of authenticity.
3. Only new `imap_content` events flagged as initial with a valid message date within 24 hours are considered. Repeated events, attachments and mailbox history are excluded. Subject matching works without body text. If you explicitly include text in HA's event, the reader can also inspect individual lines. Consider access to HA events, logs, Recorder, other automations and backups before enabling text. Crime Watch stores the configured sender, folder and entry ID privately. It does not store the original subject or body.
4. Optional email notices require the selected fixed topics, a saved monitoring radius, notifications and active Home alerts outside quiet hours. They are limited to one per hour for messages up to six hours old. They are unverified, never create incidents and use the configured primary notification target. Normal HA fallback applies. Leave disabled if the mailbox is untrusted.
5. Each private channel keeps at most 120 coarse findings for 30 days. Same-topic entries at the same named place during one clock hour may merge. Disabling a channel removes its list. Changing the selected mailbox or sender also clears its previous results.

### Proximity and destinations

In **Settings → Proximity and destinations**, select a saved watch to use a different radius when the primary phone is inside it. Outside, the stationary or automatic travel radius applies. Enable **Send proximity alerts** and notifications for the following options. All default off.

* Entry alerts apply to newly nearby qualifying reports after a usable baseline. Recovery from a missing fix never sends an immediate entry alert.
* A single reminder may be delivered after at least five minutes nearby. The report must still be at most 15 minutes old.
* Distance priority raises eligible close reports to High within the selected threshold, bounded by the active radius. Critical severity still takes precedence.

Home categories, severity and quiet hours apply. Only timed local, file and HA sensor reports qualify. News, private mail, discovery results and historical statistics never generate these movement alerts. Report actions open the original detail or map view.

## Monitoring and alerts

After updating, restart Home Assistant Core and refresh the dashboard. Existing subscriptions carry over. Additional topics, quiet-hour exceptions, household destinations, history and travel options start off. Administrators control these settings.

### Choose the alerts

In **Settings → Topic notifications**, select murder, home invasion or robbery, kidnapping, shooting, hijacking and armed robbery. The original break-in and robbery switches remain under **Local news alerts**. Robbery includes home and armed robbery. An explicitly selected subtype takes priority over the broader switch. Primary phone topics follow the fixed selection unless you enable a separate selection and background news matching.

Critical and High are labels in Crime Watch ZA. They leave phone Focus settings intact. The six additional topics default to Critical when selected. A quiet-hours exception applies to that news topic on all configured phones. Leave exceptions empty for normal Home quiet hours. Changes to topics or recipients can start a fresh silent baseline.

**View details** and **View map** open the first report in a batch or the national news view for the topic. Set the correct dashboard path and use the full card. News actions use a topic key so links contain no phone position or watch name. They can include other publications on the same topic. Repeated headlines, ambiguous places and apparent follow-ups can be filtered out. The English and Afrikaans rules can miss reports or merge separate stories. Multiple sources can repeat a single account.

### Read coverage and briefings

Expand **Monitoring status** for the selected watch, Near me or national view. It counts groups of publications over seven and 30 days, lists up to 12 matching publishers and shows the most recent matching times. A connected feed with an undated latest item or one older than seven days counts as stale. A feed with no local match can still work. Enable decline warnings for at most one message per day when the combined count of stale and unavailable RSS feeds increases.

**Home briefing** uses rolling 24-hour and seven-day windows. It shows high and critical reports, leading category and the latest overnight period from 18:00 to 06:00 SAST, including a night still in progress. Percentage changes require at least ten reports in each window. The news line covers the saved monitoring radius or Home if unset. Select daily and Monday summaries in Notifications, then set minutes and the Monday hour in **Briefings and diagnostics**. Scheduled messages cover active watches and add the Home breakdown when Home alerts are active.

### Set up phones and maps

Near me can follow a valid fix and show its accuracy circle. Turn following off to pan. In **Travel and household**, the normal background radius applies at Home and Away. With automatic travel enabled, movement beyond GPS uncertainty can activate a larger radius for five minutes away from Home. Use a travel radius at least as large as the normal radius. The previous fix used for movement is held in memory only. Arrival briefings require crossing into an enabled watch after a valid fix. GPS warnings follow a transition from usable to unusable. Both options have a one-hour cooldown.

For up to three additional consenting phones, pair each GPS tracker with a different Companion App destination. Check these pairings carefully. Enable background proximity alerts, notifications and Home alerts. Each additional phone has its own radii, timed report switch and topics. Failed additional deliveries stay separate and never redirect to another recipient. Saved tracker and destination IDs remain in HA configuration. Consider access to HA backups, events, sensors, Recorder and notification history.

Use the layer icons, adjustable heat radius, radar sweep, timeline and collapsible legend on the report map. New markers and clusters briefly pulse with full motion enabled. The street layer remains optional for fixed watches. Near me and the monitoring area use offline geography. See the [OpenStreetMap tile policy](https://operations.osmfoundation.org/policies/tiles/) for online usage. No additional external map service is enabled.

In the visual card editor, drag Overview widgets or use the ordering buttons. Choose animation, glass, larger controls and wall display options. The card picker also offers `custom:crime-watch-za-gps`, `custom:crime-watch-za-coverage` and `custom:crime-watch-za-alerts`. Private status and history require an administrator.

### Check decisions and automations

**Test GPS alert** checks near, repeated and distant synthetic reports in isolation. It sends nothing. **Send test notification** contacts the selected service. Optional alert history stores up to 100 decision entries for seven days with time, kind, count and reason. It excludes coordinates, message text and device IDs. Turn it off to clear it. Service acceptance cannot confirm device receipt.

Find **Critical alert** (15 minutes), **Local coverage**, **Active feeds** and **Stale feeds** on the integration device. GPS accuracy, last alert and nearby shooting and hijacking mention sensors start disabled to limit recording. Enable them individually if needed. The GPS sensors describe the primary tracker. The coverage sensor uses the saved monitoring radius or Home. A critical match can trigger automation even when push delivery is unavailable.

## Local news alerts

1. In **My Watch Areas → Guided setup**, choose a public suburb or town and radius. The second step offers national news, alert topics, coverage, pace and delivery. Review the choices before applying them. Delivery settings also apply to regular incident notifications.
2. Turn on **National news and regional alerts** and **Send notifications**. Enable **Break-in mentions**, **Robbery mentions** or both. Home alerts must also be enabled. Home quiet hours apply unless explicitly overridden for the topic. News has no reliable severity rating and uses its own topic switches. Both topics default to off.
3. Optionally extend the radius with the police precinct containing the selected public centre or with that precinct and others sharing a boundary segment. **Additional precinct mentions** lists matches beyond the radius separately. This uses simplified historical boundaries and public place centres. No district match means radius only. No new data comes from police stations.
4. For phone matching, configure a consenting GPS tracker, background proximity alerts and **Also match the background phone radius**. A fresh fix with known accuracy is required. GPS matching adds to the fixed area and never includes bordering precincts. A stale phone pauses the phone check only. Viewing Near me by itself changes no background settings.
5. In **Settings → Choose RSS feeds**, untick unwanted publishers and save. This stops their checks and drops their retained mentions. The optional authorised RSS slot needs a URL. The separate alerts.live country check follows the national news switch. Turning news off clears retained mentions and the notification ledger.
6. Save settings and select **Send test notification**. This admin-only control checks the saved destination once per minute at most. The message is labelled TEST ONLY. It does not create an incident or simulate a GPS event. A service acknowledgement cannot establish phone receipt. Home Assistant receives a persistent notification if mobile delivery fails.

**What qualifies.** The first successful snapshot of each feed establishes a silent baseline. Later checks consider only new front-page mentions published within the configured window (six hours by default). A recognised bulletin date before yesterday in South Africa is excluded. Unknown occurrence dates remain possible. A publication is never a verified incident. Archive checks, phone movement and quiet-hour catch-up do not send alerts. A title or bulletin digest suppresses repeat notices for at least a day and up to the selected window. Another mention of the same topic in the same public place within an hour is suppressed, which can merge separate events. Push messages omit the place, coordinates and article text. News events carry a topic and priority and never increase incident counts.

**Coverage and timeline.** Local coverage describes the selected place and places whose centres are within the radius. It shows news mentions from seven days and distinct feed names over 30 days. Feeds can repeat one story. This is not a safety rating. Open **Incidents → Reports and news timeline** to compare report times with publication times. Private signals have no coordinates and appear only in the administrator’s All reports timeline. Use the dashboard card editor for layout, compact mobile spacing and overview widget visibility.

## Monitoring area

1. As an administrator, open **My Watch Areas → Set monitoring area**. Type at least two letters of a town or suburb. Select the entry with the right province. Only unique public centres can be saved. Refine the search if more than 60 places match.
2. Choose a whole number from **1 to 100 km** and select **Save monitoring area**. The dashboard opens the area. Use the **Watch** selector to return to it later.
3. Choose **Overview** for [break-in coverage](#checking-local-coverage) or **Crime Map** to explore. Distance, bearing, radius and the initial historical district use the public centre. The Home pin, street tiles and report buttons are hidden in this view.
4. Under **My Watch Areas**, use **View coverage**, **Edit monitoring area** or **Clear monitoring area**. Clearing removes this choice and keeps your regular watches and reports.

This single monitoring area is stored in Home Assistant and visible to authorised dashboard users. It starts unset, including on upgrade. The search uses the bundled directory. Changing the area does not change your Home position, background GPS, alert watches, Community Wolf selection or feed subscriptions. Changing it also moves any enabled local news alerts. Use **New area** for regular incident notifications.

[Example using simulated data](breakins.png)

## Community network

The [operator portal](network.md) works separately. It accepts invited reports for all nine provinces. In **Settings → Approved network feed** enter `local` for the private file option or the operator's public HTTPS URL ending in `/v1/reports.json`. Save. Leave the field empty to disable community imports. No automatic upload or report forwarding takes place. The portal requires a separate invitation.

After a successful import choose **Filters → Report source → Community network**. Review counts by province, the latest time and the number of unavailable partner exports. Resident reports use approximate public place centres and are hidden for radii below 2 km. Partner entries use approximate coordinates with a 1 km uncertainty label. Review dates and local coverage before interpreting any result. Community snapshots remain separate from alerts and historical statistics.

## Automatic incident feeds

1. As administrator open **Settings → Automatic incident feeds**. Enable **FORGE Map news reports** to check the public export every six hours. Adaptive checks can shorten this to one hour when the export has an ETag and a timed report from the last day. Optionally enter one [authorised watch URL](watch-feed.md) to check every 15 minutes. Save settings. Checks run on the HA host even when the browser is closed. Both are optional.
2. Open **Overview → Near me** or a saved watch. Start with **All categories** and **All levels**. Select a report source. **Feed total** counts accepted records across that snapshot. FORGE shows timed and date-only records separately. **Matching filters** counts visible matches after combining sources, removing duplicates and applying the current filters. Local reports take precedence. Expand **FORGE Map by province** for unfiltered counts and latest occurrence times in all nine provinces.
3. Check **Latest in feed** before interpreting a blank map. **Show older matches** widens the period when an older report fits the other filters. **Historical district statistics** opens recorded residential burglary totals for the district at the selected watch centre. These are historical counts. A district may include several suburbs.
4. Open a report for its source, occurrence, receipt time and location precision. FORGE only supplies a broad stream. Accepted items appear as **Other reported incidents** and **Unrated**. Selecting Housebreaking or a specific severity excludes them. A reported uncertainty greater than your watch radius also excludes the record. The approximate point and estimated time can still put an incident on the wrong side of a boundary.
5. Clear the URL or disable the source and save to remove its snapshot. A failed update keeps the previous accepted snapshot marked **Unavailable**. Backoff increases up to a day. A successful check can still return old reports.

Online incident snapshots are display only. Optional RSS notifications follow the separate rules below. They contribute to dashboard charts, the availability sensor and last update time. Incident sensors, watch alerts, incident events and scheduled summaries use local, file and HA sensor reports. Avoid treating news volume as a crime rate. To send incident alerts from an authorised operator, arrange a trusted local file or HA sensor.

The provider sees the HA host's public IP address and HTTP request. The integration sends no GPS, Home or watch coordinates. Feed URLs are stored in HA options. Never enter anything secret. Only enable dashboard sharing if the provider permits your viewers to see the data.

## Near me

1. If you want to share location with Home Assistant, enable [Companion App location sharing](https://companion.home-assistant.io/docs/core/location/) on your phone. Use only a device you have permission to use. A zone name alone cannot supply distances.
2. Open **Overview → Near me**. Select your phone from the GPS trackers visible to your HA account. Choose **Nearby radius** from 1 to 100 km. The default is 5 km. Use **Back to watch** to return to the previous area.
3. If several phones have the same name, match the first part of the label to the text after `device_tracker.` in **Settings → Devices & services → Entities**. The picker also shows reported accuracy and the last update time in SAST for recent trackers. A smaller error estimate alone cannot identify your phone. Check the full entity ID below the picker after selecting.
4. Open **Crime Map** or **Incidents**. The radius, distance and compass direction use the latest phone position reported to HA. Period, severity and category filters still apply. As the tracker changes, the map recentres. The historical layer always shows whole police districts.
5. Select **Home** or another watch to stop. Opening Settings, opening My Watch Areas, choosing a search result, or reloading the dashboard also ends the current view. Auto-open can resume Near me on reload.

The card uses the HA tracker update time. It cannot verify when the phone acquired the GPS fix or whether permissions have since changed. A missing or unavailable position, a tracker update at least 30 minutes old, coordinates outside the map region or a reported error larger than the radius pause the view. Unknown accuracy is labelled. Phone positions and rounded reports can both affect matches near the edge. No matching reports does not establish safety.

By default, the full card keeps the selection in memory. **Remember phone and radius on this browser** stores the tracker entity ID, radius and optional **Open in Near me** choice for this HA user and dashboard path. **Remember filters** separately saves period, category, severity, report source and collapsed state. Clear either checkbox to forget that preference. Avoid saving choices on shared devices. Browser preferences contain no coordinates. The compact card uses temporary choices. Home Assistant and the Companion App retain their own data according to their settings. Street tiles and report entry are disabled while following the phone. Existing saved watches continue to handle notifications.

### Background GPS and sensors

Administrators can independently select one consenting tracker in **Settings → Background GPS monitoring**, choose 1–100 km and save. Enable **Send proximity alerts** separately for notifications. The coordinator reads the HA tracker on each cycle, normally once a minute. A positive accuracy estimate within the radius and an HA update less than 30 minutes old are required. A missing fix pauses matching. The integration stores no route. The tracker ID stays in HA options. Proximity entities can reveal activity near a phone to people with entity or recorder access. Review permissions and retention before enabling.

The GPS available binary sensor is unknown until a tracker is selected. The nearby count, nearest distance in km and latest age in minutes cover 24 hours of local, watch file and HA sensor reports matching Home categories and severity. They use Home when background GPS is disabled. When a selected tracker loses its fix, these readings become unknown. Alerts require a newly added qualifying report up to 15 minutes old, Home alerts and notification delivery enabled, and a time outside Home quiet hours. An alert already triggered by another watch is suppressed. Moving closer to an old report cannot trigger a new notification.

News adds five sensors. **Nearby robbery mentions 30d** counts separate robbery publications with public centres in the background GPS radius or Home radius when GPS monitoring is disabled. It becomes unknown when a configured tracker is unusable. As with the existing proximity sensors, Home Assistant can record count history. Available news feeds counts successful RSS and alerts.live checks. Delayed RSS counts connected feeds whose newest item is undated or over seven days old. Nearby residential break-in mentions and local break-in news coverage use public place centres in the same radius over 30 days. They never produce incident notifications. The original Home sensors are unchanged.

### Card appearance and history

In the visual editor choose **Home Assistant · Native** for live HA colours, fonts, borders and shadows. A previously chosen theme remains selected. Choose **High contrast** for brighter text, stronger outlines and underlined links. The card follows the reduced motion preference on your device. **Custom colours** offers background, panel, text and accent controls. Check contrast on the device. In **Crime Map** you can hide roads, urban areas or place labels on the offline map. **Incidents → Reports and news timeline** interleaves the latest 60 report and news entries by occurrence or publication time. News topics may group several stories.

Choose **Historical SAPS districts → Historical shading → Residential burglary heatmap** to display recorded counts over whole district polygons. Choose **Compare police districts** for the previous and selected 12 months. Each total requires four consecutive complete quarters. **Rolling 12 months** shows five end quarters. The separate suburb density layer compares up to ten nearest-place groups. Counts have different populations and reporting coverage.

## Overview and Crime Map

Choose a watch and period. Open **Filters** for category, severity and, when online incident feeds are enabled, report source. Closing the filters keeps active choices visible. **Reset filters** clears those choices and returns to the card’s configured period. It keeps the selected watch and radius.

On phones, **Map**, **List**, **Stats** and **Areas** open Crime Map, Incidents, Statistics and My Watch Areas. In **Settings**, use **Jump to setting** to reach a section or the save button. Changes take effect when you select **Save settings**.

The dashboard separates two kinds of information.

* **Reports** uses the selected period. On larger cards, each bar counts reports in one of 12 equal intervals, oldest first. The ring shows the share marked High or Critical. The nearest report shows distance and direction from home, the monitoring centre or the selected phone.
* **News mentions** uses a separate 30-day publication window. Choose a count to open the break-in or robbery map for the selected area. A dash means no matches were saved and no news outlet was available. Zero means no matches were found in available coverage. Both can miss incidents. Publication dates may be much later than the events.

The selected watch limits results to its categories and radius. **All reports** removes both limits. Severity selects one level for viewing. It does not change alert thresholds. The last update is the last saved local submission or successful source update, including an unchanged file or online check. Times use South African Standard Time (UTC+2).

Hover over a recent incident or focus it with the keyboard to highlight its visible map marker or cluster. The dashboard follows your device’s **Reduce Motion** preference. The skyline is decorative and uses no location data.

When no timed reports match, **Latest news by place** shows up to three matching news entries from the past 30 days. Each shows the source and publication time in SAST. **Delayed** means the publication is over a day old. Selecting an entry opens its topic on the news map. These entries do not increase incident counts or trigger additional alerts.

**Serious crime** adds shortcuts for murder, home invasion / robbery, kidnapping, shooting, hijacking and armed robbery. On small screens the group opens automatically when there are matches. Tap a count to see the corresponding **News by place** filter. Each count covers mentions tied to named places in the selected area or phone radius. **All reports** shows national results. The map counts places, so several mentions can share one circle. Ambiguous places may be counted but remain unmapped.

The reader groups home invasions with home robberies. Home and armed robberies also appear in the broader robbery count. Avoid adding the figures together. Murder, kidnapping, shooting and hijacking use current RSS snapshots of publications from the last 30 days. Stories can leave a feed earlier. Headlines may describe earlier events, investigations or court proceedings. These shortcuts do not create incident reports or send new alerts.

**Explore** opens Crime Map. Drag or pinch, use the zoom buttons or enter fullscreen. Tap a numbered cluster to expand it and a coloured category marker for details. Toggle the radius, Home pin, incident markers and heatmap independently. The heatmap shows relative concentration in the current view. Its colours are unrelated to severity.

Search at least two letters of a place name. Choose a result to centre the map and switch to All reports. The other filters remain in effect. Select Home again to return. Search and map clicks never change your HA location. **Online streets** requests map tiles from OpenStreetMap for the currently viewed area. Leaving it off keeps map requests within HA.

## Historical map and playback

Choose a map layer on **Crime Map**.

* **Historical SAPS districts** shows police-recorded counts. Pick one police category and a calendar quarter. The colour breaks are 0, 1–9, 10–49, 50–99 and 100+. Grey or a dash means unavailable. Search for a suburb to select the district containing its place centre or tap another polygon. The prior-year value uses the same calendar quarter. A suburb can cross district lines. Whole district counts are affected by population, station changes and reporting patterns. Do not interpret them as a crime rate or assign them to a specific street. Watch settings, severity and incident periods do not filter this layer.
* **Suburb report density** groups matching historical local and authorised reports by nearest indexed place within 2 km. The fraction shows mapped versus selected reports. Sparse areas can have unmatched reports. Place centroids are approximate, and unverified reports do not establish the number of crimes in an official suburb.
* **Incident reports** supports Play, Pause and a time slider when there are results. Each of 24 steps adds reports by occurrence time from the start of your filter window up to the displayed SAST time. Playback never fires notifications.

The map opens with bundled history. The optional GitHub check uses the viewing browser when the district layer opens. A successful check is cached for 24 hours in the loaded page. GitHub sees the network request and IP address. The request omits credentials, referrer, watches, coordinates and report details. If retrieval fails the card retains previously validated session data or the bundled archive. Check the quarter label for actual coverage. The update status only describes the archive check.

## Quick access and language

The visual card editor offers English, Afrikaans or the Home Assistant interface language. The compact card shows the latest two matches and expands to the full dashboard. It appears in the picker as **Crime Watch ZA · Compact**. Its custom type is `custom:crime-watch-za-compact`.

Use **Quick report** to open a category picker. Tapping a category immediately records an unverified Moderate report for the current time at the rounded watch centre. With All reports selected it uses Home. For direct entry enable **One tap** in the visual editor. The suspicious activity shortcut then saves with one tap and can send notifications. It is off by default. Use the regular form for any other location or time.

The activity indicator compares the last 24 hours with the prior 28 days for the selected watch, independent of the display filters. Fewer than 28 prior reports or fewer than 14 active daily buckets means insufficient history. Without a fresh imported source it shows limited coverage once that sample threshold is met. At most moderate confidence is assigned to the volume comparison. A fresh source is not evidence of comprehensive coverage.

## Enter or remove an incident

As an administrator, open Crime Map and tap the approximate location, then **Add report**. The header shortcut starts at the selected watch centre. Confirm the coordinates, category, severity and occurrence time in SAST. Save only genuine reports that you have permission to record. This may trigger notifications immediately. To remove a local entry, open its detail view and confirm **Remove**. Previous alerts cannot be recalled.

The form accepts no narrative, victim information, photos or suspect details. Coordinates are rounded to 0.01 degrees before storage and matching. This can shift a point by hundreds of metres, including across a radius boundary. The geographic input bounds are a rectangular regional check, not legal borders. Never rely on map pins for a precise location.

The Incidents tab orders reports by occurrence. Tap a row to compare received and occurrence times. Reports received over an hour late are marked delayed. A direction such as NE is a compass bearing from Home or from the selected phone in Near me. A blank bearing indicates nearly coincident points.

## My Watch Areas

Edit Home or add Work, School or Custom locations. You can also start a watch by tapping Crime Map. Use generic labels, such as Work. Choose 1–100 km and at least one category. Up to 25 watches including Home are supported. Removing a watch leaves the underlying reports intact.

Set a minimum severity from Low, Moderate, High or Critical. Quiet hours begin at the first time and end just before the second. For example, 22:00 to 06:00 crosses midnight. Equal times turn quiet hours off. A disabled watch still appears in filters. Watch settings apply to notifications and incident triggers. Metric changes remain available for independent automations.

To follow a zone, edit a non-Home watch and choose **Follow HA zone**. The centre syncs on the coordinator cycle, rounded to 0.01 degrees. Your chosen watch radius, categories and quiet hours remain independent of the HA zone radius. Missing zones pause matching until restored or changed back to manual coordinates.

## Alerts and summaries

For Companion App alerts, configure the local dashboard path such as `/crime-watch-za/0` under Settings. **View incident** opens the full card and selects the first matching report. **Acknowledge** uses a single-use action valid for seven days and marks it with an SAST timestamp in its details. Neither action verifies a report or contacts emergency services. A combined batch targets the first alert. A summary without an incident links to the dashboard. Persistent HA notifications remain text only. The phone needs an authenticated session with dashboard access.

Settings and the native integration options share the same delivery configuration. Choose Home Assistant for persistent notifications or a registered mobile_app notification service. If a selected service disappears or fails, the integration attempts a persistent notification. All processing continues while the card is closed, as long as HA and the integration are running.

* New reports at most one hour old can alert. At least one enabled watch must match distance, category, severity and current quiet-hour rules. Suppressed alerts are not replayed.
* High and Critical reports trigger both the general incident event and the urgent event, with a single built-in notification. Avoid subscribing one automation to both if it should run once. Phone notification delivery and operating-system priority remain device dependent.
* Provider IDs are hashed. A second report of the same category in the same rounded cell within five minutes is also suppressed. This heuristic can combine distinct reports or miss duplicates across cells. Batches combine notifications and show up to six messages plus a remainder count.
* An increase requires at least 28 reports in the preceding 28 days outside the latest 24 hours, activity in at least 14 of those daily buckets, a fresh report, and at least five reports in the latest 24 hours reaching three times the baseline daily mean. One increase alert per area per SAST date. This is a reporting-volume heuristic.
* Daily and Monday summaries cover a rolling 24 or 168 hours. They run at the first eligible check at or after the configured SAST hour that day. They count each report once across enabled, non-quiet watches. Summaries and increase checks include every severity in the watch categories. Quiet watches are omitted. No eligible watch means no summary until a later eligible check that day.
* Turning off notification delivery leaves device events enabled. Delivery keys are persisted before dispatch to avoid repeats after restart. A shutdown during delivery can lose a notification. There is no guaranteed delivery or catch-up for missed days.

## Statistics

The report period can be 24 hours, 7, 30, 90 or 365 days. Trends group by SAST calendar days, Monday weeks or months. Edge buckets can be partial. The comparison uses the preceding window of equal length where retention allows. Empty intervals can represent missing input. Choose Jan–Mar or Jul–Sep in the separate provincial panel for 2025 versus 2026. No correction for coverage, population or overlapping watches is applied.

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
| Last successful update | Last local submission or successful source update, or unknown |

The five additional triggers are new incident, high-priority incident, unusual increase, daily summary and weekly summary. HA displays timestamp sensors in the viewer's configured timezone. The dashboard uses SAST.

## Authorised file import

Only enable this if a trusted operator has granted permission to process these records. For a local handoff, keep all credentials outside Crime Watch ZA. Arrange for the operator or a separate authorised exporter to replace `/config/crime_watch_za.json` atomically. The file belongs beside configuration.yaml. No YAML changes are needed. An empty JSON array `[]` is a safe connectivity check and creates no reports.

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

### GeoJSON and Home Assistant sensors

The same authorised file can contain a GeoJSON FeatureCollection. Each Feature must be a Point in longitude, latitude order. Put the required category, severity and occurrence time in `properties`. A top-level Feature ID is optional. Only structured incident fields survive import. A safe empty collection is `{"type":"FeatureCollection","features":[]}`.

Alternatively, connect an existing, authorised HA sensor through **Settings → Authorised HA sensor**. Its `reports` attribute must contain the decoded array or FeatureCollection, not a JSON string. Configure the upstream account and credentials with the sensor provider. Never put credentials in state attributes. HA may retain raw sensor attributes in Recorder, so minimise the data at the source before ingestion. The card checks at the coordinator interval and skips unchanged sensor versions. A missing or malformed sensor shows unavailable. A sensor unchanged for 24 hours shows delayed. An unhealthy enabled source lowers confidence even if another succeeds. Both imports can run together and use the same location and time deduplication.

## Retention and removal

The private HA store holds up to 5,000 newest reports for up to 365 days, plus watches, source metadata, deduplication keys and separate online snapshots (up to 3,000 news and 1,000 watch records for up to 365 days, plus up to 5,000 community records for up to 30 days). When national news is enabled it also retains up to 500 derived break-in references for 30 days after publication. These include a title digest for duplicate detection, a public place and province, publisher, publication time, possible residential flag and any explicitly reported incident day. Turning off news clears this index and its paging progress. The merged dashboard shows at most 5,000 reports. Keys expire after 366 days. The file is not encrypted by this integration. Secure the HA host, backups and import directory. Limit dashboard sharing. Removing the config entry clears its local store. Remove the operator file and any retained backups separately if appropriate. Uninstall the integration through HACS or remove its directory and restart HA.

## National monitoring

1. After the HACS update or manual installation, restart Home Assistant and refresh the dashboard. Sign in as an administrator.
2. In the card’s **Settings**, switch on **National news and regional alerts** for personal, non-commercial use and save. No key, Samba share, reporting portal or local partnership is required. Home Assistant checks up to 70 built-in RSS feeds and alerts.live on startup and hourly while enabled, including with the dashboard closed.
3. Open **Overview** and scroll below the map to **Regional monitoring**. Use **Province mentioned** to narrow the view. Check **Unspecified** as well. The province reflects words found in a title or a city mapping. A press report can concern a court case, another country or an older incident.
4. Review the timestamps in SAST. The left column covers the current RSS snapshots up to 30 days old. The right covers selected alert types last seen within 30 days. The date for each group is the latest matching publication or sighting. Multiple items may cover one event. A successful check can return zero matches. An unavailable provider may show its previous snapshot for less than a day. Disable the option to clear this cache.
5. For **Near me** pins, enable **FORGE Map news reports** separately, use local reports or connect an authorised incident source. Break-in and robbery mentions have separate public place radius checks in Overview. Regional counts and private security events stay out of incident pins, incident sensors, alerts and summaries. The header reports incident feed status. Each regional source has its own status.

### Checking local coverage

The optional [monitoring area](#monitoring-area) separates mentions matching the selected place name and province from other places whose public centres fall inside your radius. The incident list uses the same radius and the selected incident filters. A residential mention requires home-related wording. A story can describe an older event or court case. The reader cannot verify a break-in, identify a street or measure unreported cases.

**Local bulletin dates** combines the exact place and nearby public centres, counting each matching mention once. Expand it for a list sorted by reported date. The 7-day and 30-day periods include today in South African time. A date can describe the response or investigation. Items missing a date still appear in publication order. Neither list counts verified incidents.

**Separate robbery mentions** lists the selected place and other centres inside the radius. A headline or sentence supplied in RSS must mention a robbery and a consistent place together. The reader checks the description and publisher-supplied content, up to 32,000 characters per field and 120 sentences. It skips linked reading suggestions and rejects conflicting matches. Select **Feeds with local mentions** for per-feed break-in and robbery counts and the latest publication. Multiple outlets can carry the same story. Home robbery and armed robbery remain separate from burglary. The reader retains at most 500 break-in mentions and 500 robbery mentions in separate local lists for up to 30 days after publication. It keeps a digest of the title, the source, published time, coarse public place and classification. Disabling national news clears both lists. Older robbery mentions appear here and on the timeline and never create incident pins, crime totals or alerts.

**Archive progress** covers up to 19 enabled feeds. On alternate turns, matching regional archives get priority when available. Other turns take the oldest due source nationwide. This scheduling uses the saved province locally. It never sends the selection to a provider. The latest pages refresh hourly by default, subject to publisher limits. In **Settings → Local news alerts → Archive pace**, Gentle reads one older page every two minutes across all publishers. Catch up can read four pages per minute across different hosts, with one page per host. Pause stops archive requests and keeps the latest pages running. These choices persist. Most initial scans take hours. Speed depends on retries and page availability. The coordinator evaluates local GPS and watch conditions every minute without fetching every feed each time.

Archive scans restart weekly or after changing the monitored place name. The reader stops at the date cutoff, the end of a feed, a non-advancing page or a limit. Maximum pages are 65 for TygerBurger, 55 for The Witness, 45 for Cape Town ETC News, 24 for NovaNews Crime, 20 for Rekord and 18 for others. Interrupted scans retry with backoff. A page limit means incomplete coverage.

The **latest feed and archive checks** line counts eligible RSS entries before deduplication. Front pages and archive pages can overlap. The raw name count includes unrelated topics and namesakes. Institution matches are flagged separately. Changing the place name resets these counters. They rebuild during scheduled checks, with the front pages due within an hour under normal conditions. The rolling break-in index remains available immediately. Changing only the radius updates the nearby list without restarting the scans.

**Crime Map → News by place** offers all eight topics and specialised break-in filters. All news topics includes the current news snapshot and retained named mentions. The robbery filters cover all robberies, armed robberies or home robberies. The break-in filters show retained break-in mentions, those with a reported date in the last 30 SAST calendar days, or possible residential references. Select a circle for the public place, source, publication time and any supported incident day. These are unverified mentions. Sources can cover the same event and a single article can discuss multiple incidents. Only public place centres are mapped. Optional news alerts use separate matching rules and can include the background phone radius.

**Overview → Watch → All reports** lists named break-in and robbery mentions nationwide. **Near me**, Home and saved watches compare your selected radius with public place centres on your device. A suburb can straddle the radius. Places without a unique centre remain in the national list. No phone position goes to the news providers. This list always uses 30 days of publications, independently of incident filters. An explicit report date is shown only when a supported incident bulletin gives a consistent date and location. A published date alone cannot establish when an incident took place.

Use **Overview → Regional monitoring** to filter by topic and province. Expand **Source health** to distinguish connection status, newest RSS item and latest topic match. The coverage label above the incident list reflects timed reports after filters. An occurrence within 24 hours counts as recent. Older matches and delayed feeds are marked outdated. Failures are shown separately from a lack of information. The label describes data quality only.

In **Crime Map**, try these layers.

* **News by place** combines current topic groups with the rolling break-in and robbery indexes and shows named places with a public centre in the offline index. Purple circles have an illustrative radius of 2.5 km. Select one to inspect publishers, topics and publication dates. This layer follows the selected monitoring radius independently of incident filters. It never puts news in the nearby count. Select **All reports** to start with a national view. Names without a usable centre remain in the regional digest.
* **FORGE Map · Date only** applies the selected watch, including Near me, plus 7, 30, 90 or 365 SAST calendar days including today. Select All reports and 365 days for the complete date-only snapshot. The main timed report filters do not apply. FORGE is unclassified, so a watch must include Other. Expand **Matching reports** for dates, approximate distances and provider uncertainty. Circles have a minimum 800 m display radius to reflect coordinate rounding. These records have no assigned clock time and never contribute to timelines, alerts or timed statistics.
* **Historical SAPS districts** offers a **Hotspots by province** shading option for each quarter and category. Pink shows the highest tenth of reporting districts by count within each province, rounded up and including positive ties. Select **Seasonal comparison** for the four calendar quarter means using up to five earlier observations for each quarter. Fewer than two observations or a zero percentage baseline give a dash. These counts depend on population, reporting and policing patterns.

### Community Wolf

An authorised [SIA partner key](https://siaplatform.communitywolf.com/dashboard/keys) is required. Check your plan before enabling. In **Settings → Devices & services → Crime Watch ZA**, open the entry menu and choose **Reconfigure**. Tick **Enable area scores**, enter an indexed place such as `Pretoria, Gauteng` and paste the key into the password field. Use the offline map search to check spelling. Ambiguous places are rejected. A blank key retains the previous key. Untick the option and submit to remove the stored connection.

The key lives in the Home Assistant config entry. Protect the host and its backups. Only the selected public place centre and ring size 1 go in the request body. Near me, Home and watch coordinates are never used for this request. Each startup or entry reload requests a fresh lookup, then repeats daily. A lookup can consume multiple units. Saving a key configures the connection. Check the first response in the dashboard to confirm access.

Open **Crime Map → Community Wolf · Area scores** as an administrator. The view fits up to seven cells and uses offline geography. Select a cell for the provider’s numeric score and computation time. The check time is separate. Missing cells, an unavailable API or rejected data leave blank areas. Check key and plan access indicates a 401 or 403 response. A 429 shows a quota or rate limit warning. The dashboard lists the next check and age of the oldest displayed score. Model scores do not establish safety or describe a particular incident.

### SAPS trends

Choose a watch or a valid Near me tracker and select **Historical district statistics** in Overview. Residential burglary opens first. Change the calendar quarter or category, pan to another district or select a polygon. All calculations use the whole police district. The map centre selects the district after a move. The phone’s coordinates stay on the card.

The chart ends at the selected quarter. The last four bars are highlighted. Changes compare the quarter with the preceding quarter and the same quarter one year earlier. The four-quarter total compares two consecutive four-quarter periods. A dash indicates incomplete history. A zero baseline suppresses percentage change. Province and ZA totals sum available district counts for the selected category and quarter. Check the reporting fraction before comparing. These are counts without population adjustment.

The bundled quarterly district archive ends in **2025 Q3**. Enable **Check GitHub for district updates** for newer validated periods when available. The more recent provincial reference figures on Statistics have different coverage.

### Private security events

Switch on **Private security events** in the card settings. In the Home Assistant automation editor add the action **Crime Watch ZA → Record private security event** (`crime_watch_za.record_signal`). Select a fixed source and event. Never pass message text, subjects, plates, images, links, addresses or coordinates.

| Input | Trigger configured by the household | Source | Event |
| --- | --- | --- | --- |
| [IMAP](https://www.home-assistant.io/integrations/imap/) | Filter a dedicated mailbox for an authorised provider. Match the `imap_content` event on the specific `entry_id`, trusted `sender` and `initial: true`. Treat mail as unverified. | `imap` | `warning` |
| [Frigate](https://docs.frigate.video/integrations/home-assistant/) | Person or vehicle occupancy sensor changes from off to on | `frigate` | `person` or `vehicle` |
| Alarm panel | State changes to triggered | `alarm` | `alarm` |
| [iPhone Shortcuts](https://companion.home-assistant.io/docs/integrations/siri-shortcuts/) | Home Assistant **Perform action** on the selected server with the action above and fixed data `{"source":"shortcut","kind":"break_in"}` | `shortcut` | `break_in` |

These inputs need their own trigger or shortcut. The integration never reads mailboxes or camera streams. Events appear on Overview for administrators only. A repeat of the same source and kind within five minutes is suppressed. The integration keeps up to 100 events for seven days. Disabling the setting clears this list. Automation traces, Recorder and backups have separate retention policies.

## Additional RSS settings

**Refresh news** appears for administrators when at least one successful source is 15 minutes old. Failed feeds retain their retry schedule. The button excludes Community Wolf and FORGE. **Authorised public RSS URL** accepts one approved public HTTPS feed with a plain path, no credentials, query or redirects. Use RSS 2.0 with dated items. News must be on. Changing this URL or aliases rebuilds the rolling index.

Use **Alternate place names** for local spellings, for example `Joziburg=Johannesburg`. Use only accurate alternate names. The left side must be a new literal name of one to five words. Use a [supported name](../custom_components/crime_watch_za/place_names.json) on the right. Shared card readers see derived results. Never enter private details here.
