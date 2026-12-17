# Tower of Hercules — tower_of_hercules

![Lit Molen preview](preview.png)

Granite Roman-core lighthouse with paired recessed facade niches, ascending perimeter band, heavy cornices, two octagonal upper stages, dark lantern and prominent offset stone lightning spine on a polygonal podium.

## Identity and evidence

Exact catalog identity **Q245151**. Source facts: `{"heightMeters":55,"squareCoreSideMeters":11.75,"visibleRomanBodyMeters":34.38,"platformWidthMeters":32.4,"basis":"A Coruña municipal dimensions, UNESCO identity and inspected 2024 exterior. The 55 m model extent, published hill elevation and mapped height=1 are separate; minor podium/tier dimensions remain reconstruction estimates."}`. The source specification keeps published dimensions separate from reconstructed details.

- https://www.coruna.gal/the-tower/en/discover-the-tower/curiosities-of-the-tower?argIdioma=en
- https://whc.unesco.org/en/list/1312/
- https://www.ingenieria-civil.org/GOING/obra.php?id=120
- https://commons.wikimedia.org/wiki/File:Torre_de_Hercules,_A_Coruna,_Spain_06-2024.jpg

Municipal/UNESCO references retain their own rights. Original2024 photo by Wolfgang Fricke, CC BY3.0, consulted only; no reference image is embedded or redistributed.

## Authored geometry and materials

13,060 triangles, 23,664 vertices, 4 surface groups; 1,011,416 source bytes. SHA-256: `sha256:017a0c8f3ae087c2fd368752b6c07479cc9b17e6e527dadd9bb31d0854a00760`. Actual bounds: -16.200, 0.000, -16.200 to 16.200, 55.000, 18.800 m.

Shared canonical material graphs with metric UV repeats in extras.molenSurface; portable glTF PBR factors and vertex colors remain. Dark recesses/lantern panels retain local fallback materials. Shared references: `matgraph:molen.worldgen.material.stone_ashlar` (2.4 × 1.5 m), `matgraph:molen.worldgen.material.metal_painted` (2 × 2 m), `matgraph:molen.worldgen.material.stone_granite` (2 × 2 m). Model-native axes: {"up":"+Y","front":"+Z","origin":"Ground contact below the polygonal podium; +Y up; +Z is the modeled broad landing and entrance-facing elevation, directed northeast (about 59 degrees true); +X faces northwest. The offset staircase/lightning cylinder lies west-northwest of the lantern. The separate narrow northwest podium access is outside this single-landing reconstruction."}.

## Placement proposal

+Y up; +Z is the modeled broad landing and entrance-facing elevation, directed northeast (about 59 degrees true); +X faces northwest. The offset staircase/lightning cylinder lies on the west side of the lantern (OSM building:part way 255916059 maps it about 3.6 m west-southwest of the shaft centre). Other podium accesses are outside this single-landing reconstruction. Signed quadrant follows the OSM-mapped access steps (ways 255916056 and 255916058, bearings 56-65 degrees) and plaque directions, not a surveyed entrance azimuth. The square map envelope remains 12.7 m versus the published 11.75 m core; no XY stretch. Platform radius, parapet, minor openings, upper-stage allocation and fittings are photo-proportioned. Host terrain-contact Y=0 is a viewer convention, not the 57 m hill elevation or a surveyed tide/vertical datum. Excavated visitor annex, inscription edicule, other podium accesses, interiors and entire park are not included. Commercial imagery references were removed on 2026-12-15; the landing sign now rests on OSM-mapped steps (heading unchanged). Proposed anchor -8.406524144, 43.385941653 (longitude, latitude), heading 2.113013854843793 radians. Elevation policy: **terrain-contact**. This is a reviewable proposal, not a completed site-fit certification. Ground models require terrain contact; offshore models also require water-datum and base-height checks.

## Limitations and review

- Original exterior reconstruction from documented main dimensions and inspected references. Individual moldings, sections, weathering, openings and fittings are photo-proportioned estimates.
- No interior visitor route, surveyed collision model, operating navigation-light simulation or exact optical assembly is included. Lantern glazing is a restrained opaque PBR approximation.
- Shared material references use metric UVs with portable vertex-color PBR fallback. Maximum-fidelity, lit shared-surface and geographic fit reviews remain separate pending gates.
- Total55m includes the modeled platform and lightning spine; the allocation among upper tiers and the spine position is photo-estimated. Museum interior, adjacent service structures, terrain, historic excavations and exact lighting installations are omitted.

Near/far fixtures are in `spec.qaCameras`. Float32 finite geometry, triangle degeneracy and winding are checked by the generator. Current rendering, shared-material, maximum-fidelity and geographic review results are recorded in `qa.json` and the readiness ledger; source generation alone does not approve a model.

Regenerate with `node packages/worldgen/scripts/generate-lighthouse-models.mjs --ids=tower_of_hercules`; add `--check` for reproducibility. Editable component recipes are in `packages/worldgen/scripts/lighthouse-models.mjs`. The generator protects artist-edited master hashes and preserves import/capture/shared-capture/QA documents.
