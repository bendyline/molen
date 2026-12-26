# JR Gate Tower geometry review

## Preview checked on 26 December 2026

The revised footprint steps around the adjoining station hall. The office shaft has silver fins above a darker base, and the white retail stripes stop at a dark vertical break. The east side shows a recessed arcade and a slatted terrace. The broken south stub in the draft is gone. The real 15th-floor connection extends beyond this exterior. Its endpoints lack measured open controls and the model omits that span.

Muted blue-gray glazing separates the pale vertical fins from the light retail stripes. The recesses remain dark in the noon and late views. The glass is less saturated than the strong blue sky reflection in the east photograph.

Re-derived the plan from OSM way 51080885 and the facades from the three open photographs. The 1.968 rad heading follows the straight southern edge. The occupied base now covers 96.6% of the mapped block on a 1 m grid, with no neighboring intersections. Only the tower feature is replaced. The viewer grid varies by less than 2 mm along the foundation, and the 96 low vertices sit within 1 mm on both grids. The 8.05 m level follows the adjoining station podium and is a relative fit to the viewer terrain. Its south forecourt reference remains outside the blend. The terrain falls up to 5.43 m at the station’s previously buried northern wall and stays at or above the podium. The shared level, thresholds and approach slopes are approximate.

This supersedes the footprint and placement conclusions in the earlier draft and its diagnostic. The geographic preview covers only the occupied tower and retail wing. A future through route would need floor elevations and end positions for both connecting structures.

The levels have 996, 3,914, 11,414 and 11,414 triangles. The skyline keeps the striped podium in four broader bands. District restores the finer stripes and shaft fins. The stock skyline and block views crop the crown. The portable and shared turntables show the full height. Street and closeup share the checked master. The builder diagnostic found no winding issues or one-sided sheets.

See [qa.json](qa.json) and [placement-report.json](placement-report.json) for the reviewed hashes, 47 views and the three Commons references.

## Earlier draft

The east and west views check the tall western shaft and lower eastern retail structure. Floor and mullion rhythms distinguish the curtain walls. The sidewalk view checks the recess below the retail base and the elevated south connection.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 10,536 triangles. Byte-exact regeneration passed. `sha256:18f1a3924b042a57542b2f0729649e9baf14a73399472cb2f668013ea07306e3`. |
| Imported model | Molen hash verification passed. `sha256:c1de6f5d6b33de482cb3414047df4bd991cc4091d2ee936e2a77be7aaca3bac9`. |
| Skyline | 864 triangles. File hash and budget verified. `sha256:4a9cf3be35fdcfbb5ee899785b0f9a297302f047a4cb1325a315cbcbb332d3c8`. |
| District | 3,720 triangles. File hash and budget verified. `sha256:aea6b18a160b101a325e4e139e0036f5dd1adfbad92b6ab8fa22836f1dd80ed4`. |
| Street | 10,536 triangles. File hash and budget verified. `sha256:a2a8b81008abf4f4e73ebc595119f8f35d9f05bf92d2bb11c678f527c11f3514`. |
| Closeup | 10,536 triangles. File hash and budget verified. `sha256:a2a8b81008abf4f4e73ebc595119f8f35d9f05bf92d2bb11c678f527c11f3514`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:280a796dea1068ccc90eccf5341806888234753a75d66b36b702b6dbd8fa18e2`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

OpenStreetMap W51080885 identifies the individual JR Gate Tower north of JR Central Towers. The published street views place the 90 m retail wing on Meieki-dori to the east and the tall shaft behind it to the west. The draft takes a nominal eastward orientation using the Dai-Nagoya Building frontage across Meieki-dori. Check the exact footprint angle, elevated south Link and ground grade.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
