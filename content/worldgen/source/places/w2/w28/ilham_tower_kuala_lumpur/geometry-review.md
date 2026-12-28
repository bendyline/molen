# ILHAM Tower geometry and placement review

## Geographic preview, 26 December 2026

This review supersedes the earlier diagnostic. The exterior now uses the open OSM outlines and the three Commons photographs credited in [qa.json](qa.json). The current review covers 46 frames, including ten graded views. The four levels passed deterministic generation, the structure check and the outward audit. They contain 821, 2,341, 5,525 and 9,433 triangles respectively.

Aligned the ten-point tower and adjoining gallery to OSM ways 370519334 and 1416026934. The mapped end midpoints set the signed axis. Covered the tower, attached block and eleven parts while retaining all 41 surrounding shapes. The common level of 45.76 m approximates the approach by averaging the two terrain medians around the building. The 1,848 base vertices sit within a millimeter on both grids. The former high southern lobby now meets the service lane. The two drive approaches vary by less than 7 cm along the final 22 m. The lane view omits the short mapped tunnel segments. The existing service pavement stops at those ends. Their combined map IDs include unrelated tunnels in the same tile, so no override was applied. The neighboring swimming pool lies on OSM podium 583099327. A profiled southern blend limits the terrain change beneath the two pool polygons to −1.20 to +0.80 m at 8,650 samples on a 20 cm grid. The surrounding slopes still include urban returns. The pool itself was outside the rendered review.

## Earlier draft

Reviewed in World Explorer on December 11, 2026. The model follows the 274 m steel-clad diagrid and the axis through the two chamfered ends of the mapped shaft. The brace joints alternate in height as shown in the architect’s elevation. The model includes the south hotel arrival, north gallery and office arrival, east event podium and recessed sky terrace. [CTBUH](https://www.skyscrapercenter.com/building/ilham-tower/9344) · [Architect’s elevation](https://ejournal.um.edu.my/index.php/jdbe/article/download/55942/17536/153413#page=12) · [Gallery ground plan](https://ilhamgallery.com/data/uploads/2022/not-atas/vendor-layout.pdf)

The daylight references show pale silver braces, graphite shading fins and dark blue-gray curtain walls. The street views retain that contrast and the portrait and skyline views show the same brace rhythm. The lower glass stays relatively dark under the projecting structure. [Anna Salonen’s facade photo](https://www.modlar.com/photos/18126/ilham-tower-facade/) · [JLL skyline photo](https://property.jll.com.my/listings/ilham-tower-no8)

The north gallery entry sill is 47.02 m and the south hotel sill is 50.10 m in the trial. Both meet the paving immediately outside the door. The native south service drive reaches 54.26–57.27 m across the approach, so native placement remains on draft. Entry elevations are approximate and based on independent bare-earth data and rendered threshold checks. The trial footprint removes 13 owned z15 fragments. The audit preserves independent buildings, transport and water and confirms the original terrain height at 1,863 public-road samples. [OpenGeoHub GEDTM30](https://doi.org/10.5281/zenodo.15645631)

| Detail | Triangles | Draw calls |
| --- | ---: | ---: |
| Skyline | 866 | 4 |
| District | 2,330 | 4 |
| Street | 5,478 | 4 |
| Closeup | 9,474 | 4 |

The source generator, canonical runtime import and all four detail levels reproduce the reviewed file hashes. The portable scene validated and completed 30 ticks. See the [native placement diagnostic](native-placement-diagnostic.json).
