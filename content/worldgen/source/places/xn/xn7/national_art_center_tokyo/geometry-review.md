# The National Art Center, Tokyo geometry review

Reviewed the south entrance, west retaining wall and rear gallery courts in World Explorer on December 10, 2026. The green-gray curtain follows the occupied building outline. Silver louver bands sit over the glass, and a brighter glazed lantern rises from the silver entrance canopy. The official daylight view shows darker glazing where the curtain reflects its surroundings. The reconstruction uses a lighter muted tint so the wave, recessed gallery wing and interior café cones remain legible at district distance. [Architecture and daylight reference](https://www.nact.jp/english/introduce/architecture.html)

| Model or evidence | Review result |
| --- | --- |
| Master | 12,588 triangles with gallery, ground-level passage, entrance lantern and west retaining base. Source SHA-256 `70a102040ec2d011aa61c05faea1ce05cd6113930f629afec5aa2edd315627cb`. |
| Authored skyline and district | 884 and 3,566 triangles. The plan overlap with the occupied footprint exceeds 96.4% in both tiers. |
| Street and closeup | 12,588 triangles each. Six entry clearance rays pass through the open vestibule and the gallery connection at each of these tiers and at district. |
| Runtime | All four GLBs passed the glTF validator with zero errors and warnings. Strict medium-fi budget checks passed. |
| [Geometry preview](preview.png) | West ground contact and ground-level view of the glazed curtain in World Explorer. |

Shared surface bindings cover concrete, roof membrane and painted metal. Three blended glazings distinguish the curtain, the lantern above the canopy and the shaded vestibule. The north view shows the low exterior court dividers behind the compact gallery block. [Official floor plan](https://www.nact.jp/english/information/floormap/)

The mapped museum way provides the footprint and the rear wall bearing. The approved terrain grid follows GSI DEM5A and gives 30.29–30.40 m along the south landing, beside the 30.61 m modeled floor. The west retaining footing extends below the measured 24.90 m ground control. Projection checks found zero overlaps between the cutout and nearby independent buildings. [Native placement review](native-placement-review.json)
