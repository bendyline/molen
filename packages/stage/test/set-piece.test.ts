import { registerFiguresSchema } from '@bendyline/molen-figures/schema';
import { validateByKind } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import {
  compileSetPiece,
  directSetPiece,
  gestureFrame,
  lintSetPiece,
  readingSeconds,
  restingHands,
  type SetPieceDoc,
  type SetPieceShot,
  sameSide,
  shotPose,
} from '../src/index';
import { build } from './bot';

const LOGO = {
  aspect: 3,
  shapes: [
    {
      color: '#c0392b',
      points: [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    },
  ],
};

/** A small airfield office: a building with a board, a car, a plane, a chief, the player and a visitor. */
const welcome: SetPieceDoc = {
  format: 'molen/set-piece@1',
  name: 'Welcome',
  look: 'morning',
  seed: 'test',
  set: {
    ground: 'tarmac',
    props: [
      {
        id: 'office',
        building: { size: [14, 6.5, 11], boards: [{ graphic: LOGO, width: 6 }] },
        at: [0, -12],
        facing: 0,
      },
      {
        id: 'car',
        model: 'molen.entities.vehicle.sedan',
        at: [-7, -1],
        facing: 90,
        size: [1.9, 1.5, 4.7],
      },
      {
        id: 'plane',
        model: 'molen.entities.aircraft.cessna_172s',
        at: [9, -2],
        facing: 200,
        size: [11, 2.7, 8.3],
      },
    ],
  },
  marks: { gate: [-14, 6] },
  cast: [
    {
      id: 'chief',
      name: 'Crew chief',
      figure: { preset: 'human.adult' },
      at: [1.1, 0],
      facing: 'you',
    },
    {
      id: 'you',
      figure: { preset: 'human.adult' },
      at: [-1.1, 1.2],
      facing: 'chief',
      silent: true,
    },
    { id: 'guest', name: 'Ana P.', figure: { preset: 'human.elder' }, at: 'gate', offstage: true },
  ],
  script: [
    {
      say: 'You must be the new boss. Welcome to Sound Tours.',
      who: 'chief',
      gesture: 'wave',
      mood: 'happy',
    },
    {
      say: "It's a small outfit. One car, one plane, and me.",
      who: 'chief',
      focus: 'car',
      gesture: 'point',
    },
    {
      say: 'Tourists come to us to see places with a story, and you take them: on foot, by road or by air.',
      who: 'chief',
      gesture: 'talk',
    },
    { do: 'enter', who: 'guest', target: 'chief' },
    {
      say: 'Boss, this is Ana. She wants to see the falls.',
      who: 'chief',
      to: 'you',
      gesture: 'present',
    },
    {
      say: "I've waited forty years for this. Thank you!",
      who: 'guest',
      to: 'you',
      mood: 'delighted',
    },
    { pause: 0.8, cue: 'card' },
    { say: 'Go on, boss.', who: 'chief', shot: { kind: 'behind', on: 'you' } },
  ],
};

function compile(doc: SetPieceDoc = welcome) {
  const r = compileSetPiece(doc);
  if (!r.ok) throw new Error(r.formatted);
  return r;
}

describe('set pieces compile', () => {
  it('stages a data-only scene with the set dressed and the cast on their marks', () => {
    const r = compile();
    expect(r.scene.scripts).toEqual([]);
    registerFiguresSchema();
    const v = validateByKind('scene', r.scene);
    if (!v.ok) throw new Error(v.formatted);
    const ids = r.scene.entities.map((e) => e.id);
    expect(ids).toEqual(
      expect.arrayContaining(['ground', 'office', 'office-roof', 'chief', 'you', 'guest']),
    );
    // Models are the player's to draw from the host's content: no entity for them.
    expect(ids).not.toContain('car');
    expect(r.plan.models.map((m) => m.type)).toEqual([
      'molen.entities.vehicle.sedan',
      'molen.entities.aircraft.cessna_172s',
    ]);
    // The scene builds and runs without scripts.
    const world = build(r.scene);
    for (let i = 0; i < 10; i++) world.step();
    expect(r.info).toMatchObject({ beats: 8, lines: 6, cast: ['chief', 'you', 'guest'] });
  });

  it('paints surfaces on the ground, each over the last, and lets people stand on them', () => {
    const r = compile({
      ...welcome,
      set: {
        ...welcome.set,
        ground: 'grass',
        surfaces: [
          { ground: 'tarmac', at: [0, -2], size: [40, 30] },
          { color: '#e3b21b', at: [0, 9], size: [0.3, 200], facing: 90 },
        ],
      },
    });
    registerFiguresSchema();
    const v = validateByKind('scene', r.scene);
    if (!v.ok) throw new Error(v.formatted);
    const pad = r.scene.entities.find((e) => e.id === 'surface-0');
    const line = r.scene.entities.find((e) => e.id === 'surface-1');
    const top = (e: typeof pad): number => {
      const t = e?.components.transform as { pos: number[] };
      const size = (e?.components.renderable as { primitive: { size: number[] } }).primitive.size;
      return (t.pos[1] as number) + (size[1] as number) / 2;
    };
    // The first surface is at the cast's feet, each later one a step (2 cm) over the last, and the
    // ground a step below the first: millimeters apart, they flickered through one another.
    expect(top(pad)).toBeCloseTo(0, 3);
    expect(top(line)).toBeCloseTo(0.02, 3);
    expect(top(r.scene.entities.find((e) => e.id === 'ground'))).toBeCloseTo(-0.02, 3);
    // The cast keep their marks on the pad: a surface is not a prop to be moved out of.
    const chief = r.scene.entities.find((e) => e.id === 'chief');
    expect((chief?.components.transform as { pos: number[] }).pos[0]).toBeCloseTo(1.1, 3);
    // And the camera does not frame it: the opening shot is the same as without surfaces.
    expect(directSetPiece(r.plan)[0]?.from).toEqual(directSetPiece(compile().plan)[0]?.from);
  });

  it('opens on a wide set from low enough to see the sky over it', () => {
    const [first] = directSetPiece(compile().plan);
    const p = first?.from as { position: number[]; lookAt: number[] };
    const down = Math.atan2(
      (p.position[1] as number) - (p.lookAt[1] as number),
      Math.hypot(
        (p.position[0] as number) - (p.lookAt[0] as number),
        (p.position[2] as number) - (p.lookAt[2] as number),
      ),
    );
    expect(first?.kind).toBe('establishing');
    expect((down * 180) / Math.PI).toBeLessThan(20);
  });

  it('puts a board on the wall the building faces', () => {
    const [board] = compile().plan.boards;
    expect(board).toMatchObject({ building: 'office', width: 6, height: 2, yaw: 0 });
    // The front wall of an 11 m deep building at z = -12 is at z = -6.5; the board stands just out of it.
    expect(board?.position[2]).toBeCloseTo(-6.44, 2);
    expect(board?.position[1]).toBeCloseTo(6.5 * 0.62, 2);
  });

  it('times lines by reading and holds actions that are waited for', () => {
    const { plan } = compile();
    const first = plan.beats[0];
    expect(first?.seconds).toBeCloseTo(
      readingSeconds(welcome.script[0] && 'say' in welcome.script[0] ? welcome.script[0].say : ''),
      5,
    );
    const enter = plan.beats[3];
    expect(enter?.kind).toBe('action');
    expect(enter?.seconds).toBeGreaterThan(5); // a walk from the gate
    expect(enter?.onStage).toContain('guest');
    expect(plan.beats[0]?.onStage).not.toContain('guest');
    // She stops short of the chief instead of walking into him.
    const [gx, gz] = enter?.after.guest ?? [0, 0];
    expect(Math.hypot(gx - 1.1, gz)).toBeCloseTo(1.2, 1);
  });

  it('turns a speaker to whom they address and the listener back', () => {
    const { plan } = compile();
    const line = plan.beats[5]; // the guest, to the player
    expect(line?.to).toBe('you');
    expect(
      line?.acts.some((a) => a.act === 'look' && a.who === 'guest' && a.target === 'you'),
    ).toBe(true);
  });

  it('refuses unknown names with a suggestion, and lines for the silent', () => {
    const bad = compileSetPiece({
      ...welcome,
      script: [
        { say: 'Hi', who: 'cheif' },
        { say: 'I am silent.', who: 'you' },
      ],
    });
    expect(bad.ok).toBe(false);
    if (bad.ok) return;
    expect(bad.issues.map((i) => i.code)).toEqual(['unknown_name', 'silent_speaks']);
    expect(bad.issues[0]?.hint).toBe('did you mean "chief"?');
  });
});

/** The pair a shot is on, when it is about two people talking. */
function pairOf(shot: SetPieceShot): [string, string] | undefined {
  if (shot.kind === 'two-shot' || shot.kind === 'over-the-shoulder')
    return [shot.on[0] as string, shot.on[1] as string];
  return undefined;
}

describe('the director', () => {
  it('opens on the set and holds every rule of the cut', () => {
    const r = compile();
    const shots = directSetPiece(r.plan, { seed: 'a' });
    expect(shots[0]?.kind).toBe('establishing');
    expect(shots[0]?.cut).toBe(true);
    // The pinned shot is honored.
    const last = shots.at(-1);
    expect(last?.kind).toBe('behind');
    // Every beat that takes time has a shot.
    for (const beat of r.plan.beats)
      if (beat.seconds > 0) expect(shots.some((s) => s.beat === beat.index)).toBe(true);
    for (const [i, shot] of shots.entries()) {
      for (const pose of [shot.from, shot.to]) {
        expect(pose.position[1]).toBeGreaterThan(0.39);
        expect(pose.fov).toBeGreaterThan(20);
        expect(pose.fov).toBeLessThan(70);
      }
      const prev = shots[i - 1];
      // Never a cut to the same framing.
      if (prev !== undefined && shot.cut && shot.kind !== 'reaction')
        expect(`${prev.kind}:${prev.on.join(',')}`).not.toBe(`${shot.kind}:${shot.on.join(',')}`);
    }
  });

  it('keeps to one side of the line between two people', () => {
    const r = compile();
    for (const seed of ['a', 'b', 'c', 'd']) {
      const shots = directSetPiece(r.plan, { seed });
      const sides = new Map<string, [number, number]>();
      for (const shot of shots) {
        const pair = pairOf(shot);
        if (pair === undefined) continue;
        const beat = r.plan.beats[shot.beat];
        const a = beat?.before[pair[0]];
        const b = beat?.before[pair[1]];
        if (a === undefined || b === undefined) continue;
        const key = [...pair].sort().join('|');
        const cam: [number, number] = [shot.from.position[0], shot.from.position[2]];
        const seen = sides.get(key);
        if (seen === undefined) sides.set(key, cam);
        else expect(sameSide(a, b, cam, seen)).toBe(true);
      }
    }
  });

  it('is the same cut for the same seed, and follows a walker', () => {
    const r = compile();
    expect(directSetPiece(r.plan, { seed: 'x' })).toEqual(directSetPiece(r.plan, { seed: 'x' }));
    const walk = directSetPiece(r.plan, { seed: 'x' }).find((s) => s.beat === 3);
    expect(walk).toBeDefined();
    expect(walk?.from.lookAt).not.toEqual(walk?.to.lookAt);
  });

  it('keeps the camera out of the building and the planes', () => {
    const r = compile();
    for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) {
      for (const shot of directSetPiece(r.plan, { seed })) {
        for (const p of r.plan.props) {
          const c = Math.cos(p.yaw);
          const s = Math.sin(p.yaw);
          const dx = shot.from.position[0] - p.at[0];
          const dz = shot.from.position[2] - p.at[1];
          const lx = dx * c - dz * s;
          const lz = dx * s + dz * c;
          const inside =
            Math.abs(lx) < p.size[0] / 2 &&
            Math.abs(lz) < p.size[2] / 2 &&
            shot.from.position[1] < p.y + p.size[1];
          expect(inside, `${shot.kind} at beat ${shot.beat} inside ${p.id}`).toBe(false);
        }
      }
    }
  });

  it('cuts to a prop a line is about', () => {
    const shots = directSetPiece(compile().plan, { seed: 'a' });
    expect(shots.some((s) => s.beat === 1 && s.kind === 'insert' && s.on[0] === 'car')).toBe(true);
  });

  it('shoots a portrait frame without two-shots', () => {
    const shots = directSetPiece(compile().plan, { seed: 'a', aspect: 9 / 16 });
    expect(shots.some((s) => s.kind === 'two-shot')).toBe(false);
    // and with a wider lens
    expect(
      shots.find((s) => s.kind === 'close' || s.kind === 'medium')?.from.fov ?? 40,
    ).toBeGreaterThan(36);
  });

  it('eases a shot from its start to its end and rests there', () => {
    const shot = directSetPiece(compile().plan, { seed: 'a' })[0] as SetPieceShot;
    expect(shotPose(shot, 0).position).toEqual(shot.from.position);
    expect(shotPose(shot, 1).position).toEqual(shot.to.position);
    expect(shotPose(shot, 3).position).toEqual(shot.to.position);
  });
});

describe('gestures', () => {
  it('ease out from where the hands rest and back, and are gone outside their time', () => {
    for (const g of ['wave', 'point', 'present', 'beckon', 'shrug', 'talk'] as const) {
      expect(gestureFrame(g, 0, 2).weight).toBe(0);
      expect(gestureFrame(g, 2, 2).hands).toEqual({});
      const early = gestureFrame(g, 0.01, 2);
      const rest = restingHands();
      const hand = early.hands['hand.r'] ?? early.hands['hand.l'];
      expect(hand).toBeDefined();
      const r = early.hands['hand.r'] !== undefined ? rest['hand.r'] : rest['hand.l'];
      expect(Math.hypot(...([0, 1, 2] as const).map((k) => (hand?.[k] ?? 0) - r[k]))).toBeLessThan(
        0.02,
      );
    }
  });

  it('raises the hand to wave and dips the gaze to nod', () => {
    const wave = gestureFrame('wave', 0.9, 1.8);
    const hand = wave.hands['hand.r'] as [number, number, number];
    expect(hand[1]).toBeGreaterThan(1.6);
    // Out beside the head, not ahead of it, with the elbow bent down and out: bent back (the
    // arm's own way), the elbow rose and the forearm pointed ahead, a straight-armed salute.
    expect(hand[0]).toBeLessThan(-0.35);
    expect(hand[2]).toBeLessThan(0.15);
    const bend = wave.bend?.['hand.r'] as [number, number, number];
    expect(bend[0]).toBeLessThan(0);
    expect(bend[1]).toBeLessThan(0);
    expect(gestureFrame('nod', 0.225, 0.9).nod).toBeGreaterThan(0.15);
  });

  it('points toward a target off to one side', () => {
    const left = gestureFrame('point', 1, 2, { target: [3, 1.5, 1] }).hands['hand.r'];
    const right = gestureFrame('point', 1, 2, { target: [-3, 1.5, 1] }).hands['hand.r'];
    expect(left?.[0]).toBeGreaterThan(right?.[0] ?? 0);
    // A car square to the speaker's right gets the arm out to the side, not ahead at the listener.
    const side = gestureFrame('point', 1, 2, { target: [-5, 1, 0] }).hands['hand.r'] as number[];
    expect(side[0]).toBeLessThan(-0.6);
    expect(Math.abs(side[2] as number)).toBeLessThan(0.15);
  });
});

describe('the lint', () => {
  it('notices long lines and people standing inside each other', () => {
    const doc: SetPieceDoc = {
      ...welcome,
      cast: [
        { id: 'chief', figure: { preset: 'human.adult' }, at: [0, 0] },
        { id: 'you', figure: { preset: 'human.adult' }, at: [0.2, 0.1] },
      ],
      script: [{ say: 'word '.repeat(40).trim(), who: 'chief' }],
    };
    const codes = lintSetPiece(doc).map((i) => i.code);
    expect(codes).toContain('line_too_long');
    expect(codes).toContain('cast_overlap');
  });

  it('is quiet about a well-staged piece', () => {
    expect(lintSetPiece(welcome, { seed: 'a' }).filter((i) => i.code !== 'model_size')).toEqual([]);
  });
});

describe.skipIf(!process.env.PRINT_CUT)('print', () => {
  it('prints the cut', () => {
    const r = compile();
    for (const seed of ['a', 'b']) {
      console.log(`--- seed ${seed}`);
      for (const s of directSetPiece(r.plan, { seed }))
        console.log(
          `beat ${s.beat} @${s.at}s ${s.cut ? 'CUT ' : 'hold'} ${s.kind.padEnd(18)} on ${s.on.join(',').padEnd(18)} cam ${s.from.position.map((v) => v.toFixed(1)).join(',')} -> look ${s.from.lookAt.map((v) => v.toFixed(1)).join(',')} fov ${s.from.fov}`,
        );
    }
    for (const b of r.plan.beats)
      console.log(
        b.index,
        b.kind,
        b.who,
        '->',
        b.to,
        b.seconds.toFixed(2),
        JSON.stringify(b.acts.map((a) => `${a.act}:${a.who}`)),
      );
  });
});
