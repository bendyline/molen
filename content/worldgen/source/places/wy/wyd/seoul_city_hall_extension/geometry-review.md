# Seoul City Hall (new building) geometry review

Reviewed from plaza and rear roof angles on 2026-12-10. The architect’s daylight exterior photographs show a shallow, nearly level eave above a deep overhang, green-gray glass, dark diagonal framing, and four gray roof wells. The revision keeps that silhouette and framing at district distance, with door mullions at street distance. The architect’s published 51.15 m design dimension sets the peak. [Completed exterior and plans](https://www.archdaily.com/457570/seoul-new-city-hall-iarc-architects) · [Architect’s dimensions](https://m.ancbook.com/contents/anc/2008/03/09.htm)

The footprint registers to the ~106 × 49 m mapped hall outline with a projected intersection-over-union of 0.971. The contemporary hall and nested roof cover both replacement candidates. Nearby roof 35185647817466 intersects only 12.6% of the cutout and remains mapped, alongside the former City Hall library and Seoul Plaza. [Hall outline and entrances](https://www.openstreetmap.org/way/198561926) · [Nested roof](https://www.openstreetmap.org/way/768398467)

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 640 | 1000 | 1 |
| district | 2798 | 4000 | 4 |
| street | 6260 | 16000 | 4 |
| closeup | 6260 | 64000 | 4 |

Source generation reproduces the same bytes under `--check`. Canonical import and all four runtime hashes pass, as do the medium-fi audit, scene validation and a 30-tick headless simulation. District, street and closeup retain the shared metal and concrete surfaces.

The south and west doors use the two mapped entrance points and separate arrival heights. Final World Explorer renders confirm the south courtyard threshold at about 36.03 m and west sidewalk threshold at about 42.97 m. Interior access and the connecting bridge to the former hall are outside this exterior model’s scope. [Native placement review](native-placement-review.json) · [Municipal visitor guide](https://chinese.seoul.go.kr/wp-content/uploads/2024/12/Tong-Tong-Tour-LEAFLET.pdf)
