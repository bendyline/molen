# Wuhan Railway Station geometry review

The 26 December 2026 revision uses the [open west view](https://commons.wikimedia.org/wiki/File:20240621_West_facade_of_Wuhan_Railway_Station.jpg), [closer entrance](https://commons.wikimedia.org/wiki/File:Wuhan_Railway_Station_230527.jpg) and [platform view](https://commons.wikimedia.org/wiki/File:Overlooking_Platform_1_of_Wuhan_Railway_Station.jpg). See the [source record](reference-rights/sources.json) for licensing. The broad crest curves down into the two side eaves. Silver-white panels surround a darker central stripe about half the 116 m span in the 10 m Sentinel images. The facade has dark blue glazing and red lettering. Pale gray forked supports hold up the roofs over the platforms.

The arch falls from 58 m to 31 m following a squared sine, with another 2 m fall towards the fronts. The mapped space beyond it is divided into four wings per side. Successive crests step down about 2 m. The transfer columns and shops now extend 3.5 m below the transfer datum to meet uneven ground. Heights at the doors and road joins retain the published departure floor and OSM approach alignment. Wing profiles, glazing bays, red character strokes and supports use generic spacing. The December 2026 open archive [transportation tiles](https://qualla.com/_data/tiles/archive-set.json) at 15/26798/13454 and 13455 (© OpenStreetMap contributors, ODbL 1.0) retain a single tertiary viaduct in each direction, feature 35184547817052. The two inner strips and earlier grade stations on 35184547817050 are absent. Interpolate the retained centerlines at X ±56 m and their central bends near X 3 m. Extend the departure paving to this alignment, leaving the 18 cm curb. Adopt a level approach over the forecourt and taper to the native outer ends. The earlier December 11 checks below predate these updates.

The two station-side drop-off strips meet their entry curbs at 39.92 m against a 40.10 m departure floor. The render retains both outer approach routes, the ground transfer, water, parks and parallel railway alignments. A localized east forecourt ground grid clears the undercroft. Exact vertical road and rail controls reconnect the extracted approaches to the fitted station datum. Independent outer routes remain native. [Municipal description of the elevated entrances](https://gaj.wuhan.gov.cn/jmzx/jfts/202409/t20240909_2452148.html) · [Open bare-earth elevation source](https://doi.org/10.5281/zenodo.15645631)

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 984 | 1000 | 4 |
| district | 3992 | 4000 | 5 |
| street | 15832 | 16000 | 5 |
| closeup | 15832 | 64000 | 5 |

Exact captures and source, runtime and placement digests are recorded in [the native placement review](native-placement-review.json).

Commercial imagery references were removed on 2026-12-15. The anchor and heading now come from the OpenStreetMap station outline (way 175724623) and the 22 tracks mapped inside it (moved about 0.7 m and turned 0.04 degrees); this review predates that change.
