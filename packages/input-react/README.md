# @bendyline/molen-input-react

React controls screens for Molen: `ControlSettings`, one place where players remap keys and game
controllers per mode, with recognized flight sticks, throttle quadrants, pedals and wheels mapped
by what their controls are for, guided setup for the rest, calibration and live meters; and
`InputRemapper`, a raw profile editor.

Part of [Molen](https://molen.dev), an AI-legible 3D experience engine: a deterministic headless
kernel, a three.js client, and a dev loop an agent can drive end to end.

## Install

```sh
npm i @bendyline/molen-input-react @bendyline/molen-client react react-dom
```

Node >= 22.13, ESM only, one `.` export plus an optional `./style.css`. React 18 or 19 (or
preact/compat) and `@bendyline/molen-client` are peers. The screen edits a `ControlsModel` from
`@bendyline/molen-client/controllers`, which is framework-free; the core client does not need
React.

## Use

```tsx
import { createControlsModel } from '@bendyline/molen-client/controllers';
import { ControlSettings } from '@bendyline/molen-input-react';
import '@bendyline/molen-input-react/style.css'; // optional baseline

// Once, when the page starts: applies stored settings and maps recognized controllers.
const model = createControlsModel(input.map, {
  settings: JSON.parse(localStorage.getItem('controls') ?? 'null'),
  onChange: (settings, change) => {
    if (change.committed) localStorage.setItem('controls', JSON.stringify(settings));
  },
});
import('@bendyline/molen-client/controllers/database').then(({ CONTROLLER_DATABASE }) =>
  model.setDatabase(CONTROLLER_DATABASE),
);

// While the controls menu is open (gameplay input pauses until it unmounts):
<ControlSettings model={model} mode="pilot" actions={<button onClick={close}>Done</button>} />;
```

The host owns storage: the model reports one `molen/input-settings@1` document, holding only
what the player changed, and takes it back as `settings`. Add your own bindable actions with the
model's `groups` option; they appear on the screen beside the engine's.

## What's in it

| Export | For |
| --- | --- |
| `ControlSettings` | The whole screen: mode tabs, action rows with keys and controller bindings, live meters, bind by pressing or moving, devices, guided setup, calibration, controller reports, a raw profile under Advanced |
| `ActionList`, `DeviceList`, `DevicePage`, `SetupPanel`, `Meter` | Its parts, for a host composing its own layout inside `ControlSettings` (`useControls()` reads the shared state) |
| `useControlsModel`, `useControllerReadings` | Re-render on model changes; live readings with gameplay suspended |
| `CONTROL_SETTINGS_TEXT`, `controlSettingsText` | Every string with its English text, for the `strings` prop |
| `InputRemapper`, `useInputDevices` | The raw profile editor: key, button and axis learning, thresholds, calibration, dead zones, response curves |
| `./style.css` | Optional baseline with zero-specificity `:where()` selectors, themed with `--molen-controls-*` custom properties |

The package also publishes its `src/`, so a host can copy a component and change it.

## Status

0.x, versioned independently of the other `@bendyline/molen-*` packages. The markup is
semantic HTML with no CSS framework.

## Docs

- [Controllers and the controls screen](https://molen.dev/guide/controllers): settings, recognized
  controllers, levers and switches, host actions, theming and translating
- [Input profiles and joysticks](https://molen.dev/guide/input): profiles, command emission,
  calibration, browser requirements

MIT © Bendyline LLC
