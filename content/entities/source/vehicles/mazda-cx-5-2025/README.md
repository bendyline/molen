# 2025 Mazda CX-5

![Molen preview](preview.png)

2.5 S Preferred; suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.575 × 1.845 × 1.675 m (body, excluding mirrors); wheelbase 2.7 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=mazda-cx-5-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=mazda-cx-5-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://filecache.mediaroom.com/mr5mr_mazdausa2/226401/download/2025%20Mazda%20CX-5%20Specifications%20and%20Features.pdf)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2024 Mazda CX-5 2.5 S Select in Platinum Quartz Metallic, front right.jpg](https://commons.wikimedia.org/wiki/File:2024_Mazda_CX-5_2.5_S_Select_in_Platinum_Quartz_Metallic,_front_right.jpg) — Mr.choppers, CC BY-SA 3.0 (front three-quarter)
- [File:2022 Mazda CX-5 Preferred (facelift), rear 6.21.22.jpg](https://commons.wikimedia.org/wiki/File:2022_Mazda_CX-5_Preferred_(facelift),_rear_6.21.22.jpg) — Kevauto, CC BY-SA 4.0 (rear three-quarter)
- [File:Mazda CX-5 XD Field Journey (3DA-KF2P) (3).jpg](https://commons.wikimedia.org/wiki/File:Mazda_CX-5_XD_Field_Journey_(3DA-KF2P)_(3).jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (side profile)
- [File:2025 Mazda CX-5 2.5 AWD Turbo interior.jpg](https://commons.wikimedia.org/wiki/File:2025_Mazda_CX-5_2.5_AWD_Turbo_interior.jpg) — Ethan Llamas, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/mazda-cx-5-2025.mjs` draws a long hood with the cab set back, soft flanks without a crease, a quarter window that ends in a point, slim lamps, and narrow tail lamps in a rounded tail. The cabin has its own low twin-level dash with round dials and a sport console. The grille is a plain rounded mesh opening with a bright line under it, not the maker's shield and wing outline. Section shapes were matched by eye to the photos listed above.
