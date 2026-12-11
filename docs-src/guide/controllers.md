# Controllers and the controls screen

Players fly with flight sticks, yokes and throttle quadrants, drive with wheels and pedals, and
walk with gamepads and keyboards. Molen manages all of them in one place:

- **One settings document** per player (`molen/input-settings@1`) holds every key and controller
  binding they changed, per mode. The host stores it; Molen applies it.
- **Recognized controllers** map themselves. A controller database describes devices by their
  physical controls (a throttle lever, a mixture lever, a gear switch) and what each is for, so a
  throttle quadrant's levers drive power, propeller and mixture without anyone learning axis
  numbers.
- **A controls screen** (`ControlSettings` from `@bendyline/molen-input-react`) shows each
  action with its keys and controller bindings, live meters, and a **+** that binds whatever the
  player presses or moves next. It lists the connected devices, walks through setting up one
  Molen does not know, and calibrates axes. It is themable, translatable, and a host can add its
  own actions to it.

Everything below the React screen is framework-free (`@bendyline/molen-client/controllers`), so a
host can build its own screen on the same model.

## Add the controls screen

```sh
npm i @bendyline/molen-client @bendyline/molen-input-react react react-dom
```

```tsx
import { createControlsModel } from '@bendyline/molen-client/controllers';
import { ControlSettings } from '@bendyline/molen-input-react';
import '@bendyline/molen-input-react/style.css'; // optional baseline, see Theming

// `input` is your NavigationInputSource (an Earth view has one as `view.input`).
const model = createControlsModel(input.map, {
  settings: JSON.parse(localStorage.getItem('my-app:controls') ?? 'null'),
  navigation: input, // the player's choice of progressive keys reaches the keys
  onChange: (settings, change) => {
    // Every step of a slider drag is reported; store the committed ones.
    if (change.committed) localStorage.setItem('my-app:controls', JSON.stringify(settings));
  },
});
// The device database loads separately, so pages that never open the screen stay small.
import('@bendyline/molen-client/controllers/database').then(({ CONTROLLER_DATABASE }) =>
  model.setDatabase(CONTROLLER_DATABASE),
);

function ControlsDialog({ onClose }: { onClose: () => void }) {
  // Gameplay input pauses while the screen is mounted; unmounting resumes it.
  return (
    <ControlSettings
      model={model}
      mode="pilot"
      actions={<button type="button" onClick={onClose}>Done</button>}
    />
  );
}
```

Create the model when the page starts, not when the screen opens: it applies the stored settings
and maps recognized controllers from the first frame. The screen only edits it.

An Earth view makes the model for you:

```ts
const view = await mountEarthView({
  canvas,
  inputSettings: storedSettings, // what onInputSettingsChange gave you last time
  onInputSettingsChange: (settings) => store(settings),
});
// <ControlSettings model={view.controls} />
```

The Earth view loads the engine's controller database in the background.

### Props

| Prop | For |
| --- | --- |
| `model` | The `ControlsModel` to show and edit |
| `mode` | The tab shown first: `walk`, `drive`, `pilot`, `camera` or a host mode |
| `strings` | Your words for any text: a map or a lookup function (see Translating) |
| `actions` | Extra toolbar content, such as your close button |
| `hide` | Parts to leave out: `title`, `devices`, `advanced`, `setup`, `report`, `search`, `keys`, `keyboard` (the progressive keys switch), `undo`, `reset` |
| `filter` | `(row, mode) => boolean`: leave out rows, such as mixture while flying a jet |
| `suspend` | Pause gameplay while mounted (default `true`) |
| `pollMs` | Milliseconds between controller readings (default 50) |
| `onReport` | Receive a device's controller report instead of copying it to the clipboard |

The screen has five tabs: **On foot** (the `walk` profile), **Driving** (`drive`), **Flying**
(`pilot`), **Camera** (`fly` and `orbit`) and **Advanced**, where an expert can edit a mode's raw
profile by axis and button number with the original `InputRemapper`. On foot, driving and flying,
a **Progressive movement keys** switch above the actions turns
[progressive keys](navigation.md#progressive-keys) on or off for every mode at once.

### Theming

The markup is semantic HTML with `data-molen-controls` on the root and `data-part` on each piece.
The optional `style.css` wraps every selector in `:where()`, so any rule of yours wins, and reads
these custom properties, each falling back to a system colour:

`--molen-controls-color`, `-muted`, `-surface`, `-surface-raised`, `-border`, `-accent`,
`-accent-contrast`, `-focus-ring`, `-danger`, `-radius`, `-gap`, `-font`, `-meter-track`,
`-meter-fill`, `-rail-width`.

The layout switches to a devices rail beside the action list when the screen is at least 720 px
wide (a container query), and stacks on a phone. If your page styles bare `button` or `label`
elements, mount the screen in a shadow root, as the World explorer does.

### Translating

Every word has a key. Pass a partial map or a function:

```tsx
<ControlSettings
  model={model}
  strings={{ title: 'Steuerung', 'mode.pilot': 'Fliegen', 'action.pitch': 'Nicken' }}
/>
```

Mode, group and action labels fall back to the catalog's (`mode.<id>`, `group.<id>`,
`action.<row id>`, `side.<label>` for the two sides of an axis). `CONTROL_SETTINGS_TEXT` lists
every fixed key with its English text.

## Saved settings

A player's settings are one JSON document. It keeps only what they changed:

```json
{
  "format": "molen/input-settings@1",
  "devices": {
    "usb-294b-1901": { "name": "Honeycomb Bravo Throttle Quadrant", "descriptor": "honeycomb-bravo" }
  },
  "modes": {
    "pilot": {
      "keys": { "nav-gear": ["KeyG", "KeyU"] },
      "devices": {
        "usb-294b-1901": [
          { "control": "lever-1", "action": "nav-power" },
          { "control": "lever-3", "action": "nav-mixture", "invert": true }
        ]
      }
    }
  }
}
```

- **Keys** are listed per action name and replace that action's default keys; `[]` leaves it
  without a key. Giving a key to an action takes it from the action that had it.
- **Device bindings** are the complete list for that device in that mode, by **control** (a
  control id from the device's description, or `axis:3` / `button:12` for a device Molen does not
  know), so one saved setup works in any browser that knows where the device's controls are.
- A device the player never changed in a mode keeps its recommended mapping or the defaults, so a
  later Molen release that improves either reaches them.
- **Device keys** are `usb-<vendor>-<product>` when the browser reports USB ids, else
  `name-<product name>`. Identical devices share a key.
- **`keyboard.progressive: false`** turns [progressive keys](navigation.md#progressive-keys) off,
  so Caps Lock and Shift no longer make movement keys gradual (they are on unless it says so). A
  model created with `navigation: input` (a `NavigationInputSource`) applies it from the first
  frame and whenever it changes; an Earth view does this for you.

`normalizeInputSettings` repairs anything stored: a damaged or unknown document starts empty
rather than blocking play. The JSON Schema is
`@bendyline/molen-schema/schemas/input-settings.schema.json`, and its reference is the
[input settings schema](../schemas/input-settings.md).

Settings saved by the retired "Joystick and controller settings" dialog convert with
`migrateNavigationControlsV1(saved, navigationControlCatalog())`.

## The controls model without React

`createControlsModel(input, options)` returns a `ControlsModel`:

| Member | Does |
| --- | --- |
| `settings()`, `replaceSettings(doc)` | Read the settings; replace them from storage (no `onChange`, clears undo) |
| `devices()`, `device(key)` | Connected and remembered devices, with their controls placed on this browser |
| `keys(mode, action)`, `keyAction(mode, code)` | Keys of an action; the action a key drives |
| `deviceBindings(mode, key)` | A device's bindings in a mode: the player's, recommended, or the defaults |
| `bindKey`, `unbindKey`, `setKeys` | Edit keys |
| `bindControl`, `updateDeviceBinding`, `removeDeviceBinding`, `setDeviceBindings` | Edit controller bindings |
| `controlUses(mode, key, control)` | What a control already drives, to ask before replacing |
| `setDeviceDescription`, `setRecommended`, `setCalibration` | Describe a device, choose its mapping, calibrate an axis |
| `setRaw(mode, profile)` | An expert's raw profile for a mode (undefined to go back) |
| `progressiveKeys()`, `setProgressiveKeys(on)` | Progressive keys, for every mode |
| `resetMode`, `resetDevice`, `resetAll`, `undo`, `redo` | |
| `subscribe(listener)` | Settings, device and database changes |

The model recompiles the input profiles whenever the settings change or a device comes or goes
(`InputMap.onDevicesChanged`). Each device binding is tied to that device's exact `Gamepad.id`;
a device the player has not set up keeps Molen's default bindings, tied to it the same way.

For a screen of your own, `captureControlChange` finds what moved since a baseline reading,
`controlBindingFromCapture` turns it into a binding for a row (direction and reversal included),
`evaluateInputProfile` gives live values while gameplay is suspended, and `keyLabel` writes a
`KeyboardEvent.code` the way the key is labelled.

## Recognizing controllers

The browser reveals a device through `Gamepad.id` (`parseGamepadId` reads the USB vendor and
product ids Chromium, Firefox and Safari put there), its `mapping`, and how many axes and buttons
it reports. Molen finds it in a controller database by USB ids, then by name, then (for any
standard-layout gamepad) by mapping.

Where a device's axes land in the browser's list depends on the browser engine and operating
system. Chromium on Windows numbers them by HID usage: X 0, Y 1, Z 2, Rx 3, Ry 4, Rz 5, Slider 6,
Dial 7, Wheel 8, hat 9. Other platforms number them in the order the device reports them.
So a description names each axis by its HID usage, and its layouts say where the controls sit on
each platform (`detectInputPlatform` tells which one you are on).

Each recognized device has a status:

| Status | Means | Mapping |
| --- | --- | --- |
| `verified` | Its description and this platform's layout were checked on the real device | Recommended, automatically |
| `confirm` | Described from public specifications, or not yet checked on this platform | Defaults, until the player checks each control once |
| `custom` | The player set it up with guided setup on this browser | Recommended, from what they described |
| `standard` | The browser lays it out as the standard gamepad | Molen's defaults, which are written for it |
| `unknown` | Nothing known beyond its axes and buttons | Defaults; guided setup describes it |

A wrong layout applied silently would be worse than none, so a description from specifications
never maps a device until a player confirms it.

### Roles and the recommended mapping

Each control in a description can have a **role**: what it is for. The recommended mapping gives
each role to the action rows that take it in each mode:

| Role | Flying | Driving | On foot / camera |
| --- | --- | --- | --- |
| `pitch` | Pitch | Accelerate / reverse | Forward / back |
| `roll` | Roll | Steer | Left / right |
| `yaw` | Rudder | Lean | — |
| `power` | Throttle or collective | Accelerator pedal | — |
| `propeller`, `mixture` | Propeller, Mixture | — | — |
| `flaps`, `vector` | Flap lever, Nozzle or nacelle lever | — | — |
| `trim` | Trim wheel | — | — |
| `brake`, `brake-left`, `brake-right` | Wheel brakes | Brake pedal | — |
| `steer`, `accelerator`, `clutch` | — | Steer, Accelerator pedal | Left / right |
| `look` (a hat) | Look left / right and up / down | the same | the same |
| `gear-down`, `gear-up` (a switch) | Gear down, Gear up | — | — |
| `flaps-down`, `flaps-up`, `trim-up`, `trim-down` | one step or held trim | — | — |

## Levers and switches

Beyond the keyboard's actions, the `pilot` profile has actions for the levers and switches of
real flight hardware. Each lever is present in `NavigationInput.pilot` only while a mapped control
is connected, as `power` has always been, so the keys keep working without hardware:

| Action | `PilotInput` field | Reaches the aircraft as |
| --- | --- | --- |
| `nav-power` | `power` | throttle or collective |
| `nav-propeller`, `nav-mixture` | `propeller`, `mixture` | the common propeller and mixture levers |
| `nav-power-1` … `nav-power-4` (and `nav-propeller-n`, `nav-mixture-n`) | `engines[n - 1]` | one engine's own levers, in the aircraft's engine order |
| `nav-flap-lever` | `flapLever` | flap position 0..1 |
| `nav-vector-lever` | `vectorLever` | nozzle or nacelle angle |
| `nav-trim` | `trim` | a trim wheel; turning it trims |
| `nav-trim-up`, `nav-trim-down` | `trimRate` | held trim |
| `nav-gear-down`, `nav-gear-up` | `gearCommand` | gear position (refused on the ground) |
| `nav-engine-on`, `nav-engine-off` | `engineCommand` | engines on or off |
| `nav-parking-brake-on`, `nav-parking-brake-off` | `parkingBrakeCommand` | the parking brake |
| `nav-flaps-extend`, `nav-flaps-retract` | `flapSteps` | one flap setting at a time |

The `drive` profile adds `nav-brake-pedal`: `NavigationInput.brakePedal`, braking as hard as the
pedal is pressed.

An aircraft's light switches are mechanism actions, counted into `NavigationInput.actuators`:
`nav-actuator-landingLights` (**L** in the `pilot` profile; the taxi lights follow it),
`nav-actuator-navLights`, `-beaconLights`, `-strobeLights`, `-taxiLights`, `-logoLights` and
`-cabinLights`, without default keys. The controls screen lists them under Flying, Lights, the
landing lights among the basic rows and the rest as advanced. In the `drive` profile **L** is still
`nav-actuator-headlights`. Bind them to a panel's toggle switches as buttons; a crew works every
switch the pilot leaves alone (see [aircraft](aircraft.md#lights)).

A **switch** binding drives one action in each position (`GamepadButtonBinding.release` names the
action for the released position). A switch's position when its device appears, or when a profile
starts, counts only after the switch moves, so plugging in a panel never throws its gear lever or
cuts its engines.

An Earth view and the World explorer apply all of these. Your own host can do the same with
`applyAircraftHardware(controls, pilot, spec, state)` and `AircraftTrimWheel` from
`@bendyline/molen-client/aircraft`.

## Your own actions

A host's actions sit on the controls screen beside Molen's, saved in the same document:

```ts
const model = createControlsModel(input.map, {
  groups: [
    {
      id: 'app',
      label: 'My app',
      modes: 'all', // or ['walk', 'drive']
      actions: [
        { id: 'app-map', label: 'Open the map', kind: 'button', action: 'app-map', keys: ['KeyM'] },
        { id: 'app-chat', label: 'Push to talk', kind: 'hold', action: 'app-chat' },
      ],
    },
  ],
});
input.map.onPress('app-map', () => openMap());
```

Default `keys` apply where the mode leaves the key free (in the `pilot` profile M toggles the
helicopter cyclic, so `app-map` gets M only in the other modes until the player chooses). An
action with `takeKeys: true` gets its default keys in every mode its group names instead: the
engine's action there loses that key and keeps any others, and the player can give it back on the
controls screen. Use it for a key players already know from your app, not to claim new ones. Action
names must not start with `nav-`. An Earth view takes the same groups as `inputActions`.

## Guided setup

On the device page, **Set up this controller** asks what kind of device it is, then for each
control in turn: "Move the stick left, then right", "Move the throttle lever to full power and hold
it there", "Put the gear lever down". It finds the axis or button, which way it runs, where it
rests and its travel, and saves the description (with calibration) for this browser. Optional
steps can be skipped. For a device described from specifications, **Check its controls** asks
for each control by its own name instead.

The same engine is `createControllerSetup` in `@bendyline/molen-client/controllers`, fed one
reading at a time.

## Add your controller to Molen

On the device page, **Copy controller report** copies a JSON report: the browser's id for the
device, its axis and button counts, its resting readings and the controls the player set up or
confirmed. Open an issue at [github.com/bendyline/molen](https://github.com/bendyline/molen/issues)
with the report and the device's name. A report from real hardware lets Molen ship the device as
verified for that browser and operating system.

## When a controller does not appear

Browsers hide a controller until it sends input while the page is open: press one of its buttons
or move a control. Chromium counts any axis past half travel, so levers resting at an end show a
flight controller at once. If the operating system lists a controller but the page never sees it,
restart the browser: it looks for new devices when the system reports one plugged in, and a page
reload does not make it look again.
