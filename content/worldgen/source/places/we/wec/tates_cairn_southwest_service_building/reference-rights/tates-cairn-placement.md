# Tate's Cairn southwest service building — Earth placement

Reviewed on 24 December 2026. The visible model retains its original geometry, textures and palette. The archived construction field records an earlier ground estimate.

## Plan and surroundings

The [Hong Kong Lands Department building service](https://portal.csdi.gov.hk/server/rest/services/common/landsd_rcd_1637211194312_35158/FeatureServer) under the [CSDI terms](https://portal.csdi.gov.hk/csdi-webpage/doc/TNC) supplies building 4046724307T20050430. Its 4 corners, centre and heading agree with the existing map frame. See primary-building.txt for the original source record. The three buildings retain independent outlines. No surrounding building is replaced.

The 23 December 2026 [OpenStreetMap](https://www.openstreetmap.org/copyright) check used data © OpenStreetMap contributors under ODbL 1.0. The [north ridge path](https://www.openstreetmap.org/way/1349496334/history/3), [steps](https://www.openstreetmap.org/way/425864539/history/3) and [neighboring building](https://www.openstreetmap.org/way/711357788/history/1) are separate. Allow 1.25 m around the three surveyed plans for maintenance, merging the strips where they meet. This estimate clears the two lines by about 1.87 and 9.30 m respectively. The warm gray is an estimate from the foundation palette. Grass remains beyond the strip. No photograph informed this fit.

## Ground

The Civil Engineering and Development Department, Government of the Hong Kong SAR, supplies the [2020 digital terrain model](https://portal.csdi.gov.hk/csdi-webpage/metadata/cedd_rcd_1629267205233_87895/html) under the same CSDI terms. Use [7SE22D](https://bulkdata.csdi.gov.hk/cedd/lidar/2020dtm/7SE22D%28e839n824,e840n824%29.zip) obtained 23 December 2026 and [7SE23C](https://bulkdata.csdi.gov.hk/cedd/lidar/2020dtm/7SE23C%28e840n824,e841n824%29.zip) obtained 24 December. Join the adjacent 0.5 m rasters in EPSG 2326, then bilinearly sample every 2 m in the main radar frame.

Use the generalized main base of 575.90 m HKPD and the existing 560.72 m Earth platform to estimate a local offset of −15.18 m. Fade this offset linearly to zero from z = −26 to −100 m. This is a display alignment, not a vertical datum conversion. In the rectangle x = −21 to 26 m and z = −25 to 17 m, use a 575.80 m apron before offset. Lower it by 1.35 m as z goes from −4 to −22 m and raise it by 0.16 m as x goes from 6 to 12 m, clamping both ramps at their ends. Smoothly blend to surveyed ground across 14 m. Round to centimetres and blend the outer edge over 36 m. The drawn mesh uses at most 18 m spacing where supported.

The service bases of 574.3 and 574.1 m HKPD guide the lower terrace. Fit each fixed model origin to its own entrance on the drawn slope. The main origin retains 560.72 m, the north 559.86 m and the southwest 560.17 m. The pad and terrain are approximate. The 2020 terrain and modern map stand in for the 2019 scene.

Compare the native Protomaps and Mapzen terrain at z13, z14 and z15. Check building corners and line samples spaced at most 4 m apart on the affected tile. The sharpest nearby slopes are on the informal north ridge descent, where surveyed slopes are steeper still. Some steps steepen as well. The path remains rough. Outside 175 m the largest line sample difference is 0.37 m at z13. Other building corners change by less than 0.011 m. No route or building outline was edited. This check covers placement of the closed buildings and makes no claim about traversing the ridge.
