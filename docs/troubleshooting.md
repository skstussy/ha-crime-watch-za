# Troubleshooting

## Integration or card missing

Confirm Core 2026.12 or later and a single directory named `custom_components/crime_watch_za` directly inside the configuration folder. It must contain manifest.json, the Python files and www. Restart HA after installation. Add the integration before adding its card. A custom integration warning at startup is expected.

Refresh the dashboard after setup. If the card picker is stale, clear the Companion App frontend cache or reload the browser without cache. The integration registers `/crime-watch-za-assets/crime-watch-za.js?v=1.17.0` automatically. Avoid duplicate manual resource entries. Check the browser console and Settings → System → Logs for crime_watch_za errors.

## Monitoring area and community reporting

If the monitoring area is missing, use **My Watch Areas → Set monitoring area** as an administrator. Choose a unique place and province. There is no preset on upgrade. The [private network setup](network.md#private-home-assistant-connection) is separate and only needed for authorised community imports.

If an approved report is missing, check that moderation succeeded, the correct file is current or the endpoint returns JSON, and both clocks agree. Check partner availability and report age. Allow five minutes for a refresh. Try a radius of at least 2 km for resident reports. Keep all categories enabled while diagnosing. Approval does not trigger incident notifications.

## Empty, delayed or unavailable

* For online sources, open **Settings → Automatic incident feeds**. Compare the last successful check with the latest occurrence. **Waiting** means no qualifying records yet. **Delayed** means the latest qualifying occurrence is over 24 hours old. **Unavailable** means a failed check. Check HA network access, certificate validity, the [export requirements](watch-feed.md) and the next check time. A cached snapshot can remain visible during an outage.
* For missing break-ins, confirm the local provider supplies residential burglary reports for that neighbourhood. A successful public news download cannot confirm coverage. FORGE has no Housebreaking classification. Select All sources, All categories and All levels to review any other nearby reports.
* **Local only** means the operator import is off. Installation supplies no live reports. No update yet is normal until a local submission or valid file check.
* For local files, **Waiting** means a file check is pending. **Delayed** means file modification was over 24 hours ago. Confirm that the exporter is still running.
* For local files, **Unavailable** means the file was not read successfully. Check the fixed path, file permissions, modification time, size, JSON syntax, severity and category codes, and occurrence times. A symbolic link, a future occurrence, missing timezone or one malformed row can invalidate the batch. The last good store is retained. See the [format](guide.md#authorised-file-import).
* When investigating an empty map select All reports, 365 days, All categories and All levels. Enable Reports. Select Home to return from place search. Check the HA location and the watch's configured category list.
* If streets fail, turn Online streets off. The bundled map shows regional context and approximate major roads. At high zoom it may be sparse. If local geography fails too, confirm base.json and places.json are present under www.
* If the integration itself is unavailable, check HA storage permissions and free space. Restore a known good backup if HA reports damaged storage. Avoid hand-editing the store.

## Missing or unexpected notifications

Check the alert switches in Settings and My Watch Areas, the watch's minimum severity and categories, radius and quiet hours in SAST. Only new reports up to one hour old are eligible. Check for duplicate IDs and matching cells. A recent report just outside a 1 km watch can be affected by rounding. The dashboard display period does not control alerts.

If a phone is missing, check that its Companion App exposes a notify.mobile_app_* action in HA. Reopen Settings after the service registers. Check persistent notifications if delivery failed. A successful HA service call cannot guarantee receipt on the handset. Built-in delivery and user-created automations can both send alerts. Check automation traces for duplicate subscriptions.

## Access and support

Only administrators can edit. Viewing requires an administrator unless shared viewing is enabled. Sharing includes watch coordinates. Remove sensitive names, location details, credentials, screenshots of home maps and incident information before sharing diagnostics. Include the integration version, HA version, browser and redacted error text.

## Version 1.17.0 checks

Open **Live Intelligence → Source performance** and expand the relevant publisher. Compare the last successful check, latest published item and latest named classification. The first scan is silent and archive matches never alert. If the timeline is empty, check the watch radius and Show selector. GDELT can time out and backs off independently. For private mail check the selected integration entry, exact folder, approved sender, sender date and IMAP event fields. Do not paste event payloads or personal email content into support requests. See [discovery setup](guide.md#live-intelligence).

If new controls are missing, refresh the card after the Core restart. Open **Settings → Briefings and diagnostics** and run **Test GPS alert** to check matching without using a real phone. For missed notifications, enable temporary alert history, check Home quiet hours and verify the topic switches and destination. An initial feed check stays silent and archive items never alert. If a household choice will not save, check distinct trackers, registered Companion services and travel radii. See [monitoring and alerts](guide.md#monitoring-and-alerts).

Animations run when opening a view or changing areas. Routine updates leave the view still. If motion is missing, check the device’s reduced motion preference. Map highlights also work with that preference enabled. Use the keyboard to focus a recent report or hover over it with the pointer. The corresponding marker or cluster must be visible on the map.

**Latest news by place** needs the news widget enabled, no matching timed reports and at least one matching publication with a named place in the past 30 days. Select a news entry to open its topic map. Publication times use SAST.

If **Serious crime** is missing, check that national news is enabled and the card shows the news widget. On narrow screens, expand **Serious crime** under **News mentions**. A dash means no matches were saved and no RSS outlet was available. A zero means the available data had no matches. Some stories only identify a province and cannot be mapped to a local area.

Open **Filters** beside the period to change category, severity or an available report source. If the list looks unexpectedly short, use **Reset filters** and confirm the selected area. News counts refer to publications over 30 days and can differ from the report count for the selected period.

On a narrow dashboard, choose **Map** for Crime Map or **List** for Incidents. For stronger contrast, open the dashboard card editor and choose **Colour theme → High contrast**.

For **Near me**, check that the Companion App tracker is enabled and visible to your HA user. It needs GPS coordinates and a recent update. Refresh location from the phone if the tracker update is stale. A router tracker or zone-only state cannot supply a position. [Near me](guide.md#near-me) only filters existing reports. If several phones have the same name, use the unique entity suffix at the start of the label. If the map remains blank after upgrading, confirm the integration page shows version 1.17.0, then refresh the cached card and verify the resource URL above.

If the district panel is empty, check `districts.json` and `history.json` in www. Online history requires browser access to raw.githubusercontent.com. A failed check leaves offline totals usable. The card never invents a newer quarter. The local suburb layer needs matching reports and a nearby place.

If a linked watch pauses, confirm the zone still exists and has valid South African coordinates. For a missing sensor choice, confirm it has a decoded `reports` attribute. For notification links, check the exact dashboard path and user permissions. Acknowledgement requires the Companion App to deliver a `mobile_app_notification_action` event back to Home Assistant.

Check **Overview → Regional monitoring** for the last successful check and next attempt per source. Failed requests back off independently up to 24 hours. A working feed can have no relevant items. Confirm outgoing HTTPS access from Home Assistant. For Community Wolf, check key access, plan limits and the indexed public place via **Reconfigure**. A score is visible only to administrators. See [setup details](guide.md#national-monitoring).

## Version 1.12.0 coverage

After upgrading, the archive counters restart so the reader can recheck older pages using the new language rules. Saved mentions remain subject to the 30-day retention period. **Feeds with local mentions** lists the sources that contributed nearby publications. **Source health** shows connectivity even when none of the feeds have local mentions. A timeout on an older page does not imply a failed current feed. Check the archive status for retries.

The new robbery filters use the active radius. Select **All reports** to remove it. A story without a public centre can appear on the national list without appearing on the map. The **Nearby robbery mentions 30d** sensor uses the background tracker selection, independent of the device temporarily selected on the dashboard.

If a date-only snapshot has records but the layer is empty, select **All reports** and **365 days**. Check the provider date and radius uncertainty. In News by place, a named suburb may be available only in the text digest when the offline place index lacks a matching centre. For a monitoring area, compare the break-in mention count with RSS availability and archive progress. Check the national list under All reports if a place lacks a centre. The local index clears when you disable news. Feed rotation, outages and private reports can all leave gaps. Neither this panel nor the shaded historical map confirms current local crime.

If the card stays navy, edit the card and select **Home Assistant · Native**. Confirm the HA profile has your chosen theme. A previously saved theme takes precedence.

If background GPS is paused, check the tracker selected in Settings, its last HA update and reported accuracy. Background monitoring requires a positive accuracy estimate within the configured radius. Verify Home watch alerts, categories, minimum severity, quiet hours and delivery settings. Changing the browser selection has no effect on background alerts.

## A name appears in the scan but local mentions are zero

The raw-name check includes schools and unrelated stories. A break-in needs specific wording and a consistent public place. Inspect other places within your radius and the 19 archive statuses. **Page limit** or **Partial** can indicate a coverage gap. A successful publisher connection alone does not imply local reporting. A bulletin without a supported report date appears under **Break-in mentions** and is excluded from the dated map filter.
