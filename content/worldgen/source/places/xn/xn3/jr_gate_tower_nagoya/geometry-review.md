# JR Gate Tower geometry review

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
