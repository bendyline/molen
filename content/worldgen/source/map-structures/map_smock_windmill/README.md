# Traditional gallery smock windmill

![Lit Molen preview](preview.png)

Octagonal brick base, lapped timber smock, accessible gallery and interior stairs, four canvas common sails, and a working gear train and millstone.

The mill is an original generic Kent-style design. Historic sources inform its construction and appearance. Meter-scale dimensions and gear counts are representative estimates.

A 40-second demonstration turns the sails on a 10-degree shaft and yaws the cap through about 15 degrees. Coupled gearing turns the upright shaft and millstone.

The model sources are in `packages/worldgen/scripts/map-smock-windmill-operating.mjs`. The `Operating` clip ships at all four detail levels. The closeup master has 23,280 triangles, 8 material groups and SHA-256 `sha256:6e17d42cf8b9449fe68d4a4d26872a1ee07baee0ed9687ebbb292c45827b63a6`.

## References

See [reference observations](reference-observations.json) for the sources, licenses and the model decisions each supports.

## Rebuild

`node packages/worldgen/scripts/generate-map-structures.mjs --ids=map_smock_windmill` rebuilds the source. Run the same command with `--check` to prove reproducibility, then import and build the same ID through the normal structure commands.

## Scope

The operating cycle illustrates one generic milling arrangement. The site of a mapped instance supplies its terrain and heading. An independently modeled and identified mill takes precedence.

The two nearest details include the floors, stairs and rotating machinery. Digital walking uses stationary surfaces and stair collision ramps. Mechanical loads, grain handling and the movement of the air are outside the model.
