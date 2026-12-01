# Nanjing South Railway Station geometry review

Inspected the full terminal, north approach, clerestory and continuous two-tier eaves, opposite aerial roof and platform sheds, plus both reduced views. The glazed bays, bronze fascia, support rhythm and broad roofs read at their intended distances. Rail approaches and the exact North Square and South Square grades remain pending. The views were rendered with CPU triangle depth, vertex colors and embedded material factors. Packed shared surfaces and native Earth placement await browser review.

| Model or evidence | Review result |
| --- | --- |
| Master | 4,496 triangles. Model extents 450.00 × 60.13 × 417.00 m in X × Y × Z. Deterministic rebuild verified SHA-256 `d0729404ca87d1617341bf787575485ec700922d88bca1715d08382bc72a87f8`. |
| Imported model | CLI import and file hash verification passed. SHA-256 `1c7de93746ff85d1a4333aaca9cec72c144e9fbde753afc28c0e4e4e22031673`. |
| Authored skyline and district | 884 and 3,616 triangles. Both passed geometry validation and visual inspection. |
| Street and closeup | Street has 4,496 triangles at 7 draws. SHA-256 `e529ecb1a47283847c855fb873c729660c370ab81be550a30fc857a960413612`. Closeup has 4,496 triangles at 7 draws. SHA-256 `e529ecb1a47283847c855fb873c729660c370ab81be550a30fc857a960413612`. |
| Portable scene | Bundle and scene validation passed. Preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior CPU view. SHA-256 `b9f68dd722d63b3a71db73c78fbfcf0d7d12144d9a87484addc49016add0acbf`. |

Anchor uses the OpenStreetMap train-station building, way 121887178. +Z is aimed northwest toward the separately mapped North Square. The proposed heading is approximate. The exact station terrain tile 15/27196/13310 is absent from local cache. Main roof geometry, solar array density and the terminal platform and street elevations await native map and viewer review.
