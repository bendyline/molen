# Hefei South Railway Station geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. Three views check the broad folded steel roof, white supports above the glazed north and south fronts, and parallel pale canopy runs beside the main hall.

The structural supplier records a 206 by 392 m main roof and 37 m cornice. Construction coverage documents two sets of side platform covers and 22 platform faces. The draft uses parallel covered runs for the length nearest the station; side extents and apron levels are approximate.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 804 | 1000 | 1 |
| district | 3830 | 4000 | 5 |
| street | 11872 | 16000 | 5 |
| closeup | 11872 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:d7322e0107f6f0066abea28f3191d60bfdec536534762a4747f6b3616fac7d31. Canonical runtime sha256:58034bfb539e5382177e223b76a51c391ad884b26cce401e3eb85895e1c472e1.

The operator's north and south forecourts and geotagged 2024 photo distinguish this station from Hefei Railway Station. This approximate main-hall center lies between the north-side transit geocode at [117.28452,31.80198] and the geotagged waiting hall at [117.284347,31.800472]. The broader railway complex pin farther east is separate from the passenger hall. Exact mapped roof and track control remain open. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://knowledge.ivjn.us/en/places/hefei-hefeinan.html)
