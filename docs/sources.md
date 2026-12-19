# Source assessment • 19 December 2026

The incident layer starts empty. No free, nationwide, continuously updated, geolocated incident feed with documented machine access and reuse rights could be verified. This is a coverage limitation. No reports does not mean no crime.

| Source and evidence | Geography and timing | Access and rights | Decision |
|---|---|---|---|
| [SAPS police recorded crime statistics](https://www.saps.gov.za/services/downloads/2025/2025-2026_-_4th_Quarter_WEB.pdf#page=19) | All nine provinces, quarterly publication after the period ends | Public PDF at no charge. No blanket open licence assumed for the report, artwork or tables | Cite selected factual murder ratios per 100,000 for Jan–Mar 2025 and Jan–Mar 2026, page 19. Static historical comparison only. Never turn station totals into incidents. |
| [City of Cape Town Open Data](https://www.capetown.gov.za/city-connect/all-city-online-services/open-data-portal/) and [SafetyC](https://www.capetown.gov.za/media/12gi4i3a/citynews-76-central.pdf#page=2) | Municipal only. Portal schedules vary by dataset. App reports are user initiated | Portal browsing free, City policy and dataset terms apply. App data costs may apply. No verified public SafetyC export, cadence or redistribution licence | No automated retrieval. By-law complaints are not necessarily crimes. |
| [CrimeSpotter](https://www.crimespotter.co.za/faq) and [area summaries](https://www.crimespotter.co.za/crime) | South African community coverage varies. User submissions, rolling area history | Free public map. Private networks have restricted access. No confirmed permission for automated reuse | No scraping, no account access. Public visibility does not establish verification. |
| [TimesLIVE RSS](https://www.timeslive.co.za/information/rss-feeds/) and [SABC RSS](https://www.sabcnews.com/sabcnews/rss-feeds/) | National editorial selection, published irregularly | Public feed directories, article access and copyright subject to publisher conditions. No assumed syndication rights or availability SLA | No headline geocoding. Publication time can differ from occurrence, stories can identify people or repeat a single event. |
| Authorised neighbourhood watch or CPF | Participating areas only. Source cadence varies, local import at most every five minutes | Permission and costs agreed with operator. No third-party partnership implied | Optional structured JSON handoff. Operator supplies only permitted fields. No group messages, tokens or provider URLs. |
| Household reporting | Anywhere in the nine provinces, immediate admin entry | Local only, no provider fee or account | Structured records only. All reports including imports marked unverified. |

## Geography

Local search uses [GeoNames South Africa](https://download.geonames.org/export/dump/ZA.zip), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), filtered and rounded to populated places and provinces. Search includes named suburbs where present. Names and centroids may be incomplete. Map labels are approximate. Street tiles are optional, fetched interactively under the [OSM tile policy](https://operations.osmfoundation.org/policies/tiles/) with [OpenStreetMap attribution and ODbL](https://www.openstreetmap.org/copyright). Enabling streets discloses viewed tile regions, IP and browser origin to the tile service. No prefetch, offline tile download or guaranteed uptime.

## Maintenance

Review licences, privacy, provenance, geographic precision, stable IDs and provider limits before enabling any new adapter. Update SAPS figures only from a labelled release, checking units, period and provincial order. The MIT licence covers original code only.

Regional land, urban area and road vectors were clipped and simplified from [Natural Earth 1:10m cultural layers](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/) under its [public domain terms](https://www.naturalearthdata.com/about/terms-of-use/). These are generalised reference layers, with no guarantee of current road alignments.
