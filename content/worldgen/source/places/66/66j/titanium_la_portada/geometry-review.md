# Titanium La Portada geometry review

The oblique views check that the oval curtain faces meet the tighter slab edges at every level. The street camera checks the tall lobby and columns. The elevated camera exposes the raised deck and its two marked discs.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 13,350 triangles. Byte-exact regeneration passed. `sha256:4bf8b85638e18bb170301e1bcae6ebed53cffcb3903f1686d4e064572b75254e`. |
| Imported model | Molen hash verification passed. `sha256:009309004ff9f22fb2e83cd57f2c11693a1839d0598f13df1a3720d4b4e9e051`. |
| Skyline | 892 triangles. File hash and budget verified. `sha256:12b1139ccf0df99d26606bce31c7906fee334e9522bc23778eaa38cc13d8646b`. |
| District | 3,986 triangles. File hash and budget verified. `sha256:eb1d0049545af409a55ad2d9fdc13923950c4a641feb06cc374dcea656c41c36`. |
| Street | 13,350 triangles. File hash and budget verified. `sha256:4e2dd208a3be7e7682c292829afb5e258307b2be07fbc96df2c28bef97a5461d`. |
| Closeup | 13,350 triangles. File hash and budget verified. `sha256:4e2dd208a3be7e7682c292829afb5e258307b2be07fbc96df2c28bef97a5461d`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:e3a44c790e701b9ea3e492895e5985e5f8e88d48837be90f02867d334bca89d7`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

Use the individually named office building W40519640. The similarly named W536754264 is surrounding site land use. The line between the two mapped rooftop features provides the draft body yaw. The La Portada de Vitacura transit stop confirms the street-facing side. Native review should check the oval footprint, glass orientation and ground contact.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
