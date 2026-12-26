# Children’s Civilization and Creativity Center geometry review

The revised model centres the flared pale-stone drum and low, blue dome on the mapped museum outline. The two stairs follow the straight west flight either side of the skylight channel. Contemporary and earlier daylight photographs show the recessed lower foyer, horizontal side glazing and timber terrace pergola. [Museum project presentation](https://presentations.thebestinheritage.com/2013/Children%E2%80%99s%20Centre%20for%20Civilization%20and%20Creativity) · [Entrance photograph](https://planetariums-database.org/index.php?filtre=2250&menu=sheet_planetarium&onglet=planetariums)

The architect describes four linked galleries and a Nilotic garden. Round the drum, the mapped outline is one podium up to the 4.86 m stair landing by a generic rule; glazing heights are estimated from the project photographs.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 705 | 1000 | 1 |
| district | 3320 | 4000 | 5 |
| street | 6679 | 16000 | 5 |
| closeup | 6679 | 64000 | 5 |

Source generation under `--check`, canonical import, four runtime levels, strict medium-fi, scene validation and a 30-tick simulation passed. The hashes are in source.json and import-report.json.

The OSM tourism outline and node 13597799024 identify the west entry. The dome centre is the OSM outline centroid, the drum fits the largest circle inside that outline, and the stair follows the two mapped step flights (ways 1232615468 and 1232615469). The retained building vectors have no duplicate in this envelope. World Explorer confirmed the dome, both stair flights, the lower porch and the continuous garden crossing. The stairs replace two overlapping bridge segments and the short raised toe connector. The fitted ground spans 59.99–60.06 m at the stair and 60.02–60.03 m in front of the porch. These are rendered ground elevations. [Native placement review](native-placement-review.json). [Map feature](https://www.openstreetmap.org/way/822643170) Commercial imagery references were removed on 2026-12-15; the placement moved 3.2 m to the OSM outline centroid and turned 0.6° to the mapped west frontage, the drum shrank to the inscribed 17.5 m radius and the stair moved onto the mapped flights; the wings, terraces and forecourt laid out from imagery became a podium filling the mapped outline, with foyer glazing on the mapped entrance frontage and the pergola over the mapped terrace footway. The World Explorer and fitted-ground findings above describe the earlier placement. On 2026-12-24 the podium walls were taken down to 6.8 m below the stair approach, because the ground falls by up to 6.3 m along the north and east walls and they stood in the air there; the stair sides now reach 0.6 m into the ground.
