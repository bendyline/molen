# Fray Bentos mill elevated wood conveyor

Complete photo-based elevated wood conveyor with a closed trough, exposed lower lattice, continuous maintenance walkway, A-frame supports and concrete pads. Its fall follows an open photograph; position and heading follow a written rule, and the other dimensions are estimates.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-002.PROGRESS.md).

- [Uruguay River Pulp Mill Dispute](https://qualla.com/uruguay-river-pulp-mill-dispute/)

Elevated wood conveyor of the Fray Bentos pulp mill, rebuilt from open photographs. The mill is identified by way/119015899; no open source maps the conveyor, its ends or its supports.

Position by a written rule, approximate: no open source maps the process equipment or the conveyor. Turned with the mill grid, long axis at -75 degrees like the neighbouring halls and roads. Across the grid, the common axis runs midway in the strip that is free of mapped roads and mill models, between way/243952052 beside the south central hall and way/242288146 to the east. Along the grid, a CC BY-SA photograph of 2011 from the beach at Nandubaysal gives sight lines, scaled on the placed 120 m chimney: white duct, yellow crane, yellow vessel and conveyor head lie close together there, and the process train is set at their middle, each within about 25 m of its line. Order of the process from published text: wood chips from the wood yard, conveyor, digester and process equipment. The chip piles stand south-east of the mill on an open Sentinel-2 mosaic, so the conveyor falls from the process train toward the south-south-east. Right to some tens of metres, not surveyed.

Shape from the photographs: a closed straight trough with a lattice under it, a walkway with rails beside it, and tapered A-frames on concrete pads. The 180 m span, the 3.8 m trough and the 13 m spread of the frames are estimates.

Heights from the 2011 photograph, scaled on the 120 m chimney: the head stands about 35 m above the ground of the span and the deck falls about 11 degrees. The model falls from 35 m at the head to 2.6 m at the low end (10 degrees), where a plain concrete plinth, an estimate, carries it. The photograph shows the first frame about 10 m from the head and the second about 34 m further; the model spaces five frames by that rule.

All pads go down to one level, at least 0.45 m under the lowest ground that three open terrain fields show at any foot; each pad top stands 0.4 m above the highest of the three at its own foot. Real foundations are not known.

Appearance of about 2020. Hidden sides, seams, rollers, rails and the transfer casings are estimates. Stockpiles, people, signs and logos are left out.

Build: `node content/worldgen/source/places/6d/6dn/fray_bentos_mill_wood_conveyor/models/generate-house.mjs`. Add `--check` to verify exact regeneration. 8196 triangles; 4 materials; no embedded photographs.
