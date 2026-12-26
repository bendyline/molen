# Grafton Bridge

Whole surviving GraftonBridge in Auckland: mapped bridge/road/sidewalk outline plus intrinsic endabutments, asymmetric six-west/three-east approaches with chamfered portalpiers, twin97.6mconcrete mainarchribs/open spandrelposts/transversebraces/soffitgirders, roaddeck/kerbedwalkways/concretebalusters/talltransparentinwardcurvedsafetycanopy/replicalamps and bounded endsignalframe. Exclude independentmotorway/gantries/cemetery/trees/citybuildings/vehicles/people.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-002.PROGRESS.md).

- [Grafton Bridge](https://qualla.com/grafton-bridge/)

The bridge follows the mapped outline (OpenStreetMap way 291093994, Wikidata Q5592519, Heritage New Zealand list 16), anchor [174.76507147,-36.85928809], heading 0.924112180865449; +Z runs southeast to the Grafton side, +X is the southwest side. The outline is 283 m long and 11.3 m wide; the published 296 m include the abutments, drawn as 6.5 m more at each end. The twin 97.6 m arches with 25.6 m rise have their centre at z 21.5 m and spring at z -27.3 and 70.3 m: there the survey of 2024 shows the ground at the springing level on both sides, and the outline of the eastern tower in the ground lies at z 70 to 85 m. Towers stand at z -33.5 and 76.5 m, as photographs show them. Six western bays of 11.8 m match the published 11 to 12.8 m. The three eastern spans are read as about 24, 23 and 13 m, with a later pier in the first one; these piers stand between the motorway carriageways, which cross at z 98, 121 and 134 m. Pier places are read from photographs and the survey, not measured on site.

Ground and levels follow the 1 m lidar survey of Auckland (Toitū Te Whenua Land Information New Zealand, 2024, CC BY 4.0), read on 2026-12-25. Model zero is 26.6 m (NZVD2016), 43.3 m below the roadway at the crown of the arch. Footings and abutments end 1.6 m below the lowest surveyed ground beside them; beside the eastern carriageways (z 112 to 148 m) they reach 1.6 m below 55.8 m, the level at which the viewer draws the motorway. The Terrarium elevation used before had filled the gully and could not carry the bridge.

Whole surviving Auckland bridge, 296 m long, with twin 97.6 m arches of 25.6 m rise, six western approach bays and the eastern approach over the motorway ramps. Openly licensed photographs from 2006 to 2017 control the sections, voids, braces, chamfered piers, towers beside the arch, balusters, transparent safety screens and globe lamps. Pier places, pier sections, foundations and hidden parts are estimates, not an engineering survey.

The published clearance of 43.3 m fixes the deck above the old valley floor; the survey of 2024 shows the motorway embankment about 8 m above that floor. The slope of the deck is surveyed, its cross-section is not.

No motorway, gantries, cemetery, city buildings, trees, vehicles or people. The signal frame at the west end carries no lettering and says nothing about present access rules. No borrowed meshes, photographic textures or generated bitmaps. Street furniture, markings and repairs of today are not verified.

All four levels keep the whole bridge, both approaches, the towers, the two separate arches with open spandrels, the braces, the walkways and the outline of the safety screens. Balusters, screen ribs, lamp globes, brackets and finials appear step by step. The screens use local transparent glazing; concrete, gravel and painted metal are the shared surfaces.

Build: `node packages/worldgen/scripts/generate-authored-places.mjs --ids=grafton_bridge`. Add `--check` to verify exact regeneration. 46880 triangles; 5 materials; no embedded photographs.
