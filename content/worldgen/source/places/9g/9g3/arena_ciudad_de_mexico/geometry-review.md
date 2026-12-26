# Arena Ciudad de México geometry review

## Rebuilt from open street photographs · 2026-12-24

The box now slopes: the front edge stands at the published 45 m, the roof falls to about 39.5 m at the rear step, and the foot falls from 19.3 m to about 12 m. The screen covers the front and only the first 25 m of the two long sides. The panel pattern, the light rear part, the set-back glass, the balcony and the beams under the overhang follow the photographs in the [open review](reference-rights/open-review.md). The ground is level at the 2,243.0 m site grade: the foot of the glass stands 3 m above it on all sides, and the Rosario landing at the rear has the same height and a plain stair. The older sections below describe earlier versions of the model.

## Native model and placement · 2026-12-10

OpenStreetMap way 284698840 establishes the stepped rectangular envelope; the pale low-pitched roof is a generic choice for an arena of this type. The signed +Z axis faces the dark screen above the glazed Avenida de las Granjas entrance. KMD’s photographs show the patterned silver side and recessed teal-gray glass. The venue appears in the preview with its exterior screen unlit.

The arena-only cutout covers more than 99.9% of each native building fragment and clears all neighboring building footprints across four imported detail levels. The parking, west annex, avenue and rail remain independently mapped. The native render uses two tile-clipped pieces at the 2,242.2 m model datum.

The tighter Granjas stair uses eleven 150 mm risers at street detail and sits on a scoped finished forecourt. The sloped Rosario landing meets the higher west paving. The final sunny overview, Granjas stairs and Rosario landing all settled and were visually reviewed. Source generation and imported detail levels verified at 488 skyline, 1,614 district and 3,562 street and closeup triangles.

The [native placement review](native-placement-review.json) records the model, site and terrain hashes, frame controls and measured clearances. The [summary preview](preview.png) shows the final sunny overview. Threshold slopes and panel dimensions are visual estimates. Commercial imagery references were removed on 2026-12-15.

## Standalone model review · 2026-12-01

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The plaza view checks a tall glazed entrance beneath dark LED cladding, metallic bands and a sloped roof. The alternate angle shows the low service envelope and the roof form. The parking structures and event branding are outside scope.

The national cultural registry gives 45 m height and 6,500 m² exterior LED surface for the venue. The exterior mesh uses observed material and roof relationships rather than claiming measured spans.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 492 | 1000 | 1 |
| district | 1256 | 4000 | 6 |
| street | 2476 | 16000 | 6 |
| closeup | 2476 | 64000 | 6 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:6bd64880feb1170adf23088554a2dba9a33268b28692cebfa96ccd8e7aef5714. Canonical runtime sha256:696b0ae15d63b782f683d7c6b1d4f72d182a20a8d24bb8fc8f0752cfcad28c47.

The named Azcapotzalco stadium way anchors the venue draft. The contemporary venue diagram locates the main public access on Avenida de las Granjas and rear access on Calle El Rosario. The signed screen and plaza bearing remain open until the approaches can be tied to the mapped building outline. Native placement remains a draft pending footprint, elevation, overlap and live visual review. [Map feature](https://mapcarta.com/es/W284698840)
