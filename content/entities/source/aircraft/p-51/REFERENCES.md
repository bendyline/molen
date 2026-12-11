# P-51D visual references

The model uses the single-seat P-51D with a K-14-style sight. Reference photographs were retrieved
and inspected for this pass. In the engine repository, the downloaded originals are in
`.artifacts/aircraft-realism/references/`; they are authoring references, not runtime textures.

- [USAAF cockpit photograph, 1944–45](https://commons.wikimedia.org/wiki/File:North_American_P-51D_Mustang_cockpit.jpg).
  Author: United States Army Air Forces; public domain, as recorded by Commons.
  Local image: `p51d-cockpit-wartime.jpg`. Reference for sight housing, coaming, asymmetric
  panel, bezels and the relationship between the panel and windscreen.
- [Warbird Heritage Foundation: Baby Duck restoration](https://www.warbirdheritagefoundation.org/p51_baby_duck_restoration.html).
  Local image: `p51d-cockpit-restored.jpg`, from `images/p51_r_hr_05.jpg` on that site.
  Reference for panel outline, right-side engine instruments, control colors, placards and
  fasteners. This restoration includes modern avionics: those are not copied into the model.
  Copyright remains with the photographer/site; used only for inspection.
- [Warbird Heritage Foundation: Moonbeam McSwine](https://www.warbirdheritagefoundation.org/p51_moonbeam_mcswine.html).
  Local image: `p51d-exterior.jpg`, from `p7IGM_images/fullsize/p51-mm_f_04.jpg`.
  Reference for canopy, wing/fuselage proportions and natural-metal finish. The existing red
  Molen livery remains an illustrative scheme, rather than identifying this airframe.
  Copyright remains with the photographer/site; used only for inspection.
- [National Museum of the US Air Force: P-51D](https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/196263/north-american-p-51d-mustang/).
  Dimensional/identity cross-check and museum cockpit image search. The direct Defense.gov
  image download returned HTTP 403; the files above were the inspected local references.

The generator authors the geometry and printing from scratch. No photograph is embedded in a GLB.
The panel is an approximation combining period and restored references, not a serial-specific
restoration. Additional engine/system instruments and switches are visual; the existing bound
airspeed, altitude, heading, climb, RPM, attitude and stick pivots remain live. The game solver's
level ground pose is retained; a parked Mustang normally has a nose-up taildragger attitude.

## Side profile, radiator scoop and wing insignia

The profile pass of 2026-12-07 was measured against these. Only the drawing was traced, as
station-by-station outline heights; photographs were inspected only.

- [North American P-51D Mustang 3-view line drawing (no specs)](https://commons.wikimedia.org/wiki/File:North_American_P-51D_Mustang_3-view_line_drawing_(no_specs).png),
  based on NAA drawing 106-00001; public domain (U.S. military). Its side elevation is drawn in the
  flight datum at 122.5 px/m (checked against the span, the length and the main wheel). It gave the
  scoop's inlet station and lower line, the level spine and the deeper rear belly. Its datum sits up
  to 6 cm away from the model's at the main wheel, so the belly and chin were taken 3–9 cm short of
  its outline rather than to it.
- [Tuskegee P-51](https://commons.wikimedia.org/wiki/File:Tuskegee_P-51.jpg), U.S. Air Force,
  public domain: a true side view of a 332nd FG aircraft, used for the exit flap and the fuselage
  insignia. That insignia's disc measures about 28 in, against 22 in in the livery.
- [Cripes A'Mighty 3rd, rear low](https://commons.wikimedia.org/wiki/File:North_American_P-51D-30-NT_Mustang_Cripes_A_Mighty_3rd_Rear_low_15thAnny_FOF_28Nov2010_(14630225172).jpg)
  and [left rear](https://commons.wikimedia.org/wiki/File:North_American_P-51D-30-NT_Mustang_Cripes_A_Mighty_3rd_LRearSide_15thAnny_FOF_28Nov2010_(14628568174).jpg),
  Valder137, CC BY 2.0: the open exit flap seen from behind, and the wing star, which measures a
  36 in disc centred 1.45 m in from the tip.
- [P-51D at the Heritage Flight Museum](https://commons.wikimedia.org/wiki/File:P-51D_at_the_Heritage_Flight_Museum_side.jpg)
  and [at the Olympic Flight Museum](https://commons.wikimedia.org/wiki/File:P-51D_left_side_at_Olympic_Flight_Museum.jpg),
  Articseahorse, CC BY-SA 4.0: the flap drooped open on the ground, and the exhaust stacks in their slot.
- [A restored NACA P-51 Mustang in flight](https://commons.wikimedia.org/wiki/File:A_restored_NACA_P-51_Mustang_in_flight_DVIDS698251.jpg),
  NASA/Jim Ross, public domain, and [Hurry Home Honey in flight](https://commons.wikimedia.org/wiki/File:Hurry_Home_Honey_P-51_inflight.jpg),
  public domain: the flap closed in flight, the straight spine and the stack slot.

The flap's travel is not documented here from a primary source. Forum quotations of British trials
give a 7¼–8½ in exit for level flight, and one reading of a chart gives 1.3–14.5 in. The model's
closed slot (1.8 in) and ground setting (about 5.7 in) sit inside that range.

## Landing gear and flaps

The gear and flap motion was checked against descriptions rather than drawings. These were the
claims used, and where they came from:

- The main gear retracts inward toward the centreline, 11 ft 10 in between wheel centres:
  [Mustang: Thoroughbred Stallion of the Air, "Structures and Systems"](https://erenow.org/ww/mustang-thoroughbred-stallion-of-the-air/15.php).
  The model's track is 3.66 m (12 ft).
- A sequencing valve opens the inner wheel doors, moves the gear and closes the doors again, both
  ways, so the doors are shut with the gear down; they are held up only by hydraulic pressure and
  droop once it bleeds off after shutdown: modelers' and pilots' discussions at
  [Finescale Modeler](https://forum.finescale.com/t/mustang-gear-doors-and-flaps-the-eternal-debate/255191)
  and [IL-2 Sturmovik forum](https://forum.il2sturmovik.com/topic/55064-p-51-shut-down-procedure-hydraulic-pressure-release).
  The droop is not modelled: the simulation has no hydraulic pressure.
- The tail wheel is steerable and fully retractable, with doors:
  [Mustang: Thoroughbred Stallion of the Air](https://erenow.org/ww/mustang-thoroughbred-stallion-of-the-air/15.php).
  Which way it folds was not confirmed; the model folds it forward, the only direction this
  airframe has room for.
- Flaps set in 10° steps to 50°, and 10–15 s for the gear and 11–15 s for full flap travel, are
  attributed by secondary sources to the period pilot's manuals (AAF Manual 51-127-5); the manual
  itself was not consulted.
