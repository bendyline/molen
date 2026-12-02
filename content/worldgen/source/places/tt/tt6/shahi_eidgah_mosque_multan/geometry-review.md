# Shahi Eidgah Mosque geometry review

Seven domes crown the long Mughal prayer hall. A larger central dome and a deep arched entry stand above blue glazed bays, front steps and the first strip of the courtyard. All seven domes remain visible across the distance tiers.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:31968d33d4bd3724028304aa8aecaafb1b75b6368c5b631f7e2e3d939475f977`. Both final street-tier WebGL angles were inspected with 6 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 662 | `sha256:c24e65c1eefe73074995fd1d0b51684b2355cb9e57f6b37fd35d254de27ad853` |
| district | 3078 | `sha256:0692c5ee3cdbd7a590f00a2864ba09e6ebd63d4495f8d8131865b59454bf5edd` |
| street | 5918 | `sha256:59578ff4933f1b139bd8d489ed5d97b5cc37bd7254b5a3f70450dbf7b1130d67` |
| closeup | 5918 | `sha256:59578ff4933f1b139bd8d489ed5d97b5cc37bd7254b5a3f70450dbf7b1130d67` |

Source `sha256:fc8fca5cb663635901565f90c478ebfcf585cdb32314971b4f7b64b72d9cf610`. Runtime `sha256:29e58dcc137f3b4d913fd95cf84b97ed07298c4af574afd5fac213aa6e288f5e`. Reproduce from the repository root with `node content/worldgen/source/places/tt/tt6/shahi_eidgah_mosque_multan/models/generate.mjs --check`.

The reported prayer hall spans set scale. Dome heights and tile relief are exterior estimates. The full courtyard and its ancillary buildings are outside the model.

The geographic placement remains a draft. The national inventory supplies the feature coordinate, a 76 by 16 m prayer hall and east courtyard with slight cant. The published point may represent the precinct rather than the hall midpoint. Exact native offset, alignment and forecourt grade await review. No retained map or terrain covered XYZ 15/22890/13497. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://doam.gov.pk/public/sites/10369)
