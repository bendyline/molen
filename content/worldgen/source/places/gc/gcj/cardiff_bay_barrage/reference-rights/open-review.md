# Cardiff Bay Barrage · Open sources of the placement

2026-12-24 · This file covers the ground under the model and the locks and sluices as redrawn on the next day. The rest of the model was reviewed earlier; its sources are in the other files of this bundle.

## Ground under the placement

Read on 2026-12-25, for two site grades in `content/earth/terrain/site-grades.json` ("Cardiff Bay Barrage, locks and sluices" and "Cardiff Bay Barrage, embankment, locks and the sea in front of them") and for the levels of the model.

- Welsh Government, airborne laser survey 2020 to 2023, 1 m bare-ground and surface models, [Open Government Licence v3](https://datamap.gov.wales/maps/lidar-data-download/). Facts taken from the bare-ground model: road 9.6 m above the sea at the locks and sluices, 8.0 m on the middle of the embankment, 9.4 m at the Cardiff end. From the surface model: outer breakwater 9.75 m, inner breakwater 9.0 m, roof of the control building 18.1 to 18.5 m, bridge shelters 12 m, gantry 22.8 m.
- With the zero of the model at 8.65 m the crest of the road, the tops of the breakwaters and the shelters follow these heights. The older review had the whole crest at one level.
- Estimates: the ground under the bay is held at 4.0 m, below the level of its water; the true bed is deeper. The survey sees no bed under water. How deep walls, piers and gates reach is not known; they only have to end below the drawn ground.

## Locks and sluices, redrawn on 2026-12-25

The four bodies between and beside the locks were hollow walls before; now they are solid, with paved tops. Hoods, cylinders and railings on the sluice dam and the rounded pier noses under it are new or corrected.

- **Outlines**: railings, gates, bridge frames and sluice dam from OpenStreetMap, [ODbL 1.0](https://www.openstreetmap.org/copyright), © OpenStreetMap contributors.
- **Heights and places**: Welsh Government, airborne laser survey 2020 to 2023, 1 m bare-ground and surface models, [Open Government Licence v3](https://datamap.gov.wales/maps/lidar-data-download/). Paving of the lock islands 9.5 m above the sea at the bridges, falling evenly to 8.5 m at the sea end; five hoods, 5 m wide and 4.4 m high, on the bay side of the road; railings on both edges of the road.
- **Seen**: photographs on Wikimedia Commons, looked at for paving, copings, gates, piers and hoods; none is contained in the model.

  - [The three lock mouths from the sea: rounded solid piers, walls to the breakwater](https://commons.wikimedia.org/wiki/File:Cardiff_Barrage_Entrance.jpg) · Kevin Powell · Public domain
  - [Lock mouths and gates at low water, rock slope beside the west pier](https://commons.wikimedia.org/wiki/File:Locks_at_the_Cardiff_Bay_Barrage_-_geograph.org.uk_-_965920.jpg) · Robin Drayton · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
  - [Outer gate of lock 1 closed between two piers, flat paved tops with a low coping and railing](https://commons.wikimedia.org/wiki/File:Outer_gates,_Lock_1,_Cardiff_Bay_Barrage_-_geograph.org.uk_-_5886203.jpg) · M J Roscoe · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
  - [Pier tops at high tide: paving, coping, railing, gates](https://commons.wikimedia.org/wiki/File:Cardiff_Bay_Barrage_locks_-_geograph.org.uk_-_569741.jpg) · Derek Jones · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
  - [Brick paving up to the lock wall, no planting](https://commons.wikimedia.org/wiki/File:Leaving_the_lock_on_the_Cardiff_Bay_barrage_-_geograph.org.uk_-_1314973.jpg) · Roger Davies · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
  - [Brick paving of a lock island beside the bridge](https://commons.wikimedia.org/wiki/File:Locks_at_the_Cardiff_Bay_Barrage_-_geograph.org.uk_-_2103196.jpg) · M J Richardson · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
  - [Lock chamber with its walls and gate recess](https://commons.wikimedia.org/wiki/File:Lock_at_the_Cardiff_Bay_Barrage_-_geograph.org.uk_-_967112.jpg) · Robin Drayton · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
  - [Lock islands from the sea with the control building](https://commons.wikimedia.org/wiki/File:Cardiff_Bay_Barrage_locks_-_geograph.org.uk_-_1916933.jpg) · Gareth James · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
  - [Sluices from the sea: piers, openings under the deck, five hoods with pairs of black cylinders](https://commons.wikimedia.org/wiki/File:Cardiff_Bay_Barrage,_Sluice_Gates_-_geograph.org.uk_-_1585639.jpg) · Colin Smith · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
  - [Sluices from the sea at a higher tide](https://commons.wikimedia.org/wiki/File:Cardiff_Bay_Barrage_sluices_-_geograph.org.uk_-_6081149.jpg) · David Martin · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
  - [Sluices from the bay: pier noses standing in the water, curved sheet-metal hoods](https://commons.wikimedia.org/wiki/File:Cardiff_MMB_21.jpg) · mattbuck (category) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
  - [Hoods and cylinders beside the road over the dam](https://commons.wikimedia.org/wiki/File:Cardiff_,_The_Cardiff_Barrage_-_geograph.org.uk_-_3917313.jpg) · Lewis Clarke · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)

Estimated: the feet of all walls and piers, the sills under the sluice gates, the ends of the lock gates at the walls, the height of the black cylinders (8 m above the zero of the model, read from two photographs). Left out: the pile clusters before the lock mouths, fenders, lamps, signs and the boom before the sluices.

## Water in the locks

The published map draws the water in the locks up to 2 m narrower than the lock walls and ends it before the gates and at the edge of the sluice deck. Eight patches in `content/earth/hydrology/water-features.json` fill the three chambers, the three lock mouths and both sides of the sluice gates along the mapped railings. One level is set for the whole bay: 4.8 m above the sea, the median of the laser survey on the bay (4.79 m) and in the west lock (4.80 m).
