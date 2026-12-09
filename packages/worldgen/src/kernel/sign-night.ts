/**
 * How a sign lights at night, carried in its mesh's spare vertex bytes so the lit signs of a batch
 * draw in the draw calls they already have: the plate color's fourth byte is the vertex's glow
 * (`SIGN_GLOW_MAX` at 255, 0 unlit), the ink color's fourth byte the sign's hours (0: whenever it
 * is dark), and the normal's pad byte a seed (0-127) for lights that move. A material adds the
 * vertex's own color times its glow as emitted light, scaled by how dark it is.
 *
 * The kind of light follows the sign's style, as signs are built: a cabinet or a capsule is a
 * box lit from inside (its face glows, the letters in it with their own color), mounted letters
 * are channel letters (each lit, its shadow dark), and a painted board or a framed one is lit
 * by lamps on its fascia about half the time (a dim wash over board and name alike). A roof
 * sign is always lit. A projecting sign lights as its storefront's does; the edges, cases,
 * posts and arms of every sign stay dark. About a third of mounted names are neon: lit tubes that
 * glow round the letters after dark, one in ten of them blinking or pulsing slowly.
 *
 * Hours: the ink byte's low four bits name an entry of `SIGN_HOURS` (0: whenever it is dark).
 * A sign so coded is lit only while its business is open by the local solar hour, give or take
 * half an hour by its seed. An OPEN sign always follows its hours; most name signs stay lit after
 * closing. On a sign that is not a screen, the next two bits are its effect (`SignEffect`).
 */
import type { StorefrontSign } from './types';

/** What lights a sign at night. */
export type SignLight = 'none' | 'wash' | 'face' | 'letters' | 'neon';

/** A neon sign's look over time: steady, blinking on and off, or pulsing slowly. */
export type SignEffect = 'none' | 'neon' | 'blink' | 'pulse';
const EFFECTS: readonly SignEffect[] = ['none', 'neon', 'blink', 'pulse'];

/**
 * When a business is open, local solar hours `[open, close)`; a close past midnight wraps. The
 * index is the hours code a sign carries: append, never reorder.
 */
export const SIGN_HOURS: Readonly<Record<SignHours, readonly [number, number]>> = {
  dark: [0, 24],
  retail: [10, 21],
  restaurant: [11, 22],
  nightlife: [16, 2],
  cafe: [7, 18],
  grocery: [7, 23],
  pharmacy: [8, 21],
  fastFood: [10, 24],
  allHours: [0, 24],
  office: [8, 18],
};
export type SignHours =
  | 'dark'
  | 'retail'
  | 'restaurant'
  | 'nightlife'
  | 'cafe'
  | 'grocery'
  | 'pharmacy'
  | 'fastFood'
  | 'allHours'
  | 'office';
/** `SIGN_HOURS` in code order (the shader's table). */
export const SIGN_HOURS_ORDER: readonly SignHours[] = [
  'dark',
  'retail',
  'restaurant',
  'nightlife',
  'cafe',
  'grocery',
  'pharmacy',
  'fastFood',
  'allHours',
  'office',
];

/** Whether hours `code` has its business open at local solar `hour` (the shader's own test). */
export function signOpenAt(code: number, hour: number): boolean {
  const name = SIGN_HOURS_ORDER[code];
  if (name === undefined || code === 0) return true;
  const [open, close] = SIGN_HOURS[name];
  const h = ((hour % 24) + 24) % 24;
  return open < close ? h >= open && h < close : h >= open || h < close;
}

/** The glow a vertex byte of 255 stands for: emitted light per unit of the vertex's color. */
export const SIGN_GLOW_MAX = 2.5;

/**
 * Glow of a sign's faces and of its letters, by its light. A lit face is a few times as bright
 * as a white wall under a street lamp; channel letters are brighter still; a wash is a lamp's.
 */
export const SIGN_GLOW: Readonly<Record<SignLight, { face: number; letters: number }>> = {
  none: { face: 0, letters: 0 },
  wash: { face: 0.3, letters: 0.3 },
  face: { face: 1.1, letters: 1.1 },
  letters: { face: 0, letters: 1.6 },
  neon: { face: 0, letters: 1.3 },
};

/** The share of mounted names that are neon, and of neon signs that blink or pulse. */
export const SIGN_NEON_SHARE = 0.35;
export const SIGN_ANIMATED_SHARE = 0.1;
/** The share of name signs that go dark when their business closes (the rest stay lit). */
export const SIGN_CLOSING_SHARE = 0.4;

/** The share of painted and framed boards whose fascia lamps are on. */
export const SIGN_WASH_SHARE = 0.5;

/** The night bytes of what a sign builder emits next (see the module comment). */
export interface SignNightBytes {
  /** Glow byte of faces (plates, bands, frames, rules). */
  face: number;
  /** Glow byte of letters and icons. */
  letters: number;
  /** Hours code; 0 lights whenever it is dark. */
  hours: number;
  /** Seed, 0-127. */
  seed: number;
}

/** A glow as its vertex byte. */
export function signGlowByte(glow: number): number {
  return Math.max(0, Math.min(255, Math.round((glow / SIGN_GLOW_MAX) * 255)));
}

/** FNV-1a of a string, unsigned. */
export function signHash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** A share 0..1 from `identity` and a salt. */
const draw = (identity: string, salt: string): number =>
  (signHash(`${identity}:${salt}`) % 10000) / 10000;

/**
 * How a sign lights, from its own `light` when it has one, else its style and mount, and for
 * washed boards and neon names its identity's hash.
 */
export function signLight(
  sign: Pick<StorefrontSign, 'style' | 'light'>,
  mount: 'wall' | 'projecting' | 'roof' | undefined,
  identity: string,
): SignLight {
  if (sign.light !== undefined) return sign.light;
  const style = sign.style ?? 'plate';
  if (mount === 'projecting') return 'face';
  if (style === 'cabinet' || style === 'pill' || style === 'marquee') return 'face';
  if (style === 'letters') return draw(identity, 'neon') < SIGN_NEON_SHARE ? 'neon' : 'letters';
  if (mount === 'roof') return 'wash';
  return (signHash(identity) % 1000) / 1000 < SIGN_WASH_SHARE ? 'wash' : 'none';
}

/** A neon sign's effect: as given, else steady or, for a share, blinking or pulsing. */
export function signEffect(light: SignLight, identity: string, given?: SignEffect): SignEffect {
  if (light !== 'neon') return 'none';
  if (given !== undefined) return given === 'none' ? 'neon' : given;
  if (draw(identity, 'animated') >= SIGN_ANIMATED_SHARE) return 'neon';
  return draw(identity, 'effect') < 0.5 ? 'blink' : 'pulse';
}

/**
 * The night bytes of a sign that lights with `light`, open by `hours`: an OPEN sign (`strict`)
 * always keeps them; a name sign does only for its share that goes dark at closing.
 */
export function signNightBytes(
  light: SignLight,
  identity: string,
  hours: SignHours = 'dark',
  strict = false,
  effect?: SignEffect,
): SignNightBytes {
  const glow = SIGN_GLOW[light];
  const kept = strict || draw(identity, 'closing') < SIGN_CLOSING_SHARE;
  const code = kept ? SIGN_HOURS_ORDER.indexOf(hours) : 0;
  return {
    face: signGlowByte(glow.face),
    letters: signGlowByte(glow.letters),
    hours: signEffectByte(code, signEffect(light, identity, effect)),
    seed: (signHash(`${identity}:seed`) >>> 8) & 0x7f,
  };
}

/** The ink byte of a sign that is not a screen: its hours code and its effect. */
export function signEffectByte(hours: number, effect: SignEffect): number {
  return (hours & 15) | (EFFECTS.indexOf(effect) << 4);
}

/** How a free-standing board is lit (`BoardRequest.light`). */
export type BoardLight = 'none' | 'front' | 'back' | 'screen';

/**
 * A board's glow by its light: lamps on a bulletin light it about as a lamp lights a wall, a
 * board lit from inside is a lit face, and a screen is brighter than either.
 */
export const BOARD_GLOW: Readonly<Record<BoardLight, number>> = {
  none: 0,
  front: 0.45,
  back: 1,
  screen: 1.4,
};

/** A board's light: as asked, else by mount (pylons and poster boxes from inside). */
export function boardLight(mount: string, light: BoardLight | undefined): BoardLight {
  return light ?? (mount === 'pylon' || mount === 'stand' ? 'back' : 'front');
}

/** Seconds a screen shows each of its slides. */
export const SIGN_SLIDE_DWELL = 8;

/**
 * The ink color's fourth byte: the hours code in its low four bits, then the slide this vertex
 * belongs to (0-3), then how many slides its screen shows less one (0: not a screen).
 */
export function signInkByte(hours: number, slide = 0, slides = 1): number {
  return (hours & 15) | ((slide & 3) << 4) | (((Math.max(1, slides) - 1) & 3) << 6);
}

/** Nothing lit: the bytes a builder starts with. */
export const SIGN_DARK: Readonly<SignNightBytes> = Object.freeze({
  face: 0,
  letters: 0,
  hours: 0,
  seed: 0,
});
