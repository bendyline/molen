# Ghanta Ghar, Multan geometry review

Northbrook Tower rises over terracotta civic wings with arched upper arcades, deep cornices and small domed cupolas. The south facade and clock face address the roundabout. The distant view retains the clock, tower roof and end cupolas.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:d19f67a7fcfc94757171eb1b76f0e0287101b340088e2e51b8dbb5ed52b65b36`. Both final street-tier WebGL angles were inspected with 5 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 620 | `sha256:507ee88117c61db300f1ee4839022f38221080a7f5aa9ba81267cd564f7ce74f` |
| district | 1496 | `sha256:d5f6406d4cfdfc36690d96f9021aeb77fc515ded4faacf0d42db9919c554832a` |
| street | 2032 | `sha256:c63d1340cd7fc0a0e152617825f4bfacdcaeb3f50f25d2607569e0df54266e21` |
| closeup | 2032 | `sha256:c63d1340cd7fc0a0e152617825f4bfacdcaeb3f50f25d2607569e0df54266e21` |

Source `sha256:9c5627d59f8b676b6f9e8d22a2cbc3d3ce1a2a8dd0e5f3e1d3b7625144dbc3a3`. Runtime `sha256:6362e09fa6cb6529f36c1500c7e6b247355470c6d4d71943bf78141c8dab7b50`. Reproduce from the repository root with `node content/worldgen/source/places/tt/tt6/ghanta_ghar_multan/models/generate.mjs --check`.

Overall exterior dimensions and the rear elevation are medium-fi reconstructions.

The geographic placement remains a draft. OSM W1338579325 maps the named civic building. The national inventory records 30.198803 N, 71.467842 E and identifies the southern facade. Exact corner rotation, setback and public steps await native review. No retained map or terrain covered XYZ 15/22889/13498. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://mapcarta.com/W1338579325)
