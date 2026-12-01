# Jorge Chávez Airport new passenger terminal geometry review

The aerial views check that the three passenger piers stay connected to the main hall. The curb view checks the edge of the lightweight roof, two levels of glass and the elevated passenger approach. The tiers retain the broad roof, T-shaped passenger concourse and boarding bridges.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 6,104 triangles. Byte-exact regeneration passed. `sha256:e278b287e6b1f50355766ca0d09a551711f0f428c1840add6be468f83792f727`. |
| Imported model | Molen hash verification passed. `sha256:da42ef0b2923d5698efce86578b57cbedc135c3ca686301ad5180241a0c13279`. |
| Skyline | 640 triangles. File hash and budget verified. `sha256:3b7bba8e8a9d35bf0ed32d04a7a0bf29068d32e065c1d843f04b5d5a7a3b6fdc`. |
| District | 3,012 triangles. File hash and budget verified. `sha256:c11aa97454032cf832e28e30c55e0f689a8fde244cdc3f043034ee744a24b82d`. |
| Street | 6,104 triangles. File hash and budget verified. `sha256:da87444a0dd7a6bc8770ae78144eb6529a52fc47ab91925a9224c2d5bd515d52`. |
| Closeup | 6,104 triangles. File hash and budget verified. `sha256:da87444a0dd7a6bc8770ae78144eb6529a52fc47ab91925a9224c2d5bd515d52`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:25ad9af84fd09a4fa15f603f77bce1d8249783ba1a9ac210d10c11064b651ffe`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

The Wikimedia Commons category for the 2025 new terminal supplies the building-specific point. The MTC runway thresholds in WGS84 give a southward axis of about 154.2 degrees true azimuth. The Senace site description and the March 2025 plan support using this approximate axis for the passenger-hall frontage. The two airport runways, the southern landside access and the three pier directions are site controls. Exact registration of the footprint and curb grade await native review.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
