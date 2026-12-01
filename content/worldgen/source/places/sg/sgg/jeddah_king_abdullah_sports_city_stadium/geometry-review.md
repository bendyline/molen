# King Abdullah Sports City main stadium geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The views check the golden faceted openwork, continuous pale roof rim and stadium bowl wrapped around the marked football pitch.

The FIFA bid records the 105 × 68 m playing field and published orientation. Arup documents the layered openwork material and 60,000 seats. Outer ellipses and steel roof rise are approximated from architect and contractor photos.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 284 | 1000 | 1 |
| district | 2782 | 4000 | 6 |
| street | 8632 | 16000 | 6 |
| closeup | 8632 | 64000 | 6 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:f6a5dda6413441faf9019c13a437b504fac45be95e01fc62e66f80ad466b52dd. Canonical runtime sha256:bd7873e991b694d700ce4cc132b1df55f1f6e23c4a4994352d8d43b597b2c177.

The main stadium's published center is 105 m southeast of OSM way/504162355's sports-campus label. The sports campus polygon and separate training hall remain independent. The FIFA bid book publishes −40° stadium orientation, equivalent to bearings 320° and 140° at opposite ends. The draft selects 140° for local +Z. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://en.wikipedia.org/wiki/King_Abdullah_Sports_City_Stadium)
