# Sheikh Jaber al-Ahmad al-Sabah Causeway

The assembly combines the Main Link, its cable-stayed navigation span, the Doha Link, and the directly connected elevated ramps. Fifty sections stream independently. The source uses shared concrete and painted metal materials.

Run `node packages/worldgen/scripts/generate-sheikh-jaber-causeway.mjs` to rebuild the detailed source. The runtime LOD generator exports each section's four authored levels.

Plan and orientation follow OpenStreetMap via Protomaps PMTiles. Deck grades, span heights, pier locations and ramp transitions are visual estimates based on Terrarium and reference photos. Native ground roads and independent interchange links remain in the viewer.

## Estimated heights and piers

No open drawing or survey gives the deck heights of the approaches. Where the decks cross mapped ground roads or meet the ground, `layout.json` therefore holds estimates that follow one rule: level of the road below, plus 4 to 4.7 m of free room, plus the girder depth of this model (3.28 m main line, 2.72 m Doha Link, 1.64 m ramps). The main line and Doha Link viaduct 01 rise and fall at 3.5 percent or less there, the west landing of Doha Link viaduct 03 at 5 percent and the ramps at 7 percent or less.

- South island (Main Link viaducts 05, 06 and 07): the three bridges over the island roads lie at 8.0 m. The motorway between them runs on an estimated embankment.
- North shore (viaducts 23 and 24): the causeway reaches the shore at 8.6 m and crosses the slip road at 10.4 m.
- Subiya interchange (viaduct 25): the decks lie at 40.6 m over the Subiya road at 33.0 m.
- South junction (viaduct 01, ramps 12, 13 and 14): viaduct 01 and ramps 13 and 14 meet at 10.2 m. Ramp 12 leaves viaduct 01 at its deck height and ends at 9.9 m, ramp 14 ends at 11.4 m; the viewer continues both as mapped bridges.
- Ramps 06 and 07: raised over the secondary road (way 691821082). Ramp 07 ends 2.5 m above the flat ground, where a short embankment takes over.
- Doha Link: viaduct 01 is a gentle arch up to 12.1 m over the cross road, viaduct 02 stays at 9.7 m over the roundabout and ends at 4.6 m, viaduct 03 starts at 2.9 m.

The ground for these heights is in the site grades of `content/earth/terrain/site-grades.json` whose names start with "Sheikh Jaber Causeway". Each entry names its open sources and says what is estimated.

Pier places are estimates too. Piers of Main Link viaducts 01, 02 and 25, Doha Link viaducts 01 and 02 and ramps 06, 07, 12, 13 and 14 were moved along the deck, or up to 2 m across it, to clear mapped carriageways. Where a pier stands beside the axis, the outer edge of its head reaches past the flat underside of the girder. On viaduct 01 the southbound carriageway of Al-Ghazali Road is mapped within 1 to 5 m of the pier line, so three westbound piers near stations 939, 985 and 1032 still stand inside it.

Foundation depths are estimates. In the mapped sea every pier goes down to 1 m below sea level or deeper, because the viewer draws the sea at 1.5 m and has no ground above sea level there.
