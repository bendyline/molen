# Taiwan terrain used for placement

Taiwan Ministry of the Interior, Department of Land Administration, 2016. 內政部20公尺網格數值地形模型資料. https://data.gov.tw/dataset/35430. Released under the Open Government Data License 1.0 for use in compliance with its terms. https://data.gov.tw/license

[Dataset](https://data.gov.tw/dataset/35430) · [Licence](https://data.gov.tw/license) · [Archive checksums](https://github.com/outdoorsafetylab/moidemd/blob/master/scripts/cut-moi2016.sh)

政府資料開放授權條款-第1版 (Open Government Data License, version 1.0). Retrieved 2026-12-23.

Transform the mapped centre into the original WGS84 transverse Mercator frame at 121° E. Use the median of positive 20 m samples within 40 m. The original archive uses zero at sea. Convert the terrain estimate to a local preview height without claiming a surveyed vertical datum. The 13 positive samples around this building have a median height of 3 m.

Nine samples give 3 m and four give 2 m. Interpolate from 2 m toward the nominal 3 m yard over 36 m along the warehouse axis, starting 115 m along the local Dayong C4 frame. Ease back to 2 m on the inland edge. These transitions are estimates between grid cells. Place the model origin 0.10 m below 3 m to accommodate the lower verge in Economy. This is a terrain fit for a closed exterior.

## Verified source files

- [dem_20m.7z.001](https://raw.githubusercontent.com/alpha-rudy/taiwan-contour/96ac79a8f5844863cf8c21413ab1c3cbaa6a3119/moi-2016/dem_20m.7z.001) SHA-256 `ebb73f12c66b3e9d071b7f5a8ad5449867a1537c3f05c01c205e1ef1a135d38c`
- [dem_20m.7z.002](https://raw.githubusercontent.com/alpha-rudy/taiwan-contour/96ac79a8f5844863cf8c21413ab1c3cbaa6a3119/moi-2016/dem_20m.7z.002) SHA-256 `519ab35f16d9f5efac8a06f7a1a93eb38d0e3dc5b201689b529032b5ddfc2b13`
- Raster `sha256:8dba195ee10138028b39c433e8cabcb1ff442ab27b615deb7fff4eb295462ade`
- World file `sha256:cac81de333ffbc49ed879f0aadb885ee606511a2a05ff788bf7c0f087965e30e`
