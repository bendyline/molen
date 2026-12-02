# Design Museum Holon geometry review

Six rust-colored ribbons sweep around two offset gallery buildings, widening and dipping above an open courtyard. The pale plinth and entrance slot leave room to read the curves from ground level. The six ribbons retain distinct curves at every detail level.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:bbf28303b868a7c89b9168b5b0a6e8dfaf02f9c3eac972c3cca69e28a1a3d858`. Both final street-tier WebGL angles were inspected with 4 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 952 | `sha256:6ecb4f2b20bbe156536f9a2cf0096f4cc47cff33143c8cdabd117cb84c6a7159` |
| district | 2152 | `sha256:d458489ea477b499406736fa8b32def1de2ef47c5a3c0e3029b73a9f5acb8d1e` |
| street | 3304 | `sha256:fbd5d8fe808b64a429d159138d8c479da05fe8509387d3942863f0d96d1275f2` |
| closeup | 3304 | `sha256:fbd5d8fe808b64a429d159138d8c479da05fe8509387d3942863f0d96d1275f2` |

Source `sha256:1846b50da311984dc654c8faa81687060fdc0df58eecd3985de6a3d303c82a40`. Runtime `sha256:4686ff158960de6871bc40209a214081cb214d384ca6a8b2abd0abf4c8495e96`. Reproduce from the repository root with `node content/worldgen/source/places/sv/sv8/design_museum_holon/models/generate.mjs --check`.

The gallery spans, ribbon paths, and local grades are medium-fi estimates.

The geographic placement remains a draft. OSM W861124596 maps the museum building. The museum documents approach from the Mediatheque parking lot. Its exact frontage and courtyard-to-map alignment remain provisional. No retained map or terrain covered XYZ 15/19549/13305. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://mapcarta.com/W861124596)
