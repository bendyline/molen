# Xi’an Olympic Sports Center Main Stadium geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. Overhead and side views check 28 individually shaped petals and terraced access. The open oval contains an athletics track and grandstand consistent with the National Games venue.

CSCEC reports 28 roof panels in seven variants with 10 m roof height variation, 334 m exterior outline and 58.3 m height. The city documents the 60,000-seat pomegranate-inspired main venue. Seat and concourse interiors are simplified.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 856 | 1000 | 1 |
| district | 3816 | 4000 | 6 |
| street | 15530 | 16000 | 6 |
| closeup | 15530 | 64000 | 6 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:d7320034389849165445224b42d1ced23109c29683135fc707b2c880539584a5. Canonical runtime sha256:594bf45b6c0633f35293edf918546673302c8f0f6dbb7c6a9d419bea4b40c4ba.

The named stadium way matches the main outdoor National Games stadium. The separately mapped sports hall about 270 m west (way/753549036) and neighboring aquatics building are distinct. Site and model are separate from the Fengdong football center across Xi’an. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/W979831217)
