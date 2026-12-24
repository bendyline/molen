# Seattle Right Field pedestrian bridge stations

This package adds seven collinear vertices to the existing pedestrian bridge adjacent to T-Mobile Park. All nine points lie on the previously mapped path. They permit the Earth road grade to represent the measured west ascent and the level deck beyond it while remaining independent of the terrain beneath. The overlay changes one feature line in tile `15/5249/11446`. Three other lines sharing the archive feature ID remain unchanged, and all other tile payloads were verified byte for byte. [OpenStreetMap pedestrian bridge](https://www.openstreetmap.org/way/758638932/history), [USGS 3DEP King County 2021 point survey](https://portal.opentopography.org/usgsDataset?dsid=WA_KingCo_1_2021).

Start from the exact Seattle regional terrain package listed in `update.json`. Run the script from the repository root. It verifies the input descriptor, upstream world archive and changed tile before writing a new package into a separate directory.

```powershell
node examples/world-explorer/terrain-updates/seattle-right-field-pedestrian-bridge/reproduce.mjs $seattleBase $seattleOutput
```

The matching Earth road-grade record identifies the amended detailed line and its measured heights. The terrain update preserves the line's mapped alignment and the source elevations. The surface model and stadium approach trials use the same recorded placement anchor.
