# Source assessment • 20 December 2026

The incident layer starts empty. No free, nationwide, continuously updated, geolocated incident feed with documented machine access and reuse rights could be verified. This is a coverage limitation. No reports does not mean no crime.

| Source and evidence | Geography and timing | Access and rights | Decision |
|---|---|---|---|
| [SAPS police recorded crime statistics](https://www.saps.gov.za/services/downloads/2025/2025-2026_-_4th_Quarter_WEB.pdf#page=19) | All nine provinces, quarterly publication after the period ends | Public PDF at no charge. No blanket open licence assumed for the report, artwork or tables | Cite selected factual murder ratios per 100,000 for Jan–Mar 2025 and Jan–Mar 2026, page 19. Static historical comparison only. Never turn station totals into incidents. |
| [City of Cape Town Open Data](https://www.capetown.gov.za/city-connect/all-city-online-services/open-data-portal/) and [SafetyC](https://www.capetown.gov.za/media/12gi4i3a/citynews-76-central.pdf#page=2) | Municipal only. Portal schedules vary by dataset. App reports are user initiated | Portal browsing free, City policy and dataset terms apply. App data costs may apply. No verified public SafetyC export, cadence or redistribution licence | No automated retrieval. By-law complaints are not necessarily crimes. |
| [CrimeSpotter](https://www.crimespotter.co.za/faq) and [area summaries](https://www.crimespotter.co.za/crime) | South African community coverage varies. User submissions, rolling area history | Free public map. Private networks have restricted access. No confirmed permission for automated reuse | No scraping, no account access. Public visibility does not establish verification. |
| [TimesLIVE RSS](https://www.timeslive.co.za/information/rss-feeds/) and [SABC RSS](https://www.sabcnews.com/sabcnews/rss-feeds/) | National editorial selection, published irregularly | Public feed directories, article access and copyright subject to publisher conditions. No assumed syndication rights or availability SLA | No headline geocoding. Publication time can differ from occurrence, stories can identify people or repeat a single event. |
| [FORGE Map](https://forgemap.co.za/about) and [records export](https://forgemap.co.za/records) | Selected news nationwide, publication timing varies. Checks every six hours by default when enabled | Public [JSON download](https://forgemap.co.za/records.json), no key or fee observed. No general republication licence assumed | Optional direct retrieval for personal use. Records can be weeks old. No headlines or articles stored or shipped. |
| [ISS Crime Hub](https://crimehub.org/topics/crime-statistics) and [Crime Stats SA](https://www.crimestatssa.com/) | National SAPS-based statistics by period and area | Public web interfaces. Follow [ISS terms](https://crimehub.org/terms-of-use). No automated incident licence verified | Reference links only. No conversion of aggregate totals into pins. |
| Authorised neighbourhood watch or CPF | Participating areas only. Source cadence varies, local file every five minutes or approved HTTPS export every 15 minutes | Permission and costs agreed with operator. No third-party partnership implied | Optional structured JSON handoff. Operator supplies only permitted fields. No group messages, private links or tokens. |
| Household reporting | Anywhere in the nine provinces, immediate admin entry | Local only, no provider fee or account | Structured records only. All reports including imports marked unverified. |

## Version 1.17.0 source check

A national front-page check on 20 December 2026 used no phone position or search location. Of 70 RSS feeds, 69 responded, one was unavailable (Limpopo Chronicle) and four connected feeds were stale or undated. The parser saw 1,793 entries and retained nine break-in, 13 robbery and 25 other serious-topic matches within 30 days. None of those matches had a publication time within 24 hours. These are counts of named matches, which can overlap, and cannot establish how many crimes took place. The separate FORGE check accepted 29 timed and 11 date-only records. No live payload is distributed.

The [GDELT DOC API](https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/) is an experimental, opt-in secondary discovery channel. A research query received HTTP 429 and the integration's live request timed out. Automated tests use controlled responses for successful classification, errors, privacy and backoff. GDELT indexing times are kept out of the incident layer.

[Home Assistant IMAP](https://www.home-assistant.io/integrations/imap/) supplies optional mailbox events. [Google Alerts](https://support.google.com/websearch/answer/4815696?hl=en) or an authorised security provider may supply mail to the user's chosen account. There is no direct account login or public redistribution. The code also recognises explicitly separated incident entries in authorised RSS bulletins. We have no verified new public dispatch export for this release. The [SAPS newsroom](https://www.saps.gov.za/newsroom/news_search.php?type_id=1) remains a reference for selected announcements. No police case database, private group or new third-party partnership is implied.

[Tyger Valley](https://www.tygervalley.co.za/contact-us) and [Sandton City](https://sandtoncity.com/getting-here/) are public landmark examples for locality resolution. The map shows the associated locality centre and has no building pin.

## What nationwide coverage means

The historical district layer covers all nine provinces. For recent reports, the integration combines permitted local inputs with optional public news. To extend coverage, ask a local CPF, watch or security provider for a [structured export](watch-feed.md) and confirm suburbs, categories, reporting delays and correction procedures. A submission form gives no automatic access to reports.

FORGE Map version 2 records must be approved, sourced, conflict-free Crime & Security entries in a named province with an actual occurrence time or approximate time, a reported location outside the precinct-only precision class and stated uncertainty of at most 5 km. The timed importer rejects discovery-only times, date-only entries and invalid coordinates. Version 1.5.0 adds a separate layer for known dates without a clock time. It retains only a hashed identifier, source, province, rounded coordinates, time and uncertainty metadata and generic category and severity. Publication time is never substituted. News selection, missing fields, deduplication and precision limits can all reduce coverage.

A check on 19 December 2026 retained 29 of 103 rows in seven provinces. The latest accepted occurrence was 23 November. A successful download cannot establish that local incidents have been reported. No feed snapshot is bundled with the release.

## Public and community reporting

* [SAPS methodology, page 3](https://www.saps.gov.za/services/downloads/2026/2026-2027_-_2nd_Quarter_WEB.pdf#page=3) describes operational access to live data and public statistical aggregation. No public interface for pulling individual police case locations was verified.
* The [operator service](network.md) is self-hosted. Hosting costs and feed permissions depend on the operator. No paid contract, local watch feed, public host or API key is supplied. No FORGE data is republished through the service. Partners must supply an authorised structured export before automated checks can begin.

## Geography

Local search uses [GeoNames South Africa](https://download.geonames.org/export/dump/ZA.zip), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), filtered and rounded to populated places and provinces. Search includes named suburbs where present. Additional public centres are included in the [supplemental index](../tools/centres.json). Names and centroids may be incomplete. Map labels are approximate. Street tiles are optional, fetched interactively under the [OSM tile policy](https://operations.osmfoundation.org/policies/tiles/) with [OpenStreetMap attribution and ODbL](https://www.openstreetmap.org/copyright). Enabling streets discloses viewed tile regions, IP and browser origin to the tile service. No prefetch, offline tile download or guaranteed uptime.

## Maintenance

Review licences, privacy, provenance, geographic precision, stable IDs and provider limits before enabling any new adapter. Update SAPS figures only from a labelled release, checking units, period and provincial order. The MIT licence covers original code only.

Regional land, urban area and road vectors were clipped and simplified from [Natural Earth 1:10m cultural layers](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/) under its [public domain terms](https://www.naturalearthdata.com/about/terms-of-use/). These are generalised reference layers, with no guarantee of current road alignments.

## District archive in 1.1.0

The dated regional series comes from [Adrian Frith's public extraction](https://github.com/afrith/crime-stats/tree/c68e726f0c5013359ef983aed9acd0dd2da44b8d) of [SAPS quarterly spreadsheets](https://www.saps.gov.za/services/crimestats.php). It is a third-party compilation. The author dedicates the cleaning work under [PDDL 1.0](https://opendatacommons.org/licenses/pddl/1-0/). SAPS is the source of recorded crime facts. Statistics South Africa is the source of the [Census 2022 police district geography](https://www.statssa.gov.za/wp-content/uploads/2025/08/PoliceDistrict.zip). No endorsement or blanket licence over underlying publications is implied. These derived data are separate from the MIT code licence. See the upstream notes on renamed stations and assignment of Phaudi and Majola to their parent districts.

Crime Watch ZA sums complete sets of three monthly observations by district and calendar quarter, with no interpolation. It simplifies shared boundaries for browser display. The initial version covers nine named offence series and 23 quarters. The July–September 2025 murder total across the file is 5,794, matching the [SAPS national comparison, page 8](https://www.saps.gov.za/services/downloads/2026/2026-2027_-_2nd_Quarter_WEB.pdf#page=8). That publication also supplies the separate provincial murder rates for July–September 2025 and 2026 on page 20. Provincial comparisons are fixed release references, independent of district archive updates.

The [weekly job](https://github.com/skstussy/ha-crime-watch-za/actions/workflows/history.yml) looks for changes to the upstream CSV each Wednesday at 06:23 UTC. On change it pins the upstream revision, rebuilds quarterly counts, rejects incompatible records or missing historical periods, and writes only the derived JSON to the `codex/history-v1` branch. A manual run reprocesses the full CSV. The upstream schedule is unknown. New SAPS publications can predate their appearance on this map. Automated checks do not promise up-to-date national coverage. The historical map and automated job never add incident reports.

To reproduce the shipped archive, obtain `crime-stats.csv` and `police_stations.gpkg` with Git LFS at the cited revision. With Shapely 2.1+ run `python tools/history.py crime-stats.csv c68e726f0c5013359ef983aed9acd0dd2da44b8d police_stations.gpkg`. For numeric updates omit the last argument. The operator is responsible for reviewing boundary and upstream licence changes before replacing the geography.

## Regional context in 1.4.0

* The opt-in personal RSS reader requests [TimesLIVE News](https://www.timeslive.co.za/information/rss-feeds/), [SAnews](https://www.sanews.gov.za/rss.xml) and [IOL South Africa](https://iol.co.za/rss/iol/news/south-africa/) hourly. Observe [IOL’s RSS conditions](https://iol.co.za/dailynews-terms-and-conditions/) and each publisher’s terms. Commercial redistribution is outside this feature. It never retrieves article pages. English and Afrikaans keyword rules identify one topic per matching title. Empty or conflicting regional matches go to Unspecified. Similar word sets within one day in the same topic and region are counted together. This heuristic can overcount or merge stories. The provider cache is in memory only. No titles, article bodies or identifiers are sent to the dashboard.
* [Data: alerts.live](https://alerts.live/) via the [public developer API](https://alerts.live/en/developers). One country-level request per hour, up to 50 results, no paging. Only selected categories are counted. Flagged items, police positions and general gatherings are excluded. City approximations and last-seen times cannot establish a local occurrence. No raw feed archive or redistribution. Unofficial information may be delayed or wrong. Follow local authorities for safety guidance.
* [Community Wolf · Powered by SIA](https://safetyintelligence.communitywolf.com/) uses the [official toolkit](https://github.com/Community-Wolf-Limited/sia-toolkit) lookup contract. The key goes to the fixed HTTPS host via X-API-Key, with redirects disabled. Public documentation describes a capped free tier. Availability, fees and licence conditions depend on provider access. Only scored South African cells with a computation timestamp and a score between 0 and 1 can be shown. The release tests use synthetic responses.
* A live development check on 19 December 2026 found 44 TimesLIVE, 10 SAnews and 30 IOL RSS entries. Three titles matched the topic rules. Three of eight alerts.live results met the selected category and quality filters. These are transient observations. The release contains no fetched items.

## Checking coverage

Run `python -m tools.benchmark` in the Home Assistant development environment for an opt-in nationwide check. To evaluate a specific public place, use `python -m tools.benchmark --place "Pretoria, Gauteng" --radius 10`. The place and radius are used locally. The command uses no household data. It prints aggregate counts, published place names and source status. A missing area produces null for local counts. CI uses synthetic fixtures. No fetched articles or reports ship with the integration.

These are snapshot counts. A feed can rotate items out in hours. The monitor considers items published within 30 days that are still present, without retaining an article archive. Unknown, contradictory and ambiguous locations can reduce coverage. No verified source supplied complete current residential break-in records.

### Additional RSS sources

Personal, non-commercial RSS reading only. Home Assistant checks the following publisher feeds once per hour alongside the original sources when national news is enabled. It processes titles and short RSS descriptions locally and never requests the article pages. The dashboard displays categories, named public areas, dates, counts and attribution. Provider terms still apply. Use outside this scope requires separate permission.

| Source | Scope and limits |
| --- | --- |
| [IOL Crime & Courts](https://iol.co.za/rss/iol/news/crime-and-courts/) | National specialist coverage. Overlaps the main South Africa feed. [RSS conditions](https://iol.co.za/dailynews-terms-and-conditions/). |
| [The Citizen](https://www.citizen.co.za/news/south-africa/crime/feed/) | National crime section. [Terms](https://www.citizen.co.za/terms-and-conditions/) restrict non-personal and commercial monitoring. |
| [Gov.za](https://www.gov.za/speeches-feed) | [Official communications](https://www.gov.za/rss-feeds) may mention public safety. Government announcements are not a case register. |
| [Table Talk](https://tabletalk.co.za/rss/) | Local reporting. [RSS syndication conditions](https://tabletalk.co.za/table-talk-terms-and-conditions/). |
| [TygerBurger](https://novanews.co.za/tygerburger/feed/) | Local English and Afrikaans news. [NovaNews terms](https://novanews.co.za/policies/terms-and-conditions/). |
| [Cape Town ETC](https://www.capetownetc.com/feed/) | Cape Town coverage. [Terms](https://www.capetownetc.com/terms-conditions/). |

The local classifier looks for English and Afrikaans offence words and uses a fixed place vocabulary plus unambiguous names from the bundled GeoNames index. Mentions are grouped by topic, province, place and possible residential relevance. Similar titles in a group within one day can merge. The result can omit, double-count or misclassify a story. No geotag or time of occurrence is inferred from a news article.

### Other sources checked

* [SAPS newsroom](https://www.saps.gov.za/newsroom/newsroom.php) and [quarterly statistics](https://www.saps.gov.za/services/crimestats.php) did not return usable responses in the direct checks. The [upstream district compilation](https://github.com/afrith/crime-stats) still ends in September 2025. Newer [annual figures](https://www.datafirst.uct.ac.za/Dataportal/index.php/catalog/1012) do not provide comparable quarterly station observations.
* The [SABC feed directory](https://www.sabcnews.com/sabcnews/rss-feeds/) failed TLS verification in the test environment. The legacy News24 feed hostname failed DNS resolution. No certificate bypass or article scraping is used.
* [Fidelity Services](https://fidelity-services.com/feed/) and [iER](https://www.ier.co.za/feed) offered articles, without a verified structured incident handoff. [Arrive Alive](https://www.arrivealive.co.za/rsssubscribe.aspx) focuses on road safety. These feeds were excluded. Community Wolf remains a separate opt-in area score provider requiring a key.

## National feed check in 1.6.0

| Check | Observation |
|---|---|
| Current public RSS pages | 20 of 20 responded, 561 entries before filtering, including older entries |
| Current RSS topics | 69 after approximate deduplication, 31 with a named place |
| Accidents.co.za crime history | Reached the 30-day cutoff on page 14, including the first page |
| Named break-in mentions across the checked feeds | Two |

The new history check recovered a [14 December Monte Vista bulletin](https://www.accidents.co.za/2026/12/14/housebreaking-in-monte-vista/) and a [26 November Meyersdal article](https://www.accidents.co.za/2026/11/26/two-suspects-have-been-arrested-following-numerous-break-ins-in-the-meyersdal-area/). The former included a labelled incident day and location in the feed. The latter discusses multiple break-ins. Each counts as one public mention. Neither supports an exact address or a live alert.

### Added free feeds

* [Accidents.co.za Crime RSS](https://www.accidents.co.za/category/crime/feed/) includes police and response bulletins from across South Africa. The public category feed supports numbered pages. The reader uses that feed only. It does not access the restricted WordPress API.
* [Cape Town News Crime & Safety RSS](https://ctnews.co.za/category/crime-safety/feed/) carries local crime news. Safety stories can concern other suburbs or past cases.
* IOL provincial feeds cover [Eastern Cape](https://iol.co.za/rss/iol/news/south-africa/eastern-cape/), [Free State](https://iol.co.za/rss/iol/news/south-africa/free-state/), [Gauteng](https://iol.co.za/rss/iol/news/south-africa/gauteng/), [KwaZulu-Natal](https://iol.co.za/rss/iol/news/south-africa/kwazulu-natal/), [Limpopo](https://iol.co.za/rss/iol/news/south-africa/limpopo/), [Mpumalanga](https://iol.co.za/rss/iol/news/south-africa/mpumalanga/), [Northern Cape](https://iol.co.za/rss/iol/news/south-africa/northern-cape/), [North West](https://iol.co.za/rss/iol/news/south-africa/north-west/) and [Western Cape](https://iol.co.za/rss/iol/news/south-africa/western-cape/). [IOL’s terms](https://iol.co.za/pages/iol-terms-and-conditions/) cover non-commercial RSS use and automated searches. A provincial section can include events elsewhere, so the section alone never establishes a location.

Use these feeds for personal non-commercial reading. Publisher rights remain with their owners. The integration does not reproduce articles, retrieve linked pages or distribute a news archive. The rolling index stores only derived fields in the local HA store. A normalised title digest, public place and province group duplicate headlines within 24 hours. Multiple outlets can use different headlines and a single article can describe multiple events. The news panel stays separate from incident and alert counts. [Retention and controls](guide.md#checking-local-coverage).

Reproduce with `python -m tools.benchmark` in the Home Assistant development environment. The one-off test checks independent hosts concurrently and pauses between successive archive pages on each host. Results change as publications rotate. The regular integration spreads history checks across coordinator cycles. It uses the same fixed feeds throughout South Africa and sends no search terms, home position or phone location.

## National feed check in 1.7.0

On **20 December 2026** the live check returned 25 of 25 public RSS feeds, with 610 front-page entries before filtering or deduplication. [alerts.live](https://alerts.live/) returned three regional matches. FORGE was delayed. A zero count can reflect gaps in reporting, feed rotation, language or place resolution.

| Public archive | Last page checked | Result |
| --- | ---: | --- |
| [Accidents.co.za Crime](https://www.accidents.co.za/category/crime/feed/) | 14 | Reached the date cutoff |
| [The Citizen](https://www.citizen.co.za/news/south-africa/crime/feed/) | 2 | Reached the date cutoff |
| [Cape Town News](https://ctnews.co.za/category/crime-safety/feed/) | 2 | Reached the date cutoff |
| [Cape Town ETC News](https://www.capetownetc.com/news/feed/) | 18 | Page limit, partial coverage |

The five additions are Cape Town ETC News, [Fidelity Services Group](https://fidelity-services.com/feed/) and Accidents.co.za [Robbery](https://www.accidents.co.za/category/crime/robbery/feed/), [Assault](https://www.accidents.co.za/category/crime/assault/feed/) and [Murder](https://www.accidents.co.za/category/crime/murder/feed/). These feeds overlap. Some are infrequent or contain general advice. They do not give access to security dispatch logs. Only use the RSS reader for personal non-commercial purposes in accordance with publisher conditions. No WhatsApp or private group is accessed.

[Official SAPS tables for July–September 2026, p. 98](https://www.saps.gov.za/services/downloads/2026/2026-2027_-_2nd_Quarter_WEB.pdf#page=98) supply the fixed residential burglary comparison. The [district series](https://github.com/afrith/crime-stats) has a different publication lag. District shading uses actual police boundaries and never distributes provincial totals into suburbs.

Supplemental map data from [© OpenStreetMap contributors, ODbL](https://www.openstreetmap.org/copyright) includes nodes [262710078](https://www.openstreetmap.org/node/262710078) and [9172273622](https://www.openstreetmap.org/node/9172273622).

## National feed check in 1.8.0

On **20 December 2026** the public scan reached **35 of 35 RSS feeds**. The 30-day index found **13 named break-in mentions** across South Africa. Six had an explicit reported date. In 1.7.0 the same check found two mentions and one reported date. Mentions can overlap or describe past events. They are unsuitable for estimating crime rates.

Across feeds and archive pages the reader screened 1,394 recent entries before deduplication. Six archives reached the date cutoff. Cape Town ETC News reached it on page 38, Accidents.co.za Crime on page 14, The Citizen and Cape Town News on page 2, Blue Security on page 3 and Zululand Observer on page 10. Rekord stopped at the 20-page limit. A repeat run with the final location check still reached all 35 front pages, but the second page of Rekord failed. That run covered 1,204 recent entries and returned **10 named mentions**, the same six explicit dates. Home Assistant retries failed pages with backoff. Reaching a date cutoff does not guarantee complete reporting.

### Ten new RSS sources

* [Knight Security Solutions](https://knightsecurity.co.za/crime-reports?format=feed&type=rss) publishes multi-entry reports around Howick. Individual dated break-ins are separated when the area and report format are clear. [Blue Security](https://bluesecurity.co.za/feed/) publishes KwaZulu-Natal bulletins, including [this example from Kloof](https://bluesecurity.co.za/suspect-apprehended-following-housebreaking-alert-in-kloof/). [Publisher terms](https://bluesecurity.co.za/terms-conditions/).
* [Rekord](https://www.citizen.co.za/rekord/feed/), [Lowvelder](https://www.citizen.co.za/lowvelder/feed/) and [Zululand Observer](https://www.citizen.co.za/zululand-observer/feed/) add local reporting, including [a Doornpoort housebreaking story](https://www.citizen.co.za/rekord/news-headlines/2026/12/17/two-arrested-third-suspect-remains-at-large-after-doornpoort-housebreaking/). [Publisher terms](https://www.citizen.co.za/terms-and-conditions/).
* [Cape Argus](https://capeargus.co.za/rss/), [Cape Times](https://capetimes.co.za/rss/), [Weekend Argus](https://weekendargus.co.za/rss/) and [Daily Voice](https://dailyvoice.co.za/rss/) extend Cape coverage. [Publisher terms](https://capetimes.co.za/ct-terms-and-conditions/). [eNCA](https://www.enca.com/rss.xml) adds national coverage.

Use the optional reader only for personal, non-commercial monitoring in accordance with publisher terms. It processes text included in RSS locally. It does not fetch linked articles, retain article text, share tracker positions or trigger GPS alerts from news. Dates are accepted from supported structured fields in Accidents.co.za, Blue Security and Knight Security Solutions reports. Map points show public area centres only.

### Remaining gaps

Public sources have reporting gaps. A neighbourhood watch may accept private submissions without offering an authorised incident export. Private messaging, closed groups and dispatch logs remain outside the reader.

## National feed check in 1.10.0

Fifteen more RSS feeds bring the reader to 50. The first five sources below, The Witness and the existing TygerBurger feed now support bounded checks of older pages. Home Assistant checks the latest feed pages hourly and reads at most one additional archive page per minute across all publishers.

* [Marshall Security](https://marshallsecurity.co.za/feed/)
* [Northglen News](https://www.citizen.co.za/north-glen-news/feed/)
* [Bloemfontein Courant](https://www.bloemfonteincourant.co.za/feed/)
* [Limpopo Chronicle](https://www.limpopochronicle.co.za/feed/)
* [Taung Daily News](https://taungdailynews.com/feed/)
* [The Witness](https://witness.co.za/feed/)
* [People's Post](https://novanews.co.za/peoplespost/feed/)
* [PE Express](https://novanews.co.za/peexpress/feed/)
* [NoordkaapBulletin](https://novanews.co.za/noordkaapbulletin/feed/)
* [Northern News](https://northernnews.co.za/rss/)
* [Atlantic Sun](https://atlanticsun.co.za/rss/)
* [Athlone News](https://athlonenews.co.za/rss/)
* [Plainsman](https://plainsman.co.za/rss/)
* [Constantiaberg Bulletin](https://constantiabergbulletin.co.za/rss/)
* [The Star](https://thestar.co.za/rss/)

These public RSS endpoints responded without registration, a paid plan or an API key. Use the optional reader for personal, non-commercial monitoring subject to each publisher’s conditions. See [Caxton’s terms](https://www.citizen.co.za/terms-and-conditions/) and [Independent Media’s RSS conditions](https://capetimes.co.za/ct-terms-and-conditions/). There is no licence here to republish stories. The reader never fetches the linked article, private group messages or dispatch records.

[Marshall Security](https://marshallsecurity.co.za/category/press-releases/) and [Northglen News](https://www.citizen.co.za/north-glen-news/news-headlines/local-news/2026/12/17/alert-virginia-residents-help-foil-housebreaking-suspects/) illustrate how two publishers can cover the same event under different headlines. Different headlines can count separately. A matching suburb without a unique centre stays off the map. The date panels use only supported bulletin fields. The time an article was published cannot establish the day of a break-in.

The [GDELT DOC API](https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/) returned no usable recent South African break-in items in a national keyword check. It was left out. The [SAPS newsroom](https://www.saps.gov.za/newsroom/newsroom.php) publishes selected statements. No open, continuously updated national case feed with usable locations was verified.

A development scan on **20 December 2026** connected to all **50 RSS feeds** and screened **2,889 entries** before deduplication. It found **21 named break-in mentions**, six with an explicit bulletin date. Twelve of 14 archives reached the 30-day cutoff. Rekord reached the page limit and The Witness had a failed page pending retry. The earlier 35-feed scan found 13 named mentions and six explicit dates. Both are snapshots. Rotation, duplicate coverage and incomplete archives prevent direct comparisons of incident rates.

To check locally, run the [benchmark](#checking-coverage). It now reports exact break-in name matches separately from other centres inside the selected radius. It also counts dated mentions, possible residential mentions and exact robbery mentions. The public release includes no local benchmark results.

## National feed check in 1.11.0

On 20 December 2026, a development check reached all 60 built-in RSS feeds. It screened 3,652 eligible entries before deduplication. It found 21 named break-in mentions including six explicit dates, and 44 robbery mentions. Fifteen of 16 archives reached the date cutoff. Rekord reached its 20-page limit. The extra sources did not raise the number of named break-in mentions compared with the last 1.10.0 check. These snapshots measure publication coverage only.

Ten additional public RSS endpoints responded without accounts or paid keys. The first and last also provided paged history.

* [Sedibeng Ster](https://www.citizen.co.za/sedibeng-ster/feed/)
* [Highway Mail](https://www.citizen.co.za/highway-mail/feed/)
* [Daily News](https://dailynews.co.za/rss/)
* [The Mercury](https://themercury.co.za/rss/)
* [The Post](https://thepost.co.za/rss/)
* [Pretoria News](https://pretorianews.co.za/rss/)
* [Southern Mail](https://southernmail.co.za/rss/)
* [False Bay Echo](https://falsebayecho.co.za/rss/)
* [Weskus Nuus](https://novanews.co.za/weskusnuus/feed/)
* [St Francis Today](https://stfrancistoday.com/feed/)

Use the reader for personal, non-commercial monitoring under each publisher’s conditions, including [Caxton](https://www.citizen.co.za/terms-and-conditions/) and [Independent Media](https://capetimes.co.za/ct-terms-and-conditions/). There is no permission here to redistribute articles. [SAPS statements](https://www.saps.gov.za/newsroom/newsroom.php) are selected announcements. No verified free national police case export was found. No private chat or dispatch record is accessed.

Version 1.11.0 adds opt-in publication alerts. Earlier release notes about silent news describe the previous behaviour. Alerts use generic classifications and publication time, without the source text or monitored location. See [local news alerts](guide.md#local-news-alerts) for eligibility, duplicate handling and limitations.

## National feed check in 1.12.0

This version adds ten publisher RSS feeds for optional personal, non-commercial reading. Each endpoint returned dated entries without an account or paid key. The first three also support numbered archive pages.

* [NovaNews Crime](https://novanews.co.za/tag/crime/feed/)
* [PE Express Crime](https://novanews.co.za/peexpress/tag/crime/feed/)
* [Smile FM](https://smilefm.co.za/feed/)
* [Cape Towner](https://capetowner.co.za/rss/)
* [DFA](https://dfa.co.za/rss/)
* [Rising Sun](https://risingsunnewspapers.co.za/feed/)
* [Southern Courier](https://www.citizen.co.za/southern-courier/feed/)
* [Ridge Times](https://www.citizen.co.za/ridge-times/feed/)
* [Middelburg Observer](https://www.citizen.co.za/middelburg-observer/feed/)
* [Potchefstroom Herald](https://www.citizen.co.za/potchefstroom-herald/feed/)

RSS requests contain no search term, position or notification target. Publisher terms apply. An accessible feed confers no general redistribution licence. The reader does not retrieve linked articles. It keeps coarse classifications locally and provides attribution. A story can appear under multiple titles, on both a general and a crime feed or in multiple publications. Feed counts do not establish independent corroboration.

The [SAPS newsroom](https://www.saps.gov.za/newsroom/newsroom.php) publishes selected statements. The [SAPS methodology](https://www.saps.gov.za/services/downloads/2026/2026-2027_-_2nd_Quarter_WEB.pdf#page=3) distinguishes operational information from statistical releases. [SafeSuburb](https://safesuburb.co.za/data/) describes licensed aggregates and precinct mapping. Neither supplied an open national stream of individual cases for this check. We excluded a candidate whose [terms restrict automated access](https://www.thesouthafrican.com/terms-and-conditions/). No private group or dispatch data is used.

### Reader comparison

On 20 December 2026, all 70 current RSS feeds responded. The reader screened 3,698 qualifying entries before deduplication. Fifteen of 19 archives reached the 30-day cutoff. Rekord returned an unusable page. Northglen News, Zululand Observer and Sedibeng Ster timed out on older pages. Home Assistant schedules retries separately from hourly current-feed checks.

| Version and input | Entries screened | Named break-in mentions | With an explicit bulletin date | Named robbery mentions |
|---|---:|---:|---:|---:|
| 1.11.0 reader, original 60 feeds | 3,193 | 16 | 6 | 38 |
| 1.12.0 reader, same responses | 3,193 | 19 | 6 | 36 |
| 1.12.0 reader, all 70 feeds | 3,698 | 19 | 6 | 42 |

The two readers processed the same responses in memory for the shared sources. The new language and place rules recovered some mentions and rejected others. The additional feeds contributed six robbery mentions and no extra break-in mentions in this snapshot. These results do not measure accuracy or the share of incidents reported. Different fetch times and incomplete archives make earlier, separately collected totals unsuitable for direct comparisons.

Public news can refer to a court appearance, an investigation or an earlier event. Only a supported, explicit bulletin date counts towards the dated filter. Mentions without a unique public centre are visible in the national lists and excluded from GPS matching. A date or matching place does not verify a report.
