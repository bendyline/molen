# Phillip and Patricia Frost Museum of Science geometry review

The oblique gallery views check the white sphere and the elevated aquarium against separate wings. The open-street and elevated views show the circulation gaps and raised platforms.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 6,176 triangles. Byte-exact regeneration passed. `sha256:c1def003a5da7c8dd62a3e5cea1a5e2435839602ef11eea17ba35b9f2e479e89`. |
| Imported model | Molen hash verification passed. `sha256:049b5a224c966de50519a4644ba94aae84a052c8c4df2bc2670dbdf25520f191`. |
| Skyline | 994 triangles. File hash and budget verified. `sha256:4c3f2f564af46afeba1e03716fbf0b6f5788d58ed6dff8ff81ffbdb2309f4b1d`. |
| District | 3,128 triangles. File hash and budget verified. `sha256:ea4461a99e27d6043e114720113e4e011fbb322401e3a23e39a1d916014695af`. |
| Street | 6,176 triangles. File hash and budget verified. `sha256:ae97ba4143f4e76582cb21db8a6583537e970d151cd60cf77514b63f4cf76657`. |
| Closeup | 6,176 triangles. File hash and budget verified. `sha256:ae97ba4143f4e76582cb21db8a6583537e970d151cd60cf77514b63f4cf76657`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:ada1216ce9adacf304ae6a77b2acf2827e6da61deea8fe9448323712eb8777d9`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

The downtown museum uses OSM W319426548. The current museum’s independent engineering record and city site plan locate it west and south of PAMM, with west and north wings bordering the open plaza. The placement uses a nominal south heading. Native geometry should resolve the individual wings and approach levels.

The retained raw Terrarium tile 15/9085/13953 gives 2.026 m at the anchor and about 1.848–3.972 m at three additional controls. This source-grid check is independent of the nominal podium. Browser materials, native footprint and actual grade remain pending.
