// Live action values from raw device readings, for a controls screen: gameplay input is
// suspended while players remap, so the screen evaluates a profile's controller bindings itself.

import type { InputDevice, InputProfile } from '@bendyline/molen-schema';
import { type InputGamepad, normalizeInputAxis } from '../input';

/**
 * Each action's value from the profile's axis and button bindings over these readings (the
 * strongest contribution wins, as in InputMap); keys and held-button blocking do not apply.
 */
export function evaluateInputProfile(
  profile: Pick<InputProfile, 'axes' | 'buttons'>,
  pads: readonly InputGamepad[],
): Map<string, number> {
  const values = new Map<string, number>();
  const contribute = (action: string, value: number): void => {
    if (Number.isFinite(value) && Math.abs(value) > Math.abs(values.get(action) ?? 0))
      values.set(action, value);
  };
  const reaches = (device: InputDevice | undefined, pad: InputGamepad): boolean =>
    (device?.id === undefined || device.id === pad.id) &&
    (device?.index === undefined || device.index === pad.index) &&
    (device?.mapping === undefined || device.mapping === pad.mapping);
  for (const pad of pads) {
    for (const binding of profile.axes ?? []) {
      const raw = pad.axes[binding.axis];
      if (raw !== undefined && reaches(binding.device, pad))
        contribute(binding.action, normalizeInputAxis(raw, binding));
    }
    for (const binding of profile.buttons ?? []) {
      const button = pad.buttons[binding.button];
      if (button === undefined || !reaches(binding.device, pad)) continue;
      const down =
        button.value >= (binding.threshold ?? 0.5) ||
        (binding.threshold === undefined && button.pressed);
      if (down) contribute(binding.action, 1);
      else if (binding.release !== undefined) contribute(binding.release, 1);
    }
  }
  return values;
}

const KEY_NAMES: Readonly<Record<string, string>> = {
  Space: 'Space',
  Backspace: 'Backspace',
  Enter: 'Enter',
  Tab: 'Tab',
  Escape: 'Esc',
  Equal: '=',
  Minus: '−',
  BracketLeft: '[',
  BracketRight: ']',
  Semicolon: ';',
  Quote: "'",
  Comma: ',',
  Period: '.',
  Slash: '/',
  Backslash: '\\',
  Backquote: '`',
  NumpadAdd: 'Num +',
  NumpadSubtract: 'Num −',
  NumpadMultiply: 'Num *',
  NumpadDivide: 'Num /',
  NumpadEnter: 'Num Enter',
  NumpadDecimal: 'Num .',
  PageUp: 'Page Up',
  PageDown: 'Page Down',
  Home: 'Home',
  End: 'End',
  Insert: 'Insert',
  Delete: 'Delete',
  ShiftLeft: 'Left Shift',
  ShiftRight: 'Right Shift',
  ControlLeft: 'Left Ctrl',
  ControlRight: 'Right Ctrl',
  AltLeft: 'Left Alt',
  AltRight: 'Right Alt',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Mouse0: 'Left click',
  Mouse1: 'Middle click',
  Mouse2: 'Right click',
};

/** How a `KeyboardEvent.code` is written on the key: `KeyR` → `R`, `Numpad7` → `Num 7`. */
export function keyLabel(code: string): string {
  const letter = /^Key([A-Z])$/.exec(code);
  if (letter) return letter[1] as string;
  const digit = /^Digit(\d)$/.exec(code);
  if (digit) return digit[1] as string;
  const pad = /^Numpad(\d)$/.exec(code);
  if (pad) return `Num ${pad[1]}`;
  return KEY_NAMES[code] ?? code;
}
