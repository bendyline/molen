# Ürümqi Cultural Center geometry review

Reviewed on 2026-12-01 from three exterior angles and at all four runtime detail levels. The aerial view shows six separate expanding petal volumes around the glazed, flared tower. The court view checks that the spaces between venues remain open and the site reads as multiple structures. Petal edge plan and fenestration need individual map controls.

Published heights are 77.7 m for the glazed central tower and 37.3 m for the largest outer petal containing the grand theater. The published floor areas, visible clockwise order and circular plan inform estimated venue sizes. Separately mapped occupied polygons and courtyard grades require native review.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 692 | 1000 | 1 |
| district | 2312 | 4000 | 5 |
| street | 11720 | 16000 | 5 |
| closeup | 11720 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Asset import, four detail level hashes and scene validation passed. District, street and closeup preserve the source shared-surface bindings. The local geometry views show the model colors. The shared material appearance at the site remains part of live review. Source sha256:d5803ef118ff082dbdc34171c6a11d1146df851bb892e02525dd471e6f4be674. Runtime sha256:57dd69d5b6c8211107460b37e11220dcf97e72f85a7c6422c0609be0cba86777. Preview sha256:98f5e3b62c4241d2b9a496438b354b8a00e87f21da6ef3c68c594d98f3b3b4a4. Geometry review sheet sha256:faa1b99e3ed57aedc7f011c3ca66ec85b969e6547130f0d2991bdc97a954aa7c.

Named mapped campus at the civic cluster south of the exhibition center. The registered asset is the ensemble of six independent buildings and a central tower. The campus outline is unsuitable as an occupied building cutout. Keep the registered placement in draft pending orientation, ground contact, footprint and overlap review in World Explorer. [Map feature](https://mapcarta.com/W923019377)
