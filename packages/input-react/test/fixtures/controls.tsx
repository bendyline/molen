import { type InputGamepad, InputMap } from '@bendyline/molen-client';
import {
  type ControlsModel,
  createControlsModel,
  navigationControlCatalog,
} from '@bendyline/molen-client/controllers';
import { navigationInputProfiles } from '@bendyline/molen-client/navigation';
import type { ControllerDescriptor, InputSettings } from '@bendyline/molen-schema';
import { createRoot } from 'react-dom/client';
import { ControlSettings } from '../../src/index';

declare global {
  interface Window {
    pads: InputGamepad[];
    saved: InputSettings[];
    model: ControlsModel;
    controls: InputMap;
  }
}

/** The Honeycomb Echo as Chrome 158 on Windows read it on 2026-11-27, at rest. */
const echo: InputGamepad = {
  id: 'Echo Aviation Controller (Vendor: 294b Product: 190e)',
  index: 0,
  connected: true,
  mapping: '',
  axes: [0, 0, 1, 0, 0, 1, 1, 1, 0, 1227133568],
  buttons: Array.from({ length: 25 }, (_, i) => ({
    pressed: i === 13 || i === 15,
    value: i === 13 || i === 15 ? 1 : 0,
  })),
};
const mystery: InputGamepad = {
  id: 'Mystery Pedals (Vendor: 1234 Product: abcd)',
  index: 1,
  connected: true,
  mapping: '',
  axes: [0, 1, 1],
  buttons: [{ pressed: false, value: 0 }],
};
window.pads = (window as { withMystery?: boolean }).withMystery ? [echo, mystery] : [echo];
window.saved = [];

const testEcho: ControllerDescriptor = {
  format: 'molen/controller@1',
  id: 'test-echo',
  name: 'Test Echo',
  kind: 'flight-gamepad',
  match: [{ vendor: '294b', product: '190e' }],
  controls: [
    {
      id: 'stick-x',
      label: 'Stick left / right',
      type: 'stick',
      usage: 'x',
      rest: 'center',
      role: 'roll',
    },
    {
      id: 'stick-y',
      label: 'Stick forward / back',
      type: 'stick',
      usage: 'y',
      rest: 'center',
      role: 'pitch',
    },
    {
      id: 'lever-1',
      label: 'Lever 1',
      type: 'lever',
      usage: 'z',
      rest: 'max',
      role: 'power',
      invert: true,
    },
    { id: 'lever-2', label: 'Lever 2', type: 'lever', usage: 'rz', rest: 'max' },
    { id: 'hat', label: 'Hat switch', type: 'hat', usage: 'hat', role: 'look' },
  ],
  layouts: [
    { when: { engine: 'chromium', os: 'windows' }, numbering: 'hid-usage', verified: '2026-11-27' },
  ],
  status: 'verified',
};

const profiles = navigationInputProfiles();
window.controls = new InputMap({
  ...profiles.orbit,
  profiles,
  profile: 'pilot',
  target: window,
  getGamepads: () => window.pads,
});
window.model = createControlsModel(window.controls, {
  catalog: navigationControlCatalog({
    groups: [
      {
        id: 'host',
        label: 'Host app',
        modes: 'all',
        actions: [
          {
            id: 'host-tablet',
            label: 'Open the tablet',
            kind: 'button',
            action: 'host-tablet',
            keys: ['KeyY'],
          },
        ],
      },
    ],
  }),
  database: [testEcho],
  platform: { engine: 'chromium', os: 'windows' },
  onChange: (settings, change) => {
    if (change.committed) window.saved.push(settings);
  },
});

createRoot(document.getElementById('root') as HTMLElement).render(
  <ControlSettings model={window.model} mode="pilot" />,
);
