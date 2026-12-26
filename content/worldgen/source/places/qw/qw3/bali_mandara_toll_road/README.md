# Bali Mandara Toll Road

The eleven sections cover the named elevated carriageways, motorcycle lanes and links across Benoa Bay. Each section has its own world position and four runtime levels.

Rebuild the detailed sources with `node packages/worldgen/scripts/generate-bali-mandara.mjs`. The source uses the shared board-formed concrete, plain concrete and painted steel graphs.

## Plan

The road lines are OpenStreetMap ways, taken from Protomaps PMTiles and checked against the ways themselves on December 24, 2026. The lanes lie within 0.6 m of them. `roadIds` in the seven sections rebuilt that day, and in the southern lanes, are the exact feature numbers of the published planet tiles: 2^45 plus the number of the way. The other three sections keep the numbers of an older map build, which ended in zeros and merged ground roads with bridges.

The model ends where the mapped bridges end. Jalan Pelabuhan Benoa, the streets at Nusa Dua and the last part of the two Benoa ramps are ground roads, so the map draws them.

## Heights

Over the bay the decks stand 5.45 m above sea level. At the airport interchange the motorcycle links pass at 3.9 m, the carriageways at 8.0 m and the two upper ramps at 13.7 m. That leaves 4.6 m or more clear over the carriageways and 3.3 m or more over the motorcycle lanes. These heights are estimates. They follow the order of the mapped layers and photographs that show one deck level crossing high above another.

At the three landfalls the decks come down to the ground. The elevation data were wrong there, so `content/earth/terrain/site-grades.json` holds a corrected ground for the airport, Benoa and Nusa Dua. It rests on the bare-earth model [GEDTM30](https://doi.org/10.5281/zenodo.15645631) (CC BY 4.0).

## Toll gates

Three gates stand on the mapped roofs: ways [404200881](https://www.openstreetmap.org/way/404200881) at the airport, [544211538](https://www.openstreetmap.org/way/544211538) at Benoa and [404200880](https://www.openstreetmap.org/way/404200880) at Nusa Dua. Their shape follows photographs of the Benoa and Nusa Dua gates. No open photograph of the airport gate was found. It has the same shape and no name. The widened decks around the gates are not mapped; their outline is an estimate.

## Photographs

All are on Wikimedia Commons and were looked at on December 24, 2026.

- [Toll gate Benoa](https://commons.wikimedia.org/wiki/File:Benoa_Bali_Indonesia_Tol-Station-Benoa-01.jpg), CEphoto, Uwe Aranas, CC BY-SA 3.0
- [Gerbang Tol Benoa](https://commons.wikimedia.org/wiki/File:Gerbang_Tol_Benoa.jpg), Rosita Martina, CC BY-SA 4.0
- [Toll gate Nusa Dua](https://commons.wikimedia.org/wiki/File:Kuta_Bali_Indonesia_Tol-Station-Nusa-Dua-01.jpg), CEphoto, Uwe Aranas, CC BY-SA 4.0
- [Under the toll road](https://commons.wikimedia.org/wiki/File:Dibawah_jembatan_Tol.jpg), Arthamade, CC BY-SA 4.0
- [Mandara Toll Road (1)](https://commons.wikimedia.org/wiki/File:Mandara_Toll_Road,_Kabupaten_Badung,_Bali,_Indonesia_-_panoramio_(1).jpg), [without number](https://commons.wikimedia.org/wiki/File:Mandara_Toll_Road,_Kabupaten_Badung,_Bali,_Indonesia_-_panoramio.jpg) and [(8)](https://commons.wikimedia.org/wiki/File:Mandara_Toll_Road,_Kabupaten_Badung,_Bali,_Indonesia_-_panoramio_(8).jpg), musnahterinjak, CC BY-SA 3.0
- [Access to Benoa tollway](https://commons.wikimedia.org/wiki/File:Access_to_Benoa_tollway.jpg), Sabung.hamster, CC BY-SA 3.0
- [Tol Benoa-Jimbaran, first](https://commons.wikimedia.org/wiki/File:Tol_Benoa-Jimbaran_(27395533651).jpg) and [second aerial view](https://commons.wikimedia.org/wiki/File:Tol_Benoa-Jimbaran_(27432911116).jpg), BxHxTxCx, CC BY-SA 2.0
- [Tol Bali, 1](https://commons.wikimedia.org/wiki/File:Tol_Bali,_1_(20532364874).jpg), Ya, saya inBaliTimur, CC BY-SA 2.0

The viewer loads sections by geographic extent and uses the same three material graphs for every section. `native-fit-report.json` and `site-preview.png` show the first layout, before the heights were corrected.
