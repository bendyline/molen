// A set piece filmed on location: a compiled `molen/set-piece@1` played in molen-earth's live view
// instead of on a canvas of its own. The set is the real place (its buildings, the vehicles a host
// has parked there, the ground and the light the view draws); the plan's props are stand-ins for
// real things, used to frame shots and inserts and never drawn. The cast are the view's own actors:
// a host names an actor it already has (`{ actor }`), the viewer (`'viewer'`, the player's walker,
// silent), or lets the player add one from the plan's figure. The director's shots take the view's
// camera through `view.stage.direct` (the player held, their body drawn in shot), checked against
// the real buildings with `view.lineOfSight`. Walks are actor `goTo`s, looks `lookAt`, turns a
// `goTo` in place with a heading, gestures IK goals each frame (`view.actors.setIk`).
//
// The set's frame is the host's: `anchor` stands its origin on the map, its −z along `heading`
// (compass degrees) and +x to the right of that, y metres over the ground where a point is. The
// beats run on the shared clock (beat-clock.ts), ticked by the view's frames, so a paused or
// hidden view holds the piece. Nothing here imports molen-earth: `LocationView` is the part of its
// `EarthView` the player uses.

import { createBeatClock, type SetPieceOutcome, type SetPiecePlayback } from '../beat-clock';
import { directSetPiece, type SetPieceCameraPose, type SetPieceShot, shotPose } from '../director';
import type { V3, XZ } from '../framing';
import { gestureFrame } from '../gestures';
import type { PlannedAct, PlannedBeat, SetPiecePlan } from '../set-piece';

/** A point on the map: `altitude` metres over the ground there. */
export interface LocationPoint {
  latitude: number;
  longitude: number;
  altitude?: number;
}

/** The parts of molen-earth's `EarthView` the player uses (an `EarthView` satisfies it). */
export interface LocationView {
  stage: {
    direct(scene: {
      camera(now: number): { from: LocationPoint; look: LocationPoint; fov?: number } | undefined;
      player?: 'hold' | 'free';
      showViewer?: boolean;
      skippable?: boolean;
    }): { readonly active: boolean; readonly finished: Promise<string>; end(): void };
    prepareShots(
      shots: readonly { from: LocationPoint; look: LocationPoint; fov?: number }[],
      options?: { signal?: AbortSignal; timeoutMs?: number },
    ): Promise<void>;
  };
  actors: {
    add(spec: {
      id?: string;
      figure: unknown;
      latitude: number;
      longitude: number;
      heading?: number;
      behaviour?: unknown;
      interactable?: boolean;
    }): string;
    remove(id: string): void;
    pose(id: string):
      | {
          latitude: number;
          longitude: number;
          heading: number;
          altitude?: number;
          placed?: boolean;
        }
      | undefined;
    setBehaviour(id: string, behaviour: unknown): void;
    lookAt(id: string, target: unknown): void;
    setIk?(
      id: string,
      goals: Partial<Record<'hand.l' | 'hand.r', readonly [number, number, number]>> | null,
      bend?: Partial<Record<'hand.l' | 'hand.r', readonly [number, number, number]>>,
    ): void;
  };
  walker: {
    place(at: { latitude: number; longitude: number; heading?: number }): void;
    pose(): { latitude: number; longitude: number; heading: number; altitude?: number } | undefined;
  };
  project(point: LocationPoint): { x: number; y: number; visible: boolean } | undefined;
  lineOfSight?(from: LocationPoint, to: LocationPoint): boolean;
  /** The terrain's height at a place (what a directed point's altitude is over), metres. */
  groundHeight?(latitude: number, longitude: number): number | undefined;
}

/** Where a set's frame stands on the map. */
export interface LocationAnchor {
  latitude: number;
  longitude: number;
  /** Compass degrees the set's −z points along (its front); +x is to the right of it. */
  heading: number;
}

/** Who plays a cast member: an actor the host has, or the viewer. Unnamed members are added. */
export type LocationRole = { actor: string } | 'viewer';

export interface SetPieceOnLocationOptions {
  /** Where the set's frame stands. */
  anchor: LocationAnchor;
  /** Who plays whom; cast members not named here are added from the plan's figures. */
  cast?: Readonly<Record<string, LocationRole>>;
  /** Ids for added actors, by cast id (default `set-piece-<cast id>`). */
  ids?: Readonly<Record<string, string>>;
  /** Added actors left standing when the piece ends (a host takes them on: a fare). */
  keep?: readonly string[];
  /** Seed for the director (default the plan's). */
  seed?: string;
  /** Width over height of the frame the shots are cut for (default 16:9). */
  aspect?: number;
  /** `still`: each shot holds its opening framing, only cuts move the eye (reduced motion). */
  motion?: 'full' | 'still';
}

export interface SetPieceOnLocationEvents {
  beat: { index: number; beat: PlannedBeat };
  shot: { shot: SetPieceShot };
  cue: { name: string; beat: number };
  frame: { time: number };
  end: { outcome: SetPieceOutcome };
}

export interface SetPieceOnLocation {
  /** The cut. */
  readonly shots: readonly SetPieceShot[];
  /**
   * Add the cast that stands on the set from the start and stream the ground every shot will see.
   * Resolves when it has, or after `timeoutMs` (default 12 000); rejects only on abort.
   */
  prepare(options?: { signal?: AbortSignal; timeoutMs?: number }): Promise<void>;
  /**
   * Take the camera to the opening shot now and play the beats once `begin` resolves (default at
   * once): a host may hold them while a curtain lifts.
   */
  play(options?: { pace?: 'auto' | 'tap'; begin?: Promise<unknown> }): SetPiecePlayback;
  /** Where a cast member's head (just over the crown) or chest is on the view's canvas, CSS pixels. */
  anchor(
    id: string,
    part?: 'head' | 'chest',
  ): { x: number; y: number; visible: boolean } | undefined;
  /** The view's actor playing a cast member (undefined for the viewer, or before it is added). */
  actorId(castId: string): string | undefined;
  on<K extends keyof SetPieceOnLocationEvents>(
    type: K,
    listener: (event: SetPieceOnLocationEvents[K]) => void,
  ): () => void;
  /** End the piece (as cancelled) and take away the actors it added, but those it keeps. */
  dispose(): void;
}

const RAD = Math.PI / 180;
const METRES_PER_DEGREE = 111_320;
const PREPARE_MS = 12_000;
/** A walker this near its goal has arrived, metres. */
const ARRIVE_WITHIN = 0.4;
/** The most a person is taken to stand above or below the terrain, metres (past it: a reading off). */
const MAX_STAND = 3;
/** How fast the camera follows a change in its subjects' stand, per second. */
const STAND_EASE = 4;

interface Running {
  act: PlannedAct;
  beat: number;
  start: number;
  /** Gesture: the target in the actor's frame when it started. */
  target?: V3;
}

/** Play `plan` on location in `view`: see the file comment. */
export function stageSetPieceOnLocation(
  view: LocationView,
  plan: SetPiecePlan,
  options: SetPieceOnLocationOptions,
): SetPieceOnLocation {
  const { anchor } = options;
  const h = anchor.heading * RAD;
  const cosLat = Math.cos(anchor.latitude * RAD);
  /** A set-frame point on the map. */
  const toGeo = (x: number, z: number): { latitude: number; longitude: number } => {
    const forward = -z;
    const east = forward * Math.sin(h) + x * Math.cos(h);
    const north = forward * Math.cos(h) - x * Math.sin(h);
    return {
      latitude: anchor.latitude + north / METRES_PER_DEGREE,
      longitude: anchor.longitude + east / (METRES_PER_DEGREE * cosLat),
    };
  };
  const toPoint = (p: V3): LocationPoint => ({ ...toGeo(p[0], p[2]), altitude: p[1] });
  /** A place on the map in the set's frame. */
  const toLocal = (latitude: number, longitude: number): XZ => {
    const north = (latitude - anchor.latitude) * METRES_PER_DEGREE;
    const east = (longitude - anchor.longitude) * METRES_PER_DEGREE * cosLat;
    const forward = east * Math.sin(h) + north * Math.cos(h);
    const right = east * Math.cos(h) - north * Math.sin(h);
    return [right, -forward];
  };
  /** A set-frame yaw (radians, 0 faces +z) as a compass heading, radians. */
  const compassOf = (yaw: number): number => {
    const forward = -Math.cos(yaw);
    const right = Math.sin(yaw);
    return Math.atan2(
      forward * Math.sin(h) + right * Math.cos(h),
      forward * Math.cos(h) - right * Math.sin(h),
    );
  };

  const roles = options.cast ?? {};
  const keep = new Set(options.keep ?? []);
  const members = new Map(plan.cast.map((c) => [c.id, c]));
  /** The view's actor per added or named cast member. */
  const actorIds = new Map<string, string>();
  for (const [id, role] of Object.entries(roles))
    if (role !== 'viewer') actorIds.set(id, role.actor);
  const added = new Set<string>();
  const figureOf = (id: string): unknown =>
    (plan.scene.entities ?? []).find((e) => e.id === id)?.components?.figure;
  /** Add a cast member the host did not name, where the plan has them now. */
  const spawn = (id: string, at: XZ, yaw: number): void => {
    if (actorIds.has(id) || roles[id] !== undefined) return;
    const figure = figureOf(id);
    if (figure === undefined) return;
    const actor = view.actors.add({
      id: options.ids?.[id] ?? `set-piece-${id}`,
      figure,
      ...toGeo(at[0], at[1]),
      heading: compassOf(yaw),
      behaviour: { kind: 'idle' },
      interactable: false,
    });
    actorIds.set(id, actor);
    added.add(id);
  };
  /** Where a cast member is now in the set's frame. */
  const whereNow = (id: string): XZ | undefined => {
    if (roles[id] === 'viewer') {
      const pose = view.walker.pose();
      return pose === undefined ? undefined : toLocal(pose.latitude, pose.longitude);
    }
    const actor = actorIds.get(id);
    const pose = actor !== undefined ? view.actors.pose(actor) : undefined;
    return pose === undefined ? undefined : toLocal(pose.latitude, pose.longitude);
  };
  /**
   * How far a cast member's feet stand above the terrain a directed point is measured from (a
   * sidewalk, a graded apron, a floor): 0 where either is unknown.
   */
  const standOf = (id: string): number => {
    const pose =
      roles[id] === 'viewer'
        ? view.walker.pose()
        : (() => {
            const actor = actorIds.get(id);
            return actor !== undefined ? view.actors.pose(actor) : undefined;
          })();
    if (pose?.altitude === undefined || view.groundHeight === undefined) return 0;
    const ground = view.groundHeight(pose.latitude, pose.longitude);
    if (ground === undefined) return 0;
    const stand = pose.altitude - ground;
    return Number.isFinite(stand) ? Math.max(-MAX_STAND, Math.min(MAX_STAND, stand)) : 0;
  };
  /** The shot's subjects' stand, averaged: the camera and its aim ride on it. */
  const standFor = (ids: readonly string[]): number => {
    let sum = 0;
    let n = 0;
    for (const id of ids) {
      if (!members.has(id)) continue;
      sum += standOf(id);
      n++;
    }
    return n === 0 ? 0 : sum / n;
  };
  const lookTarget = (target: string | V3 | null): unknown => {
    if (target === null) return null;
    if (typeof target === 'string') {
      if (roles[target] === 'viewer') return 'viewer';
      const actor = actorIds.get(target);
      return actor !== undefined ? { actor } : null;
    }
    return toGeo(target[0], target[2]);
  };
  /** A set-frame point in an actor's own frame (+x its left, +z ahead), for a gesture's target. */
  const inActorFrame = (id: string, p: V3): V3 | undefined => {
    const actor = actorIds.get(id);
    const pose = actor !== undefined ? view.actors.pose(actor) : undefined;
    if (pose === undefined) return undefined;
    const target = toGeo(p[0], p[2]);
    const north = (target.latitude - pose.latitude) * METRES_PER_DEGREE;
    const east = (target.longitude - pose.longitude) * METRES_PER_DEGREE * cosLat;
    const ahead = east * Math.sin(pose.heading) + north * Math.cos(pose.heading);
    const right = east * Math.cos(pose.heading) - north * Math.sin(pose.heading);
    return [-right, p[1], ahead];
  };

  // ── acting ──
  const running: Running[] = [];
  const startAct = (act: PlannedAct, beat: number, clock: number): void => {
    const member = members.get(act.who);
    if (member === undefined) return;
    const viewer = roles[act.who] === 'viewer';
    switch (act.act) {
      case 'show':
        spawn(act.who, whereNow(act.who) ?? member.start, member.yaw);
        return;
      case 'look': {
        const actor = actorIds.get(act.who);
        if (actor !== undefined) view.actors.lookAt(actor, lookTarget(act.target));
        return;
      }
      case 'walk': {
        const travel = Math.atan2(act.to[0] - act.from[0], act.to[1] - act.from[1]);
        const to = { ...toGeo(act.to[0], act.to[1]), heading: compassOf(travel) };
        if (viewer) view.walker.place(to);
        else {
          const actor = actorIds.get(act.who);
          if (actor !== undefined)
            view.actors.setBehaviour(actor, { kind: 'goTo', to, arriveWithin: ARRIVE_WITHIN });
        }
        running.push({ act, beat, start: clock });
        return;
      }
      case 'turn': {
        const here = whereNow(act.who) ?? member.start;
        const place = { ...toGeo(here[0], here[1]), heading: compassOf(act.yaw) };
        if (viewer) view.walker.place(place);
        else {
          const actor = actorIds.get(act.who);
          // A goTo where they stand: arrived at once, they idle facing its heading.
          if (actor !== undefined)
            view.actors.setBehaviour(actor, { kind: 'goTo', to: place, arriveWithin: 5 });
        }
        return;
      }
      case 'gesture': {
        if (viewer || view.actors.setIk === undefined) return;
        for (let i = running.length - 1; i >= 0; i--) {
          const r = running[i] as Running;
          if (r.act.who === act.who && r.act.act === 'gesture') running.splice(i, 1);
        }
        const target = act.target !== undefined ? inActorFrame(act.who, act.target) : undefined;
        running.push({ act, beat, start: clock, ...(target !== undefined ? { target } : {}) });
        return;
      }
    }
  };
  /** Bring a running act to its end at once: a beat moved on early. */
  const finishAct = (r: Running): void => {
    const actor = actorIds.get(r.act.who);
    if (
      r.act.act === 'walk' &&
      r.act.hide === true &&
      actor !== undefined &&
      added.has(r.act.who)
    ) {
      // Off the set: an added actor leaves (the view has no teleport for one still walking).
      view.actors.remove(actor);
      actorIds.delete(r.act.who);
      added.delete(r.act.who);
    } else if (r.act.act === 'gesture' && actor !== undefined) view.actors.setIk?.(actor, null);
  };
  const stepActs = (clock: number): void => {
    for (let i = running.length - 1; i >= 0; i--) {
      const r = running[i] as Running;
      const local = clock - r.start;
      const actor = actorIds.get(r.act.who);
      if (r.act.act === 'walk') {
        if (local < r.act.seconds) continue;
        running.splice(i, 1);
        if (r.act.hide === true) finishAct(r);
      } else if (r.act.act === 'gesture') {
        const member = members.get(r.act.who);
        const frame = gestureFrame(r.act.gesture, local, r.act.seconds, {
          height: member?.height ?? 1.75,
          ...(r.target !== undefined ? { target: r.target } : {}),
        });
        if (actor === undefined) {
          running.splice(i, 1);
          continue;
        }
        if (frame.weight <= 0 && local >= r.act.seconds) {
          view.actors.setIk?.(actor, null);
          running.splice(i, 1);
          continue;
        }
        view.actors.setIk?.(actor, frame.hands, frame.bend);
      }
    }
  };

  // ── the cut, checked against the real place ──
  const sight =
    view.lineOfSight === undefined
      ? undefined
      : (from: V3, to: V3): boolean =>
          (view.lineOfSight as NonNullable<LocationView['lineOfSight']>)(
            toPoint(from),
            toPoint(to),
          );
  const shots = directSetPiece(plan, {
    ...(options.seed !== undefined ? { seed: options.seed } : {}),
    ...(options.aspect !== undefined ? { aspect: options.aspect } : {}),
    ...(sight !== undefined ? { sight } : {}),
  });
  const toShot = (pose: SetPieceCameraPose, stand = 0) => ({
    from: toPoint([pose.position[0], pose.position[1] + stand, pose.position[2]]),
    look: toPoint([pose.lookAt[0], pose.lookAt[1] + stand, pose.lookAt[2]]),
    fov: pose.fov,
  });

  const listeners = new Map<string, Set<(event: never) => void>>();
  const emit = <K extends keyof SetPieceOnLocationEvents>(
    type: K,
    event: SetPieceOnLocationEvents[K],
  ): void => {
    for (const listener of listeners.get(type) ?? []) {
      try {
        (listener as (e: SetPieceOnLocationEvents[K]) => void)(event);
      } catch (error) {
        console.error(`[set-piece] ${type} listener failed`, error);
      }
    }
  };

  let disposed = false;
  let playback: (SetPiecePlayback & { cancel(): void }) | undefined;
  let direction: ReturnType<LocationView['stage']['direct']> | undefined;
  /** Take away what the piece added, but the kept, and let go of every gesture. */
  const clearStage = (): void => {
    for (const r of running.splice(0))
      if (r.act.act === 'gesture') {
        const actor = actorIds.get(r.act.who);
        if (actor !== undefined) view.actors.setIk?.(actor, null);
      }
    for (const id of [...added]) {
      if (keep.has(id)) continue;
      const actor = actorIds.get(id);
      if (actor !== undefined) view.actors.remove(actor);
      actorIds.delete(id);
      added.delete(id);
    }
  };

  return {
    shots,
    prepare(prepareOptions = {}) {
      for (const member of plan.cast)
        if (!member.offstage) spawn(member.id, member.start, member.yaw);
      const poses = shots.flatMap((s) => [s.from, s.to]).map(toShot);
      return view.stage.prepareShots(poses, {
        timeoutMs: prepareOptions.timeoutMs ?? PREPARE_MS,
        ...(prepareOptions.signal !== undefined ? { signal: prepareOptions.signal } : {}),
      });
    },
    play(playOptions = {}) {
      if (playback !== undefined) return playback;
      /** The shot on screen, and the stand the camera rides on (eased: a step up is not a jolt). */
      let current: SetPieceShot | undefined = shots[0];
      let stand: number | undefined;
      const clock = createBeatClock(plan, {
        shots: () => shots,
        pace: playOptions.pace ?? 'auto',
        motion: options.motion ?? 'full',
        acts: {
          start: startAct,
          finish: (beat) => {
            for (let i = running.length - 1; i >= 0; i--) {
              const r = running[i] as Running;
              if (r.beat !== beat) continue;
              running.splice(i, 1);
              finishAct(r);
            }
          },
          step: stepActs,
        },
        on: {
          beat: (index, beat) => emit('beat', { index, beat }),
          cue: (name, beat) => emit('cue', { name, beat }),
          shot: (shot) => {
            current = shot;
            emit('shot', { shot });
          },
          end: (outcome) => {
            direction?.end();
            clearStage();
            emit('end', { outcome });
          },
        },
      });
      let begun = false;
      let last: number | undefined;
      const opening = shots[0];
      direction = view.stage.direct({
        player: 'hold',
        showViewer: true,
        camera: (now) => {
          const dt = last === undefined ? 0 : Math.min(0.1, Math.max(0, (now - last) / 1000));
          last = now;
          const pose = begun
            ? clock.tick(dt)
            : opening !== undefined
              ? shotPose(opening, 0)
              : undefined;
          const target = current !== undefined ? standFor(current.on) : 0;
          stand =
            stand === undefined ? target : stand + (target - stand) * Math.min(1, dt * STAND_EASE);
          emit('frame', { time: clock.time });
          return pose === undefined ? undefined : toShot(pose, stand);
        },
      });
      // The view took the camera away (a sequence, another scene, disposal): the piece is over.
      void direction.finished.then(() => {
        if (clock.state === 'playing' || clock.state === 'paused') clock.cancel();
      });
      void Promise.resolve(playOptions.begin).then(() => {
        if (disposed || clock.state !== 'playing') return;
        begun = true;
        clock.start();
      });
      playback = clock;
      return clock;
    },
    anchor(id, part = 'head') {
      const member = members.get(id);
      if (member === undefined) return undefined;
      let place: { latitude: number; longitude: number } | undefined;
      if (roles[id] === 'viewer') place = view.walker.pose();
      else {
        const actor = actorIds.get(id);
        place = actor !== undefined ? view.actors.pose(actor) : undefined;
      }
      if (place === undefined) return undefined;
      // `head`: just over the crown, where a bubble's tail points (at the middle of the head, a
      // bubble in a close shot covered the top of it); `chest`: its middle.
      const altitude = member.height * (part === 'head' ? 1.03 : 0.72) + standOf(id);
      return view.project({ latitude: place.latitude, longitude: place.longitude, altitude });
    },
    actorId: (castId) => actorIds.get(castId),
    on(type, listener) {
      let set = listeners.get(type);
      if (set === undefined) {
        set = new Set();
        listeners.set(type, set);
      }
      set.add(listener as (event: never) => void);
      return () => set?.delete(listener as (event: never) => void);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      if (playback !== undefined) playback.cancel();
      else clearStage();
      direction?.end();
    },
  };
}
