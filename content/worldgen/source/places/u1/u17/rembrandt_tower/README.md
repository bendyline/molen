# Rembrandt Tower

![Molen preview](preview.png)

Amsterdam’s granite-clad Rembrandt Tower: stepped cross-shaped podium, fourteen-bay facades with deeply recessed glazed corners, seven-bay open crown galleries, four glazed corner towers, a cross-shaped mechanical cap, ringed beacon and parked maintenance crane. The southern entrance has three revolving doors and a projecting canopy.

## Evidence and reconstruction

Published dimensions and reconstructed details are separated in spec.json. Primary references:

- [Reference](https://www.zzdp.nl/nl/project/de-omval)
- [Reference](https://arcam.nl/architectuur-gids/rembrandttoren/)
- [Reference](https://www.rembrandttower.nl/nl/)
- [Reference](https://repository.tudelft.nl/file/File_22b7fccf-7ca6-4d29-aa2d-6d47cf923d6c)
- [Reference](https://api.3dbag.nl/collections/pand/items/NL.IMBAG.Pand.0363100012113758)
- [Reference](https://docs.3dbag.nl/en/copyright/)
- [Reference](https://www.openstreetmap.org/way/44451577)
- [Reference](https://commons.wikimedia.org/wiki/File:Rembrandttoren_in_2019_(2).jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Rembrandttoren_in_2019_(1).jpg)

No third-party geometry, photograph or bitmap texture is embedded. Shared surface graphs come from the central library; vertex tints carry model colors. Glazing uses PBR materials; transparent surfaces are declared per model.

## Model and axes

641,794 triangles; 1,281,108 vertices; 8 material groups; 53,825,896 bytes. Native bounds: -23.660, 0.000, -23.920 to 24.380, 150.000, 28.600. Source hash: `sha256:7a78ee6241df0cc9c3594c532057599da5868f0678700435034ace1df2c17996`.

{"up":"+Y","longitudinal":"+X east-northeast along the BAG rear wall","front":"+Z south-southeast toward the entrance square","origin":"Center of the BAG ground-envelope rectangle; Y0 uses terrain contact. The upper shaft is offset0.36m east and0.10m south in this frame. Native+X east-northeast follows the retained BAG rear edge; native+Z south-southeast faces Amstelplein entrance. Arcam explicitly describes the southern canopy/entrance. Wikimedia Commons photographs by Ceescamel (27 October 2019, CC BY-SA 4.0: Rembrandttoren in 2019 (1).jpg and (2).jpg) show the glazed steel canopy on round columns, the raised landing with steps and the revolving entrance doors on that side; the photographs support only the presence of these parts, and the canopy, column and landing sizes and the column count follow a generic rule (reconstruction.entrance). Retained RD-to-WGS84 operation accuracy1m; heading0.3589785079857852rad is a mapped/photo reconstruction with approximately3degree uncertainty, not surveyed azimuth."}

The geographic proposal uses exact-QID OpenStreetMap evidence. Map-derived orientation and estimated architectural details require real-site visual review; preview eligibility is distinct from geographic/fidelity approval. Map attribution: © OpenStreetMap contributors, ODbL-1.0.

## Reproduce

Run `node packages/worldgen/scripts/generate-signature-towers.mjs --ids=rembrandt_tower` (or add `--check`). The generator preserves manually edited masters by checking their baseline hashes. Import through the standard authored-model workflow with optimization disabled; then capture all QA cameras, including shared-surface views.

## Pending work

- Static medium-fi exterior preserves the original641134-triangle detailed draft and supplies a separately reviewed canopy/column source correction plus four complete browser levels. Published135m roof and150m tip are retained. 3DBAG2023 horizontal roof datums are approximate (1.10mRMSE and104/203 flags), not fabrication drawings. Thirty-five/36floor conventions and3.4mtypical versus3.49minterpolated shaft pitch remain unresolved. Granite joints, window returns, canopy dimensions, beacon and parked crane are reconstructed. Four corner crown towers use three proportional intervals rather than treating Arcam four-storey description as a measured floor plan. Hidden interiors, basement, neighboring towers, landscape, lighting animations and street furniture are excluded. Local host pavement fitting is required; terrain-contact preview is not a sidewalk survey and footprint replacement is disabled. Entrance canopy, four columns, 0.3m landing and single step follow a generic rule (reconstruction.entrance); actual pavement fitting remains required.

This bundle follows the medium-fi standard. Medium-fi appearance and geographic fit are reviewed separately. Hash-bound visual acceptance is recorded separately after capture inspection.

## Additional geographic data

© 3DBAG by tudelft3d and 3DGI, [CC BY4.0](https://docs.3dbag.nl/en/copyright/). The source bundle retains the2023 CityJSON response, converted footprint, roof measurements and coordinate operation. Molen regularizes architectural modules and roof levels and authors new facade geometry; it does not claim a surveyed reconstruction. Identity evidence: © OpenStreetMap contributors, ODbL1.0.
