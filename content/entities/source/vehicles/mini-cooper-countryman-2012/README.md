# 2012 MINI Cooper Countryman

![Molen preview](preview.png)

Prompt: add a Mini Cooper, a white 2012 MINI Cooper Countryman and a dark gray 2019 Acura MDX. The existing 2013 MINI Cooper covers the standard hatchback; this is a distinct additional model.

Selected configuration: Cooper automatic, R60; white body and roof. Body 4.097 × 1.789 × 1.561 m, wheelbase 2.595 m, +Y up, +Z forward, ground origin. Driving footprint also includes mirrors and bumper fittings. Colors are authored defaults and the ambient color palette retains the requested paint.

Reference: [manufacturer specifications](https://www.press.bmwgroup.com/global/article/attachment/T0127716EN/194917). Dimensions and visual identity are reference-based; trim, cabin layout and handling are simplified, not factory CAD or a performance simulation.

Deterministic recipe-driven polygonal geometry via packages/entities/scripts/road-vehicle-geometry.mjs. Budget: 30,000 triangles, no bitmaps or image-generation prompts. Real window openings, seats, door cards, belts, vents, pedals, mirror/wiper fittings, lamp housings, grille, wheels, fixed brakes and named steering/speed pivots. Doors and body panels are static; display graphics are illustrative.

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=mini-cooper-countryman-2012

Import through molen asset import with --id molen.entities.vehicle.mini_cooper_countryman_2012 --project content/entities/project.json; verify with asset inspect --verify. The batch showroom and hash-bound render/validation evidence are in content/entities/MINI-ACURA.md and mini-acura-review.json.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [MINI R60 Countryman Cooper Cosmic Blue Metallic (1)](https://commons.wikimedia.org/wiki/File:MINI_R60_Countryman_Cooper_Cosmic_Blue_Metallic_(1).jpg) — Damian B Oh, CC BY-SA 4.0 (front three-quarter)
- [BMW MINI COOPER CROSSOVER (R60) rear](https://commons.wikimedia.org/wiki/File:BMW_MINI_COOPER_CROSSOVER_(R60)_rear.JPG) — Tokumeigakarinoaoshima, CC0 (rear three-quarter)
- [Moscow, Mini Countryman (R60) July 2026 01](https://commons.wikimedia.org/wiki/File:Moscow,_Mini_Countryman_(R60)_July_2026_01.jpg) — Retired electrician, CC0 (side profile)
- [2011 Mini Countryman S -- 2011 DC](https://commons.wikimedia.org/wiki/File:2011_Mini_Countryman_S_--_2011_DC.jpg) — IFCAR, public domain (front three-quarter)
- [Front Headlight - 2012 Mini Cooper Countryman (8025569678)](https://commons.wikimedia.org/wiki/File:Front_Headlight_-_2012_Mini_Cooper_Countryman_(8025569678).jpg) — Michael Sheehan, CC BY 2.0 (headlamp detail)
- [Interior - 2012 Mini Cooper Countryman (8025569433)](https://commons.wikimedia.org/wiki/File:Interior_-_2012_Mini_Cooper_Countryman_(8025569433).jpg) — Michael Sheehan, CC BY 2.0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/mini-cooper-countryman-2012.mjs`: a flat roof on an unbroken black glass band, an upright tail, a domed hood with egg-shaped lamps set in it, and dark cladding round the arches and sills. The grille is a plain flattened opening with level bars and the badge a blank ring. The paint stays white, as requested. The cabin has the large round speedometer at the middle of the dash and a small dial behind the wheel; its switches are simplified.
