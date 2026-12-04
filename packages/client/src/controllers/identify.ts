// Who a browser gamepad is: USB ids and a product name parsed from `Gamepad.id`, a stable key
// for saved settings, and the browser engine and operating system (axis numbering differs
// between them).

import type { InputGamepad } from '../input';

/** What a browser reveals about a device through `Gamepad.id`. */
export interface GamepadIdentity {
  /** USB vendor id, four lower-case hex digits, when the browser reports it. */
  vendor?: string;
  /** USB product id, four lower-case hex digits, when the browser reports it. */
  product?: string;
  /** The product name without the browser's decorations. */
  name: string;
}

const pad4 = (hex: string): string => hex.toLowerCase().padStart(4, '0');

/**
 * Parse `Gamepad.id`. Chromium writes `Name (Vendor: 294b Product: 190e)` (with `STANDARD
 * GAMEPAD` inside the brackets for a standard layout), Firefox and Safari `294b-190e-Name`.
 * Anything else is a bare name.
 */
export function parseGamepadId(id: string): GamepadIdentity {
  const trimmed = id.trim();
  const chromium =
    /^(.*?)\s*\(([^()]*?)\bVendor:\s*([0-9a-f]{1,4})\s+Product:\s*([0-9a-f]{1,4})\s*\)\s*$/i.exec(
      trimmed,
    );
  if (chromium) {
    const [, name = '', , vendor = '', product = ''] = chromium;
    return { vendor: pad4(vendor), product: pad4(product), name: name.trim() || trimmed };
  }
  const prefixed = /^([0-9a-f]{1,4})-([0-9a-f]{1,4})-(.+)$/i.exec(trimmed);
  if (prefixed) {
    const [, vendor = '', product = '', name = ''] = prefixed;
    return { vendor: pad4(vendor), product: pad4(product), name: name.trim() };
  }
  // Chromium's XInput pads: "Xbox 360 Controller (XInput STANDARD GAMEPAD)".
  const decorated = /^(.*?)\s*\((?:[^()]*\bSTANDARD GAMEPAD\b[^()]*)\)\s*$/i.exec(trimmed);
  return { name: (decorated?.[1] ?? trimmed).trim() || trimmed };
}

/**
 * The key saved settings use for a device: `usb-<vendor>-<product>` when the browser reports
 * USB ids, else `name-<product name>`. Identical devices share a key.
 */
export function controllerDeviceKey(id: string): string {
  const identity = parseGamepadId(id);
  if (identity.vendor !== undefined && identity.product !== undefined)
    return `usb-${identity.vendor}-${identity.product}`;
  const slug = identity.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `name-${slug || 'controller'}`;
}

/** Browser engine and operating system: where a device's axes land depends on both. */
export interface InputPlatform {
  engine?: 'chromium' | 'gecko' | 'webkit';
  os?: 'windows' | 'mac' | 'linux' | 'android' | 'ios' | 'chromeos';
}

/** Enough of `navigator` to tell the platform; tests pass their own. */
export interface InputPlatformSource {
  userAgent?: string;
  userAgentData?: { platform?: string; brands?: ReadonlyArray<{ brand: string }> };
}

/** Detect the browser engine and operating system (both undefined outside a browser). */
export function detectInputPlatform(
  source: InputPlatformSource | undefined = typeof navigator === 'undefined'
    ? undefined
    : (navigator as InputPlatformSource),
): InputPlatform {
  if (source === undefined) return {};
  const ua = source.userAgent ?? '';
  const brands = source.userAgentData?.brands?.map((b) => b.brand).join(' ') ?? '';
  const engine: InputPlatform['engine'] =
    /Chromium|Google Chrome|Microsoft Edge|Opera/.test(brands) || /Chrome\/|CriOS|Edg\//.test(ua)
      ? 'chromium'
      : /Firefox\/|FxiOS/.test(ua)
        ? 'gecko'
        : /AppleWebKit/.test(ua)
          ? 'webkit'
          : undefined;
  const platform = `${source.userAgentData?.platform ?? ''} ${ua}`;
  const os: InputPlatform['os'] = /CrOS|Chrome OS/i.test(platform)
    ? 'chromeos'
    : /Android/i.test(platform)
      ? 'android'
      : /iPhone|iPad|iPod/i.test(platform)
        ? 'ios'
        : /Win/i.test(platform)
          ? 'windows'
          : /Mac/i.test(platform)
            ? 'mac'
            : /Linux|X11/i.test(platform)
              ? 'linux'
              : undefined;
  return { ...(engine ? { engine } : {}), ...(os ? { os } : {}) };
}

/** The browser's counts and layout of a pad: the thumbprint beyond its ids. */
export function gamepadThumbprint(pad: Pick<InputGamepad, 'axes' | 'buttons' | 'mapping'>): {
  axisCount: number;
  buttonCount: number;
  mapping: string;
} {
  return { axisCount: pad.axes.length, buttonCount: pad.buttons.length, mapping: pad.mapping };
}
