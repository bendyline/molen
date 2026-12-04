# Gelora Bung Tomo Stadium geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The full and field-facing views check the low curved canopy, red running track, seating bowl and repeated exterior columns with four high light towers.

The venue record reports a stadium completed in 2010. The lighting contractor’s post-renovation images establish brick-red track and matching red roof, green and yellow seating, and freestanding floodlights. Width, height and roof extents are exterior estimates.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 720 | 1000 | 1 |
| district | 3326 | 4000 | 6 |
| street | 10558 | 16000 | 6 |
| closeup | 10558 | 64000 | 6 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:bf443369443c052eb21176d2423019ee5000c9697e8485c9ff853ced3267b6ae. Canonical runtime sha256:da0231df4c4fc002d75f1c6bc6b2c98a082e50f0e00dbcb70efa00c902f9395d.

The named stadium polygon is distinct from the adjacent sports facilities and mosque. The tournament seating plan provides the directional relationship of stands. Approximate roof outline, exact yaw and site grade remain open. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/W320141892)
