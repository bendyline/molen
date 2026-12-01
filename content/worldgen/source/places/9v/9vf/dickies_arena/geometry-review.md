# Dickies Arena geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The entry and elevated views check the broad vaulted roof, arched glazed entrances and stepped masonry details.

The venue technical guide identifies a 430 × 310 ft arena with free-span roof. The architect documents the Art Deco masonry and curved roof. Roof height and exterior wing proportions are approximate from elevations.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 756 | 1000 | 1 |
| district | 2960 | 4000 | 5 |
| street | 5424 | 16000 | 5 |
| closeup | 5424 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:36596f8b0d2bf38db5aa0ed9c7c7fe77bfd9985e0ddf7e24f7f5069dcdaed4ef. Canonical runtime sha256:b83a322c74794338cdddbb749f74da18cd85818ee0f2dc20af4cde4383aa4725.

The named Fort Worth arena polygon and 1911 Montgomery Street municipal address identify this 2019 venue. The north entry and east plaza are documented by the architectural photo survey. The adjacent Will Rogers Memorial Center is a distinct complex. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/W878763596)
