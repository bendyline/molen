# Malargüe campus east service building

One-story east outbuilding on the Malargüe campus. The OSM footprint fixes the plan. Roof, wall finish and closed openings follow generic service-building proportions.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-002.PROGRESS.md).

- [Pierre Auger Observatory](https://qualla.com/pierre-auger-observatory/)

OpenStreetMap contributors (ODbL) record all four exterior corners in way 313007097 v1 of 2014-11-15. The building lies east of the confirmed main office and rear assembly hall. The service role is descriptive.

The 3.2 m flat roof, pale neutral walls, metal trim and dark closed openings are generic estimates for a one-story outbuilding. The windows use 1.4 m sills to clear the upper terrain along the modeled walls. The entrance sits at 88 percent of the first long edge, where the retained terrain approaches the model floor.

The foundation extends to -1.5 m in model coordinates, below the lowest perimeter sample near -1.31 m. The 2 m review height grid interpolates coarser Terrarium source data. The placement datum and terrain stay fixed, and the ground fit remains approximate.

Build: `node content/worldgen/source/places/63/63w/malargue_campus_east_service_building/models/generate-house.mjs`. Add `--check` to verify exact regeneration. 648 triangles; 4 materials; no embedded photographs.
