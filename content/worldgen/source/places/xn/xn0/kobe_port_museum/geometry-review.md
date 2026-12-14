# Kobe Port Museum geometry and placement review

Reviewed in World Explorer on 2026-12-11 from the west street, west cave threshold, north stair, roof and harbor. The approved medium-fi exterior fits the retained 42.764 × 63.132 m long oval and the published 22.90 m height. The deep west cave has sloping reveals, a recessed glass bridge and visible stairs. Low west food hall glazing, the enclosed north stair and the tall shoulders around the planted roof follow the completed photographs and architecture plans. [Taisei exterior and approach photographs](https://www.taisei-design.jp/de/works/2021/kobeportmuseum.html) · [Japan Institute of Architects drawings](https://jia-award.jia.or.jp/kenchikusen/2023/best-architecture/1993/)

The washed sea and mountain aggregate reads as warm and cool gray horizontal bands in daylight. Shared concrete, membrane and painted metal materials provide the texture scale. The roof combines a gray mechanical mass, olive planting and pale terrace surfaces. The shared material and geometry check covered four levels. [Architect’s construction and material description](https://www.archdaily.com/995238/kobe-port-museum-taisei-design-planners-architects-and-engineers)

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| Skyline | 1,000 | 1,000 | 1 |
| District | 2,881 | 4,000 | 7 |
| Street | 4,672 | 16,000 | 7 |
| Closeup | 5,238 | 64,000 | 7 |

The preview placement replaces exactly one retained building polygon. The audit retains 128 independent buildings and the original road and harbor geometry. Direct GSI DEM5A corrects local ground at the west cave from 5.012 to 1.568 m and at the north stair from 1.274 to 1.692 m. Narrow apron materials and the modeled thresholds join the paths at ground level. The grade blend changes nearby motor-road samples by at most 0.485 m and leaves all 342 sampled harbor boundary points unchanged. [GSI DEM5A](https://maps.gsi.go.jp/development/ichiran.html#dem5a) · [December 8 Protomaps archive](https://build.protomaps.com/20261208.pmtiles)

The exact final native views cover both public approaches after widening the interior enclosure. A fine model seam remains at the west jamb in the close approach view. The street, roof and harbor views use the previous build with the same exterior geometry, pose, ground and materials. Deterministic source generation, canonical import and all runtime hashes were verified. [Native review receipt](native-placement-review.json) records the asset, placement, terrain and capture hashes. [Draft terrain evidence](draft-terrain-evidence.json) preserves the initial sample record. The aquarium interiors, detailed rooftop equipment and surrounding buildings are outside the authored exterior scope.
