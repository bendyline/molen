# Banaras Railway Station Second Entry geometry review

The modern second-entry building has a warm red-brown frontage and pale columns around broad glazing. A curved concourse roof rises behind the entry and its quieter side structures. The entrance apron extends to authored ground grade.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:28b62c8209227822ecaba7c209482d8165ea96b20c0f452ccf738de07cda2cd5`. Both final street-tier WebGL angles were inspected with 5 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 474 | `sha256:3750f16667b2e3002b2822c509afd19231d65e9aa39fcb9109f7e5866ffea473` |
| district | 1638 | `sha256:adbb62eb7f9abe613e979a7eca0e6d9dc8b6c596a14ea35f1e8e461bc5bf05d6` |
| street | 2626 | `sha256:464e5ca41c92741bb1adaa15de1af583a98622c50077ed8b490a0bd056e441ab` |
| closeup | 2626 | `sha256:464e5ca41c92741bb1adaa15de1af583a98622c50077ed8b490a0bd056e441ab` |

Source `sha256:ac7907435ab102304ea1f64bb023b2761aff1f52b6fa1a1af02e37e4160e6d74`. Runtime `sha256:051f6402e7cd01f52d9131e9c9b86e7661c7821a80a22945b3ad4e2072b101bc`. Reproduce from the repository root with `node content/worldgen/source/places/tu/tu7/banaras_railway_station_second_entry/models/generate.mjs --check`.

Only the renewed second-entry building and a short approach apron are included. The original entry, development extensions and tracks are outside the model. Height and footprint are photo-informed estimates.

The geographic placement remains a draft. The published Banaras station point locates the rail complex, distinct from Varanasi Junction. Official railway documentation identifies a second entry at platform eight. Confirm that entry’s separate outline, facing and track clearance in native context. No retained map or terrain covered XYZ 15/23936/14003. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://en.wikipedia.org/wiki/Banaras_railway_station)
