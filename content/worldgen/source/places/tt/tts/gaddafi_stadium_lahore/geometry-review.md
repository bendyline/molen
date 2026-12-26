# Gaddafi Stadium model and placement review

> 2026-12-24: seats, brick arcade and the Far End building were redone from open sources. The notes below describe the model before that; see [open review](reference-rights/open-review.md).

Approved for medium-fi preview on 2026-12-11. Five settled World Explorer views cover the sports district, the complete oval, the Jinnah End from field level, and the north and west approaches. [Preview](preview.png) · [Signed review](native-placement-review.json)

The 2025 references show green lower seating, pale upper seating, red-brown exterior masonry, muted gray-green glazing and cool white floodlight frames. The model keeps those distinctions across distance and uses the shared concrete, masonry, metal and roof surfaces where their material pattern reads at street level. Stripes across the modeled outfield follow the mowing pattern. [Press photo](https://www.bhaskarenglish.in/sports/cricket/news/lahore-gaddafi-stadium-renovation-champions-trophy-2025-ready-confirms-pcb-pakistan-cricket-board-134425697.html) · [PCB construction photographs](https://cricketpakistan.com.pk/en/news/detail/watch-pcb-reveals-upgraded-gaddafi-stadium-ahead-of-champions-trophy-2) · [Six floodlight poles](https://www.dawn.com/news/1887242)

The placement sits at `[74.3334604, 31.5133808]` with heading `0.1767089089` rad and datum `213.30 m`. The long axis follows the wicket strip toward Jinnah End. The cutout replaces 19 native bowl or pavilion features across four level-15 tiles and preserves 401 other tile records, including the separate Pakistan Cricket Board office. The road circle and adjoining sports venues retain their mapped positions. [OpenStreetMap stadium](https://www.openstreetmap.org/way/172700971)

The uncorrected terrain ranged from 211.05 to 236.66 m across the ring promenade. The independent bare-earth range was 214.94 to 216.56 m. A bounded correction seats the field and foundations and leaves the surrounding playing grounds outside its blend. Settled ground below the field measures 213.140 to 213.144 m. A traced bowl patch clears inferred trees, and six concrete aprons follow the photographed exterior paths. [GEDTM30 terrain](https://doi.org/10.5281/zenodo.15645631)

The separate native gate roofs use simplified map geometry, and the field-level capture shows a small ground scatter prop near the turf edge. The pavilions, gate recesses, deck seating and light racks use medium-fi proportions derived from mapped geometry and public daylight photos.

| Check | Evidence |
| --- | --- |
| Source | 10,002 triangles. Byte-exact regeneration passed. `sha256:2bd973a4e542212dbe86bd0e2d05b7e4dcd4bdc75e287819f3ea6cfc55656b6e` |
| Runtime master | Import and file hash verified. `sha256:6ffa6c52e8c98cbec4bd634ced840374bb2bdc636ecf19a9a83d313d66f94994` |
| Detail levels | 982 skyline, 3,945 district, 10,002 street and 10,002 closeup triangles. Every captured variant matches the corresponding production file. |
| Portable scene | Validated and ran for 30 ticks. `sha256:5a32be21d6c25c09f7b453c7e46c145b0ffeda7bc7e148a1a1f04d049a160f62` |

Commercial imagery references were removed on 2026-12-15. The heading turned from 0.1767 to 0.1384 rad to follow the mapped cricket square; the light bases and gate angles were re-read from the mapped nodes in that frame, the pavilion centres from the mapped pavilions, and the east-west field semi-axis (80.45 to 79 m) from the mapped grandstand inner edges.
