# Osanbashi geometry review

Reviewed the source and four runtime detail levels in the harbor overview, rooftop path, land approach and seaward event deck views on 2026-12-01. The elongated apron, folded plank roof and two grass banks read as one terminal. The approach views show shadowed glazing under the roof hem and the opposing slopes joining the pier deck. A first pass exposed ramp toes projecting outside the landside pier. The revised geometry brings both toes inside the apron and adds guardrail posts. The independent preview uses a nominal water plane and a nominal access stub.

The model is 430 m long and 15 m high. The terminal is up to 70 m wide and the rendered pier is 100 m across its main body. The public roof, faceted steel form and landside entrance relationship follow the architect's project and published plans. Individual folds, treads and glazing modules are estimated. [City dimensions and plans](https://www.city.yokohama.lg.jp/lang/overseas/port/cruise/terminal_info.files/0010_20220104.pdf) · [Architect's project](https://www.farshidmoussavi.com/fmaprojects/yokohama-international-port-terminal-yokohama-japan/)

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| Skyline | 334 | 1,000 | 1 |
| District | 1,234 | 4,000 | 6 |
| Street | 2,656 | 16,000 | 6 |
| Closeup | 2,656 | 64,000 | 6 |

Source generation repeated byte-for-byte. The source GLB SHA-256 is `f0de7208b075795859fa22d1a05a536339bdb3f7c5f0c32fb5df7619af666dc4` and the imported canonical GLB SHA-256 is `92943dc359c16a3c438133412569273544e5f57a9b898910d43b1653b2022109`. All four runtime file hashes verified. District, street and closeup bind four shared surfaces for the deck, apron, canopy and trim. Skyline carries vertex tint in a single primitive. No runtime tier embeds a texture.

The geographic draft anchors the main terminal way at 139.64778° E, 35.45171° N, with local `+Z` pointing about 31° clockwise from north. The geotagged seaward rooftop control falls 2.83 m cross-track at about 200 m along the draft axis. The city port chart connects the southern access to the road. The available retained elevation covers the connection but leaves the main terminal and tip open. At the nominal landside apron edge, GSI DEM5A sampled 3.58 m and the raw Terrarium raster sampled −0.01 m. This difference prevents choosing a reliable live vertical datum from the two sources alone. Standard viewer data for both center and tip, shoreline and footprint alignment, grade adjustment and live overlap checks are still pending. [Port chart](https://www.city.yokohama.lg.jp/lang/overseas/port/about_us/outline/osanbashi.files/0006_20180927.pdf) · [Terminal map feature](https://mapcarta.com/W84830302) · [Pier map feature](https://mapcarta.com/W504126759)
