# Vantelin Dome Nagoya geometry review

The aerial views check the silver triangular roof meeting the outer dome skirt, with a distinctly glazed center. The low approach camera confirms the raised slab and horizontal concourse banding. The most distant tier retains the full ring and central rooflight.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 4,044 triangles. Byte-exact regeneration passed. `sha256:a49b23c378cbc813207627aef1d2269187d395b98869a819f1f86324c2f5f0a1`. |
| Imported model | Molen hash verification passed. `sha256:5e01d71728e920ac8e8de699894674f4840ebcef22ae809152dc3e44b4629d6b`. |
| Skyline | 800 triangles. File hash and budget verified. `sha256:31ccda607774df5e54e9ab61bc0797f0eb5050f665032d37e4581c0d1325ca66`. |
| District | 2,280 triangles. File hash and budget verified. `sha256:e30b9db382811fa56a6b7e49694d7848ee4f078040da408114ad111f123ea439`. |
| Street | 4,044 triangles. File hash and budget verified. `sha256:826d57855c33cc0e68ee8fe25e74b446fdab1753c48482d45f6155729ce3348c`. |
| Closeup | 4,044 triangles. File hash and budget verified. `sha256:826d57855c33cc0e68ee8fe25e74b446fdab1753c48482d45f6155729ce3348c`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:2dd569d26da628738fd915569e52dddd0e92359620d38c4206e9a62d858f1a47`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

OSM W48179162 and Wikidata Q929524 identify the stadium building itself. The public access map links the raised deck to transit through the northwest approach, and mapped Aeon Mall lies west-northwest of the stadium center. The draft uses that bearing for the representative deck stair. Verify the exact gate alignment and grade at native review.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
