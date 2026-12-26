# Ford's Theatre

Red-brick theatre with a white painted ground floor of five arched doors, two tiers of tall hooded windows, a front wall raised over the eaves with a central pediment, a steep slate roof with three ventilators and a lower south wing.

![Molen preview](preview.png)

Authoring state: **authored-exterior-see-current-qa**. Current completion evidence is in [qa.json](qa.json) and the [local 100 ledger](../../../../qualla-structures/batches/PROGRESS.md).

- [Ford's Theatre](https://qualla.com/ford-s-theatre/)
- [Ford's Theatre](https://qualla.com/fords-theatre/)

Current five-bay theatre and lower south Star Saloon wing, original medium-fi exterior geometry. No interiors, neighboring taller buildings or borrowed meshes.

Heights of eaves, ridge, ventilators, front wall and wing are read from the 2014 laser survey (USGS 3DEP, public domain) to about 0.3 m; the front openings are measured in a photograph of 2022 squared up with those heights. The survey shows the real south wing about 6.6 m wide; it keeps the mapped 10 m here so that no gap opens to the mapped neighbour. The bricked-up openings and the door behind the stage follow one photograph of part of that wall; their places along it are estimates.

Terrarium host samples supply ground evidence, not a survey. The foundation extends 2.4 m below the street reference; terrain-contact placement samples the declared front reference point. Dataset resolution and vertical accuracy remain host-dependent.

Carved window hoods, hardware, lamps, the wooden ramp and signs are simplified or left out. Rights-unverified HABS illustrations are not used. Reference photographs stay in local caches and are not embedded or redistributed.

Build: `node packages/worldgen/scripts/generate-authored-places.mjs --ids=fords_theatre`. Add `--check` to verify exact regeneration. 8369 triangles; 5 materials; no embedded photographs.
