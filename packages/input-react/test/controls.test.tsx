import { InputMap } from '@bendyline/molen-client';
import { createControlsModel } from '@bendyline/molen-client/controllers';
import { navigationInputProfiles } from '@bendyline/molen-client/navigation';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { ControlSettings, controlSettingsText } from '../src/index';

it('renders every mode tab and the chosen mode without browser globals', () => {
  const profiles = navigationInputProfiles();
  const input = new InputMap({ ...profiles.orbit, profiles, getGamepads: () => [] });
  const model = createControlsModel(input, { platform: {} });
  const html = renderToStaticMarkup(
    <ControlSettings
      model={model}
      mode="pilot"
      strings={{ 'mode.camera': 'Free camera', title: 'Controller settings' }}
    />,
  );
  for (const label of ['On foot', 'Driving', 'Flying', 'Free camera', 'Advanced'])
    expect(html).toContain(label);
  expect(html).toContain('Controller settings');
  expect(html).toContain('Throttle or collective');
  expect(html).toContain('data-molen-controls');
  expect(html).toContain('Can’t see your controller?');
});

it('offers the progressive keys switch where keys steer, as the settings have it', () => {
  const profiles = navigationInputProfiles();
  const input = new InputMap({ ...profiles.orbit, profiles, getGamepads: () => [] });
  const model = createControlsModel(input, {
    platform: {},
    settings: { format: 'molen/input-settings@1', keyboard: { progressive: false } },
  });
  const render = (mode: string, hide: readonly 'keyboard'[] = []) =>
    renderToStaticMarkup(<ControlSettings model={model} mode={mode} hide={hide} />);
  const flying = render('pilot');
  expect(flying).toContain('Progressive movement keys');
  expect(flying).toMatch(/data-part="keyboard-option"><input type="checkbox"\/>/);
  model.setProgressiveKeys(true);
  expect(render('walk')).toMatch(/<input type="checkbox" checked=""\/>/);
  // The free camera's keys are never progressive; a host can leave the switch out.
  expect(render('camera')).not.toContain('Progressive movement keys');
  expect(render('pilot', ['keyboard'])).not.toContain('Progressive movement keys');
});

it('fills strings from a host lookup, then English, then the catalog label', () => {
  expect(controlSettingsText('row.add', undefined, { action: 'Pitch' })).toBe(
    'Add a binding for Pitch',
  );
  expect(controlSettingsText('action.pitch', () => undefined, undefined, 'Pitch')).toBe('Pitch');
  expect(controlSettingsText('title', (key) => (key === 'title' ? 'Steuerung' : undefined))).toBe(
    'Steuerung',
  );
});
