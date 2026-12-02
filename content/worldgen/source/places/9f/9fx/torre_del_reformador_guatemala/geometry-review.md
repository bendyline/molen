# Torre del Reformador geometry review

Reviewed on 2026-12-02 from three exterior angles and at all four runtime detail levels. The open street arches, thin bracing, four individually modeled footings and beacon remain visible. The master reaches the stated 71.85 m. Footing locations, bearing of the cross-street and traffic clearances remain provisional.

Mapcarta and public architectural listings report 71.85 m, while the municipal heritage register rounds its height to about 75 m. The model uses 71.85 m and an estimated 23 m footing square.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 996 | 1000 | 1 |
| district | 2484 | 4000 | 4 |
| street | 2916 | 16000 | 4 |
| closeup | 2916 | 64000 | 4 |

Source generation reproduced the same bytes under `--check`. Asset import, four detail level hashes and scene validation passed. District, street and closeup preserve the source shared-surface bindings. The local geometry views show the model colors. The shared material appearance at the site remains part of live review. Source sha256:bdf96bf4e0440927b98c4b9a47f535c7417df69e57896cd7dbbf0c010a614d92. Runtime sha256:4b6d8380de72454b8c5ac553c34dce8cf1ecbdcca034744eb6a7f89237bd0a33. Preview sha256:82cf96d9dbb688db67fb1b7f610827a00cca453caa607e776ce6fc72dae24040. Geometry review sheet sha256:ab1357c153eca7b178cd069d998d847f15fa65905e37823ce4d7f4055d49459c.

Use the mapped monument node at Séptima Avenida and Segunda Calle. Confirm both route axes and the four separate sidewalk footings. Keep road clearance and measured native corner grade as placement holds. Keep the registered placement in draft pending orientation, ground contact, footprint and overlap review in World Explorer. [Map feature](https://mapcarta.com/28405912)
