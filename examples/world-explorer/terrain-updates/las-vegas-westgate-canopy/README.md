# Las Vegas Westgate canopy tile correction

The native forecourt has an open raised canopy. At the detailed level the replacement keeps the footprint of [OpenStreetMap way 1183910831 v3](https://www.openstreetmap.org/way/1183910831/history/3) and supplies a roof base and elevation. At the coarse level the replacement adds the raised roof and clips two overlapping generalized buildings for the same resort below it and along the final few metres of the covered public approach. The entrance, monorail, convention buildings and roads keep their independently mapped positions.

The two modified vector tile payloads are identified and pinned in `update.json`. They retain OpenStreetMap and Protomaps attribution under ODbL 1.0. September 2026 or newer archive extraction is unnecessary. The surface controls come from the public-domain 2022 USGS Clark County survey and the openly licensed street photograph listed in `SOURCES.json`. The canopy thickness is a generic estimate.

Start from the reconstructed North Strip package, including its Encore detail tile archive. The [North Strip reproduction instructions](../las-vegas-north-strip/README.md) recover the upstream fixture from owner revision `119f5eae09803de6e2e08ee14ab6397bb2b3025d` and apply its own versioned updates. Use the North Strip reconstruction output as this kit's input. `update.json` verifies the prior descriptor, upstream `world.pmtiles`, and exact modified tile inputs before creating the replacement. No live website download is needed.

From the repository root, write the result into a new directory.

```powershell
node examples/world-explorer/terrain-updates/las-vegas-westgate-canopy/reproduce.mjs $northStripPackage $westgateOutput
```
