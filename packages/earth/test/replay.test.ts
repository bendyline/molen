import type { WalkerView } from '@bendyline/molen-ambient/client';
import { componentHandle, type System, World } from '@bendyline/molen-kernel/world';
import { wgs84ToWorld } from '@bendyline/molen-terrain/kernel';
import { describe, expect, it } from 'vitest';
import type { EarthClip } from '../src/client/clip';
import { playbackFigureViews } from '../src/client/clip-playback';
import { createEarthRecorder } from '../src/client/clip-recorder';
import {
  EARTH_REPLAY_PROFILES,
  EarthReplayCamera,
  type EarthReplayProfile,
  type EarthReplayScene,
  earthClipProfiles,
  planEarthReplay,
} from '../src/client/replay-camera';
import { analyzeEarthClip, directEarthReplay } from '../src/client/replay-director';
import {
  describeEarthClipSubject,
  EARTH_CLIP_PLAYER,
  earthClipSubject,
} from '../src/client/replay-subject';

const FRAME = { latitude: 47.6, metersPerUnit: Math.cos((47.6 * Math.PI) / 180) };
const SCENE: EarthReplayScene = {
  toWorld: (latitude, longitude) => wgs84ToWorld(FRAME.metersPerUnit, longitude, latitude),
  groundHeight: () => 0,
};
/** Facing east (+X): a quarter turn about +Y. */
const EAST: [number, number, number, number] = [0, Math.SQRT1_2, 0, Math.SQRT1_2];
/** Facing north (-Z): a half turn. */
const NORTH: [number, number, number, number] = [0, 1, 0, 0];
const TransformC = componentHandle('transform');
const MountedC = componentHandle('mounted');
const CAR_SPEC = { length: 4.5, width: 1.8, height: 1.5, driverEye: [0.4, 1.2, 0.3] };

function walker(pos: [number, number, number], hidden: boolean): WalkerView {
  return {
    id: EARTH_CLIP_PLAYER,
    figure: { body: 'me' } as unknown as WalkerView['figure'],
    pos,
    rot: EAST,
    speed: 0,
    since: 0,
    hidden,
  };
}

/**
 * Six seconds at 60 Hz: the player drives a car east at 15 m/s, turns north at 1.5 s, gets out at
 * 3 s (standing beside it), and the car (rolling on) hits something at 4 s. In the car the view
 * was a cockpit: the player's body was recorded hidden.
 */
function drive(): EarthClip {
  const world = new World({ tickRate: 60, seed: 'replay', devFreeze: false, retainEvents: false });
  world.spawnRaw(
    {
      transform: { pos: [0, 0, 0], rot: EAST },
      vehicle: { kind: 'molen.test.car', color: '#fff', spec: CAR_SPEC, visual: {} },
    },
    'car-1',
  );
  world.spawnRaw(
    { transform: { pos: [0, 0, 0], rot: EAST }, mounted: { vehicle: 'car-1', seat: 'driver' } },
    EARTH_CLIP_PLAYER,
  );
  const system: System = (w, ctx) => {
    const t = w.get('car-1', TransformC) as unknown as { pos: number[] };
    const turned = ctx.tick >= 90;
    const step = 15 / 60;
    const pos: [number, number, number] = turned
      ? [t.pos[0] ?? 0, 0, (t.pos[2] ?? 0) - step]
      : [(t.pos[0] ?? 0) + step, 0, 0];
    w.set('car-1', TransformC, { pos, rot: turned ? NORTH : EAST });
    if (ctx.tick === 179) w.remove(EARTH_CLIP_PLAYER, MountedC);
    if (ctx.tick === 239) w.emit('vehicle-impact', { vehicle: 'car-1', speed: 15 });
  };
  world.addSystem(system, { name: 'drive' });
  const recorder = createEarthRecorder({ seconds: 30 });
  recorder.attach(world, FRAME);
  let standing: [number, number, number] | undefined;
  for (let i = 0; i < 360; i++) {
    world.step();
    const car = (world.get('car-1', TransformC) as unknown as { pos: number[] }).pos;
    const inCar = world.has(EARTH_CLIP_PLAYER, MountedC);
    if (!inCar) standing ??= [(car[0] ?? 0) + 2, 0, car[2] ?? 0];
    const body: [number, number, number] = inCar
      ? [car[0] ?? 0, 1.2, car[2] ?? 0]
      : (standing as [number, number, number]);
    recorder.frame({
      dt: 1 / 60,
      camera: { position: [body[0], body[1] + 1.4, body[2]], lookAt: [body[0] + 10, 1, body[2]] },
      cut: world.tick === 180,
      figures: [walker(body, inCar)],
    });
  }
  const clip = recorder.snapshot();
  if (clip === undefined) throw new Error('no clip');
  return clip;
}

const clip = drive();

describe('replay subjects', () => {
  it('watch the car while the player is in it, and the player after', () => {
    expect(clip.sampleRate).toBe(30);
    const inCar = describeEarthClipSubject(clip, 1);
    expect(inCar).toMatchObject({ id: 'car-1', kind: 'vehicle', type: 'molen.test.car' });
    expect(inCar?.speed).toBeCloseTo(15, 0);
    expect(inCar?.heading).toBeCloseTo(90, 3);
    const onFoot = describeEarthClipSubject(clip, 4);
    expect(onFoot).toMatchObject({ id: EARTH_CLIP_PLAYER, kind: 'walker' });
    // The hidden body is still a subject, so outside cameras work in first person.
    expect(earthClipSubject(clip, 1, EARTH_CLIP_PLAYER)).toBeDefined();
    expect(earthClipProfiles(clip)).toEqual(EARTH_REPLAY_PROFILES);
  });

  it('show the hidden body to an outside camera, not from inside its head', () => {
    const body = walker([10, 0, 0], true);
    expect(playbackFigureViews([body], [10, 1.6, 0])[0]?.hidden).toBe(true);
    expect(playbackFigureViews([body], [0, 3, 0])[0]?.hidden).toBe(false);
    // Drawn where it was recorded (a chase view), still not from inside its head: a seat shot.
    const shown = walker([10, 0, 0], false);
    expect(playbackFigureViews([shown], [10, 1.6, 0])[0]?.hidden).toBe(true);
    const outside = [shown];
    expect(playbackFigureViews(outside, [0, 3, 0])).toBe(outside);
    // A seated pilot, anchored at the eye the seat shot looks from.
    const pilot: WalkerView = { ...shown, anchor: 'eye', mode: 'sit', pos: [3, 2.3, -0.5] };
    expect(playbackFigureViews([pilot], [3, 2.3, -0.5])[0]?.hidden).toBe(true);
  });
});

describe('replay cameras', () => {
  it('give the same frame after a seek as after playing there', () => {
    for (const profile of EARTH_REPLAY_PROFILES) {
      const plan = planEarthReplay(clip, profile, undefined, directEarthReplay);
      const played = new EarthReplayCamera(clip, { profile }, plan);
      const sought = new EarthReplayCamera(clip, { profile }, plan);
      for (const end of [2.5, 4.9]) {
        let pose = played.pose(0, SCENE);
        for (let t = 1 / 60; t <= end + 1e-9; t += 1 / 60) pose = played.pose(t, SCENE);
        const fresh = sought.pose(end, SCENE);
        sought.reset();
        if (pose === undefined || fresh === undefined) throw new Error(`${profile}: no pose`);
        for (let k = 0; k < 3; k++) {
          expect(fresh.position[k], `${profile} at ${end}`).toBeCloseTo(
            pose.position[k] as number,
            2,
          );
          expect(fresh.lookAt[k], `${profile} at ${end}`).toBeCloseTo(pose.lookAt[k] as number, 2);
        }
      }
      played.reset();
    }
  });

  it('frame the car from its seat, behind, ahead and around it', () => {
    const at = (profile: EarthReplayProfile, t: number) => {
      const plan = planEarthReplay(clip, profile);
      return new EarthReplayCamera(clip, { profile }, plan).pose(t, SCENE);
    };
    const car = clip.get('car-1', 'transform', 1) as unknown as { pos: number[] };
    const x = car.pos[0] as number;
    // Driving east: the seat is in the car, the chase behind (west), the front ahead (east).
    const seat = at('cockpit', 1);
    expect(Math.abs((seat?.position[0] ?? 0) - x)).toBeLessThan(1);
    expect(seat?.direction[0]).toBeGreaterThan(0.9);
    expect((at('chase', 1)?.position[0] ?? 0) - x).toBeLessThan(-3);
    expect((at('front', 1)?.position[0] ?? 0) - x).toBeGreaterThan(3);
    const orbit = at('orbit', 1);
    expect(Math.hypot((orbit?.position[0] ?? 0) - x, orbit?.position[2] ?? 0)).toBeGreaterThan(5);
    // The cockpit lens is the live one's (0.75×: wider than 60°).
    expect(seat?.fov).toBeGreaterThan(60);
  });

  it('turn with the viewer, and keep that out of the plan', () => {
    const plan = planEarthReplay(clip, 'chase');
    const camera = new EarthReplayCamera(clip, { profile: 'chase' }, plan);
    const plain = camera.pose(1, SCENE);
    const turned = camera.pose(1, SCENE, { yaw: 90, zoom: 2 });
    const car = (clip.get('car-1', 'transform', 1) as unknown as { pos: number[] }).pos;
    // A quarter turn clockwise from behind (west) is to the north side.
    expect((turned?.position[2] ?? 0) - (car[2] as number)).toBeLessThan(-3);
    expect(turned?.fov).toBeLessThan(plain?.fov ?? 0);
    expect(planEarthReplay(clip, { profile: 'chase', adjust: { yaw: 90 } })).toEqual(plan);
  });

  it('compile the fly-by into standing shots, cut where the subject changes', () => {
    const plan = planEarthReplay(clip, 'flyby');
    expect(plan.shots.every((shot) => shot.kind === 'spectator' || shot.kind === 'recorded')).toBe(
      true,
    );
    const stands = plan.shots.filter((shot) => shot.kind === 'spectator');
    expect(stands.length).toBeGreaterThan(1);
    expect(stands[0]).toMatchObject({ zoom: 2, from: { datum: 'sea' } });
    // Getting out changes what is watched: a cut near 3 s.
    const getOut = (180 - 2) / 60;
    expect(plan.cuts.some((cut) => Math.abs(cut - getOut) < 0.1)).toBe(true);
    // The same clip always gives the same places.
    expect(planEarthReplay(clip, 'flyby')).toEqual(plan);
  });
});

describe('the cinematic cut', () => {
  it('finds the beats', () => {
    const beats = analyzeEarthClip(clip);
    const kinds = beats.map((beat) => beat.kind);
    expect(kinds).toContain('unmount');
    expect(kinds).toContain('impact');
    expect(kinds).toContain('turn');
    const impact = beats.find((beat) => beat.kind === 'impact');
    expect(impact?.time).toBeCloseTo((240 - 2) / 60, 1);
  });

  it('cuts the same film every time, within its shot lengths', () => {
    const shots = directEarthReplay(clip, { seed: 7 });
    expect(directEarthReplay(clip, { seed: 7 })).toEqual(shots);
    expect(shots[0]?.at).toBe(0);
    for (let i = 1; i < shots.length; i++) {
      expect((shots[i]?.at ?? 0) - (shots[i - 1]?.at ?? 0)).toBeGreaterThanOrEqual(2 - 1e-9);
    }
    // The crash gets a standing camera from a second before it.
    const impact = analyzeEarthClip(clip).find((beat) => beat.kind === 'impact');
    expect(
      shots.some(
        (shot) => shot.kind === 'spectator' && Math.abs(shot.at - ((impact?.time ?? 0) - 1)) < 0.05,
      ),
    ).toBe(true);
  });

  it("keeps its cuts clear of a range's ends", () => {
    const range = { from: 0.5, to: 4.2 };
    const shots = directEarthReplay(clip, { seed: 3 }, range);
    for (const shot of shots.slice(1)) {
      const nearEdge = Math.abs(shot.at - range.from) < 2 || Math.abs(shot.at - range.to) < 2;
      const inside = shot.at > range.from - 2 && shot.at < range.to + 2;
      expect(nearEdge && inside, `a cut at ${shot.at}`).toBe(false);
    }
  });
});

describe('the recorder across a re-anchor', () => {
  it('keeps what it held as the last clip, and counts the restart', () => {
    const recorder = createEarthRecorder({ seconds: 10 });
    const first = new World({ tickRate: 60, devFreeze: false });
    first.spawnRaw({ transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] } }, 'thing');
    recorder.attach(first, FRAME);
    for (let i = 0; i < 120; i++) {
      first.step();
      recorder.frame({ dt: 1 / 60, camera: { position: [0, 0, 0] } });
    }
    expect(recorder.restarts).toBe(0);
    expect(recorder.last).toBeUndefined();
    const second = new World({ tickRate: 60, devFreeze: false });
    recorder.attach(second, { latitude: 10, metersPerUnit: 0.98 });
    expect(recorder.restarts).toBe(1);
    expect(recorder.last?.duration).toBeCloseTo(118 / 60, 6);
    expect(recorder.last?.frame.latitude).toBe(47.6);
    // Gone once the new recording is as long.
    for (let i = 0; i < 130; i++) {
      second.step();
      recorder.frame({ dt: 1 / 60, camera: { position: [0, 0, 0] } });
    }
    expect(recorder.last).toBeUndefined();
    recorder.dispose();
  });
});
