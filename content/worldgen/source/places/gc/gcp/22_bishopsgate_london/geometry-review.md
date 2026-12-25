# 22 Bishopsgate geometry review

This review of 2026-12-01 describes an older model. The tower was rebuilt with its mapped steps on 2026-12-24; the current evidence is in [open-review.md](reference-rights/open-review.md) and `qa.json`.

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The full model and elevated views check the long faceted envelope, uneven setbacks and flat crown. The entry angle reviews the northwestern street frontage.

PLP documents a 23-sided built form at approximately 278 m. CTBUH measures 278.2 m architectural height and 62 floors. Lease plans and project documentation support a broad inboard crown and asymmetric glazing facets.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 870 | 1000 | 1 |
| district | 3380 | 4000 | 4 |
| street | 12392 | 16000 | 4 |
| closeup | 12392 | 64000 | 4 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:d053536f1edd2b8abcbfad75defd2f1958fd134eddf4f3c0b82a40aea1e050f6. Canonical runtime sha256:28092a0be876330274a5c4fda7641ca454d7959cbb2322a1f172fb6e86245dd2.

Named OSM way matches the Cannon Street standard basemap extract and its 278 m building. The Bishopsgate alignment and City of London public-realm plan give the side of the main entrance. The lower outline uses the cached geographic geometry; skyline changes interpret the upper crown from architect references. The source bundle includes signed map controls and coarse terrain readings. Native aerial and orbit views confirm the targeted footprint replacement and the 3.2 m footing below sampled grade. See [native placement review](native-placement-review.json). [Map feature](https://mapcarta.com/W717332347)
