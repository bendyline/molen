# Woodshed at Yasnaya Polyana

Reviewed 2026-11-18. The shed has an independent terrain-relative placement. The museum names the woodshed, White Kitchen and icehouse together. [Museum inventory](https://www.ypmuseum.ru/object/lednik-belaya-kuhnya-drovyanoy-saray)

PMTiles provides the neighboring footprints and paths. It has no native building replacement or terrain mask. All four foundation probes sit between the bottom and sill on the standard viewer terrain. The center attachment raises the model 0.17 m so the higher front ground meets the stone sill without burying the boards. The lower rear exposes more foundation. Exact dimensions, hidden details and the precise surveyed position remain approximate.

Reviewed 39 standard frames and 20 local viewer frames covering the sloped roof, vertical boarding, recessed louver, the four LODs and the estate context. Tolstoy House, the White Kitchen and icehouse load with the woodshed as separate models. The terrain and landcover meshes match the companion-only render. Loading the woodshed leaves the native paths and independent building footprints in place. A simulated load failure retains the native house footprint, and unload restores terrain and releases the model geometry.

The four levels share vertical wood, standing-seam metal and weathered limestone from the existing library. No GLB embeds an image. The skyline and district files total 26,088 bytes. All six GLBs pass Khronos validation. Targeted generation, source verification, runtime tier checks and placement verification pass. Physical-device timing remains unmeasured. Commercial imagery references were removed on 2026-12-15; the position was withdrawn to an approximate locality on the OSM house grid, and the shed first modeled from museum-tour Street View panoramas is now a generic 6 × 4 m estate woodshed with a lean-to roof, plank door and end vents.

[World Viewer preview](site-preview.png) · [Bound QA](qa.json). Rebuild with `node content/worldgen/source/places/uc/ucd/woodshed_yasnaya_polyana/models/generate-woodshed.mjs`. Append `--check` to verify the generated source. Select `--ids=woodshed_yasnaya_polyana` for import and LOD generation.
