# Las Campanas Observatory

Operating Las Campanas Observatory across the mapped telescope, service and accommodation ridges. The 38 native building perimeters and separately derived enclosure centers anchor an approximate medium-fi representation of the undated working campus.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-002.PROGRESS.md).

- [Las Campanas Observatory](https://qualla.com/las-campanas-observatory/)

The undated operating observatory includes 38 native building perimeters across the telescope, service and accommodation ridges. Rounded parts of the ODbL perimeters supply the enclosure centers. The twin Magellan centers and the complete low connector remain distinct. The future Giant Magellan Telescope construction, roads, landscaping, snow, people and telescope interiors fall outside this model.

The 2008 public-domain ridge photograph supports the large-scale silhouettes and pale painted exterior palette. An open-licensed 2025 Warsaw photograph supports the continuous cladding and dark low grille. The source-rights record documents the time differences and the limits of the supplementary Magellan comparison.

Per-building floors, roof and dome sections, shutter widths, vent and window counts, smaller instrument details and hidden faces are original medium-fi estimates. Generic openings clear approximate review grade under the rule in terrain-contact-review.json.

Footprint-local footings reach the two grounds that the viewer draws, with the model zero at a fixed height of 2394.8 m (viewerGroundReview in terrain-contact-review.json). The native terrain field and numeric ground grid remain intact. Actual host levels, terrace edges, thresholds and construction foundation depths remain approximate.

Build: `node packages/worldgen/scripts/generate-authored-places.mjs --ids=las_campanas_observatory`. Add `--check` to verify exact regeneration. 14072 triangles; 6 materials; no embedded photographs.
