# Lima Convention Center geometry review

The oblique views test the clear vertical shift from the recessed plaza through the staggered concrete blocks to the glazed hall. The upper steel braces are visible behind the glazing. The terrace and street views show different depths of public circulation.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 4,484 triangles. Byte-exact regeneration passed. `sha256:f3c2e96b2677b6ba906348747229182363a8a1fd76704ced4402ba438e0b3951`. |
| Imported model | Molen hash verification passed. `sha256:6164d6dac9b985e6f38a793aabfcc54ebf50cbd19e6ee4384c6001d14986bf2a`. |
| Skyline | 428 triangles. File hash and budget verified. `sha256:eabc494215310e78cbc380d4f41460559e86aa5c61d45b62a299635aa10b5be1`. |
| District | 2,788 triangles. File hash and budget verified. `sha256:a34f16d3523efb7708c58b3c984691d563604f17d72100436c5b31b9ceb662ea`. |
| Street | 4,484 triangles. File hash and budget verified. `sha256:acf68fcc4748c87a8b26dd9cc4e0dbaee1e87b81954b20a05b4c109e657fb983`. |
| Closeup | 4,484 triangles. File hash and budget verified. `sha256:acf68fcc4748c87a8b26dd9cc4e0dbaee1e87b81954b20a05b4c109e657fb983`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:6705967ab98fc0c4c398871504c1a9f7da903359b6cbd0d4715941c619f6cce1`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

OpenStreetMap way 151308528 and Wikidata Q18643986 identify the convention hall. IDOM places the entrance on its north end. The IMF venue plan shows Arqueología along that face and the Museo de la Nación opposite it. The draft entrance heading uses the approximate building-to-building axis away from the museum, about 71 degrees east of true north. Exact wall alignment and grade await native review.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
