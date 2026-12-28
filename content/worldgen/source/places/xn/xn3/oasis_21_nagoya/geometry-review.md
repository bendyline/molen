# Oasis 21 – Spaceship-Aqua geometry and placement review

## Geographic preview, 26 December 2026

The revised canopy placement and [placement report](placement-report.json) supersede the draft diagnostic below. The opening follows the dimensions in the 2025 City of Nagoya parks report. The roof, stair recess, grade and support system were re-derived from OSM, GSI elevations and three open photographs. The new review covers 47 frames and checks the current plant exclusion, pavement, water and ground openings.

The 106 × 36 m roof now follows the 32 vertices of OSM way 653005640. Moving the draft anchor 17.1 m west and 6.9 m north and turning the axis to 0.357 radians gave 0.9% RMS error in normalized radius. The municipal opening lies 7.8 m above the floor. All 1,600 park-level vertices sit within 0.03 mm of both grids. The apron also clears the western neighbor. The underlying map water and a test strip of paving disappear inside the opening and return when the model is hidden. The neighboring pond stays unchanged. All 80 vertices of the plant exclusion match the opening. The check covered the exclusion geometry. Foliage was absent from the fixture. The exact grade toward the ends remains approximate. The shared fixture opened the plaza and restored the ground on hide. Synthetic stages show the exposed retaining wall above their reference plane. Only the graded views represent the park edge.

The two distant levels use 698 and 3,000 triangles. The street and closeup levels have 8,260 triangles each. See [qa.json](qa.json) for model hashes, observed colors and references.

## Earlier draft

The 2025 Nagoya parks annual report gives the park opening as a 36 × 126 m ellipse with Galaxy Plaza 7.8 m below grade. The model uses these dimensions for the opening, floor and railing. The 36 × 106 m canopy and its four columns retain their dimensions. The campus extent, court position and north–south axis are visible in the municipal plan. [City parks annual report](https://www.city.nagoya.jp/_res/projects/default_project/_page_/001/037/726/20252midorinonenpou.s.pdf#page=42) · [Venue section and plan](https://www.sakaepark.co.jp/about/)

| File | Triangles | SHA-256 |
| --- | ---: | --- |
| Source | 4,028 | `sha256:c128d09341b30793b22923367adda1553acc65700e6bbe776ea0f9cdc464927c` |
| Imported master | 4,028 | `sha256:51ff269779ea3018e02e9a2576101f22303146fd63b4eadf9916ee17e1b6b906` |
| Skyline | 768 | `sha256:da2f090edb9a269f43523c950cabbe8fc5db3c2e0c2eadfc33ae6dd380599526` |
| District | 2,362 | `sha256:adf47bdbeaecf5fffe75ca0c5a5c3accb64093f7736feca4e606309790fe0f9b` |
| Street | 4,028 | `sha256:929e9a8bed3e5ba9e21adb57675a211b32cc17a40fe4c90bd260b2816a8d89df` |
| Closeup | 4,028 | `sha256:929e9a8bed3e5ba9e21adb57675a211b32cc17a40fe4c90bd260b2816a8d89df` |

Source regeneration and both independent production LOD compiles returned identical bytes. Asset verification passed. The portable scene validated and ran 30 headless ticks. The local model sheets showed the lower court and columns from the floor, the park edge, across the roof and overhead. The four runtime tiers preserve the open court. District through closeup carry ceramic, painted-metal and concrete shared material bindings and UVs. The skyline carries vertex colors. The [preview](preview.png) has hash `sha256:8fd9119aba5d608b82431675f5bbd790d6644d191ece35ac077abea5e02f534b`.

World Explorer rendered the street tier from local eye `[71,42,105]` aimed at `[0,6,0]` using the original GSI DEM5A tile and retained map. The paving, framing and water were visible. The center floor was 7.804 m below the raw terrain sample. East and west inner lips were 0.016 and 0.041 m above the raw sample. The enclosing wall closed the north and south grade differences of 0.259 and 0.633 m. The elongated axis followed the municipal plan at a provisional heading of 0°. The 3,558.9 m² opening was fully inside the named Oasis 21 park and clear of all retained mapped roads, buildings and other features. The retained scan covers the named park and west approach. Its coverage east and south is incomplete.

The retained landcover grew a crown through the pool and scattered plants in the plaza. A separate local fixture added a paved polygon inside the measured opening and made the same ring a hole in the park landcover. The fixture preserved the surrounding plant cover, all 70 mapped road features, all 36 mapped buildings and the original elevation samples. The matched view showed the lower court and pool clear. A small tree remained on the exterior apron beyond the opening. [Municipal renovation plan](https://www.city.nagoya.jp/houdou/_res/projects/project_houdou/_page_/003/006/140/oasis21.pdf#page=1)

Placement stays draft pending a more precise canopy anchor and bearing, coverage of the east and south context, and a court-scoped vegetation exclusion in the standard viewer. [Native diagnostic](native-placement-diagnostic.json) records contact samples and image hashes.
