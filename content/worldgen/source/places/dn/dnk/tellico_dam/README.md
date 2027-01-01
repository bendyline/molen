# Tellico Dam

Tellico Dam: a short concrete wall with three gated spillway bays between heavy sloping piers. The long earth dam that joins it on the right stands in the terrain and is not part of the model.

Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones.

The recipe is a design for the landmark design kit ([DESIGN-KIT.md](../../../../DESIGN-KIT.md)): the mapped outline in `plan`, and volumes, roofs, walls and parts in `design`. See reference-observations.json for sources. Rebuild from the repository root with `node content/worldgen/source/places/dn/dnk/tellico_dam/models/generate.mjs`, then import and rebuild runtime levels with `--ids=tellico_dam`.
