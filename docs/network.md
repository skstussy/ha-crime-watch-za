# Community reporting network

The optional portal is for an independent operator. It ships separately from Home Assistant. It starts on loopback with an empty queue, one contributor code, one moderator code and no external providers. No central service, provider partnership or automatic public registration is included. The Parklands pilot is an area preset. This project has no access to the Parklands Neighbourhood Watch database.

## Try the portal privately

Use the **cwza-network** ZIP from the release on a separate machine with Python 3.14. Extract it in an empty folder. Keep the private directory outside the source tree, any cloud sync folder and all web roots. On Windows use a private user directory with restricted access. Run the commands below from the extracted directory. Use the same Python environment each time.

```sh
python -m venv .venv
# Activate .venv using your platform's activation script
python -m pip install -r network/requirements.txt
python -m network init ../cwza-private
python -m network serve ../cwza-private
```

Open [the local portal](http://127.0.0.1:8765/) on that computer. The generated `config.json` in the private directory contains distinct random access codes. Keep them private. The init command refuses to overwrite an existing file. Run serve again after a restart. The server listens only on 127.0.0.1. Stop it with Ctrl+C.

* **Contributor** — Enter the contributor code. Choose a centre, category, severity and occurrence time in SAST. Submit only if authorised to make these facts public, the incident was within 2 km of that centre and no individual can be identified. Leave anything uncertain out. This is a reporting channel with no emergency dispatch.
* **Moderator** — Use the separate moderator code under Moderation. Load the queue. Confirm the source, approximate place and time, publication permission, accuracy and potential duplicates before approval. Reject unsafe or unsubstantiated reports. Use Withdraw to remove a published report. Queue approval means reviewed for publication. No police verification is implied.
* **Reader** — Inspect [the local snapshot](http://127.0.0.1:8765/v1/reports.json). Only published rows appear. Never use a real public service for testing. Delete the test directory when finished or initialise a separate clean directory before going live.

Contributor codes belong only in the contributor field. Use a unique code for each invited contributor. To add or rotate one, generate a random value with `python -c "import secrets; print(secrets.token_urlsafe(32))"` in a private console, update the contributors array and restart. Remove revoked codes. An empty array disables submissions. Rotate the moderator code the same way. Never use an HA password or token.

## Private Home Assistant connection

No public hosting is needed. On a machine with write access to a private staging folder, run the portal with an extra export directory argument. Create the empty staging folder first.

```sh
python -m network serve ../cwza-private --export-directory ../cwza-export
```

The server atomically replaces `crime_watch_za_community.json` in that directory every minute and after moderation. Use a trusted file sync or a mounted directory to make **only that file** available as `/config/crime_watch_za_community.json` on Home Assistant. If using a mounted HA configuration directory directly, the service has write access to that directory. Prefer a dedicated staging directory. Never copy the SQLite database or private config file to a shared directory.

In Crime Watch ZA settings enter the literal word `local` in **Approved network feed** and save. HA reads that single fixed file every five minutes. It sends no network requests for this source. Use the private portal directly in the browser on the operator computer. Other online sources have independent settings. Clear the field and save to stop reading. Delete any remaining export copies separately. A snapshot generated more than 15 minutes ago is rejected. Keep clocks synchronised. A failed check can leave the last accepted snapshot visible for up to 24 hours.

## Operator setup

Before inviting real participants, arrange hosting, an accountable moderator, a privacy notice, a contact for corrections and a procedure for responding to withdrawal requests. Assess permission for every source and for public distribution of the resulting data. A public feed can be copied independently of later withdrawals.

Deploy one process under a dedicated restricted account. Put a maintained TLS reverse proxy in front of 127.0.0.1 on a dedicated public DNS host, standard HTTPS port 443. Do not expose HA. Forward the exact request paths and Authorization header, disable request-body and credential logging, enforce rate limits, block response compression for the snapshot and disable proxy caches. Restrict moderator routes to trusted operators at the proxy as well. Keep the private directory and backups encrypted and access-controlled. Do not serve that directory. Restart on failure and monitor failed provider checks. Use a new clean private directory for production.

Use **Crime Watch ZA → Settings → Approved network feed** with the operator's public `https://example.org/v1/reports.json` URL, replacing the example host. No credentials, redirects, ports, query strings, local addresses or path prefixes. The integration checks every five minutes while HA runs. It never uploads local reports, GPS or watch data. **Open reporting portal** opens the independent site for admin users. Other contributors can visit the portal directly. No invitation or moderator code belongs in Home Assistant.

## Authorised automated feeds

Each partner must provide a dedicated single-province snapshot. Only connect approved public exports with documented automated access and republication rights. Keep a record of that permission separately. For a permitted partner add an object like the following to the private `partners` array, replacing the example URL. Restart the service.

```json
{
  "province": "Western Cape",
  "url": "https://example.org/approved.json",
  "permission": true,
  "pre_moderated": false
}
```

Use the [watch export format](watch-feed.md) with a stable non-identifying ID for each record. Include only approximate points suitable for public release with at most 1 km uncertainty. Require removal of corrections and withdrawn incidents upstream. The hub trusts the operator's province assignment. It checks up to 18 distinct exports across all nine provinces every 15 minutes with backoff up to six hours. The source sees the server's IP address. Each valid snapshot replaces that partner's rows. Failed checks preserve the previous data for at most 24 hours. A successful empty array removes that partner's reports. Removing the partner from configuration and restarting removes its cached rows.

Leave `pre_moderated` false to require local review. Set true only for an expressly authorised partner that has already moderated each report for publication. New entries then publish automatically. Changed entries with the same ID return to review. Unchanged entries retain moderation decisions. Removing and later reintroducing a record counts as a new entry. Changing the partner configuration resets that source's decisions.

## Storage and limitations

* Only structured records enter the queue. Times are reduced to 15-minute intervals. Coordinates are rounded to two decimals. Resident reports use public place centres. The public snapshot contains an opaque ID, category, severity, province, approximate point, time, uncertainty and Resident or Partner designation. It excludes codes, contributor identifiers and upstream IDs. Location uncertainty can be greater than stated due to rounding.
* The private SQLite store includes a hashed contributor code for throttling. Ten distinct submissions per contributor per hour and a 1,000 pending report submission limit apply. Unreviewed entries expire after seven days. Rejected and withdrawn entries stay hidden until expiry to suppress duplicates. Records expire after 30 days. Purge old backups separately.
* The public feed returns up to 5,000 newest entries after grouping by rounded point, time interval and category. Distinct incidents can coincide. A partner refresh can take up to 30 seconds to reach the public snapshot. Subscribers may cache data during outages for up to 24 hours. Public snapshots are unverified, display only and cannot trigger HA incident alerts.
* The server is a single-host pilot. Plan capacity, backups and moderation staffing before increasing the number of participants. A successful check cannot demonstrate complete local coverage.
* The offline directory is derived from [GeoNames South Africa](https://download.geonames.org/export/dump/ZA.zip), filtered and rounded under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with the additional [Parklands suburb centre](https://en.wikipedia.org/wiki/Parklands,_Western_Cape).
