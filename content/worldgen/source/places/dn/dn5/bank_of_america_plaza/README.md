# Bank of America Plaza

![Molen preview](preview.png)

Atlanta’s 55-floor tower in red granite and dark glass: four broad faces of ten narrow glass ribbons between two piers, corner masses that end one below the other, pointed glass bays over four deep corner portals, a three-level west gallery and an open tube crown below a turned obelisk with gilded facets.

## Evidence and reconstruction

Published dimensions and reconstructed details are separated in spec.json. Primary references:

- [Reference](https://www.architectmagazine.com/project-gallery/bank-of-america-plaza/)
- [Reference](https://www.bankofamericaplaza.com/wp-content/uploads/2023/12/CPGroup-BankofAmericaPlaza-Atlanta-Brochure.pdf)
- [Reference](https://www.usmodernist.org/AR/AR-1992-08.pdf)
- [Reference](https://www.skyscrapercenter.com/building/id/429)
- [Reference](https://homepages.bluffton.edu/~sullivanm/atlanta/rochedink/bank.html)
- [Reference](https://www.bankofamericaplaza.com/)
- [Reference](https://www.openstreetmap.org/way/39449840)
- [Reference](https://www.openstreetmap.org/way/886044291)

No third-party geometry, photograph or bitmap texture is embedded. Shared surface graphs come from the central library; vertex tints carry model colors. Glazing uses PBR materials; transparent surfaces are declared per model.

## Model and axes

36,669 triangles; 94,921 vertices; 4 material groups; 3,860,012 bytes. Native bounds: -105.453, -7.000, -67.124 to 36.232, 311.800, 32.774. Source hash: `sha256:d42689f3a8806c732e281d303db149f753fe7f3e0e87175e85ac13e75fd349c1`.

{"up":"+Y","front":"+Z southeast","longAxis":"+X northeast"}

Fresh 2026-10-10 exact Q499486 tower way 39449840, attached western three-level wing way 886044291 and all three door nodes retain unchanged raw coordinates against independently preserved original evidence. Scaled Mercator projection matches the original tower outline within 0.001 m rounding. Anchor [-84.386135531,33.770865329] and heading 0.766815 retain +X northeast bearing 46.065 degrees and +Z southeast bearing 136.065 degrees. The asymmetric mapped west wing on negative X and the independently mapped north/east/west portals sign square-plan ambiguities. Main stepped shaft is regularized within 1 m; west wing retains its irregular ring. Published 311.8 m architectural tip, 222 m occupied height, 55 floors and 27.432 m gold spire govern reconstructed proportions. Intermediate setbacks, arches, cage pitches, stairs and ground grades are not surveyed. Y0 is the paved plaza at the south and east portals (312.45 m in the public-domain USGS laser survey of 2018); North Avenue at the north portal lies 3.6 m lower and West Peachtree Street at the end of the west wing 6.2 m lower. The mapped tower and wing are replaced by the model. Current owner states west-wing restaurant is forthcoming; proposed redesigns, neighboring Emory parking, street trees and hidden interiors are excluded.

## Reproduce

Run `node packages/worldgen/scripts/generate-signature-towers.mjs --ids=bank_of_america_plaza` (or add `--check`). The generator preserves manually edited masters by checking their baseline hashes. Import through the standard authored-model workflow with optimization disabled; then capture all QA cameras, including shared-surface views.

## Pending work

- The separate atlantaStudy.build keeps the original 401,609-triangle recipe and is not used here. Depths of piers, reveals and arches, the interior bracing of the crown, the steel under it, planters, lamps and the mirrored glass of the west wing are estimates from photographs. The street level leaves out floor bands on the shaded corner glass and joints in the granite; the district level gathers nine ribs into four and pairs the side windows; the skyline level gathers them into three, shows the short sides in one mean colour and the crown as eight broad rings without its inner side. All levels carry the same shared materials. The brown granite also stands in for paving and plants. Entry glass is opaque. The night lighting of the crown, the proposed west wing restaurants, neighboring parking and street trees are left out. Physical devices and dense-city timings remain unmeasured.

This bundle follows the medium-fi standard. Medium-fi appearance and geographic fit are reviewed separately. Hash-bound visual acceptance is recorded separately after capture inspection.
