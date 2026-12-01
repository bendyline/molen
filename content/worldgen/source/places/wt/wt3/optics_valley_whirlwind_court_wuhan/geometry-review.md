# Optics Valley International Tennis Center – Whirlwind Court geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. Exterior and aerial views check the helical crown, glaze bands, partial roof opening and level difference between the outer entry and center court.

The reported seat count is 15,000. The model uses an exterior radius and roof height estimated from published aerials. The retractable panels are shown parked at both ends and the bowl is left open.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 572 | 1000 | 1 |
| district | 2868 | 4000 | 6 |
| street | 11128 | 16000 | 6 |
| closeup | 11128 | 64000 | 6 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:6d02e8c551ca3cd809e006ccceba84239000613a01a619421711b21347e5967e. Canonical runtime sha256:6adcd79ebf82fe796be040a6f986413b2dd3f46b773a9a65bf20a94b83d21832.

The municipal operator distinguishes the 15,000-seat central Whirlwind from the 5,000-seat court. The WGS84 point comes from the named tennis compound polygon way/770239781. The polygon and label describe the campus. A building-specific center, signed roof axis and grade still require confirmation. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/W770239781)
