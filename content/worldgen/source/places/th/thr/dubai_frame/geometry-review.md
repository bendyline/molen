# Dubai Frame exterior review

Reviewed December 10, 2026. The 150 m high, 93 m wide model preserves the clear opening, narrow rhomboidal piers and glazed skybridge. The gallery occupies the mapped 15 m deep plan and uses the inward-sloping, gold-edged blue glazing shown in as-built photographs. The northeast vestibule has a center door pair flanked by two curved glazed revolving doors. The southwest facade reads as muted gold with darker ring accents and a cool glass band in daylight. Ring density, reflections and door hardware are simplified at medium fidelity.

The skyline tier retains the open frame, warm cladding, cool bridge glazing and low podium. District adds the elevator glazing, central door mullions and the bridge mullions. Street and closeup share the detailed exterior, including the ring pattern. The deterministic source rebuild and runtime file verification passed. Four settled World Explorer captures show the current street model with shared materials from the southwest and northeast, at district and entrance distances.

| Runtime level | Triangles | SHA-256 |
| --- | ---: | --- |
| skyline | 228 | `sha256:434e592ab5cbabc320f4e5d96c19489e39ba241ec76e2b927c735bfe1d5a71e2` |
| district | 394 | `sha256:ec05be7b7e5175aa41d6fce000fb17f1cf8e47add375c4941d27058a8b44d1a5` |
| street | 8,034 | `sha256:565da662302508a2ce6d42774b8f7d2f491ecbda386ffb9a2074eac0cd637397` |
| closeup | 8,034 | `sha256:565da662302508a2ce6d42774b8f7d2f491ecbda386ffb9a2074eac0cd637397` |

- Source master hash `sha256:13e1eaf82647a06afc879181bedf7c5ae0b432288e471ae1133abb27c21bebed`
- Imported master hash `sha256:8e442f6b700e55ca23ba18eeda956e22ae6d8a2da7c7dcff9a2c62a27ac806df`

The corrected placement heading follows the retained OSM plan. The modeled roof plan and the named basemap outline have 98.9% intersection over union. The trial cutout covers the six matching polygons and clears the measured independent buildings. The nearest mapped footway centerline is 1.09 m from the model plan.

The original source terrain crossed the northeast vestibule. The local grade reconstructs the step-free threshold from as-built photographs and ties the apron to the retained fountain. At the three sampled door controls, the fitted terrain is 2.50 m, 2.57 m and 2.60 m against the 2.63 m door sill. The 2.60 m design level and 0.45 m difference from the viewer's fountain stage are estimates in the renderer's terrain datum.

The matched native capture shows the northeast doors meeting a gray-beige apron with the grass removed from the entrance strip. The localized correction preserves the mapped path and basin. The exterior model and its placement pass the medium-fi review.

[Preview](preview.png) · [Map controls](site-reference.json) · [Native placement review](native-placement-review.json) · [Original placement diagnostic](native-placement-diagnostic.json) · [Reference rights](reference-rights/sources.json)
