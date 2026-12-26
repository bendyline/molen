# Dublin Castle

![Molen preview](preview.png)

Dublin Castle as it stands today: the brick ranges round the open Upper Yard, the Bedford Tower with its green dome between two stone gates, the Treasury on the Lower Yard, the round Record Tower beside the Chapel Royal, the painted garden fronts, the round garden with brick paths, the Coach House, the clock tower building with the Chester Beatty library, and the Ship Street Barracks.

## Evidence and reconstruction

Published dimensions and reconstructed details are separated in spec.json. Primary references:

- [Reference](https://www.openstreetmap.org/way/350242806)
- [Reference](https://doi.org/10.17609/n8mq0n)
- [Reference](https://commons.wikimedia.org/wiki/File:After_you_pass_the_visitor_reception_center,_Dublin_Castle._The_Chapel_Royal_and_the_Record_Tower_appear._At_the_center,_the_gateway_to_the_upper_yard_can_be_seen.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:20130807_dublin070.JPG)
- [Reference](https://commons.wikimedia.org/wiki/File:Dublin_-_Dublin_Castle_-_20180925052322.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Dublin_Castel_-_Ch%C3%A2teau_de_Dublin.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Dublin_-_Dame_Street_-_Dublin_Castle_-_Cork_Hill_Entrance_-_geograph.org.uk_-_3966068.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Dublin_Castle%27s_Upper_Castle_Yard.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Dublin_Castle,_Bedford_Tower_-_geograph.org.uk_-_4327803.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Dublin_Castle,_sand_sculptures_-_geograph.org.uk_-_4327831.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Dublin_Castle,_west_gate_-_geograph.org.uk_-_4327808.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Dublin_Castle_-_Entrance_to_State_Apartments_-_geograph.org.uk_-_3689976.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Dublin-Castle-Green-Park-2012.JPG)
- [Reference](https://commons.wikimedia.org/wiki/File:Dublin_Castle%3F_(8288467778).jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Dublin_Castle%3F_(8288468068).jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Dublin_Castle_(2563653527).jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Alig_Chester_Beatty_Library_en008.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:20130809_dublin176.JPG)

No third-party geometry, photograph or bitmap texture is embedded. Shared surface graphs come from the central library; vertex tints carry model colors. Glazing uses PBR materials; transparent surfaces are declared per model.

## Model and axes

53,361 triangles; 160,083 vertices; 7 material groups; 6,407,392 bytes. Native bounds: -124.524, -7.300, -122.810 to 58.600, 33.000, 85.195. Source hash: `sha256:64d2dbc2cb4fc2cbb3fecfcf9223159274197ad2ce18e04fd9e24d054c6511cc`.

{"up":"+Y","longitudinal":"+X east-northeast, 12.49 degrees north of east","front":"+Z garden; -Z Castle Street; Lower Yard toward +X","origin":"Centre of the mapped campus; y = 0 is the paving of the Upper Yard, 11.3 m above Ordnance Datum Malin Head."}

The outlines of the single buildings are the mapped ones and agree with the laser survey of 2015 within about half a metre, so the model lies on the map without any shift. y = 0 is the paving of the Upper Yard, 11.3 m above Ordnance Datum Malin Head. The Lower Yard falls from 9.3 to 5.5 m, the garden lies at 6.5 m, the lane between palace and garden at 5.6 to 6.1 m; walls go down to about 4.5 m. The ground of the viewer is 5 to 10 m too high in the whole district; the placement keeps the true relief of the castle and lifts it as a whole.

## Reproduce

Run `node packages/worldgen/scripts/generate-signature-towers.mjs --ids=dublin_castle` (or add `--check`). The generator preserves manually edited masters by checking their baseline hashes. Import through the standard authored-model workflow with optimization disabled; then capture all QA cameras, including shared-surface views.

## Pending work

- Outlines are the mapped ones, heights come from a laser survey flown in March 2015; what was built or changed since then is not in the model.
- Sizes of windows, doors, cornices, columns and figures are estimated from photographs. Fine carving, glazing patterns and stone joints are simplified.
- No openly licensed photograph was found of the west side of the conference range, of the north front of the clock tower building and of the backs of the Ship Street Barracks: their windows repeat the neighbouring fronts and their number is a guess.
- Railings, lamps, flagpoles, roof lights, lifts and other plant on the roofs are left out, and so are interiors, temporary stages and sculptures.
- The paving of the yards, the streets and the gardens outside the lawn belong to the ground of the viewer, not to the model. The Revenue offices, the Assay Office and other neighbours are not part of the model.
- Colours are chosen by eye from photographs taken between 2007 and 2023; the painted garden fronts have been repainted several times.
- Five shared material graphs, no images of its own; frame times on real phones and laptops were not measured.

This bundle follows the medium-fi standard. Medium-fi appearance and geographic fit are reviewed separately. Hash-bound visual acceptance is recorded separately after capture inspection.

## Additional geographic data

© OpenStreetMap contributors, ODbL-1.0. Aerial Laser and Photogrammetry Survey of Dublin City 2015, D. Laefer and others, New York University, CC BY 4.0.
