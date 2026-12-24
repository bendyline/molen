# Bendy E-Moped

![Molen preview](preview.png)

Original brief: more representative personal and shared vehicles around the world: tuk-tuks, scooters and mopeds, skateboards and shared electric kick scooters.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/light-vehicles.mjs, built with the cycle tools of fleet-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=electric-moped`. The frame in light-vehicles.mjs owns the rider contacts this bundle's grips, footrests, seat and eye repeat.

Dimensions: 1.78 m long × 0.68 m wide × 1.12 m; 1.3 m wheelbase on 12-inch cast wheels; floor 0.3 m, seat 0.8 m. +Y up, +Z forward; tyres contact Y=0. The battery scooter of Chinese, Taiwanese and Southeast Asian streets: a folded apron with a twin-lens lamp panel, a flat floor over the battery tray, a pointed tail under a grab rail, a rear hub motor on a single-sided arm and a wire basket that turns with the bars. A generic design, not a licensed make.

Rideable through `installVehicles` and the shared mount/drive/exit API. The driver seat anchors the pelvis; grips and floor footrests drive the rider pose. Self-balancing handling leans into turns. Silent: no engine sound. No reverse.

## Shape (2026-12-22)

The body is a set of folded flat panels: a faceted apron with a twin-lens lamp panel, a dark splash panel behind the front wheel, a flat floor over the battery tray, a battery door under the seat and a tail that rises to a point under a grab rail. The wire basket stands ahead of the bars on two arms from the steering column with stays to its rim, and turns with them. 7,538 triangles, 26 draws.

Photo references (visual research only; no pixels are used in the model):

- [File:Yadea T9 in outside of Masjid Darul Hikmah - Jambi City, JA.jpg](https://commons.wikimedia.org/wiki/File:Yadea_T9_in_outside_of_Masjid_Darul_Hikmah_-_Jambi_City,_JA.jpg) — Firzafp, CC BY 4.0 (side)
- [File:Chinese electric scooter.jpg](https://commons.wikimedia.org/wiki/File:Chinese_electric_scooter.jpg) — Corvettec6r, CC BY-SA 4.0 (rear three-quarter)
- [File:Aima Q361.jpg](https://commons.wikimedia.org/wiki/File:Aima_Q361.jpg) — Corvettec6r, CC BY-SA 4.0 (front three-quarter)
- [File:Bicyclebasket.JPG](https://commons.wikimedia.org/wiki/File:Bicyclebasket.JPG) — Diamondland, CC BY-SA 3.0 (basket bracket)
