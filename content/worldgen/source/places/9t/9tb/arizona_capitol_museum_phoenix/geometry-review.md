# Arizona Capitol Museum geometry review

The model represents the original 1901 rotunda building. The 1899 territorial report records the original 184 × 84 ft building, east-facing entrance, 76 ft dome and 16 ft figure. The reference views show the long granite plinth, recessed upper-story portico and low copper dome. The mesh keeps the present copper roof and uses simplified Ionic details, relief and Winged Victory. [Arizona State Capitol museum collection](https://azmemory.azlibrary.gov/nodes/view/225) · [Historic American Buildings Survey](https://www.loc.gov/pictures/item/az0207/)

| File | Triangles | SHA-256 |
| --- | ---: | --- |
| Source master | 7,369 | `sha256:5a32f48ddcefe4dc6ca45801ac19fc6387ae2955d07b4fc27f4c891ba093812c` |
| Imported master | 7,369 | `sha256:bcc7603d548a55714e51599351778d9a8593e6762731e3e3225588a272d7e228` |
| Skyline | 939 | `sha256:a2c912c7982d5131a007d91f86eeb8d20d2e7e2c4567aa5814712a23af14a2be` |
| District | 1,639 | `sha256:38bbd52311bff5c1c2c7159951bc836cee5611407cbf43de3f6d274041cd01ba` |
| Street | 7,369 | `sha256:b259d02ab459be52bfd7cf31fc133a42e6cee1942a8a8ca017bf7ddc0b55fb42` |
| Closeup | 7,369 | `sha256:b259d02ab459be52bfd7cf31fc133a42e6cee1942a8a8ca017bf7ddc0b55fb42` |

Two deterministic LOD builds produced identical hashes. The portable scene validated and ran for 30 headless ticks. The geometry review covered east front at `[47,28,66]`, mall at `[3,4.5,65]`, rear at `[-49,32,-62]` and roof at `[25,78,29]`. Each of the four runtime tiers was inspected from the front. The skyline keeps the dome, portico and figure silhouette. The district and street views preserve the column rhythm and the stepped masonry bands.

The Molen material renderer showed both sides of the street tier. Texture sources bound for metal_bronze_cast, metal_copper, metal_painted, metal_standing_seam, stone_granite, stone_limestone. Front capture `sha256:fb75518074eb25fcf216f82a8c58dee1b426e33d9da494192efb31b6782bfc4a`, rear capture `sha256:a63b4fdcf21b0812d5a22ae5a53a545e846516086956063f4d4278832f263b16`. [Preview](preview.png) `sha256:14871aedd92fe3e3f8f41b6d79b078181e98993174429c206f8a09e946a01906`.

The draft is anchored to the historic museum building at `[-112.097094,33.448099]` and faces the east mall on a +π/2 Y rotation. The later west wings and legislative chambers remain separate site context. The named point and historical footprint dimensions give a placement for trial. Current surveyed footprint, native terrain contact and overlap with adjacent wings are still pending. [USGS GNIS museum location](https://www.topoquest.com/place/arizona/building/arizona-state-library-capitol-museum/2669493)
