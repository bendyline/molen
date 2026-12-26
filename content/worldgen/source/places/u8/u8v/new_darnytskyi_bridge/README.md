# New Darnytskyi Bridge

The model follows two road carriageways and two tracks across the Dnipro in Kyiv. The new bridge uses three solid steel tied arches over the central rail deck. The four detail levels share concrete and painted metal materials. The older railway and independent approaches keep their native map geometry.

Run `node packages/worldgen/scripts/generate-new-darnytskyi-bridge.mjs` to rebuild the master. The standard landmark LOD generator exports all four authored runtime levels.

OpenStreetMap via Protomaps PMTiles supplies the road and rail axes. The arch positions follow the published 106 m navigable spans, set against the mapped left-bank shoreline. Deck grades, rises and pier positions are visual estimates from standard terrain and ordinary exterior photos.

West of the right bank the four decks stay on viaducts. The tracks and the north carriageway keep their level, and the south carriageway (way 483265483, layer 2) climbs over the two mapped tracks (layer 1), 8.7 m from rail to road, with a portal frame where the tracks pass below. [reference-rights/open-review.md](reference-rights/open-review.md) lists the open sources and the estimates.
