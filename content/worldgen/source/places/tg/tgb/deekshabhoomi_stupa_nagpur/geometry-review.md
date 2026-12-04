# Deekshabhoomi Stupa geometry review

A pale circular memorial with a 120-foot pale dome, tiered drum and carved four-sided entrances. A small balustraded crown rises above the dome. I preserved the grounded torana approaches and simplified the distant dome and gateway profiles to meet the skyline budget.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:2c9c0cf40135ba7906b5f3ea97649b41aa9416a28bab7e4e1766a4db8ee159ae`. Both final street-tier WebGL angles were inspected with 3 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 700 | `sha256:f46c48b7159b3fd413e201cbfcf3d26994a92a354d9776c160120202c79bc030` |
| district | 3892 | `sha256:c00a475841274e814ed12afb88bbdcfb4555003140cc1d1f863c867b264b9c25` |
| street | 7876 | `sha256:b751004cf997276b672de98bf5b7c3c6fa7537a8a04479a80d4a5fb5c41920ed` |
| closeup | 7876 | `sha256:b751004cf997276b672de98bf5b7c3c6fa7537a8a04479a80d4a5fb5c41920ed` |

Source `sha256:5ae1e95eba90f27094228757e3f89570bf19696ae896a26de3e152641a1b42c0`. Runtime `sha256:7e96be38d1ada67ec171ee68717b0d8e42f04d84b30d7e53ec27da9c7eea4f8c`. Reproduce from the repository root with `node content/worldgen/source/places/tg/tgb/deekshabhoomi_stupa_nagpur/models/generate.mjs --check`.

Balcony, torana and drum dimensions follow visible proportions. The 120-foot span and nominal overall height come from published visitor accounts. The landscaped grounds and interior are outside the model.

The geographic placement remains a draft. The OSM monument node is the published stupa search point. Native quadrants, the occupied drum outline and the actual entrance headings still need a terrain-context tie. No retained map or terrain covered XYZ 15/23580/14415. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://mapcarta.com/N297521871)
