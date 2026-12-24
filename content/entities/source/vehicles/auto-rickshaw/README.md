# Bendy Auto

![Molen preview](preview.png)

Original brief: more representative personal and shared vehicles around the world: tuk-tuks, scooters and mopeds, skateboards and shared electric kick scooters.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/light-vehicles.mjs, built with the cycle tools of fleet-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=auto-rickshaw`. The frame in light-vehicles.mjs owns the driver contacts this bundle's grips, footrests, seat and eye repeat.

Dimensions: 2.62 m long × 1.3 m wide × 1.76 m; 2.0 m wheelbase, 1.15 m rear track, 8-inch wheels. +Y up, +Z forward; tyres contact Y=0. The rear-engined passenger three-wheeler of India and South Asia, also common in East Africa, Egypt and Southeast Asia: a steel body in the paint colour under a yellow hood with rolled side curtains, open sides, a front cowl over the single steered front wheel with its leading-link suspension, a windshield with one wiper, handlebar steering, a driver's bench, a three-seat rear bench and a fare meter. A generic design, not a licensed make.

Drivable through `installVehicles`: the car solver on three wheels, driven at the rear, with reverse. `spec.handlebar` places the driver's hands and feet, with the driver's bench as the pelvis anchor; the two rear passengers sit as in a car. `ambientRole.weight` is 0: it is never a default pick, and appears only where a fleet profile weights it.

## Shape (2026-12-22)

The front cowl is one tapering sheet-metal shell, folded back into the floor on both sides, with the headlamp in a round housing at its centre and the front wheel under its own small mudguard below it. A flat windshield in a yellow frame stands on the cowl's rim. Each side is an open doorway over a low sill, with a pillar behind the driver. The driver sits on a padded bench on a box and steers with a handlebar on a column that carries the instrument pod. The hood runs from the windshield header over the rear bench and down the back, with rolled side curtains and a rear window. The engine box behind the bench has a vented lid, tail lamps in upright clusters and a bumper. Both plates are blank holders; the only lettering is a small BENDY on each side of the hood's lower band. 9,635 triangles, 39 draws.

Photo references (visual research only; no pixels are used in the model):

- [File:2023 Bajaj RE 45 Compact.jpg](https://commons.wikimedia.org/wiki/File:2023_Bajaj_RE_45_Compact.jpg) — Calreyn88, CC BY-SA 4.0 (rear three-quarter)
- [File:Bajaj RE.jpg](https://commons.wikimedia.org/wiki/File:Bajaj_RE.jpg) — Calreyn88, CC BY 4.0 (front three-quarter)
- [File:Bajaj three-wheeler, Soriano Avenue, 2018 (01).jpg](https://commons.wikimedia.org/wiki/File:Bajaj_three-wheeler,_Soriano_Avenue,_2018_%2801%29.jpg) — Bahnfrend, CC BY-SA 4.0 (front three-quarter)
- [File:Bajaj auto-rickshaw in Sri Lanka.jpg](https://commons.wikimedia.org/wiki/File:Bajaj_auto-rickshaw_in_Sri_Lanka.jpg) — calflier001, cropped by uploader Mr.choppers, CC BY-SA 2.0 (front three-quarter)
- [File:Mirissa-Tuk-tuk dans le port.jpg](https://commons.wikimedia.org/wiki/File:Mirissa-Tuk-tuk_dans_le_port.jpg) — Ji-Elle, CC BY-SA 3.0 (front three-quarter)
