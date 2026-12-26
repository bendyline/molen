# Berlin Nord–Süd S-Bahn tunnel — complete original network

The whole Nord-Süd S-Bahn tunnel of Berlin as a buried concrete box along its mapped tracks: six stations widen it, two branches leave it in the south, and two sidings stand on an upper level at Potsdamer Platz. Six tracks come out of the ground through four mouths, each with a concrete frame and an open ramp. Everything between the ramps lies under the ground and under the beds of the Spree and the Landwehrkanal.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-002.PROGRESS.md).

- [Berlin Nord-Süd Tunnel](https://qualla.com/berlin-nord-sud-tunnel/)

The plan is that of the official outlines and the mapped tracks. Short reaches without an official outline are a corridor of 3 m to each side of the track.

The long profile is not surveyed. It is fitted to the ground the world map draws, so that the box stays buried and the ramps meet the drawn tracks. Real depths can differ by several metres.

At the mouths the frames follow the bores of the world map and leave about 4 to 5 m clear. The real tunnel is stated as 3.80 m clear.

No openly licensed photograph of the four mouths was found. The frames, the walls of the ramps and their colors are plain estimates.

Platforms, stairs, columns and roof beams inside the six stations are not modelled, because nothing of them can be seen from outside.

Behind the north-west mouth the ground is low beside the neighboring cutting. The bed falls by 6.4 percent over 50 m there, the clear height shrinks to 3.3 m at one point, and the box is about 1.2 m narrower than the official outline.

Other tunnels nearby, such as the main line tunnel and the U-Bahn, are not part of the model.

Build: `node content/worldgen/source/places/u3/u33/berlin_nord_sud_tunnel/models/generate-house.mjs`. Add `--check` to verify exact regeneration. 44702 triangles; 5 materials; no embedded photographs.
