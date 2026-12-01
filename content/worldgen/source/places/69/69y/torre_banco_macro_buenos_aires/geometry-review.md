# Torre Banco Macro geometry review

The overall cameras show the inward curve and taper from both sides. The upper camera resolves the swept white crown. The low camera checks the curved lobby canopy. The skyline keeps the crown and the rounded glass outline.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors and geometry shading. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 7,740 triangles. Byte-exact regeneration passed. `sha256:9088075abdfe9870bbf442de316dab560a6427e76c0c161238e5715d09222546`. |
| Imported model | Molen hash verification passed. `sha256:c58771fd9ef0250d6ad8e6785b08251750e2fb92407c73cb27e16df44031d781`. |
| Skyline | 862 triangles. File hash and budget verified. `sha256:899bf91ee657df8b65b8f6cedc08617750bbc9b8ba7bf5f4fee081e3e3d516a0`. |
| District | 3,080 triangles. File hash and budget verified. `sha256:61181f9da0c3291433f82509db0a4fd73acceb4f6ab00e9d9ed3c14ed0562247`. |
| Street | 7,740 triangles. File hash and budget verified. `sha256:fe56a5f25726e1bf7388b9408ca2e5d8f573284998bc10232b351db386b5f9b0`. |
| Closeup | 7,740 triangles. File hash and budget verified. `sha256:fe56a5f25726e1bf7388b9408ca2e5d8f573284998bc10232b351db386b5f9b0`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:ab676fe3e86c602998a55a782dd6e62962adf7b01ce06ccd377ae63c7b2cc57c`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

The named OpenStreetMap building way gives the point. The architect’s interview identifies the flattened city-facing elevation and clear approach from Alem and Plaza San Martín. The slight rotations of the entry, rounded tower footprint and ground fit still need native verification.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
