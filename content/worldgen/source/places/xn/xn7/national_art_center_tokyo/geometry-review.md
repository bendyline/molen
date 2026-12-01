# The National Art Center, Tokyo geometry review

Inspected the whole exterior, eye-height entrance, west lobby facade and gallery-block aerial. The green-gray wave, forward entrance lantern and rectangular gallery roof separate in each level. The two inverted cafe cones read through the lobby from both front and west. The lower curtain opens where the entrance cone joins it. The offline review uses a CPU model renderer with vertex colors and blended glass. Browser reflections, lighting and packed surface appearance await in-engine review.

| Model or evidence | Review result |
| --- | --- |
| Master | 5,248 triangles. Model extent 130.60 × 31.60 × 90.87 m in X × Y × Z. Source SHA-256 `1b72483ed9172414ff7879f1c413d943d25a5293895ac0989aba7fd033086ff0` verified on deterministic rebuild. |
| Imported model | CLI import and file hash verification passed. SHA-256 `ff84b9da3d0ec5c243df77fae74355913cfc36133f702cf53d6e6fa788f1d3de`. |
| Authored skyline and district | 736 and 2,002 triangles. Both passed geometry validation and were rendered for visual inspection. |
| Street and closeup | 5,248 triangles each at 7 draws. Both preserve the master mesh. SHA-256 `a00f486cc247089c1ca2b2dc32b7c102a75122751507126fb979c79042f5bffb`. |
| Portable scene | Scene validation passed and the preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior view rendered from the source master. SHA-256 `1a59553117ce2d3f5de999af1204cd4ad22cff2e672d475147bb14d3561f9bc0`. |

Imported shared surface bindings cover concrete, roof membrane and painted metal. The lobby curtain and entrance lantern retain separate embedded alpha-blend materials.

The museum position and southern lobby direction establish the geographic draft. The standard-viewer Terrarium target tile is zoom 15, column 29102, row 12905. The native footprint, exact facing and terrain contact need live Earth review.
