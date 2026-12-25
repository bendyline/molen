# Open review of the ground at Hoboken Terminal

Read on 2026-12-25. All sources below allow commercial reuse. They serve the ground, the quay wall, the water in the slips and the placement. The pictures were only looked at. The references of the building's forms are in [README.md](../README.md).

| Source | Author | Licence | Facts taken |
| --- | --- | --- | --- |
| [3D Elevation Program](https://www.usgs.gov/3d-elevation-program), bare-ground model New Jersey NE 6 County, 1 m, kept as a 5 m grid in `terrain-grid.json` | United States Geological Survey | Public domain | Height of the plaza, of the yard beside the southern rail rooms (0.7 to 1.9 m above zero of the survey) and of the river surface (0.65 m below it) |
| [OpenStreetMap](https://www.openstreetmap.org/) | OpenStreetMap contributors | ODbL 1.0 | Outline of the terminal, the shore line and the mapped passages under the station |
| [Erie Lackawanna Terminal New Jersey](https://commons.wikimedia.org/wiki/File:Erie_Lackawanna_Terminal_New_Jersey_(6217975581).jpg), 2011 | Tony Hisgett | CC BY 2.0 | The river reaches the arches; gangways with white canopies stand in the slips |
| [Erie Lackawanna Terminal, Hoboken](https://commons.wikimedia.org/wiki/File:Erie_Lackawanna_Terminal,_Hoboken,_New_Jersey,_20231001_1152_1068.jpg), 2023 | Jakub Hałun | CC BY 4.0 | A ferry lies in one of the slips, half under the arch |

## Estimates and their rule

- The elevation data of the explorer read the roof of the ferry shed as ground: mounds of up to 8.8 m filled the ferry slips. Two entries in `content/earth/terrain/site-grades.json` put the survey's ground back.
- The quay between the plaza and the slips and the outer walls of the low rooms go 2.4 m below the plaza, into the ground or below the river level of the survey. The depth is an estimate; the real walls and piles are not surveyed.
- The slips are open water in reality. The map draws the whole station as one building, so the river of the explorer ended before the arches. The entry "Hudson River in the ferry slips of Hoboken Terminal" in `content/earth/hydrology/water-features.json` carries the river on, at the same 2.15 m, to the quay under the roof. How far the slips reach in is an estimate.
- The roof of the ferry shed and the roof of the waiting room now meet without a gap. The shape of that joint is an estimate; no photograph shows it from above.
