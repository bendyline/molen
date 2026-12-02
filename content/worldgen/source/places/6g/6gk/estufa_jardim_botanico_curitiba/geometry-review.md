# Estufa do Jardim Botânico de Curitiba geometry review

Reviewed on 2026-12-02 from three exterior angles and at all four runtime detail levels. The shared-material views retain three domes, the taller central cap, the curved tiered ironwork and transparent glazing. Dome panels were triangulated explicitly and the distant detail level simplified. Local references support the form and reported height. A native polygon is still needed to resolve the proposal from the garden photo frame.

The city reports 458 square metres, an 18 m principal dome and about 3,800 glass pieces. The 31 by 16 m shell and smaller dome dimensions are exterior estimates.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 980 | 1000 | 1 |
| district | 3446 | 4000 | 5 |
| street | 5818 | 16000 | 5 |
| closeup | 5818 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Asset import, four detail level hashes and scene validation passed. District, street and closeup preserve the source shared-surface bindings. The local geometry views show the model colors. The shared material appearance at the site remains part of live review. Source sha256:8b6e431de281f3aa8013fe46db3495ec228170c2ea1664ef425a0ed39c598989. Runtime sha256:aa88b3fcefcc0193a53e4e757cf4f7d466dbf951e1f25c8e41169789731ccbb6. Preview sha256:d47f1c42c0ed8fd359db70008aa895c946041a0694ca6b663c164347e0c84e1e. Geometry review sheet sha256:5ee0f4c9d7f320a5f4f16a95f30d92f9229bececf791bc94de81c5a12db406ec.

Place the draft near the end of the French-garden approach, using geotagged frontal views to approximate the conservatory center. Published coordinates describe camera positions, so confirm the exact building polygon, orientation, lowest step and garden paths before activation. Keep the registered placement in draft pending orientation, ground contact, footprint and overlap review in World Explorer. [Map feature](https://commons.wikimedia.org/wiki/File:Jardim_Botanico_-_CWB-PR.JPG)
