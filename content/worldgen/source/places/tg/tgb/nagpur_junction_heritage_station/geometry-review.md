# Nagpur Junction Heritage Station geometry review

The two-storey west headhouse is a warm, long station in red sandstone, with repeated Roman arches, cream arch bands and a raised crest above the broad entrance canopy. I extended the platform veranda columns to authored grade and verified the rebuilt rear view.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:205a18ada252918e39e51b314631484c02b7955e2656985c5ca5b29610ebfdca`. Both final street-tier WebGL angles were inspected with 4 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 918 | `sha256:356bc6b14c485b512879c2d6c6abe800489ec1a0558510990067260fe695e0e7` |
| district | 2928 | `sha256:59c45627a8f62c0f5a331c594f41dd4208a8a50cc2c7a0fc736f329dce86def5` |
| street | 3848 | `sha256:a8269cf1b6f64b66252e750d8d67e233ec113603228033092b5df0deda0e403e` |
| closeup | 3848 | `sha256:a8269cf1b6f64b66252e750d8d67e233ec113603228033092b5df0deda0e403e` |

Source `sha256:872e0a6d3c5eb4fbaf60891f3bc6feb0d615f6c918246a95129ad7703eec418e`. Runtime `sha256:e117db81a8084f5bac32ecd8ba0d768459306bedbfb5b25216e401d799166eae`. Reproduce from the repository root with `node content/worldgen/source/places/tg/tgb/nagpur_junction_heritage_station/models/generate.mjs --check`.

The model is the 1925 station headhouse exterior. Adjacent extensions, tracks, metro and ongoing forecourt redevelopment are outside the asset. Dimensions follow historical and contemporary photos.

The geographic placement remains a draft. The heritage inventory gives the coordinates of the older west headhouse. The general OSM station node 13360738966 is about 15 m away and does not establish an occupied outline. The detailed footprint, street threshold and active rail clearance remain pending. No retained map or terrain covered XYZ 15/23582/14413. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://www.indianrailwaysresult.in/railwayboard/uploads/directorate/Heritage/Indian%20Railways%20Heritage%20Listing-%20Booklet%20by%20INTACH.pdf#page=22)
