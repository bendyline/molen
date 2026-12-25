# Oriole Park at Camden Yards

Original medium-fi model of the Baltimore ballpark and the B&O Warehouse behind right field. The model has the sunken field, three decks of green seats, the brick arcade with its roofed stair towers, the entrance behind home plate, the scoreboard with its clock, the floodlight racks and the Warehouse along Eutaw Street.

- `models/geometry.mjs` holds the plan and all heights. Y = 0 is the street, 11.1 m above sea level. The field lies 5.7 m lower.
- `OPENING` in the recipe is the ground opening. The same outline stands in `authoring.json` and in the placement record. Change all three together.
- The Warehouse is part of this model. The placement removes its mapped block and the mapped ballpark.

Run `node content/worldgen/source/places/dq/dqc/oriole_park_at_camden_yards/models/generate.mjs` to rebuild the master.

Sources and estimates: [open-review.md](reference-rights/open-review.md).
