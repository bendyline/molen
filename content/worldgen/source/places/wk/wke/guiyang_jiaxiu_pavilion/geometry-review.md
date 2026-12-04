# Jiaxiu Pavilion geometry review

Reviewed on 2026-12-01 from three exterior angles and at all four runtime detail levels. Three layered green eaves, pale railings and twelve lower stone columns are visible above the modeled river landing. The short bridge connection is modeled with solid arch backs and open spans.

City sources document the existing layered timber pavilion and stone bridge association. Heights and facade relief are interpreted from built photos.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 674 | 1000 | 1 |
| district | 2942 | 4000 | 6 |
| street | 6230 | 16000 | 6 |
| closeup | 6230 | 64000 | 6 |

Source generation reproduced the same bytes under `--check`. Asset import, four detail level hashes and scene validation passed. District, street and closeup preserve the source shared-surface bindings. The local geometry views show the model colors. The shared material appearance at the site remains part of live review. Source sha256:c11f85ad0299cf94e4466f915ac559799e372cccd0511a9ffe86e5dcab9a3b5d. Runtime sha256:b13a2fe93b0c1c5e85dac5e51efc84390e75bd68f4f2948661cde391d788ebe5. Preview sha256:527b153afd20993031c897d27c91b381a389e01fb5faa7383d041ca20c6bff41. Geometry review sheet sha256:52b8ff650afa6ab8700f149bd931f4c809d7b4c934685a6f641d133a3f1c24c6.

Exact named OSM building way locates the historic pavilion on Fuyu Bridge, separate from the temple and modern urban fabric. Keep the registered placement in draft pending orientation, ground contact, footprint and overlap review in World Explorer. [Map feature](https://mapcarta.com/W1058249912)
