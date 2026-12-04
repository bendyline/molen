# Multan Cantonment Station Headhouse geometry review

White arcades and blue bands frame a tall central passenger entrance. A stepped roofline and small blue domed pavilions identify the operating station’s altered public facade. The public entrance steps and glazed bands follow the altered frontage. The arcade panels meet the supporting facade.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:50150b447c325e8c58bfb27aa1ffb39c616ddcc34185734d15ee2caa246d4d2b`. Both final street-tier WebGL angles were inspected with 5 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 706 | `sha256:b8c7ed69d7c3a64a6c31a2ace7fe1ed44b095244916058e8c46745f460561455` |
| district | 1732 | `sha256:7a1cdaf6c27009abe68e11a45b924acfc4cde912b574aae3c38976d89c32bf55` |
| street | 2540 | `sha256:0aeea2c6ea46a8ee18ed9de7d6b960ab4e8b75464aa16fe29037bb9dab058a37` |
| closeup | 2540 | `sha256:0aeea2c6ea46a8ee18ed9de7d6b960ab4e8b75464aa16fe29037bb9dab058a37` |

Source `sha256:dd0ba8084db6358a61e8548075a2f918a8bd92decebf6107663eb90225b6cc1a`. Runtime `sha256:fd373b73f6eac60355ff688c714a2cfad13f63dc251c1b6d17050adc67dbc820`. Reproduce from the repository root with `node content/worldgen/source/places/tt/tt6/multan_cantonment_station_headhouse/models/generate.mjs --check`.

Headhouse spans and roof dimensions are exterior estimates. Platforms, tracks and adjacent station buildings are outside this model.

The geographic placement remains a draft. OSM N12723444285 and the district’s coordinates identify the station point, rather than the headhouse footprint. Geotagged exterior photography corroborates the west approach. Building-to-rail offset, apron grade and overlap await native review. No retained map or terrain covered XYZ 15/22887/13500. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://mapcarta.com/N12723444285)
