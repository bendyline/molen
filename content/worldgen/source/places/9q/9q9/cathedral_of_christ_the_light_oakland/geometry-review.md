# Cathedral of Christ the Light geometry review

Inspected the four model levels in offline renders. The pale vesica, ocular glazing, timber ribs and southern vestibule read clearly. The roof view resolves the oval frieze and the pavement silhouette follows the retained precinct. The views were rendered with CPU triangle depth, vertex colors and embedded material factors. Native Earth rendered the packed street tier and shared surfaces from the street approach and lakeward oblique views.

| Model or evidence | Review result |
| --- | --- |
| Master | 11,762 triangles. Model extents 135.03 × 44.11 × 142.80 m in X × Y × Z. Deterministic rebuild verified SHA-256 `64a5cb3d019413e0ac06547c26be05d08b99b6a9fcad46b3962ca58c7c8aa740`. |
| Imported model | CLI import and file hash verification passed. SHA-256 `c5575de6d5b50200646db31a8cadcb01bf18de6f7ef99eacca8f1a41454bed42`. |
| Authored skyline and district | 766 and 3,846 triangles. Both passed geometry validation and visual inspection. |
| Street and closeup | Street has 11,762 triangles at 7 draws. SHA-256 `c7f456d118bf14f3bc49e0467832365791ac202dbaa2acf9f6d2f4504b2d3f10`. Closeup has 11,762 triangles at 7 draws. SHA-256 `c7f456d118bf14f3bc49e0467832365791ac202dbaa2acf9f6d2f4504b2d3f10`. |
| Portable scene | Bundle and scene validation passed. Preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior CPU view. SHA-256 `87df23b16cc3ac1b2cf3400505558a845101cd9345139079d43d58781b17c455`. |

The retained OSM vessel outline supports a 25.2-degree east-of-south nave bearing. The new plinth and sloping Pilgrim Path follow their separate mapped outlines. The native terrain samples set the contour footing and street end. Two taller western parts are reserved outside the replacement mask. Coarse native terrain resolves the plinth perimeter and ramp end. Actual paving, steps, and parapet heights remain approximate.

## Native placement review

The raised terrace and signed Pilgrim Path read clearly in the two native Earth views. The street view follows the ramp toward the southern vestibule. The lakeward oblique view shows the vessel above the mapped plinth and both western structures still in place. The native browser reports that the street detail level drew in both views.

The fitted model origin is −122.2631339911°, 37.8105571557°. Model +Z points 0.44 radians east of south toward the vestibule. Elevation is 5.256443 m at sea level. The whole-feature replacement mask covers the cathedral shell and separately mapped low plinth and ramp. It leaves the 6 m and 12 m western parts in place.

The 87 native terrain controls span 2.849–7.955 m. The 84 plinth footing controls embed 0.2495–0.2505 m, and the lower ramp ends sit 0.025 m above native grade. An additional 7,387-point grid of the retained raster places the terrace cap at least 0.100 m above sampled ground. The retained source does not cover the distant selected leaves or reconstruct the lake shoreline. The review covers the local building, approach, and bordering structures. Finished stair and parapet geometry remains approximate.
