# San Diego Convention Center geometry review

Reviewed on 2026-12-01 from three exterior angles and at all four runtime detail levels. The long waterfront hall separates into two elevation masses. High pavilion sails, shallow glass lobby arches and waterside approaches are visible at district and street distances.

The facility guide gives 90,000 square feet of Sails Pavilion and 525,701 square feet of exhibit hall. The plan establishes the relative wing extents.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 752 | 1000 | 1 |
| district | 1816 | 4000 | 5 |
| street | 2640 | 16000 | 5 |
| closeup | 2640 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Asset import, four detail level hashes and scene validation passed. District, street and closeup preserve the source shared-surface bindings. The local geometry views show the model colors. The shared material appearance at the site remains part of live review. Source sha256:ec7aff5f064269c003d0733ea263dfec43f9dff8110490572adbe0096b84229b. Runtime sha256:057825fd3f420e1b8308adb0ffada7458b3bf976a285caba419f8acb5dbf9bfc. Preview sha256:b4bf62207fbaccad2cde3195ab7a60932fd41016704ab32c89cb501657756092. Geometry review sheet sha256:4b75f361389b701fcc4134db92a63c766e9893aeaacdf00b6fa3aede5da465c8.

Published center of the building on West Harbor Drive. The estimated continuous hull requires precise limits and slope review. Keep the registered placement in draft pending orientation, ground contact, footprint and overlap review in World Explorer. [Map feature](https://en.wikipedia.org/wiki/San_Diego_Convention_Center)
