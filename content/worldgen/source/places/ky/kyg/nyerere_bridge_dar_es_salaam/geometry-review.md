# Mwalimu Nyerere Bridge geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The approach and side views check two pale centerline pylons, the single plane of stays and balanced elevated approach spans.

Government and bridge builder document a 680 m bridge, 32 m deck and 200 m central span. Contractor gives the central span sequence 40 + 60 + 200 + 60 + 40 m and single central stay plane. The two 140 m approach envelopes and tower elevations remain approximate.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 516 | 1000 | 1 |
| district | 1820 | 4000 | 3 |
| street | 3876 | 16000 | 3 |
| closeup | 3876 | 64000 | 3 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:5831c454fe1a854d6070730d9c454d85cff12449976746e1ea0624b57d583374. Canonical runtime sha256:1de871bca067b7b37ce195fc6408ab863684a6c652e9082cb792a5288daa6343.

The named crossing way identifies the Kurasini–Vijibweni structure. NSSF documents the Kurasini and Kigamboni approach sequence. The current near-east draft axis follows that published sequence and a geotagged view from the Kigamboni approach. Confirm pier centers, heading and both abutments against native linework before enabling replacement. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/W531717143)
