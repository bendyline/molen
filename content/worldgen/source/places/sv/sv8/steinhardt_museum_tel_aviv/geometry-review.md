# Steinhardt Museum of Natural History geometry review

A projecting warm timber chest overlaps a pale stone base and a taller set-back glazed gallery. The curved timber haunches and roof terrace distinguish the museum from the neighboring university buildings. The timber chest projects from the glazed block with simplified plank courses at a distance.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:c30eb90129c5df68e36d106a630e16b2f1918d5179de6433cb5fa936c900f978`. Both final street-tier WebGL angles were inspected with 5 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 276 | `sha256:9bb0f49c6fb979ef6570f1c0f4676380aea88893276a2c347797a833897cfe67` |
| district | 972 | `sha256:9849c4abec01700aa3d904a2ec074bec3358cb4d0c9c59b179a0df0c09e1851e` |
| street | 1452 | `sha256:14a13d86b00413a91bd52e9334247979b6ed37d82226a6cdbf4309341bad8016` |
| closeup | 1452 | `sha256:14a13d86b00413a91bd52e9334247979b6ed37d82226a6cdbf4309341bad8016` |

Source `sha256:0b8a2cfcc9e16aa79a5e32801f0b99e748dbafa86e9b3bfa21e80ce3d181a024`. Runtime `sha256:8059d82eb54a631a731723c7ab9ef4ec1f864ed87ef1b94b365c7722b55be6e0`. Reproduce from the repository root with `node content/worldgen/source/places/sv/sv8/steinhardt_museum_tel_aviv/models/generate.mjs --check`.

The exterior spans and terrace offset are medium-fi estimates. The botanical garden is outside the authored geometry.

The geographic placement remains a draft. Named building way W90167443 matches Tel Aviv University’s museum opposite its campus. The Klausner Street approach sets the draft west heading. The exact footprint orientation and garden-side levels remain pending. No retained map or terrain covered XYZ 15/19552/13294. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://mapcarta.com/W90167443)
