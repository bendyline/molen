# Taiwan terrain used for placement

Taiwan Ministry of the Interior, Department of Land Administration, 2016. 內政部20公尺網格數值地形模型資料. https://data.gov.tw/dataset/35430. Released under the Open Government Data License 1.0 for use in compliance with its terms. https://data.gov.tw/license

[Dataset](https://data.gov.tw/dataset/35430) · [Licence](https://data.gov.tw/license) · [Archive checksums](https://github.com/outdoorsafetylab/moidemd/blob/master/scripts/cut-moi2016.sh)

政府資料開放授權條款-第1版 (Open Government Data License, version 1.0). Retrieved 2026-12-23.

Transform the mapped centre into the original WGS84 transverse Mercator frame at 121° E. Use the median of positive 20 m samples within 40 m. The original archive uses zero at sea. Convert the terrain estimate to a local preview height without claiming a surveyed vertical datum. The 11 positive samples around this building have a median height of 3 m.

P2 has seven readings of 3 m and four of 2 m. P3 has six readings of 2 m, three of 3 m and one of 1 m. Use the lower median of 2 m for a continuous quay. At the water edge taper from 2 m to sea level across one grid column (about 5.83 m). The original grid does not resolve the edge or the closed loading heights. The origin is 2 m at P2 and 1.75 m at P3 to accommodate the lower waterfront. The nominal floor sits 0.25 m above each origin.

## Horizontal controls and finish

[OpenStreetMap way 203315632 v4](https://www.openstreetmap.org/way/203315632/history/4) by OpenStreetMap contributors, [ODbL 1.0](https://www.openstreetmap.org/copyright). Read the retained coordinates on 2026-12-23 for the four corners and ridge heading.

[DSCF3478](https://www.flickr.com/photos/137596559@N07/53500205916/) by 玄 史生, CC0. Reviewed the original on 2026-12-23. The C5 warehouse has a pitched dark roof, light walls, blue-gray panels and hard surfacing beside the openings. Use those as local family characteristics. The two metres beside the long walls and three metres beyond the gables are estimated loading aprons. The view does not show this building directly.

[Protomaps 2026-12-17](https://build.protomaps.com/20261217.pmtiles) from OpenStreetMap contributors under [ODbL 1.0](https://github.com/protomaps/basemaps/blob/main/LICENSE_DATA.md). Checked 2026-12-23 for the building duplicates, adjacent blocks and harbour edge.

[Mapzen terrain](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) from open elevation data under the listed provider terms. Checked 2026-12-23 for the Economy and High terrain. Tile URLs and checksums are in the placement report.

## Verified source files

- [dem_20m.7z.001](https://raw.githubusercontent.com/alpha-rudy/taiwan-contour/96ac79a8f5844863cf8c21413ab1c3cbaa6a3119/moi-2016/dem_20m.7z.001) SHA-256 `ebb73f12c66b3e9d071b7f5a8ad5449867a1537c3f05c01c205e1ef1a135d38c`
- [dem_20m.7z.002](https://raw.githubusercontent.com/alpha-rudy/taiwan-contour/96ac79a8f5844863cf8c21413ab1c3cbaa6a3119/moi-2016/dem_20m.7z.002) SHA-256 `519ab35f16d9f5efac8a06f7a1a93eb38d0e3dc5b201689b529032b5ddfc2b13`
- Raster `sha256:8dba195ee10138028b39c433e8cabcb1ff442ab27b615deb7fff4eb295462ade`
- World file `sha256:cac81de333ffbc49ed879f0aadb885ee606511a2a05ff788bf7c0f087965e30e`
