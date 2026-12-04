# Azrieli Sarona Tower geometry review

Two overlapping glazed volumes turn as they rise above a low retail podium. Regular silvery facade courses clarify the twist against the cooler blue-gray glazing. Both twisting volumes retain their changing floor plates at every tier.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:ce875562915edda2264ed3e5fcbe4743dc1c9cca768d1a1e639b27d542bf1dc9`. Both final street-tier WebGL angles were inspected with 5 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 348 | `sha256:ad637057de12c72f168723dca3fdc9c4d9ed52f5e4bff8784f745c10b3943ba5` |
| district | 1744 | `sha256:a08cc6589e1e16ca21aff7792c83df817a1d219c9fe4db6bfb5e3de66f65194f` |
| street | 6144 | `sha256:58a5b4317bb3db62f436fc7d7b7f0bc448e3337b65c6b38dcd931a212a2f8450` |
| closeup | 6144 | `sha256:58a5b4317bb3db62f436fc7d7b7f0bc448e3337b65c6b38dcd931a212a2f8450` |

Source `sha256:7d411fffba6c32ad074f6fdfa552821ad3d84cc455e01aba369d86a04de5257e`. Runtime `sha256:2903a5d4abefd7ca9a3cdf2f96c5f01afc8897aee7c18e4ed0195de7244b54e2`. Reproduce from the repository root with `node content/worldgen/source/places/sv/sv8/azrieli_sarona_tower_tel_aviv/models/generate.mjs --check`.

Model height follows the USGBC project profile. Floor plate dimensions, twist angles and street frontage are medium-fi estimates. The older Azrieli Center complex is separate.

The geographic placement remains a draft. OSM W509799257 maps the named Sarona high-rise, which is a separate development from Azrieli Center. The operator’s Begin Road address identifies the draft street edge. Exact podium alignment and tower-to-podium offset remain pending. No retained map or terrain covered XYZ 15/19550/13299. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://mapcarta.com/W509799257)
