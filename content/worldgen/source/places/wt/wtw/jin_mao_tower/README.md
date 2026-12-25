# Jin Mao Tower

![Molen preview](preview.png)

Compact Jin Mao exterior: the mapped star-shaped street storey, three open entrance vaults on piers with the drives running under them, the closed link to the podium, twelve occupied setbacks, horizontal courses and eight crown stages. Far levels merge corner facets and glazing; closer levels restore fins, bracing and the panel joints of the entrance vaults.

## Evidence and reconstruction

Published dimensions and reconstructed details are separated in spec.json. Primary references:

- [Reference](https://www.som.com/projects/jin-mao-tower/)
- [Reference](https://www.som.com/news/som-and-jin-mao-tower-part-1/)
- [Reference](https://www1.hkexnews.hk/listedco/listconews/sehk/2017/0419/ltn20170419629.pdf)
- [Reference](https://www.siadr.com/projectdetails/5d9eed58e4d1cc030e241f00/)

No third-party geometry, photograph or bitmap texture is embedded. Shared surface graphs come from the central library; vertex tints carry model colors. Glazing uses PBR materials; transparent surfaces are declared per model.

## Model and axes

33,764 triangles; 101,292 vertices; 3 material groups; 4,054,032 bytes. Native bounds: -40.423, 0.000, -39.477 to 40.423, 420.500, 39.477. Source hash: `sha256:9a6c49505e9c994b277c93398855bdbd12ee6e3af1f864b08ad6597022547627`.

{"up":"+Y","longitudinal":"+X along the mapped building long axis","front":"+Z","origin":"Ground-level center of exact-QID mapped footprint frame"}

The silver pagoda form, repeated setbacks, horizontal courses, corner ribs and stepped crown follow open photographs and published facts (420.5 m, 88 floors). The street storey follows the mapped tower body (way 188377486) and the closed link to the podium (way 524263611). The entrance roofs in the north, east and south stand on their mapped outlines (ways 167061961, 167061956 and 167061957): barrel vaults open underneath from 8 m, with the ridge pointing outward, metal panels with dark joints and a glazed middle, as photographs of 2009 and 2016 show them. Their rise of 3.5 m is read from the 2009 photograph (the map estimates 2 m); the piers, 1.3 m square, and the ribs underneath are reconstructed. Setback elevations, crown widths, rib sections and the glazing schedule are approximations; the separate exhibition and retail podium in the west is excluded.

## Reproduce

Run `node packages/worldgen/scripts/generate-signature-towers.mjs --ids=jin_mao_tower` (or add `--check`). The generator preserves manually edited masters by checking their baseline hashes. Import through the standard authored-model workflow with optimization disabled; then capture all QA cameras, including shared-surface views.

## Pending work

- The silver pagoda form, repeated setbacks, horizontal courses, corner ribs and stepped crown follow open photographs and published facts (420.5 m, 88 floors). The street storey follows the mapped tower body (way 188377486) and the closed link to the podium (way 524263611). The entrance roofs in the north, east and south stand on their mapped outlines (ways 167061961, 167061956 and 167061957): barrel vaults open underneath from 8 m, with the ridge pointing outward, metal panels with dark joints and a glazed middle, as photographs of 2009 and 2016 show them. Their rise of 3.5 m is read from the 2009 photograph (the map estimates 2 m); the piers, 1.3 m square, and the ribs underneath are reconstructed. Setback elevations, crown widths, rib sections and the glazing schedule are approximations; the separate exhibition and retail podium in the west is excluded.
- Two shared granite/painted-metal graphs reused with opaque glass PBR and zero copied textures. Silver vertex tint approximates the metal finish using the common graph. Low tiers merge facade bays and eightfold corner facets; street and closeup restore full facets, fins and crown bracing. Physical-device timings pending.

This bundle follows the medium-fi standard. Medium-fi appearance and geographic fit are reviewed separately. Hash-bound visual acceptance is recorded separately after capture inspection.
