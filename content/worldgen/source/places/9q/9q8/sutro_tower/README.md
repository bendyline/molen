# Sutro Tower

San Francisco's 977 ft TV and radio tower on Mount Sutro: three sided legs banded in white and weathered aviation orange, white at the ground, that lean in from a 150 ft triangle to a 60 ft waist at the third deck and splay out to the crossarm; clad orange box decks at about 55, 114 and 168 m that flare into the legs, and an open white truss deck at 198 m; thin cable crosses between them; the brick-orange crossarm's three trusses along the 100 ft antenna triangle, each reaching some 14 m past the legs with its underside raked up to the tip; three lattice masts with orange tops and red beacons, guyed to the crossarm tips; drum dishes on the lower decks; concrete piers on the hilltop.

![Molen preview](preview.png)

`models/sutro-tower-model.mjs` is the recipe and `models/generate-sutro-tower.mjs` writes the master from it; the measured fields of `spec.json` come from the generator. The skyline and district levels are drawn by hand in the same recipe, the other levels come from the landmark level generator after import.

## Frame

`footprint.json` holds the mapped outlines the recipe follows, already in the model frame: +X east from the anchor [-122.4528517, 37.7552435], +Z south and +Y up from the ground there (254.86 m). The placement uses the same anchor and heading 0.

## Dimensions and sources

- Plan and heights of the mapped OSM building 52776561962267 (298 m) and its parts: the three legs in 26 m parts from 0 to 232.25 m (triangular sections 3.3 m on a side, flat face inward; 35185722917013–15, 35185722937124–28, 35185722941837–46, 35185722917007–12, 35185722944294–96), the triangular truss decks 52776576423866 (53–57 m), 52776576423865 (112.5–116.5 m), 52776576423864 (165.75–169.75 m) and 52776576423863 (196.25–200.25 m), each a ring 1.9 m wide whose centreline passes through the legs, the crossarm deck 52776576423867 (228.25–232.25 m) whose girders run 14.4 m past each leg along the triangle sides, and the masts 35185706318661, 35185722949330 and 35185722949331 (232.25–298 m, about 17.7 m from the axis); the legs stand southeast, west and northeast of the anchor (footprint.json) (footprint.json)
- Antenna spire 297.8 m (977 ft); base elevation 254.2 m (834 ft); base triangle legs spaced 45.7 m (150 ft) on a side, waist triangle 18.3 m (60 ft), antenna triangle 30.5 m (100 ft); a platform near the top at 232 m (761 ft); three upper antenna assemblies; first transmissions July 4, 1973 (https://en.wikipedia.org/wiki/Sutro_Tower)
- The Tower's colors are white and aviation orange; the base is at an elevation of 834 feet; the tower is 977 feet high (https://www.sutrotower.com/faq)
- A permit application to remove hundreds of siding panels from the legs by 2023, creating 'open truss legs' (https://www.sutrotower.com/about)
- The whole tower from the ground to the mast tops: white from the ground to just under the first deck, then orange round each of the three lower decks and the crossarm with white between; band edges at about 46, 76, 110, 138, 162, 188 and 212 m, read against the mapped deck heights to about 2 m; the three lower decks clad boxes flaring into the legs; thin cable crosses (https://commons.wikimedia.org/wiki/File:Sutro_Tower_HiRes.jpg)
- The upper half in 2006: the same band edges; open white truss deck at 198 m; crossarm trusses about two thirds as wide as deep with the lower chord stopping about 3 m short of each tip (https://commons.wikimedia.org/wiki/File:Sutro_Tower_closeup.jpg)
- January 2020: two lattice masts with solid orange tops guyed to the crossarm tips, the third under work (https://commons.wikimedia.org/wiki/File:Sutro_Tower_during_antenna_modifications,_January_2020.JPG)

Licences, authors and dates are in [open-review.md](reference-rights/open-review.md).

## Limitations

- The legs follow one straight line from the published 150 ft base triangle to the 60 ft waist at the third deck and another to the 100 ft antenna triangle at the crossarm; the mapped 26 m leg parts agree within about a metre. Leg sections are the mapped 3.3 m triangles throughout, not measured.
- The paint bands are read from photographs to about 2 m and drawn at one height on all three legs. The legs are drawn sided, as in the photographs; the sources do not say whether the siding removal planned by 2023 took place.
- The three masts are drawn alike: galvanized lattice to 281.5 m and an orange radome above. In the photographs one of them differs and has changed over the years.
- The flare of the clad decks, the bay count of the open trusses and the crossarm's width and rake are read from photographs. Bracing cables are 0.26 m thick, thicker than the real pairs, so that they hold up at a distance.
- Antennas other than six drum dishes on each lower deck, cables other than four strands per mast, the ladder and cable run on the legs, the elevator, lights and railings are left out.
- The transmitter building and the other mapped buildings at the foot are not part of the model and stay as mapped.

## Rebuild

```sh
node content/worldgen/source/places/9q/9q8/sutro_tower/models/generate-sutro-tower.mjs          # add --check to verify
```
