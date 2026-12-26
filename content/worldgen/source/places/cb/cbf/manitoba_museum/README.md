# Manitoba Museum

Winnipeg’s Manitoba Museum with broad concrete galleries, the tall street entrance grid, and the low copper planetarium dome.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-003.PROGRESS.md).

- [The Manitoba Museum: A Full-Size Ship Docked in the Middle of the Prairie](https://qualla.com/manitoba-museum/)

The October 2012 model includes the museum gallery blocks, main street entrance and round planetarium. The separately mapped Centennial Concert Hall and interiors are outside its scope.

The cleared photo constrains the dome and dark window grid. Historical ODbL recovery supplies the shorter Alloway Hall footprint. Current mapping stands in for changes to the rear of the other wings.

The original portable terrain remains documentary. The 2020 public survey sets present reference levels and fit. Exact 2012 entry grading, roof curvature and fenestration are approximate.

Build: `node content/worldgen/source/places/cb/cbf/manitoba_museum/models/generate-manitoba-museum.mjs`. Add `--check` to verify exact regeneration. 1681 triangles; 5 materials; no embedded photographs.
