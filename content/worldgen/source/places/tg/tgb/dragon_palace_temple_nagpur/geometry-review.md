# Dragon Palace Temple geometry review

The white prayer hall rises behind its everyday courtyard on twin stairways. A broad triangular gable and a balcony on pale columns frame blue-gray glazing and warm gold finials.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:80cf2ec0bc5715370e1c850fb0c67e8aad4daa92b0008df03df5522b12509dbc`. Both final street-tier WebGL angles were inspected with 4 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 655 | `sha256:e6767b983387e3ebd837a5f44c2e1e6dc65f6f6d2e7318e9052f2c1428b5b82a` |
| district | 1955 | `sha256:fa0dfe1dd99937536e107c270c6205fa55c0f5dbc36311041ebecd088e549f44` |
| street | 2051 | `sha256:452293840497f5e3387334e014079b956d5b223c34840f98046915b4fc752b10` |
| closeup | 2051 | `sha256:452293840497f5e3387334e014079b956d5b223c34840f98046915b4fc752b10` |

Source `sha256:5a0a8441e5bbc54b3961c6646828c54d18d68a89a68a0469f5f323b146815172`. Runtime `sha256:824529dfb8abd75c9f5ed8c654d6da9efc0ae2b74bdb5823aceac9a5dbfd0da4`. Reproduce from the repository root with `node content/worldgen/source/places/tg/tgb/dragon_palace_temple_nagpur/models/generate.mjs --check`.

The main white hall and stairways are recreated from exterior references. The plaza garden, meditation center, outdoor decorations and interior are outside the model.

The geographic placement remains a draft. OSM W392786028 labels the temple grounds. Its map center is about 68 m southeast of the independently published temple subject position used for this draft. Confirm the hall outline, approach bearing and landing grade in native context. No retained map or terrain covered XYZ 15/23593/14407. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://commons.wikimedia.org/wiki/Category:Dragon_Palace_Temple)
