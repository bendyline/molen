# Nilton Santos Olympic Stadium model and placement review

Approved for medium-fi preview on 2026-12-11. The model was moved about 149 m to the mapped pitch center and its long axis was turned toward Rua das Oficinas. Six settled World Explorer views show all four suspension arches, the blue track and green pitch, the expanded shallow canopy, three attached ramp structures and the broad west stand staircase. The white canopy and pale concrete façade follow daytime photos; the blue lanes and darker field are visible in the district and near views. Commercial imagery references were removed on 2026-12-15; the roof edge, outer wall, ramp drums, concourse decks and west landing were re-derived from OpenStreetMap relation 2339171 and its building parts. [Club specifications](https://botafogo.com.br/nilton-santos-informacoes-tecnicas) · [Structural drawings](https://www.seaerj.org.br/pdf/Engenhao-SEAERJ.pdf#page=7) · [2025 west entrance photo](https://noticias.r7.com/rio-de-janeiro/rio-tem-esquema-especial-de-transito-e-transportes-para-show-de-system-of-a-down-no-engenhao-08052025/)

The exact stadium mask replaces six native building records, including five own building parts. The 527 other tile building records remain in the basemap, alongside the independent practice fields and railway station. The authored center is `[-43.29245645, -22.89323255]` and heading is `1.1243569794` rad. [Mapped stadium](https://www.openstreetmap.org/relation/2339171) · [Signed review](native-placement-review.json)

The medium-fi audit records nine material groups. The runtime retains them to distinguish the canopy, steel suspension members, glazed façade, seating and field surfaces in the reviewed views. Every runtime level passes its geometry budget.

Rio’s 2019 municipal LiDAR gives `24.532 m` at the mapped pitch center. The model surface there is `24.557 m`, with a separate bounded grade correction supporting the field and stadium footprint. The west stair begins at `27.262 m` and meets settled apron ground at approximately `27.190 m` at its center. Six independent grade controls remain identical, including the station, theatre and practice ground. Ramp sizes, tread heights and the suspended structure’s exact camber are medium-fi estimates. [Municipal 5 m LiDAR](https://pgeo3.rio.rj.gov.br/arcgis/rest/services/Cartografia/Modelo_Digital_de_Terreno__Lidar_2019__escala_1_10_000_/MapServer/0)

| Model or evidence | Review result |
| --- | --- |
| Master | 11,056 triangles. Byte-exact rebuild verified. `sha256:1b03f18abca1a1251b9f14e0dcdd6ce12f3a6daffbac110e2384ea5d79125c18` |
| Runtime master | Exact import and hash verification passed. `sha256:70658dd4e773c8b3e90070b81416d85933797cfdfe67b4d4866576400509df0b` |
| Runtime levels | 956 skyline, 3,982 district, 11,056 street and 11,056 closeup triangles. All captured variants match production files. |
| Portable scene | Validated and ran for 30 ticks. `sha256:1cc5edadd9b5029ce863adaf1e8008e76221178f4a1ed501ab2bca9ec7ae7b16` |
| [Preview](preview.png) | Stadium and neighboring railway approaches in World Explorer. |
