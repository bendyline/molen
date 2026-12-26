# Fray Bentos mill process train

Photo-based reconstruction of the characteristic Fray Bentos process vessels, blue external stair tower, yellow vessel/crane and trussed pipe racks. Position and heading follow a written rule on the mill grid; dimensions and arrangement are estimates from open photographs.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-002.PROGRESS.md).

- [Uruguay River Pulp Mill Dispute](https://qualla.com/uruguay-river-pulp-mill-dispute/)

Characteristic process equipment of the Fray Bentos pulp mill, rebuilt from open photographs. The mill is identified by way/119015899; which vessel is which, their exact number and their plan are not known from open sources.

Position by a written rule, approximate: no open source maps the process equipment or the conveyor. Turned with the mill grid, long axis at -75 degrees like the neighbouring halls and roads. Across the grid, the common axis runs midway in the strip that is free of mapped roads and mill models, between way/243952052 beside the south central hall and way/242288146 to the east. Along the grid, a CC BY-SA photograph of 2011 from the beach at Nandubaysal gives sight lines, scaled on the placed 120 m chimney: white duct, yellow crane, yellow vessel and conveyor head lie close together there, and the process train is set at their middle, each within about 25 m of its line. Order of the process from published text: wood chips from the wood yard, conveyor, digester and process equipment. The chip piles stand south-east of the mill on an open Sentinel-2 mosaic, so the conveyor falls from the process train toward the south-south-east. Right to some tens of metres, not surveyed.

The photographs show two large silver corrugated vessels with a darker lower shell, slender silver columns, a blue tower with a stair, a white segmented duct, a yellow vessel, a yellow crane on top of a tall column structure, steel platforms and pipe racks. The model draws these parts together in one compact group. In the 2011 photograph they spread over about 180 m along the mill, the silver vessels at the northern end and the crane, duct and yellow vessel at the southern end; the model keeps that order.

Estimated sizes: large vessels 23 m and 21 m across, 43 m and 37 m tall; columns 4.4 m and 4 m across, 52 m and 48 m tall; blue tower 7 x 8 m, 48 m tall; yellow vessel 12 m across, 22 m tall; crane to about 58 m; pipe racks 76 m and 56 m long with their deck at 11 m. The 2011 photograph, scaled on the 120 m chimney, gives about 43 m for the silver vessels and 60 m for the crane.

The pads stand on one deck level 1.8 m above the ground at the middle and go down to 1.62 m below it, under the lowest ground that three open terrain fields show at any pad. The real grade of the plant is not known.

The nearby halls, chimney and piers are models of their own. Appearance of about 2020; people, signs, logos, stockpiles and plumes are left out.

Build: `node content/worldgen/source/places/6d/6dn/fray_bentos_mill_process_train/models/generate-house.mjs`. Add `--check` to verify exact regeneration. 14372 triangles; 5 materials; no embedded photographs.
