import { readFileSync } from 'node:fs';
import { createGlyphAtlasSet } from '@bendyline/molen-materials/text';
import { describe, expect, it } from 'vitest';
import { buildBoardMesh } from '../../src/kernel/boards';
import { MeshBufferBuilder } from '../../src/kernel/mesh-buffers';
import {
  buildSignMesh,
  SIGN_EMITTER_STRIDE,
  type SignMeshBuffers,
  type SignPlacement,
  signMeshTransferables,
} from '../../src/kernel/sign-mesh';
import {
  BOARD_GLOW,
  boardLight,
  SIGN_CLOSING_SHARE,
  SIGN_GLOW,
  SIGN_GLOW_MAX,
  SIGN_HOURS_ORDER,
  type SignHours,
  signEffect,
  signEffectByte,
  signGlowByte,
  signInkByte,
  signLight,
  signNightBytes,
  signOpenAt,
} from '../../src/kernel/sign-night';
import { buildStorefronts } from '../../src/kernel/storefronts';
import type { BoardFace, BoardRequest, StorefrontSign } from '../../src/kernel/types';
import '../../src/kernel';

const glyphs = createGlyphAtlasSet([
  JSON.parse(
    readFileSync(
      new URL('../../../../content/earth/fonts/signs.glyphs.json', import.meta.url),
      'utf8',
    ),
  ),
]);

const placement = (identity: string, sign: StorefrontSign, mount?: 'roof'): SignPlacement => ({
  identity,
  sign,
  x: 0,
  y: 4,
  z: 0,
  yaw: 0,
  maxWidth: 6,
  height: 0.9,
  ...(mount !== undefined ? { mount, posts: 1 } : {}),
});

/** Each vertex's glow byte, split by solid faces and letters (by the index ranges). */
function glows(mesh: SignMeshBuffers): { solid: Set<number>; letters: Set<number> } {
  const solid = new Set<number>(),
    letters = new Set<number>();
  mesh.indices.forEach((v, i) => {
    (i < mesh.plateIndexCount ? solid : letters).add(mesh.plate[v * 4 + 3] as number);
  });
  return { solid, letters };
}

describe('sign night bytes', () => {
  it('lights a sign as its style is built', () => {
    expect(signLight({ style: 'cabinet' }, 'wall', 'x')).toBe('face');
    expect(signLight({ style: 'pill' }, 'wall', 'x')).toBe('face');
    // Mounted names are channel letters, a third of them neon; an OPEN sign says it is neon.
    const mounted = Array.from({ length: 600 }, (_, i) =>
      signLight({ style: 'letters' }, 'wall', `name:${i}`),
    );
    const neon = mounted.filter((light) => light === 'neon').length / mounted.length;
    expect(neon).toBeGreaterThan(0.28);
    expect(neon).toBeLessThan(0.42);
    expect(new Set(mounted)).toEqual(new Set(['letters', 'neon']));
    expect(signLight({ style: 'letters', light: 'neon' }, 'wall', 'x')).toBe('neon');
    expect(signLight({ style: 'plate' }, 'roof', 'x')).toBe('wash');
    expect(signLight({ style: 'plate' }, 'projecting', 'x')).toBe('face');
    // About half the painted boards have their fascia lamps on.
    const washed = Array.from({ length: 400 }, (_, i) => signLight({}, 'wall', `shop:${i}`));
    const share = washed.filter((light) => light === 'wash').length / washed.length;
    expect(share).toBeGreaterThan(0.4);
    expect(share).toBeLessThan(0.6);
    expect(new Set(washed)).toEqual(new Set(['wash', 'none']));
    // Bytes round-trip the glow, and the ink byte packs hours, slide and slide count.
    expect((signGlowByte(SIGN_GLOW.face.face) / 255) * SIGN_GLOW_MAX).toBeCloseTo(1.1, 1);
    expect(signGlowByte(99)).toBe(255);
    expect(signInkByte(5, 2, 3)).toBe(5 | (2 << 4) | (2 << 6));
    expect(signInkByte(0)).toBe(0);
  });

  it('gives each lit sign one emitter in front of its face, and a dark board none', () => {
    const cabinet: StorefrontSign = {
      text: 'BENDY',
      plate: '#c4392d',
      ink: '#ffffff',
      font: 'bold',
      style: 'cabinet',
      hours: 'retail',
    };
    const dark: StorefrontSign = {
      text: 'DARK',
      plate: '#2a2a2a',
      ink: '#ffffff',
      font: 'bold',
      light: 'none',
    };
    const mesh = buildSignMesh(
      [placement('lit', cabinet), { ...placement('dark', dark), x: 20 }],
      glyphs,
      10,
    ).mesh;
    const emitters = mesh?.emitters;
    if (emitters === undefined) throw new Error('no emitters');
    expect(emitters.length).toBe(SIGN_EMITTER_STRIDE);
    const [x, y, z, nx, nz, area, r, g, b, code] = Array.from(emitters);
    // In front of the wall it faces (+z), at the sign's height, over its plate's width.
    expect(nz).toBeCloseTo(1, 3);
    expect(nx).toBeCloseTo(0, 3);
    expect(z).toBeGreaterThan(0.5);
    expect(x).toBeCloseTo(0, 0);
    expect(y).toBeCloseTo(4, 0);
    expect(area).toBeGreaterThan(0.5);
    // Red, mostly: its face is red and its white letters a smaller share.
    expect(r as number).toBeGreaterThan(g as number);
    expect(r as number).toBeGreaterThan(b as number);
    // Its hours travel with it, and its seed above them.
    expect((code as number) % 16).toBe(SIGN_HOURS_ORDER.indexOf('retail'));
    expect(signMeshTransferables(mesh)).toContain(emitters.buffer);
  });

  it('rings a marquee with bulbs that blink in turn, a step of the cycle apart', () => {
    const sign: StorefrontSign = {
      text: 'ROYALE',
      plate: '#5a1426',
      ink: '#ffd86b',
      font: 'bold',
      style: 'marquee',
    };
    expect(signLight(sign, 'wall', 'marquee')).toBe('face');
    const mesh = buildSignMesh([placement('marquee', sign)], glyphs, 10).mesh;
    if (mesh === undefined) throw new Error('no sign');
    // Bulbs are the faces whose ink byte says blink; their seeds step round the border.
    const blink = signEffectByte(0, 'blink');
    const seeds = new Set<number>();
    for (let v = 0; v < mesh.positions.length / 3; v++)
      if (mesh.ink[v * 4 + 3] === blink) seeds.add(mesh.normals[v * 4 + 3] as number);
    expect(seeds.size).toBeGreaterThanOrEqual(8);
    // The face and letters are lit and steady, as a cabinet's.
    expect(glows(mesh).letters).toEqual(new Set([signGlowByte(SIGN_GLOW.face.letters)]));
  });

  it('moves a neon sign as given, and ignores the movement on a sign that is not neon', () => {
    expect(signEffect('neon', 'any', 'blink')).toBe('blink');
    expect(signEffect('neon', 'any', 'none')).toBe('neon');
    expect(signEffect('letters', 'any', 'pulse')).toBe('none');
    expect(signNightBytes('neon', 'any', 'dark', false, 'pulse').hours).toBe(
      signEffectByte(0, 'pulse'),
    );
  });

  it('lights a cabinet face and its letters, and leaves its case and edges dark', () => {
    const sign: StorefrontSign = {
      text: 'BENDY',
      plate: '#f4ead5',
      ink: '#1f3f5b',
      font: 'bold',
      style: 'cabinet',
    };
    const mesh = buildSignMesh([placement('cabinet', sign)], glyphs, 10).mesh;
    if (mesh === undefined) throw new Error('no sign');
    const lit = signGlowByte(SIGN_GLOW.face.face);
    const { solid, letters } = glows(mesh);
    expect(solid).toEqual(new Set([0, lit]));
    expect(letters).toEqual(new Set([lit]));
    // The faces that look out are the lit ones: every lit vertex's normal points out of the wall.
    for (let v = 0; v < mesh.positions.length / 3; v++)
      if (mesh.plate[v * 4 + 3] === lit) expect(mesh.normals[v * 4 + 2]).toBe(127);
  });

  it('lights mounted letters and not their shadows; a dark painted board stays dark', () => {
    const letters: StorefrontSign = {
      text: 'MOLEN',
      plate: '#2a2d31',
      ink: '#ffd060',
      font: 'bold',
      style: 'letters',
    };
    const channel = Array.from({ length: 50 }, (_, i) => `l${i}`).find(
      (id) => signLight({ style: 'letters' }, 'wall', id) === 'letters',
    ) as string;
    const mesh = buildSignMesh([placement(channel, letters)], glyphs, 10).mesh;
    if (mesh === undefined) throw new Error('no sign');
    const shown = glows(mesh);
    // Letters lit; their shadows, a pass of the same letters, dark.
    expect(shown.letters).toEqual(new Set([0, signGlowByte(SIGN_GLOW.letters.letters)]));
    // A painted board whose lamps are off: nothing glows.
    const identity = Array.from({ length: 50 }, (_, i) => `p${i}`).find(
      (id) => signLight({ style: 'plate' }, 'wall', id) === 'none',
    ) as string;
    const dark = buildSignMesh(
      [placement(identity, { ...letters, style: 'plate' })],
      glyphs,
      10,
    ).mesh;
    if (dark === undefined) throw new Error('no sign');
    const none = glows(dark);
    expect([...none.solid, ...none.letters].every((g) => g === 0)).toBe(true);
    // A roof sign is always lit.
    const roof = buildSignMesh(
      [placement(identity, { ...letters, style: 'plate' }, 'roof')],
      glyphs,
      10,
    ).mesh;
    if (roof === undefined) throw new Error('no sign');
    expect(glows(roof).letters).toEqual(new Set([signGlowByte(SIGN_GLOW.wash.letters)]));
  });

  it('opens a sign by its business hours, and makes a share of neon signs blink or pulse', () => {
    // Hours wrap past midnight for nightlife; code 0 is lit whenever it is dark.
    const code = (hours: SignHours) => SIGN_HOURS_ORDER.indexOf(hours);
    expect(signOpenAt(0, 3)).toBe(true);
    expect(signOpenAt(code('retail'), 20)).toBe(true);
    expect(signOpenAt(code('retail'), 22)).toBe(false);
    expect(signOpenAt(code('nightlife'), 1)).toBe(true);
    expect(signOpenAt(code('nightlife'), 3)).toBe(false);
    expect(signOpenAt(code('cafe'), 20)).toBe(false);
    // An OPEN sign keeps its hours; a name sign keeps them only for its share that closes.
    const open = signNightBytes('neon', 'shop:open', 'restaurant', true);
    expect(open.hours & 15).toBe(code('restaurant'));
    const names = Array.from({ length: 400 }, (_, i) =>
      signNightBytes('face', `shop:${i}`, 'restaurant'),
    );
    const closing = names.filter((bytes) => (bytes.hours & 15) !== 0).length / names.length;
    expect(closing).toBeGreaterThan(SIGN_CLOSING_SHARE - 0.08);
    expect(closing).toBeLessThan(SIGN_CLOSING_SHARE + 0.08);
    // A neon sign's effect rides in the next two bits; about one in ten moves.
    const effects = Array.from({ length: 1000 }, (_, i) => signEffect('neon', `neon:${i}`));
    const moving = effects.filter((effect) => effect !== 'neon').length / effects.length;
    expect(moving).toBeGreaterThan(0.06);
    expect(moving).toBeLessThan(0.14);
    expect(new Set(effects)).toEqual(new Set(['neon', 'blink', 'pulse']));
    expect(signEffect('face', 'x')).toBe('none');
    expect(signEffectByte(2, 'pulse')).toBe(2 | (3 << 4));
    // An OPEN sign stands in the window beside the door, neon, lit strictly by its hours.
    const outline: [number, number][] = [
      [0, 0],
      [12, 0],
      [12, 10],
      [0, 10],
    ];
    const named: SignPlacement[] = [];
    buildStorefronts(
      [
        {
          identity: 'cafe',
          at: [6, -1],
          signModel: 'builtin:sign.restaurant',
          accent: '#1f3f5b',
          width: 9,
          sign: { text: 'BENDY', plate: '#1f3f5b', ink: '#f4ead5', hours: 'cafe' },
          open: { text: 'OPEN', hours: 'cafe' },
        },
      ],
      outline,
      0,
      () => 10,
      undefined,
      false,
      new MeshBufferBuilder(),
      false,
      named,
    );
    const sign = named.find((placement) => placement.identity === 'cafe:open');
    expect(sign?.sign).toMatchObject({ text: 'OPEN', light: 'neon', hours: 'cafe' });
    expect(sign?.open).toBe(true);
    expect(sign?.y).toBeCloseTo(1.75, 6);
    const mesh = buildSignMesh(named, glyphs, 10).mesh;
    if (mesh === undefined) throw new Error('no sign');
    const inks = new Set<number>();
    for (let v = 0; v < mesh.ink.length / 4; v++) inks.add((mesh.ink[v * 4 + 3] as number) & 15);
    expect(inks.has(code('cafe'))).toBe(true);
  });

  it('lights boards by their light and puts each screen slide in its place', () => {
    const face: BoardFace = { plate: '#1f3f5b', ink: '#f4ead5', text: 'BENDY COLA' };
    const board = (light?: BoardRequest['light'], slides?: BoardFace[]): BoardRequest => ({
      identity: `board:${light ?? 'default'}`,
      at: [0, 0],
      yaw: 0,
      mount: 'pole',
      width: 14.6,
      height: 4.3,
      clearance: 7.5,
      frame: '#6f7378',
      faces: [face],
      ...(light !== undefined ? { light } : {}),
      ...(slides !== undefined ? { slides } : {}),
    });
    const ground = { sampleHeight: () => 0 };
    expect(boardLight('pole', undefined)).toBe('front');
    expect(boardLight('pylon', undefined)).toBe('back');
    expect(boardLight('stand', undefined)).toBe('back');
    const front = buildBoardMesh([board()], glyphs, ground, 4);
    if (front === undefined) throw new Error('no board');
    // Its faces glow as lamps light them; its frame, edges and mast are dark.
    expect(glows(front).solid).toEqual(new Set([0, signGlowByte(BOARD_GLOW.front)]));
    expect(
      new Set(Array.from({ length: front.ink.length / 4 }, (_, v) => front.ink[v * 4 + 3])),
    ).toEqual(new Set([0]));
    const screen = buildBoardMesh(
      [
        board('screen', [
          { ...face, text: 'MOLEN' },
          { ...face, text: 'QUALLA' },
        ]),
      ],
      glyphs,
      ground,
      4,
    );
    if (screen === undefined) throw new Error('no board');
    // Three slides, each its own vertices; the structure is no slide's.
    const codes = new Set<number>();
    for (let v = 0; v < screen.ink.length / 4; v++) codes.add(screen.ink[v * 4 + 3] as number);
    expect(codes).toEqual(
      new Set([0, signInkByte(0, 0, 3), signInkByte(0, 1, 3), signInkByte(0, 2, 3)]),
    );
    expect(glows(screen).solid.has(signGlowByte(BOARD_GLOW.screen))).toBe(true);
    // Seeds stay within the shader's 0-127.
    expect(Math.max(...Array.from(screen.normals.filter((_, i) => i % 4 === 3)))).toBeLessThan(128);
  });
});
