# Savar memorial geometry review

The axial, three-quarter, side, rear and aerial views were inspected using the local offline geometry renderer. The seven pairs each keep two concrete wings joined at a central fold. The side view shows all seven crests, and the axial view shows the progression from the wide low pair to the narrow high peak. The close geometry keeps six brick tread courses. The standalone scene uses a simplified pool and lawn to frame the monument.

All four runtime levels contain 252 triangles with shared exposed concrete and brick. The current revision extends the base 2.8 m below the approach datum to meet the lower rear and side terrain. It preserves the seven pairs and the 45.72 m published architectural height. Import, strict medium-fi checks and scene validation passed.

- Source SHA-256 `28733f586a6936fe5e17f01db0edae32abdf0dfa6bb887ddef40e08277b5b523`
- Imported master SHA-256 `f9ded0880440c45ed1b0395986131c29c4b1eed9b4f8326739f0766003560500`
- Preview camera: `three-quarter-folds` in [spec.json](spec.json)

The geographic pose follows the named OSM footprint and its axis. Three settled World Explorer views verify the warm-gray concrete, russet brick, and central stair contact. The retained DEM gives approximately 25.99 m at the first tread toe and 23.82 m at the rear wall. The base embeds to 23.2 m. The surrounding plaza retains its standard native rendering, including the separate pool and planted areas. [Native placement review](native-placement-review.json)

Commercial imagery references were removed on 2026-12-15. The brick plinth, previously sized to the terrace seen in imagery, is now a generic stepped octagon around the OSM footprint (64.3 × 38.0 m instead of 54.6 × 38.8 m); the new geometry has not been re-reviewed in World Explorer.
