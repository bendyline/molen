# Vehicle console

The vehicle console gives phones and tablets on-screen controls drawn as the vehicle's own. Flying
a P-51, the stick under your left thumb is the P-51's stick, copied out of its cockpit model and
tilting as you push; its rudder pedals sit beside it (under it when the controls take two rows),
its throttle at the right edge with a gear handle and a flap lever beside that, and its own
airspeed and altitude dials between. A car shows
its steering wheel and pedals, a motorcycle its handlebars, a boat its helm, each with a
speedometer between. On foot the console is the plain two-circle stick with jump and use buttons;
pushed more than 70% of the way up, the stick runs, as Shift does.

Every part is drawn see-through at rest so the view stays clear, and goes solid under a thumb. The
controls work through the same navigation actions as keys and gamepads, and through the aircraft's
control session for levers, so a touch flies exactly as a keyboard does.

## Add it to an Earth view

Pass `console` to `mountEarthView` with the element around the canvas. It shows on touch devices
(any pointer that is coarse, which includes touchscreen laptops) and switches with the mode: the
flown aircraft, the driven vehicle, on foot, and nothing in orbit.

```ts
import { mountEarthView } from '@bendyline/molen-earth/client';

const view = await mountEarthView({
  canvas,
  // ...content, workers
  console: { container: stage }, // `touch: 'always'` shows it on every device
});
view.console?.layout; // where everything went
```

On a device without touch the same container gets a console that shows only while
[progressive keys](navigation.md#progressive-keys) move something ([Without touch](#without-touch));
pass `keys: false` to leave it out. `view.console` is the touch console only.

Where the console shows, it takes the place of `touchJoystickContainer`'s plain stick. The flown
aircraft's dials appear in the chase view only, since the cockpit view has its own; a driven
vehicle's speedometer shows in every view, read in the view's `speedUnit` (`'km/h'` by default,
or `'mph'`; a boat's reads knots). Pass `gauges: false` to leave the dials out. `handed: 'left'`
mirrors the console, stick on the right.

## Use it with your own renderer

`@bendyline/molen-client/console` works with any host that has a `NavigationInputSource` and the
vehicle's visual. Tell it what the viewer is in with `setSubject`, and call `update` once per frame
after the frame renders (the dials copy the cockpit's posed meshes):

```ts
import { createVehicleConsole } from '@bendyline/molen-client/console';

const vehicleConsole = createVehicleConsole(stage, { input: input.map, focusTarget: canvas });
vehicleConsole.setSubject({
  kind: 'aircraft',
  visual, // from createAircraftVisual, posed by you each frame
  spec,
  session: () => cockpitSession(), // the pilot's controls: change({ control, value })
  gauges: view === 'chase',
});

function frame(now: number) {
  const frameInput = input.read(dt);
  // ...simulate, pose the visual, render
  vehicleConsole.showKeys(frameInput.progressive); // a walk the keys hold shows on the knob
  vehicleConsole.update(now);
}
```

The subject is an aircraft (`visual`, `spec`, a `session` that applies `applyAircraftControl`), a
vehicle (`visual` from `createVehicleVisual` and the vehicle's or boat's data; `gauges: true` shows
its speedometer, in `speedUnit`), `{ kind: 'walk' }`
or `{ kind: 'free' }` (a free camera with up and down buttons), or `undefined` to hide it. Calling
`setSubject` every frame is cheap: the same vehicle keeps its parts. On foot, `use` names the Use
button after what the interact key would do (`{ kind: 'walk', use: 'Departures' }`; "Use" without
it): a change relabels the button in place. The Earth view passes a host offer's title this way.
`water: 'swimming'` relabels the stick ("Drag to swim, push to the top to swim fast") and the Jump
button ("Climb out") in place too; `'wading'` keeps them as on land.

## What each vehicle shows

Each control is drawn from the best source the vehicle has:

1. **Its own part.** The console copies the control out of the model (`AircraftVisual.cockpit`
   lists an aircraft's modeled controls), shares its geometry and materials, and moves the copy
   with the same bindings and readings as the cockpit (`AircraftVisual.signals`,
   `VehicleVisual.signals`). Where a cockpit has two seats, the controls nearest the pilot's eye
   are used.
2. **A kit part.** Where the model has no part of its own, or only a placeholder from the bolted-on
   control module, the console draws a generic one: a gear handle with a wheel for a knob and
   gear lamps, a flap lever with a wing-shaped knob and notches, a throttle lever, an engine
   switch, a parking brake, an airplane's toe brakes (the tops of a pair of rudder pedals,
   tipping forward while held), car pedals and a handbrake, and a speedometer for every driven
   vehicle: a car's dashboard dial has no numerals, and a cycle or boat has none. Its face is
   numbered in the host's units a little past the vehicle's top speed (`speedometerScale`), with
   the speed in digits under the hub; `createSpeedometerView` in
   `@bendyline/molen-client/vehicles` builds one for any host.
3. **The plain stick and buttons.** On foot, on boards and skis, and for anything without a lever.

| Vehicle | Left | Right | Middle |
| --- | --- | --- | --- |
| Airplane | stick or yoke, rudder pedals | throttle, gear, flaps, engine, brakes, parking brake; mixture, propeller, speed brake and nozzle behind the drawer on a phone | airspeed and altitude dials in a chase view |
| Helicopter | cyclic, pedals | collective, engine | dials in a chase view |
| Car | steering wheel, pedals | handbrake | speedometer |
| Motorcycle, bicycle, snowmobile | handlebars | brake | speedometer |
| Boat | helm | anchor | speedometer (knots) |
| On foot | plain stick (to the top to run, or swim fast) | jump (climb out, afloat), use | |

Mounted, two buttons at the top corner change the view and leave the vehicle; on foot, one changes
the view.

### Your own toolbar

A page with a toolbar of its own can offer those buttons there instead. Pass
`cornerButtons: false` (in `console` for an Earth view), then draw `view.console.buttons` (each has
a `label`, an SVG `icon` for a 24 x 24 view box and an `action`, and some a `hint` for a tooltip;
`buttonTip(button)` gathers them) and call `tap(action)` when one is
pressed, which presses and releases the action as the corner button would. The list follows the
subject, so read it again when the mode changes. A landscape phone's "more controls" button stays
in the corner.

```ts
const view = await mountEarthView({ canvas, console: { container: stage, cornerButtons: false } });
for (const button of view.console?.buttons ?? []) {
  toolbar.append(iconButton(button.label, button.icon, () => view.console?.tap(button.action)));
}
```

### A control of your own

A host may offer a control of its own beside the console's and have the console draw it as one of
its parts, so it looks like them: lit, outlined and faded the same way, see-through at rest and
solid under the thumb. The host keeps the element, its touches, focus and accessible name; the
console only draws the part in the element's rectangle, in the same WebGL pass as everything else
(its strip grows upward to reach it). Today's part is `'door-handle'`: a door's lever handle, a
round rose with a chrome lever to the right, the `label` lettered along its grip, swinging down
about the rose as it is `pressed` (0..1, eased there as a lever moves).

`setHostControl(id, control)` returns the shape of the part's picture, its swing included
(`aspect`, width / height): size the element to it, since the part is fitted to the rectangle and
centred. Call it again with the same `id` as the control is pressed and let go (the part is kept
while its `part` and `label` stay), and with `undefined` to take it away. It returns undefined while
the console cannot draw (`drawing` is false: no WebGL, or its context lost), so draw the control
yourself then, and hand it back once `drawing` is true again (a lost context comes back).

```ts
const view = await mountEarthView({ canvas, console: { container: stage, cornerButtons: false } });
const handle = document.createElement('button');
handle.className = 'get-out'; // absolutely placed in `stage`, above the stick
handle.setAttribute('aria-label', 'Get out');
stage.append(handle);
const draw = (pressed: boolean): void => {
  const info = view.console?.setHostControl('get-out', {
    part: 'door-handle',
    label: 'Get out',
    element: handle,
    active: pressed,
    pressed: pressed ? 1 : 0,
  });
  if (info) handle.style.width = `${handle.offsetHeight * info.aspect}px`;
};
draw(false);
handle.addEventListener('pointerdown', () => draw(true));
handle.addEventListener('pointerup', () => draw(false));
handle.addEventListener('click', () => view.console?.tap('nav-interact'));
```

It is drawn while the console is on show, and only where the element is laid out (a hidden or
zero-sized element draws nothing). Keep it off the console's own parts: each part's fade covers its
whole rectangle.

## Controls

- **Stick, wheel and handlebars** are the touch stick (`createTouchJoystick`, drawn invisible
  under the vehicle's part): `nav-forward`, `nav-back`, `nav-left`, `nav-right`.
- **Levers** follow the thumb's travel from where it landed, so touching one never makes it jump.
  The throttle stays where it is left, and moves every engine's lever together.
- **The gear handle** is a throw: drag it past halfway. On the ground the aircraft refuses it, and
  the handle shakes.
- **Flaps** settle on up, half and full.
- **Rudder pedals** slide sideways and center when the thumb lifts (`nav-yaw-left`,
  `nav-yaw-right`).
- **Switches** (engine, parking brake) toggle on a tap. An airplane's toe brakes, the car's
  pedals, the handbrake and the anchor work while held (`nav-jump`, `nav-sprint`).

Each control captures its own pointer, so the stick and the throttle work at the same time. The
zones refocus the canvas when touched, so keys keep working on a device with both. A control lets
go of its thumb when the page is hidden or loses focus, or when touch events show the thumb has
left the screen, because a lift then may never reach the page. A new press on a control always
takes it over, so no control can stay stuck.

A held pedal or a long drag never selects anything. The console, its controls and the canvas turn
off text selection and iOS's long-press callout ("Copy | Look Up | Translate"). Text that the host
draws over the scene, such as its own cards, toolbars and credits, is the host's to guard. Give the
stage `-webkit-user-select: none; user-select: none; -webkit-touch-callout: none`, and turn
selection back on for any text field inside it (`-webkit-user-select: text`). Otherwise a long press
on the scene can pick up the nearest selectable text. `preventTextSelection(element)` from
`@bendyline/molen-client/navigation` sets those three properties on an element.

## Tooltips

A mouse or pen resting on a control shows its name, how to work it, and the keys that do the same
("Throttle: drag up for more power", Z C), after a short pause, or at once when moving on from one
control to the next. The keys are read from the input map's active profile each time, so they
follow the mode and any remapping; pass an `input` without `getProfile` to leave them out. The
dials show their names too, when the host passed `focusTarget`: a dial lets touches through to the
world, so the console finds the one under a mouse over that element. A thumb has no hover, so a
phone never shows them.

Each deck item's `tip` (`label`, `hint`, `actions`) says what its tooltip shows; a button's comes
from the button. `itemTip(item)` reads either.

## Layout

The console fills its container and passes touches through between controls. It places controls
by importance:

- **The bottom row.** The stick goes in the bottom-left corner (its touch box keeps the plain
  stick's size and place, 144 pixels at 24 pixels in), and the throttle goes at the right edge,
  with the handles in from it.
- **The dials** go between, when they fit.
- **A landscape phone** keeps one row. What does not fit waits behind a "more controls" button at
  the top.
- **A portrait phone or a tablet** (shorter side 600 pixels or more, parts a quarter larger) takes
  a second row. Each part in it rests on what stands under it, 4 pixels up (5 on a tablet), not
  on the tallest part anywhere: dials over the gear handle sit lower than a lever over the
  throttle.
- **Stacked under.** Once the controls take more than one row, an item that names another in
  `under` goes beneath it, the two centered in one column at the other's place: an aircraft's
  rudder pedals in the bottom-left corner with the stick above them, as in a cockpit. The stick
  narrows to its touch box (144 pixels) over the pedals, the touch box follows it up, and the
  rows to its right start past the column. While everything fits in one row, the pedals stay
  beside the stick; and if stacking would cost an item that goes before the pedals (the
  throttle, a handle), they stay in the row above instead.

It publishes the room it takes as CSS custom properties on the container, so a page can lay out
around it:

| Property | Meaning |
| --- | --- |
| `--molen-console-height` | height of the strip from the bottom edge |
| `--molen-console-left`, `--molen-console-right` | width it takes along the bottom from each side |
| `--molen-console-buttons` | width of the button cluster in the top corner |

```css
#help { bottom: calc(26px + var(--molen-console-height, 0px)); }
```

To keep clear of a phone's notch and home indicator, set `--molen-console-inset-left`, `-right`,
`-top` and `-bottom` on the container, for example to `env(safe-area-inset-left)`.

## Without touch

With `display: 'keys'` the console is for a keyboard instead: nothing shows until
[progressive keys](navigation.md#progressive-keys) (Caps Lock, or Shift in an aircraft) move
something, then only what they move, where
the touch console would put it. An aircraft shows its stick for W A S D and its rudder pedals for
Q/E; a car its wheel for A/D and its pedals for W/S (a cycle or boat with no pedals shows the
handlebars or helm for both); on foot the two-circle stick, its knob where the keys hold the walk.
A control shows solid while a key is on it and see-through while it stays off centre, and fades
out `CONSOLE_KEYS_LINGER_MS` (2 seconds) after it is back at centre. Pass the keys' state each frame
with `showKeys(frameInput.progressive)`, before `update`; `showing` lists the ids on show.

```ts
const touch = matchMedia('(any-pointer: coarse)').matches;
const vehicleConsole = createVehicleConsole(stage, {
  input: input.map,
  focusTarget: canvas,
  ...(touch ? {} : { display: 'keys' }),
});
```

A keys console has no buttons, takes no pointer input (clicks and drags reach the view under it)
and leaves the `--molen-console-*` layout variables at zero, since it comes and goes over the view.
The Earth view makes one for `console` on a device without touch.

## Drawing and cost

All parts draw into one transparent canvas along the bottom edge (reaching up to a host's own
control drawn as a part) through one small WebGL context of its own, not the main renderer. It draws only when something moved, faded or changed size, and
the dials at most 20 times a second; a console nobody touches costs no draws. Each part is a small
scene with its own camera: the throttle, handles and switches face you head-on from the
operator's seat, a little from above so a lever's travel shows (the kit's panels slope back to
face you square, the gear knob a wheel and the flap knob a wing toward you); the stick from the
seat behind it; pedals from the seat, their pads facing you and their tops leaning away. A thin
dark outline keeps parts readable over bright sky and snow. `prefers-reduced-motion` turns off the
fades.

Without WebGL the controls still work, drawn as labelled outlines, with the two-circle stick. A lost
context shows them that way only until the browser restores it; then the console builds its parts
again and draws as before.

## Gotchas

- Call `update` after the frame renders: the dials copy world matrices the render poses.
- A copied part starts from the pose its bindings move it from, recorded when the visual was
  created, so it is right even if the live part has moved since.
- A stick, yoke or pair of pedals always moves the way the thumb does: forward for nose down,
  the right pedal forward for right rudder. The console measures each copy against the
  convention in the [vehicle interiors guide](vehicle-interiors.md) and reverses a channel a model
  binds the other way, so the console can move where a model's own cockpit does not.
- Pedals stand at one lean in the console whatever their model's: seen from above, an upright pad
  reads as leaning toward you. Each copy is measured (by its pad's broad face, or its arm for a
  plain tube) and turned about its middle until its top leans 33 degrees away.
