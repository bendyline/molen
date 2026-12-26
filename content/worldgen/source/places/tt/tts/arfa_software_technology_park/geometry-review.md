# Arfa Software Technology Park geometry review

On December 24, 2026 the model was rebuilt from an openly licensed photograph. The [open review](reference-rights/open-review.md) describes it; the notes below belong to the earlier model.

## December 11, 2026

The two named OpenStreetMap ways supply the pointed tower plan and the crescent facing Ferozepur Road. Both ways carry the same height tag. Exterior views show the crescent as a low glazed entry, with the 106 m figure applying to the highest end of the open roof screen. The northwestern tower point is the high end of this screen. An equipment deck sits beneath it. The integrated six-storey garage is a generic block filling the area between the mapped service roads behind the tower, inset 4 m from their centrelines. [Arfa Karim Tower](https://www.openstreetmap.org/way/841016571), [road crescent](https://www.openstreetmap.org/way/841028808), [PITB project brief](https://pitb.gov.pk/system/files/Ad_EOI-PQ-ASTP-26-Jun-15.pdf#page=6).

Daylight photographs show deep, muted teal curtain walls contrasted with silver-gray floor bands and a pale slit-window garage. The current model retains this contrast with vertex tints and the shared concrete, metal and roof materials. The open metal screen stays in all four detail levels. Garage and roof levels beyond the published overall height remain estimated. [Exterior photographs](https://www.thenews.com.pk/tns/detail/557558-park-and-rise-at-arfa-software-technology-park).

The final street view shows framed glass doors at the road-facing crescent and a paved apron meeting the retained curve of the campus drive. The district render retains the low pavilion, open crown and separate garage mass. The exact cutout covers both native tower and podium IDs across three fragments. Skyline, district, street and close-up use 818, 1,746, 4,508 and 4,508 triangles. [Native placement review](native-placement-review.json).

## Initial portable review

The approach view shows the curved blue shaft above its rounded base and parking wing. The upper camera verifies that the top is visibly open beneath the pale roof disc. The lower view resolves the canopy and podium glazing. The skyline retains the open crown and base mass.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors and geometry shading. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 4,644 triangles. Byte-exact regeneration passed. `sha256:234ccd297bdf6d47d6eeb0cdea3ce42ac718fc860607d1c7b21e6c5020f97bea`. |
| Imported model | Molen hash verification passed. `sha256:038925272486ac243d34f46da570d5860869ff1ce676a0c467010ae2343139b8`. |
| Skyline | 784 triangles. File hash and budget verified. `sha256:c6a872db00b3d6c786baa3736f4b061bae25dfcdbfecc3acc3205b0766a261ec`. |
| District | 2,166 triangles. File hash and budget verified. `sha256:d84b7bf3006f9842d15ae0ac2fc98f7890e0254bc6c488d70de672d5bc7e8f11`. |
| Street | 4,644 triangles. File hash and budget verified. `sha256:0bf8488501f8a0dcefeff861e5801b0f7d7b03c06097a7b1a2497f50e2849cd0`. |
| Closeup | 4,644 triangles. File hash and budget verified. `sha256:0bf8488501f8a0dcefeff861e5801b0f7d7b03c06097a7b1a2497f50e2849cd0`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:2788bf8c20b50bc4c5960e794f74e122518ef2221d9e87c820d05dc703ee2fa6`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

The named 17-level Arfa Karim Tower commercial way supplies the draft origin. The project study shows the road-facing podium. The road bearing is estimated from published Ferozepur Road station positions and the tower point. Exact tower and parking outlines and grade remain pending.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.

Commercial imagery references were removed on 2026-12-15. The imagery-traced garage outline and roof fittings were replaced by a generic block between the mapped service roads and a generic roof layout.
