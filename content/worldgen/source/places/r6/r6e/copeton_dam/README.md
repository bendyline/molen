# Copeton Dam, New South Wales (2006)

The rockfill embankment of Copeton Dam, 1,484 m along its crest and 113 m high, and the nine-gate concrete spillway in a cut west of it, as they stood in 2006. A level crest road runs between two hillsides; the pale rock face falls to the river at the foot, crossed by a bench road. The spillway has ten round-nosed piers, nine radial gates, a road bridge and a walled apron. The auxiliary spillway of 2013 is not part of the model.

![Molen preview](preview.png)

Heights are above sea level. The lake is full at 572 m and at most 104 m deep, and the wall is 113 m high; both are published, and together they put the crest at 581 m, which is also the height of the ground where the crest road meets the hillsides (579 to 583 m in both viewer terrains). The downstream face runs from the crest to the mapped toe in one slope, about 1 in 1.9, which agrees with the published base width of 427 m. The upstream face is drawn down to the lake only. Full lake level puts the top of the gates at 572.3 m. The bridge level is an estimate from the 2006 photograph; the river side of the spillway follows a written rule.

Sections are [meters downstream of the middle of the bridge, height]. The rounded pier noses, the bulging gates, the curved upstream side of the weir, the flat approach channel and the wall beside it are read from the 2006 photograph. It shows the lake side: it was taken from the north-eastern end of the bridge, looking west. No photograph of the river side was used; piers, apron, side walls and rock faces there are a generic estimate by the rule written in the plan controls.

The embankment stands on the ground; only the spillway has a ground opening. [Plan controls](plan-controls.json) and [ground controls](ground-controls.json) name the basis of every number, and the [open review](reference-rights/open-review.md) lists the sources and the estimates. The review itself is in [qa.json](qa.json).

- [Copeton Dam](https://qualla.com/copeton-dam/)

The model shows 2006: the auxiliary spillway built in 2013 at Diamond Bay is left out, as are the power station, the outlet works, the lake and the hills.

The crest level follows from published depths and heights and may be off by some meters. The bridge level is an estimate.

The river side of the spillway is a generic estimate by a written rule, not a record of the real piers, apron and walls.

The north-western tip of the mapped outline, 65 m along the shore, lies inside the hillside and is not drawn.

The open terrains show the slopes of the built dam blurred by several meters; the rock face lies over them.

Build: `node content/worldgen/source/places/r6/r6e/copeton_dam/models/generate-copeton-dam.mjs`. Add `--check` to verify exact regeneration.
