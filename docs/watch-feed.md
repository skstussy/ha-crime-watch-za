# Sharing neighbourhood reports with Crime Watch ZA

## Request to a watch, CPF or security provider

> Does your organisation offer an approved, de-identified incident export for our area? We would like to display approximate incident locations and occurrence times privately in Home Assistant. Please confirm which suburbs and categories you cover, whether residential break-ins are included, typical delays, correction procedures, permitted viewers and retention limits. We can read a local file, an authorised Home Assistant sensor or an approved public HTTPS snapshot. Please do not send personal details, private messages, case numbers or credentials.

## Choose a delivery method

* **Restricted access** — Keep private data behind the operator's access controls. Use an authorised exporter to replace a [local file or sensor attribute](guide.md#authorised-file-import). These inputs can trigger notifications and append to local history. Agree on retention and deletion before connecting.
* **Public, display only** — Use a direct HTTPS URL only for records already approved for public distribution and automated polling. Do not make private information public to enable this option. The dashboard reads one operator snapshot every 15 minutes and replaces the previous snapshot after validation. A provider covering multiple areas can supply a combined export with unique IDs. Remove corrected or withdrawn records from the next snapshot. A failed download preserves the last good snapshot.

## Format and limits

Use a UTF-8 [JSON array or GeoJSON FeatureCollection](guide.md#authorised-file-import) with up to 1,000 records. Start with `[]` to check connectivity without creating an incident. Supply an opaque stable ID, the actual occurrence time with timezone, a supported category, severity and approximate coordinates. Use `housebreaking` for a confirmed category of residential break-in. Do not infer times from publication dates. Omit entries missing required fields. Send no descriptions, identities, street addresses, photos, number plates or contact information. Review whether combining a time and a place could still identify someone.

For HTTPS, use a public DNS name, HTTPS on the default port and a plain path. No query parameters, fragments, embedded credentials, redirects, IP literals, private addresses or signed links. Return status 200, `application/json` or `application/geo+json`, no compression and at most 4 MiB. Support ETag and 304 if possible. The client times out after 12 seconds. A malformed watch record rejects the whole update. Older records must be removed within 365 days. The integration rounds coordinates to two decimals and marks all imported reports unverified.

## Check coverage

Confirm **Settings → Automatic incident feeds** shows the expected source, check time and count. Compare a sample of already approved reports with the operator's totals for the same area, category and period. Verify gaps and delays with the operator before relying on the results. Never infer the absence of crime from an empty feed.
