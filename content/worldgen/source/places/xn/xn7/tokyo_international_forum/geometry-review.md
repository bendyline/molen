# Tokyo International Forum Glass Hall geometry review

Inspected the whole exterior, ground-level plaza eaves, rail-side facade and high view of the lens. The pointed roof, paired columns, repeated ribs and curved granite wing read through the glass from the plaza. The authored district keeps the ribs and wing window bands. The skyline simplifies the ribs to preserve the wider lens and paired support bays. The offline review uses a CPU model renderer with vertex colors and blended glass. Browser reflections, lighting and packed surface appearance await in-engine review.

| Model or evidence | Review result |
| --- | --- |
| Master | 15,248 triangles. Model extent 207.35 × 60.00 × 32.50 m in X × Y × Z. Source SHA-256 `10ea28a9d04a52ca7d3d79509a0cc0c6b67595b8b6333a6fd8e6c49c538ad2b8` verified on deterministic rebuild. |
| Imported model | CLI import and file hash verification passed. SHA-256 `30cf1b0721887fe373e212ae23d2ba85a2b9f0597c9bff4b99d208b0e8e871fe`. |
| Authored skyline and district | 998 and 3,570 triangles. Both passed geometry validation and were rendered for visual inspection. |
| Street and closeup | 15,248 triangles each at 6 draws. Both preserve the master mesh. SHA-256 `8bbbcbcf7ddac6a0aed8414832d3e872f338c42072300602941711e547b66595`. |
| Portable scene | Scene validation passed and the preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior view rendered from the source master. SHA-256 `1f5fb7297fea79be9d1552408715294e9ef70d1e99a63cb6016b98206d175f66`. |

Imported shared surface bindings cover granite, beadblasted stainless steel, painted metal and concrete. The glazed grouping preserves its embedded alpha-blend material.

The draft uses the cited complex position, with positive X toward Yurakucho Station and positive Z toward the pedestrian plaza. The cached standard-viewer Terrarium tile varies from 14.871 to 41.383 m across the sampled proposal. The glass hall footprint and contact grade need independent map and live Earth review.
