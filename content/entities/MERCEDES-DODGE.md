# Mercedes-AMG and Dodge vehicles

Four drivable reference models requested on 2026-12-07: a small open-top Mercedes-AMG roadster, a
Dodge Charger, and two Dodge-badged Ram pickups from before Ram became its own brand in 2010. Each
model's default paint is a real factory color, its selected livery and its ambient color.

![Mercedes-AMG and Dodge exterior review](mercedes-dodge-preview.png)

| Model | Paint | ID suffix | Triangles |
| --- | --- | --- | --- |
| [2020 Mercedes-AMG SLC 43](source/vehicles/mercedes-amg-slc-43-2020/README.md) | Polar White (solid) | mercedes_amg_slc_43_2020 | 25,685 |
| [2020 Dodge Charger](source/vehicles/dodge-charger-2020/README.md) | Go Mango (pearl) | dodge_charger_2020 | 26,804 |
| [1999 Dodge Ram 1500](source/vehicles/dodge-ram-1500-1999/README.md) | Patriot Blue Pearl, silver lower | dodge_ram_1500_1999 | 27,671 |
| [2007 Dodge Ram 2500](source/vehicles/dodge-ram-2500-2007/README.md) | Bright Silver Metallic | dodge_ram_2500_2007 | 27,017 |

All IDs begin with `molen.entities.vehicle.` and are included in `MOLEN_VEHICLE_ENTITY_IDS` and the
main entity helpers. [scenes/mercedes-dodge.scene.json](scenes/mercedes-dodge.scene.json) is the
four-model showroom. The Charger and both Rams join North American ambient traffic and the SLC
European traffic ([fleets/road.json](fleets/road.json)).

- **2020 Mercedes-AMG SLC 43** (R172 facelift, retractable hard top lowered): long hood with
  vents, cockpit set well back behind silver roll hoops, diamond grille with one chrome blade,
  A-wing apron with large outer intakes, wedge tail lamps, quad tips, AMG twin-spoke wheels; four
  turbine vents with the screen between the centre pair.
- **2020 Dodge Charger R/T** (LD facelift): long low body with a high belt and pointed side glass,
  slim lamps with lit C outlines over a honeycomb grille, centre hood scoop, rear hips and door
  scallop, full-width racetrack tail lamp, black spoiler; twin dials and the Uconnect screen
  between vertical vents.
- **1999 Dodge Ram 1500 SLT Quad Cab 4x4** (second generation): the "big-rig" face, a tall chrome
  crosshair grille standing above fenders that drop away toward the nose, low square lamps,
  silver lower two-tone, rear-hinged rear doors, 16-inch wheels; a tan analogue dashboard.
- **2007 Dodge Ram 2500 SLT Quad Cab 4x4 Cummins** (third-generation heavy duty): a taller
  crosshair grille in bright chrome, large twin-bowl headlamps, towing mirrors, tall bed walls,
  17-inch HD wheels.

The crosshair is a plain crossbar over the grille fill and every model wears the collection's
neutral badge, not a maker emblem (see [NOTICE.md](NOTICE.md)). Dimensions follow the published
envelopes cited in each README; trim, cabins and handling are interpretations. Handling comes from
the [dynamics ledger](source/vehicle-dynamics.json) and passes the
[road trials](source/VEHICLE-TRIALS.md) for 0–100 km/h, skidpad and top speed. The 2006–2009 Ram
dashboard has no openly licensed photograph, recorded as a gap in
[interior-references.json](source/interior-references.json).

![Mercedes-AMG and Dodge driver views](mercedes-dodge-interiors-preview.png)
