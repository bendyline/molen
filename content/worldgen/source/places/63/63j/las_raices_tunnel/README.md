# Las Raíces Tunnel — complete existing bore and both portals

Complete original single-bore road tunnel with both open portal headwalls, retaining wings and traffic signals. The deck joins the two graded aprons through the entire mapped bore. Published section dimensions and map alignment are retained, and the portal finishes follow licensed 2020 daylight photographs.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-002.PROGRESS.md).

- [Las Raíces Tunnel](https://qualla.com/las-raices-tunnel/)

The Ministry reports a 4,528 m bore, 5.9 m total height, 4.75 m base width and 4.2 m clearance. The frozen Protomaps alignment measures 4,552.335 m and retains both original endpoint positions. The underground grade is a linear estimate between the original two model floors.

Portal geometry, wingwalls, grade, edge markings and hill cover are visual estimates. Each short apron slopes from the fixed mouth floor to the original grid sample 10 m outward. Each local terrain opening extends inward only to where the coarse original grid rises above the bore. The model supplies the graded deck and a shaped shoulder over the near-mouth barrel. The original terrain values and far mountainside are preserved.

The daylight photographs inform the west masonry, darker asphalt and yellow edge markings, the pale east approach and red signal accents. No photographic measurements or imagery assets are part of the model.

The open Terrarium raster provides approximate terrain context. Terrain at the road cut and portal heights are not surveyed, and the asset is a preview of the 2020 single-bore phase.

Build: `node content/worldgen/source/places/63/63j/las_raices_tunnel/models/generate-house.mjs`. Add `--check` to verify exact regeneration. 19036 triangles; 5 materials; no embedded photographs.
