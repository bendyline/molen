# Harbin Flood Control Victory Memorial Tower geometry review

Reviewed on 2026-12-01 from three exterior angles and at all four runtime detail levels. Ground, river and plaza views show the memorial shaft, granite flood-mark plinth, semicircular colonnade and stylized bronze group. The district and close views keep twenty columns; the skyline reduces the count while preserving the arc.

Published 22.5 m tower, 7 m outer colonnade, 20 columns. Plinth shape, relief bands, arc radius and statue proportions are modeled from exterior views.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 866 | 1000 | 1 |
| district | 2346 | 4000 | 4 |
| street | 5998 | 16000 | 4 |
| closeup | 5998 | 64000 | 4 |

Source generation reproduced the same bytes under `--check`. Asset import, four detail level hashes and scene validation passed. District, street and closeup preserve the source shared-surface bindings. The local geometry views show the model colors. The shared material appearance at the site remains part of live review. Source sha256:fcaa766e6dc39b28f0bd72f9257ab3d5daf3bba504a2acfcd9dd8577b9ee7d24. Runtime sha256:576e716516c63e1f2701d19cd9a8a939604d65a56ff2439adbebeb1c4d2735a0. Preview sha256:76dd03f2c8eb93ecc4a49cc552d3bdb6531ac044ffa3a22d1df1cea508f379dd. Geometry review sheet sha256:3caebc6b5ae56d6162cabcf319612d21c417eff7de20dd36f83dad2f1a00a326.

The monument node sits at the foot of Central Street on the south bank of the Songhua River. The model covers the pedestal, the shaft and memorial colonnade; adjacent park paths and modern detached fountain fixtures remain separate. Keep the registered placement in draft pending orientation, ground contact, footprint and overlap review in World Explorer. [Map feature](https://mapcarta.com/N3455170924)
