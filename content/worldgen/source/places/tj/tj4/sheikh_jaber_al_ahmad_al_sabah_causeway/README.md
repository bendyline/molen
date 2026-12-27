# Sheikh Jaber al-Ahmad al-Sabah Causeway

The assembly combines the Main Link, its cable-stayed navigation span, the Doha Link, and the directly connected elevated ramps. Fifty sections stream independently. The source uses shared concrete and painted metal materials.

Run `node packages/worldgen/scripts/generate-sheikh-jaber-causeway.mjs` to rebuild the detailed source. The runtime LOD generator exports each section's four authored levels.

Plan and orientation follow OpenStreetMap via Protomaps PMTiles. Deck heights follow ICESat-2 laser passes where a pass crosses a deck; the grades between them, span lengths, pier locations and ramp transitions are visual estimates based on reference photos. Native ground roads and independent interchange links remain in the viewer.

## Measured and estimated heights

`layout.json` holds deck heights in metres above the EGM2008 geoid. They come from single photons of the ICESat-2 laser altimeter (NASA, product [ATL03](https://nsidc.org/data/atl03), passes of 2018 to 2026, read through OpenAltimetry; free to use, NASA asks to be cited). Photons within 6 m of a lane axis were grouped per pass; the median of the densest 0.6 m layer counts as the deck height. 27 of the 50 sections have at least one such height, and the model stays within about 0.3 m of them.

- Main Link viaducts 01 and 02: 17.1 to 17.4 m measured. The south end, where ramps 13 and 14 meet viaduct 01 at 10.9 m, is an estimate.
- Viaducts 04 to 09 and the southern island: 12.1 to 12.6 m measured. Viaduct 09 is measured again at 16.7 to 17.5 m on its rise of 2.0 percent.
- Navigation span: no measured height. The crest at 30.5 m continues the measured rise and is an estimate.
- Viaducts 11 to 16 and the northern island: 12.2 to 12.7 m measured.
- Viaducts 20 to 23: 12.1 m falling to 10.8 m at the north shore, measured at four places. The motorway behind the shore stays at 10.2 to 11.1 m.
- Viaduct 25 over the Subiya road: 46.0 and 46.2 m measured, the Subiya road at about 36 m.
- Doha Link viaduct 01: 14.7 to 15.0 m measured. Viaducts 03 to 05: 10.1 to 10.7 m measured. Viaduct 06: 15.4 to 17.3 m measured on the rise; the crest at 17.5 m is an estimate. Viaduct 07: 12.9 to 11.7 m measured.
- Doha Link viaduct 02 and the interchange ramps 01 to 12 and 14 have no measured height. They follow from their measured neighbours, from the room over mapped roads and from grades of 6 percent or less.

An estimated 4.5 m of clearance above the mapped road is the working target. The girder is 3.28 m deep on the main line, 2.72 m on the Doha Link and 1.64 m on the ramps. At the southern start of Main 01 the pair of girders continues the 1.64 m ramp depth until station 60, increasing linearly to full depth by station 120. The shallower section clears the ground crossing without changing either end elevation. On the navigation span it is 4.5 m deep, read from an open photograph to about half a metre; the places where the depth changes are estimates.

The ground for these heights is in the site grades of `content/earth/terrain/site-grades.json` whose names start with "Sheikh Jaber Causeway". Each entry names its open sources and says what is estimated.

Pier positions and forms are estimates. The alignment uses the paired road axes. To check Main 01 against the ground roads we used the open zoom 15 HD edges in the [Qualla archive](https://qualla.com/_data/tiles/hd/20261127/archive-set.json), from OpenStreetMap contributors via Protomaps, ODbL 1.0, read 2026-12-26. Allow half of the class width at every road line, plus about 1.5 m for shaft radius. Offset crossheads bridge the distance between each displaced pier and its girder. Five northbound stations from 1171 to 1359 m have too little space between carriageways. The estimated solution there is a shared portal, with a shaft 17.5 m outward from the northbound axis and the existing opposite shaft carrying the other end. Their locations and dimensions are estimates.

At Main 05 the southern island shore road crosses close to the end of the deck. The grade follows the open sea-level and laser height estimates above. Two 10.5 m approach seats, each 10.3 m wide and 1.36 m deep, are estimated from the distance to the raised bank and a nominal 11 m carriageway. They sit just below the connected road to carry the outer shoulder over the skew crossing. The original native-fit report predates these two adjustments. The section placement reports describe the current checks.

Foundation depths are estimates. In the mapped sea every pier goes down to 1 m below sea level or deeper, because the viewer draws the sea at about 2.2 m and has no ground above sea level there.
