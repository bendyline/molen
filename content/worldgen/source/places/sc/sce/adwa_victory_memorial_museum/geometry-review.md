# Adwa Victory Memorial Museum geometry review

The oblique views test the relationship of the round wing and sloped entry eave. The street camera tests the red posts, stepped forecourt and glazing behind them. Tiered exterior panels remain visible in midrange views.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 3,368 triangles. Byte-exact regeneration passed. `sha256:502572d1cfad1b8cbaffa988eda03baf708112478c9f9fac2980fbfd04356355`. |
| Imported model | Molen hash verification passed. `sha256:07495fa61e553a2c0d40f8583fb4d190986d431a2c5e05aa8ec2cd58703e50a6`. |
| Skyline | 696 triangles. File hash and budget verified. `sha256:41fbdaf51d1bc34f9eb796a4702a7a02ac2c1b1818192c0e909e0903f54a3e45`. |
| District | 1,632 triangles. File hash and budget verified. `sha256:6c30b2164df788a5f456bf7341d4b3dd8dfc8173cacbb7605df02109d75d451b`. |
| Street | 3,368 triangles. File hash and budget verified. `sha256:1769ab152115d087e32ba3a2b24800876266b9dd584b3bc4e39db2fa2e4845ca`. |
| Closeup | 3,368 triangles. File hash and budget verified. `sha256:1769ab152115d087e32ba3a2b24800876266b9dd584b3bc4e39db2fa2e4845ca`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:a0b29c82d2fb908bf1f4f110006b43286ef7eed14389431edaea08be68edc94c`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

The published Adwa 00KM museum point is from Wikidata Q127326754. The municipal and architect accounts place the project on Churchill Avenue across from City Hall and near Menelik II Square. The draft heading uses the approximate bearing to the mapped municipal building. The exact footprint and photographed red portico angle are unresolved. Cross-check the point against the civic forecourt and nearby street context before activation.

The Terrarium tile yields 2457.13 m at the provisional coordinate. This reading applies to the draft point. Exact parcel identity, grade contacts and native review remain open.

Commercial imagery references were removed on 2026-12-15. The plan, anchor and heading were re-derived from OSM relation 20780702; the counts, hashes and preview above record the earlier layout.
