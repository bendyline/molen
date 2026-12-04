// Settings saved by the retired "Joystick and controller settings" dialog
// (`createNavigationControls`): one whole profile per navigation mode, with each controller
// binding tied to an exact `Gamepad.id`. Each device's bindings become that device's bindings in
// the new settings; keys were never restored from these saves, so they are left out.

import type {
  GamepadAxisBinding,
  InputControlBinding,
  InputProfile,
  InputSettings,
} from '@bendyline/molen-schema';
import type { ControlCatalog } from './catalog';
import { controlBindingsFromProfile } from './compile';
import { controllerDeviceKey, parseGamepadId } from './identify';

/**
 * Before the default look axes needed a standard-layout gamepad, saves held them for any
 * controller; an untouched default look binding gets the selector the defaults carry now.
 */
function upgradeLookAxis(binding: GamepadAxisBinding): GamepadAxisBinding {
  const look: ReadonlyArray<[number, string, string]> = [
    [2, 'nav-look-left', 'negative'],
    [2, 'nav-look-right', 'positive'],
    [3, 'nav-look-up', 'negative'],
    [3, 'nav-look-down', 'positive'],
  ];
  const untouched =
    Object.keys(binding).length === 3 &&
    look.some(
      ([axis, action, mode]) =>
        binding.axis === axis && binding.action === action && binding.mode === mode,
    );
  return untouched ? { ...binding, device: { mapping: 'standard' } } : binding;
}

/**
 * Convert the old dialog's save (`{ walk: InputProfile, pilot: InputProfile, … }`) to settings.
 * Returns undefined when there is nothing to keep.
 */
export function migrateNavigationControlsV1(
  saved: unknown,
  catalog: ControlCatalog,
): InputSettings | undefined {
  if (saved === null || typeof saved !== 'object') return undefined;
  const out: InputSettings = { format: 'molen/input-settings@1' };
  for (const mode of catalog.modes) {
    const name = mode.profiles.find((profile) => Object.hasOwn(saved, profile));
    if (name === undefined) continue;
    const stored = (saved as Record<string, unknown>)[name] as Partial<InputProfile> | null;
    if (stored === null || typeof stored !== 'object') continue;
    const axes = Array.isArray(stored.axes) ? stored.axes.map(upgradeLookAxis) : [];
    const buttons = Array.isArray(stored.buttons) ? stored.buttons : [];
    const ids = new Set(
      [...axes, ...buttons].flatMap((binding) =>
        binding?.device?.id !== undefined ? [binding.device.id] : [],
      ),
    );
    for (const id of ids) {
      const key = controllerDeviceKey(id);
      const index = [...axes, ...buttons].find((b) => b.device?.id === id)?.device?.index ?? 0;
      const bindings: InputControlBinding[] = controlBindingsFromProfile(
        { axes, buttons },
        { id, index, mapping: '' },
        { controls: [] },
        mode,
      );
      if (bindings.length === 0) continue;
      out.modes ??= {};
      out.modes[mode.id] ??= {};
      const target = out.modes[mode.id];
      if (target === undefined) continue;
      target.devices ??= {};
      target.devices[key] = bindings;
      out.devices ??= {};
      out.devices[key] = { name: parseGamepadId(id).name };
    }
  }
  return out.modes === undefined ? undefined : out;
}
