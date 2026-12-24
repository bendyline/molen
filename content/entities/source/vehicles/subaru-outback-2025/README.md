# 2025 Subaru Outback

![Molen preview](preview.png)

Premium; wagon. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.87 × 1.875 × 1.675 m (body, excluding mirrors); wheelbase 2.745 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=subaru-outback-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=subaru-outback-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://www.subaru.com/content/dam/subaru/downloads/pdf/brochures/2025/2025_Forester_Brochure_120424.pdf)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2023 Subaru Outback Premium, front right, 09-09-2023](https://commons.wikimedia.org/wiki/File:2023_Subaru_Outback_Premium,_front_right,_09-09-2023.jpg) — MercurySable99, CC BY-SA 4.0 (front three-quarter)
- [2023 Subaru Outback Premium, rear right, 09-09-2023](https://commons.wikimedia.org/wiki/File:2023_Subaru_Outback_Premium,_rear_right,_09-09-2023.jpg) — MercurySable99, CC BY-SA 4.0 (rear three-quarter)
- [SUBARU LEGACY OUTBACK, SUBARU OUTBACK (BT) China (3)](https://commons.wikimedia.org/wiki/File:SUBARU_LEGACY_OUTBACK,SUBARU_OUTBACK_(BT)_China_(3).jpg) — Dinkun Chen, CC BY-SA 4.0 (front three-quarter, same body)
- [23 Subaru Outback Base](https://commons.wikimedia.org/wiki/File:23_Subaru_Outback_Base.jpg) — HJUdall, CC0 (shallow side three-quarter)
- [2023 Subaru Outback Limited cockpit view](https://commons.wikimedia.org/wiki/File:2023_Subaru_Outback_Limited_cockpit_view.jpg) — Colin Venable, CC0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/subaru-outback-2025.mjs`: a tall wagon on black arches, with black armor climbing the bumper corners, a bright-framed window line that hooks up behind the rear door, and roof rails on feet. The running light and tail lamps are plain bars, not the maker's own bracket shape, and the grille is a plain six-cornered one. No true profile photo was available, so positions along the side are estimates from a shallow three-quarter view.
