# Three-blade utility wind turbine

![Lit Molen preview](preview.png)

Tapered steel tower, yawing nacelle, original cambered blade stations and an articulated representative three-stage drivetrain inside the shell.

The NREL 5 MW reference fixes the 90 m hub, nominal 126 m rotor, 87.6 m tower, 5-degree shaft tilt and 2.5-degree precone. The station planform comes from the open OpenFAST numerical reference.

Six turns at 12.1 rpm close the approximately 29.75-second demonstration loop. The nacelle yaws through a small illustrative range and the gearbox produces a 97:1 high-speed shaft step-up.

The model sources are in `packages/worldgen/scripts/map-wind-turbine-operating.mjs`. The `Operating` clip ships at all four detail levels. The closeup master has 24,400 triangles, 4 material groups and SHA-256 `sha256:d8375efc487cabe01390b9607ea1ddb4bac9726c4856769f842021d41a393917`.

## References

See [reference observations](reference-observations.json) for the sources, licenses and the model decisions each supports.

## Rebuild

`node packages/worldgen/scripts/generate-map-structures.mjs --ids=map_wind_turbine` rebuilds the source. Run the same command with `--check` to prove reproducibility, then import and build the same ID through the normal structure commands.

## Scope

The blade section coordinates use an original cambered fit to published numerical dimensions and scalar thicknesses. The nacelle and internal equipment are representative engineering geometry.

Walking collision uses the fixed tower, foundation and service steps. The rotor clearance checks sample the articulated digital geometry. The operating clip represents rigid motion without aerodynamic loads or a live wind controller.
