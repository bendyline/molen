import {
  type AircraftData,
  type AircraftInputData,
  type AircraftStateData,
  type AudioEnvironmentData,
  type AudioSignalDrive,
  type AudioSourceData,
  type AudioZoneData,
  audioSignalBindings,
  audioSignalIssues,
  audioSignalRefs,
  type EngineEvent,
  type EntityId,
  type JsonObject,
  type JsonValue,
  nearestWithDistance,
  type SoundProfilePerspective,
  type SoundSpatial,
} from '@bendyline/molen-schema';
import { type ResolvedSound, type SoundBank, unitRandom } from './bank';
import type { ResolvedSoundProfile, SoundProfileSet } from './profiles';
import { rotorAcoustics } from './rotor-acoustics';
import {
  curve,
  type EntityMotion,
  evalWhen,
  Gate,
  resolveSignal,
  type SignalContext,
} from './signals';
import type {
  AudioEnclosure,
  AudioEntitySource,
  AudioListenerState,
  AudioVec3,
  DirectorInput,
  VoiceCommand,
  VoiceSpatial,
  VoiceTone,
} from './types';

// The audio director: documents + signals + events in, voice commands out. Pure — no Web Audio,
// no clocks of its own, no Math.random — so the same code drives a browser backend, unit tests
// and `molen audio plan`. Clip and pitch variation come from a hash of (tick, voice key), so a
// replayed run picks the same clips.

export interface AudioDirectorOptions {
  bank: SoundBank;
  /** Host soundscape rules; a scene's audioEnvironment entity overrides these key by key. */
  environment?: AudioEnvironmentData;
  /** Concurrent one-shot budget; the oldest is cut when exceeded. Default 16. */
  maxOneShots?: number;
  /** Seed mixed into clip/pitch variation. */
  seed?: string | number;
  /** Called once per distinct warning (unknown sound ids, unknown signals). */
  onWarning?: (message: string) => void;
  /** Voices for families of entities (engines, tires, cabins); see `mergeSoundProfiles`. */
  profiles?: SoundProfileSet;
}

/** A persistent voice the director is keeping alive. */
export interface VoiceSnapshot {
  key: string;
  voice: string;
  sound: string;
  bus: string;
  gain: number;
  pitch: number;
  loop: boolean;
  position?: AudioVec3;
  entity?: EntityId;
}

interface Desired {
  tone?: VoiceTone;
  /** Routed through the listener's enclosure (muffled by a cabin or building around the ears). */
  outside: boolean;
  /** An ambience bed or zone: loud nearby sources mask it. */
  bed?: boolean;
  lowpassHz?: number;
  key: string;
  sound: ResolvedSound;
  loop: boolean;
  gain: number;
  pitchMul: number;
  bus: string;
  spatial?: Omit<VoiceSpatial, 'position'>;
  position?: AudioVec3;
  fadeInS: number;
  fadeOutS: number;
  rampS: number;
  priority: number;
  entity?: EntityId;
}

interface LiveVoice {
  tone?: VoiceTone;
  outside: boolean;
  lowpassHz?: number;
  key: string;
  voice: string;
  sound: string;
  bus: string;
  loop: boolean;
  gain: number;
  pitch: number;
  basePitch: number;
  position?: AudioVec3;
  fadeOutS: number;
  entity?: EntityId;
}

interface OneShot {
  voice: string;
  sound: string;
  handle?: string;
  entity?: EntityId;
  endsAt: number;
}

interface ScriptLoop {
  sound: string;
  entity?: EntityId;
  position?: AudioVec3;
  gain: number;
  pitch: number;
  bus?: string;
}

interface MusicState {
  key: string;
  order: string[];
  index: number;
  round: number;
  voice?: string;
  sound?: string;
  endsAt?: number;
}

interface TriggerState {
  last?: number;
  lastRaw?: string | number | boolean;
  acc: number;
}

const DEFAULT_SPATIAL: Omit<VoiceSpatial, 'position'> = {
  refDistance: 1,
  maxDistance: 60,
  rolloff: 1,
  model: 'inverse',
};
const ONE_SHOT_MIN_INTERVAL_MS = 30;
const TELEPORT_SPEED = 400; // m/s: a jump faster than this is a teleport, not travel
const SOUND_SPEED = 343; // m/s
/** Outside its cabin, the listener's own vehicle is heard as if from no farther than this. */
const OWN_HOLD_M = 6;
const OPEN: AudioEnclosure = { isolationDb: 0, cutoffHz: 20000 };
const DEFAULT_CABIN = { isolationDb: 22, cutoffHz: 1000 };

/** Air absorbs treble over distance: the cutoff of a low-pass that stands in for it. */
function airCutoff(d: number): number {
  return d <= 40 ? 20000 : Math.max(1800, 20000 / (1 + (d - 40) / 160));
}

type ListenerCtx = SignalContext['listener'];

function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  return 0;
}

function vec3(v: unknown): AudioVec3 | undefined {
  return Array.isArray(v) && v.length === 3 && v.every((x) => typeof x === 'number')
    ? [v[0] as number, v[1] as number, v[2] as number]
    : undefined;
}

function dist(a: AudioVec3, b: AudioVec3): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function vec4(value: unknown): [number, number, number, number] {
  return Array.isArray(value) && value.length === 4 && value.every(Number.isFinite)
    ? (value as [number, number, number, number])
    : [0, 0, 0, 1];
}

function spatialOf(s: SoundSpatial): Omit<VoiceSpatial, 'position'> {
  return {
    refDistance: s.refDistance ?? DEFAULT_SPATIAL.refDistance,
    maxDistance: s.maxDistance ?? DEFAULT_SPATIAL.maxDistance,
    rolloff: s.rolloff ?? DEFAULT_SPATIAL.rolloff,
    model: s.model ?? DEFAULT_SPATIAL.model,
  };
}

/** Approximate audible gain after distance attenuation, for budgeting only. */
function audibility(gain: number, spatial: Desired['spatial'], d: number): number {
  if (!spatial) return gain;
  const ref = spatial.refDistance;
  return (gain * ref) / (ref + spatial.rolloff * Math.max(0, d - ref));
}

/**
 * Vehicles someone is riding: every `mounted` component names one, unless its seat is a
 * `passenger` seat of the vehicle's `mountable` (a companion waiting in a parked car does not
 * start its engine).
 */
function occupiedBy(source: AudioEntitySource | undefined): Set<EntityId> {
  const out = new Set<EntityId>();
  if (!source) return out;
  for (const [, mounted] of source.each('mounted')) {
    const vehicle = mounted.vehicle;
    if (typeof vehicle !== 'string') continue;
    const seats = source.get(vehicle, 'mountable')?.seats;
    const seat = Array.isArray(seats)
      ? seats.find((s) => (s as { id?: unknown } | null)?.id === mounted.seat)
      : undefined;
    if ((seat as { role?: unknown } | undefined)?.role === 'passenger') continue;
    out.add(vehicle);
  }
  return out;
}

export class AudioDirector {
  private bank: SoundBank;
  private hostEnvironment: AudioEnvironmentData | undefined;
  private readonly maxOneShots: number;
  private readonly seed: string | number;
  private readonly onWarning: ((message: string) => void) | undefined;

  private readonly live = new Map<string, LiveVoice>();
  private readonly oneShots: OneShot[] = [];
  private readonly scriptLoops = new Map<string, ScriptLoop>();
  private readonly stopFades = new Map<string, number>();
  private readonly gates = new Map<string, Gate>();
  private readonly motion = new Map<EntityId, EntityMotion>();
  private readonly firedOnce = new Set<string>();
  private readonly startTickFired = new Map<string, number>();
  private readonly triggers = new Map<string, TriggerState>();
  private profiles: SoundProfileSet | undefined;
  /** Each entity's profile (null: none matched), decided once while it exists. */
  private readonly profileOf = new Map<EntityId, ResolvedSoundProfile | null>();
  /** Entities carrying a profiled component, measured this frame. */
  private profileCandidates: EntityId[] = [];
  private listenerVel: AudioVec3 = [0, 0, 0];
  private mask = 1;
  private enclosure: AudioEnclosure = OPEN;
  private enclosureKey = '';
  private readonly lastFire = new Map<string, number>();
  private readonly lastClip = new Map<string, number>();
  private readonly busGains = new Map<string, number>();
  private readonly events: { event: EngineEvent; tick: number }[] = [];
  private readonly warned = new Set<string>();
  private readonly warningList: string[] = [];
  private readonly checked = new WeakSet<object>();

  private musicState: MusicState | undefined;
  private musicOverride: { playlist: string[]; crossfadeS?: number } | undefined;
  private listenerState: ListenerCtx | undefined;
  private footAcc = 0;
  private footLast: AudioVec3 | undefined;
  private footGrounded = false;
  private footAt = -Infinity;
  private startMs: number | undefined;
  private lastNow: number | undefined;
  private frame = 0;
  private serial = 0;
  private hostHandles = 0;

  constructor(opts: AudioDirectorOptions) {
    this.bank = opts.bank;
    this.hostEnvironment = opts.environment;
    this.maxOneShots = opts.maxOneShots ?? 16;
    this.seed = opts.seed ?? 'molen-audio';
    this.onWarning = opts.onWarning;
    this.profiles = opts.profiles;
  }

  setBank(bank: SoundBank): void {
    this.bank = bank;
  }

  /** Replace the sound profiles; every entity is matched again. */
  setProfiles(profiles: SoundProfileSet | undefined): void {
    this.profiles = profiles;
    this.profileOf.clear();
  }

  /** What the listener's surroundings did to outside sound on the last update. */
  get currentEnclosure(): AudioEnclosure {
    return this.enclosure;
  }

  /** The profile an entity was matched to on the last update, if any. */
  profileFor(id: EntityId): ResolvedSoundProfile | undefined {
    return this.profileOf.get(id) ?? undefined;
  }

  setEnvironment(environment: AudioEnvironmentData | undefined): void {
    this.hostEnvironment = environment;
  }

  /** Queue an engine event (`audio.play|stop|music` or a type mapped under `events`). */
  handleEvent(event: EngineEvent, tick = 0): void {
    if (this.events.length >= 256) this.events.shift();
    this.events.push({ event, tick });
  }

  /** Host-side one-shot or loop (UI clicks, host-owned engines). Returns a handle for `stop`. */
  play(
    sound: string,
    opts: {
      entity?: EntityId;
      position?: AudioVec3;
      gain?: number;
      pitch?: number;
      bus?: string;
      loop?: boolean;
      outside?: boolean;
    } = {},
  ): string {
    const handle = `host:${sound}#${this.hostHandles++}`;
    this.handleEvent({ type: 'audio.play', payload: { handle, sound, ...opts } as JsonObject });
    return handle;
  }

  stop(target: string | { entity?: EntityId; sound?: string }, fadeS?: number): void {
    const payload: JsonObject =
      typeof target === 'string' ? { handle: target } : ({ ...target } as JsonObject);
    if (fadeS !== undefined) payload.fadeS = fadeS;
    this.handleEvent({ type: 'audio.stop', payload });
  }

  music(playlist: string | string[] | null, opts: { crossfadeS?: number } = {}): void {
    const list = playlist === null ? null : Array.isArray(playlist) ? playlist : [playlist];
    const payload: JsonObject = { playlist: list };
    if (opts.crossfadeS !== undefined) payload.crossfadeS = opts.crossfadeS;
    this.handleEvent({ type: 'audio.music', payload });
  }

  /** Persistent voices currently alive (loops, ambience, zones, music). */
  voices(): VoiceSnapshot[] {
    const out: VoiceSnapshot[] = [...this.live.values()].map((v) => ({
      key: v.key,
      voice: v.voice,
      sound: v.sound,
      bus: v.bus,
      gain: v.gain,
      pitch: v.pitch,
      loop: v.loop,
      ...(v.position ? { position: v.position } : {}),
      ...(v.entity !== undefined ? { entity: v.entity } : {}),
    }));
    if (this.musicState?.voice && this.musicState.sound)
      out.push({
        key: 'music',
        voice: this.musicState.voice,
        sound: this.musicState.sound,
        bus: 'music',
        gain: 1,
        pitch: 1,
        loop: this.musicState.endsAt === undefined,
      });
    return out;
  }

  warnings(): readonly string[] {
    return this.warningList;
  }

  /** Stop everything (fading) and forget all state except warnings. */
  reset(fadeS = 0.2): VoiceCommand[] {
    const cmds: VoiceCommand[] = [];
    for (const v of this.live.values()) cmds.push({ op: 'stop', voice: v.voice, fadeS });
    for (const s of this.oneShots) cmds.push({ op: 'stop', voice: s.voice, fadeS });
    if (this.musicState?.voice) cmds.push({ op: 'stop', voice: this.musicState.voice, fadeS });
    this.live.clear();
    this.oneShots.length = 0;
    this.scriptLoops.clear();
    this.musicState = undefined;
    this.musicOverride = undefined;
    this.events.length = 0;
    this.gates.clear();
    this.enclosureKey = '';
    this.mask = 1;
    return cmds;
  }

  update(input: DirectorInput): VoiceCommand[] {
    const now = input.nowMs;
    this.startMs ??= now;
    const dtMs = this.lastNow === undefined ? 0 : Math.min(250, Math.max(0, now - this.lastNow));
    this.lastNow = now;
    const source = input.source;
    const tick = source?.tick ?? this.frame;
    this.frame++;

    const listener = this.measureListener(input.listener, dtMs);
    const env = this.environmentFor(source);
    this.measureEntities(source, dtMs);
    const ctx: SignalContext = {
      listener,
      signals: input.signals ?? {},
      source,
      entity: env?.listenerEntity,
      motion: this.motion,
      occupied: occupiedBy(source),
      seconds: (now - this.startMs) / 1000,
      listenerVelocity: this.listenerVel,
    };

    const cmds: VoiceCommand[] = [
      { op: 'listener', position: listener.position, forward: listener.forward, up: listener.up },
    ];
    this.syncBuses(env, cmds);
    this.syncEnclosure(ctx, cmds);
    const desired: Desired[] = [];
    this.processEvents(env, ctx, now, tick, cmds);
    this.collectAmbience(env, ctx, now, desired);
    this.collectZones(ctx, now, desired);
    const seenKeys = new Set<string>();
    const profiled = this.collectProfiles(env, ctx, now, tick, desired, cmds, seenKeys);
    this.collectSources(env, ctx, now, tick, desired, cmds, profiled, seenKeys);
    this.pruneSourceState(seenKeys);
    this.collectScriptLoops(ctx, desired);
    this.footsteps(env, ctx, now, tick, cmds);
    this.updateMusic(env, ctx, now, cmds);
    this.applyMasking(desired, env, listener, dtMs);
    this.reconcile(desired, env, listener, tick, cmds);
    this.pruneOneShots(now);
    return cmds;
  }

  // --- inputs ---

  private measureListener(
    partial: Partial<AudioListenerState> | undefined,
    dtMs: number,
  ): ListenerCtx {
    const prev = this.listenerState;
    const position = partial?.position ?? prev?.position ?? [0, 0, 0];
    let distance = prev?.distance ?? 0;
    let measured = prev?.speed ?? 0;
    if (prev && dtMs > 0) {
      const d = dist(position, prev.position);
      if (d <= Math.max(5, (TELEPORT_SPEED * dtMs) / 1000)) {
        distance += d;
        measured = measured + (d / (dtMs / 1000) - measured) * 0.3;
        this.listenerVel = this.listenerVel.map(
          (v, i) => v + (((position[i] ?? 0) - (prev.position[i] ?? 0)) / (dtMs / 1000) - v) * 0.3,
        ) as AudioVec3;
      } else this.listenerVel = [0, 0, 0];
    }
    if (partial?.velocity) this.listenerVel = [...partial.velocity];
    const velocity = partial?.velocity;
    const speed = partial?.speed ?? (velocity ? Math.hypot(...velocity) : measured);
    const next: ListenerCtx = {
      position,
      forward: partial?.forward ?? prev?.forward ?? [0, 0, -1],
      up: partial?.up ?? prev?.up ?? [0, 1, 0],
      speed,
      distance,
      ...(velocity ? { velocity } : {}),
      ...(partial?.mode !== undefined ? { mode: partial.mode } : {}),
      ...(partial?.grounded !== undefined ? { grounded: partial.grounded } : {}),
      ...(partial?.surface !== undefined ? { surface: partial.surface } : {}),
      ...(partial?.indoors !== undefined ? { indoors: partial.indoors } : {}),
      ...(partial?.heightAboveGround !== undefined
        ? { heightAboveGround: partial.heightAboveGround }
        : {}),
      ...(partial?.space !== undefined ? { space: partial.space } : {}),
      ...(partial?.vehicle !== undefined ? { vehicle: partial.vehicle } : {}),
      ...(partial?.detached ? { detached: true } : {}),
      ...(partial?.enclosure !== undefined ? { enclosure: partial.enclosure } : {}),
      ...(partial?.reverb !== undefined ? { reverb: partial.reverb } : {}),
    };
    // Keep the measured speed (not an override) for smoothing on the next update.
    this.listenerState = { ...next, speed: partial?.speed ?? measured };
    return next;
  }

  private measureEntities(source: AudioEntitySource | undefined, dtMs: number): void {
    if (!source) {
      this.motion.clear();
      this.profileOf.clear();
      this.profileCandidates = [];
      return;
    }
    const seen = new Set<EntityId>();
    const measure = (id: EntityId): boolean => {
      if (seen.has(id)) return true;
      const pos = this.entityPos(source, id);
      if (!pos) return false;
      seen.add(id);
      const prev = this.motion.get(id);
      if (!prev) {
        this.motion.set(id, { pos, speed: 0, distance: 0, vel: [0, 0, 0] });
        return true;
      }
      let { speed, distance } = prev;
      let vel = prev.vel ?? [0, 0, 0];
      if (dtMs > 0) {
        const d = dist(pos, prev.pos);
        if (d <= Math.max(5, (TELEPORT_SPEED * dtMs) / 1000)) {
          distance += d;
          speed += (d / (dtMs / 1000) - speed) * 0.3;
          vel = vel.map(
            (v, i) => v + (((pos[i] ?? 0) - (prev.pos[i] ?? 0)) / (dtMs / 1000) - v) * 0.3,
          ) as AudioVec3;
        } else vel = [0, 0, 0];
      }
      this.motion.set(id, { pos, speed, distance, vel });
      return true;
    };
    for (const [id] of source.each('audioSource')) measure(id);
    const claimed = new Set<EntityId>();
    for (const component of this.profiles?.components ?? [])
      for (const [id] of source.each(component)) if (measure(id)) claimed.add(id);
    this.profileCandidates = [...claimed];
    for (const id of this.motion.keys()) if (!seen.has(id)) this.motion.delete(id);
    for (const id of this.profileOf.keys()) if (!seen.has(id)) this.profileOf.delete(id);
  }

  /** The space around the ears, as the backend's enclosure. */
  private enclosureFor(ctx: SignalContext): AudioEnclosure {
    const l = ctx.listener;
    if (l.enclosure) return l.enclosure;
    const space = l.space ?? (l.indoors ? 'building' : 'open');
    const reverb = l.reverb ?? (space === 'tunnel' ? 'tunnel' : undefined);
    const wet = reverb === 'tunnel' ? 0.6 : reverb === 'street' ? 0.25 : 0.35;
    let base: AudioEnclosure = OPEN;
    if (space === 'cabin') {
      const own = l.vehicle !== undefined ? this.matchProfile(l.vehicle, ctx) : undefined;
      base = { ...(own?.cabin ?? DEFAULT_CABIN) };
    } else if (space === 'building') base = { isolationDb: 26, cutoffHz: 500 };
    else if ((l.inCloud ?? 0) >= 0.05) {
      // In cloud or fog the world beyond sounds a little damped: a feel, kept subtle. Stepped
      // in tenths so the enclosure is not resent every frame.
      const depth = Math.round(Math.min(1, l.inCloud ?? 0) * 10) / 10;
      base = { isolationDb: 3 * depth, cutoffHz: Math.round(20000 - 17500 * depth) };
    }
    if (space === 'building') return { ...base, reverb: 'room', wet: 0.3 };
    // Inside a cabin the tunnel is heard through the body, so less of it.
    return reverb ? { ...base, reverb, wet: space === 'cabin' ? wet * 0.4 : wet } : base;
  }

  private syncEnclosure(ctx: SignalContext, cmds: VoiceCommand[]): void {
    const enclosure = this.enclosureFor(ctx);
    const key = JSON.stringify(enclosure);
    if (key === this.enclosureKey) return;
    // A door closing or opening, not a slow fade; the first frame sets it outright.
    cmds.push({ op: 'enclosure', enclosure, rampS: this.enclosureKey === '' ? 0.01 : 0.35 });
    this.enclosureKey = key;
    this.enclosure = enclosure;
  }

  /** The profile the match rules give an entity (decided once while the entity exists). */
  private matchProfile(id: EntityId, ctx: SignalContext): ResolvedSoundProfile | undefined {
    if (!this.profiles || !ctx.source) return undefined;
    const cached = this.profileOf.get(id);
    if (cached !== undefined) return cached ?? undefined;
    const entityCtx: SignalContext = { ...ctx, entity: id };
    let found: ResolvedSoundProfile | null = null;
    for (const rule of this.profiles.match) {
      if (!evalWhen(rule.when, entityCtx)) continue;
      found = this.profiles.resolve(rule.profile) ?? null;
      if (!found) this.warn(`profile:${rule.profile}`, `unknown sound profile "${rule.profile}"`);
      break;
    }
    this.profileOf.set(id, found);
    return found ?? undefined;
  }

  private environmentFor(source: AudioEntitySource | undefined): AudioEnvironmentData | undefined {
    let scene: AudioEnvironmentData | undefined;
    if (source) {
      for (const [, data] of source.each('audioEnvironment')) {
        scene = data as AudioEnvironmentData;
        break;
      }
    }
    const env =
      scene && this.hostEnvironment
        ? { ...this.hostEnvironment, ...scene }
        : (scene ?? this.hostEnvironment);
    if (env) this.checkSignals('audioEnvironment', env, 'audioEnvironment');
    return env;
  }

  private entityPos(source: AudioEntitySource | undefined, id: EntityId): AudioVec3 | undefined {
    return vec3(source?.get(id, 'transform')?.pos);
  }

  // --- warnings ---

  private warn(key: string, message: string): void {
    if (this.warned.has(key)) return;
    this.warned.add(key);
    this.warningList.push(message);
    this.onWarning?.(message);
  }

  private sound(id: string, where: string): ResolvedSound | undefined {
    const found = this.bank.resolve(id);
    if (!found) {
      const near = nearestWithDistance(id, [...this.bank.ids()]);
      this.warn(
        `sound:${id}`,
        `unknown sound "${id}" (${where})${near ? `; did you mean "${near.candidate}"?` : ''}`,
      );
    }
    return found;
  }

  private checkSignals(
    component: 'audioSource' | 'audioZone' | 'audioEnvironment',
    data: AudioSourceData | AudioZoneData | AudioEnvironmentData,
    where: string,
  ): void {
    if (this.checked.has(data)) return;
    this.checked.add(data);
    for (const ref of audioSignalRefs(component, data)) {
      for (const issue of audioSignalIssues(ref.signal)) {
        this.warn(
          `signal:${ref.signal}`,
          `${where}${ref.path}: ${issue.message}${issue.hint ? ` (${issue.hint})` : ''}`,
        );
      }
    }
  }

  // --- helpers ---

  private gate(key: string): Gate {
    let g = this.gates.get(key);
    if (!g) {
      g = new Gate();
      this.gates.set(key, g);
    }
    return g;
  }

  /** A drive's value: the product of its bindings' curves (1 when there is none). */
  private bound(drive: AudioSignalDrive | undefined, ctx: SignalContext): number {
    let value = 1;
    for (const b of audioSignalBindings(drive))
      value *= curve(b.curve, num(resolveSignal(b.signal, ctx)));
    return value;
  }

  /** The smoothing time of the first binding that sets one. */
  private smoothing(fallback: number, ...drives: (AudioSignalDrive | undefined)[]): number {
    for (const drive of drives)
      for (const b of audioSignalBindings(drive)) if (b.smoothS !== undefined) return b.smoothS;
    return fallback;
  }

  private spatialFor(
    override: SoundSpatial | false | undefined,
    sound: ResolvedSound,
    position: AudioVec3 | undefined,
  ): Omit<VoiceSpatial, 'position'> | undefined {
    if (!position) return undefined;
    const pick = override ?? sound.entry.spatial;
    if (pick === false) return undefined;
    return pick ? spatialOf(pick) : DEFAULT_SPATIAL;
  }

  private pickClip(sound: ResolvedSound, ...parts: (string | number)[]): number {
    const n = sound.refs.length;
    if (n <= 1) return 0;
    let i = Math.floor(unitRandom(this.seed, sound.id, ...parts) * n);
    if (i === this.lastClip.get(sound.id)) i = (i + 1) % n;
    this.lastClip.set(sound.id, i);
    return i;
  }

  private basePitch(sound: ResolvedSound, ...parts: (string | number)[]): number {
    const [lo, hi] = sound.entry.pitch ?? [1, 1];
    return lo === hi ? lo : lo + (hi - lo) * unitRandom(this.seed, 'pitch', sound.id, ...parts);
  }

  private fireOneShot(
    shot: {
      sound: ResolvedSound;
      gain: number;
      pitchMul: number;
      bus: string;
      spatial?: Omit<VoiceSpatial, 'position'>;
      position?: AudioVec3;
      entity?: EntityId;
      handle?: string;
      key: string;
      outside?: boolean;
      lowpassHz?: number;
    },
    listener: ListenerCtx,
    now: number,
    tick: number,
    cmds: VoiceCommand[],
  ): void {
    const { sound } = shot;
    const last = this.lastFire.get(sound.id);
    if (last !== undefined && now - last < ONE_SHOT_MIN_INTERVAL_MS) return;
    if (shot.spatial && shot.position) {
      if (dist(shot.position, listener.position) > shot.spatial.maxDistance) return;
    }
    this.lastFire.set(sound.id, now);
    while (this.oneShots.length >= this.maxOneShots) {
      const oldest = this.oneShots.shift();
      if (oldest) cmds.push({ op: 'stop', voice: oldest.voice, fadeS: 0.05 });
    }
    const outside =
      shot.outside ??
      (shot.position !== undefined &&
        (shot.entity === undefined || shot.entity !== listener.vehicle));
    const air =
      shot.lowpassHz ??
      (shot.position && shot.spatial ? airCutoff(dist(shot.position, listener.position)) : 20000);
    const clip = this.pickClip(sound, tick, shot.key, this.serial);
    const pitch = this.basePitch(sound, tick, shot.key, this.serial) * shot.pitchMul;
    const voice = `shot:${this.serial++}`;
    const { entry } = sound;
    cmds.push({
      op: 'start',
      voice,
      sound: sound.id,
      ref: sound.refs[clip] as string,
      loop: false,
      gain: shot.gain,
      pitch,
      bus: shot.bus,
      ...(shot.spatial && shot.position
        ? { spatial: { ...shot.spatial, position: shot.position } }
        : {}),
      ...(outside ? { outside: true } : {}),
      ...(air < 19000 ? { lowpassHz: air } : {}),
    });
    const lengthS = (entry.durationS ?? 5) / Math.max(0.05, pitch);
    this.oneShots.push({
      voice,
      sound: sound.id,
      endsAt: now + lengthS * 1000 + 100,
      ...(shot.handle !== undefined ? { handle: shot.handle } : {}),
      ...(shot.entity !== undefined ? { entity: shot.entity } : {}),
    });
  }

  private pruneOneShots(now: number): void {
    for (let i = this.oneShots.length - 1; i >= 0; i--) {
      if ((this.oneShots[i] as OneShot).endsAt <= now) this.oneShots.splice(i, 1);
    }
  }

  // --- rules ---

  private syncBuses(env: AudioEnvironmentData | undefined, cmds: VoiceCommand[]): void {
    const wanted = env?.buses ?? {};
    const names = new Set([...this.busGains.keys(), ...Object.keys(wanted)]);
    for (const bus of names) {
      const gain = wanted[bus] ?? 1;
      if (this.busGains.get(bus) !== gain) {
        this.busGains.set(bus, gain);
        cmds.push({ op: 'bus', bus, gain });
      }
    }
  }

  private collectAmbience(
    env: AudioEnvironmentData | undefined,
    ctx: SignalContext,
    now: number,
    desired: Desired[],
  ): void {
    (env?.ambience ?? []).forEach((layer, i) => {
      const key = `amb:${i}:${layer.sound}`;
      const gate = this.gate(key);
      if (!gate.update(evalWhen(layer.when, ctx, gate.active), now)) return;
      const sound = this.sound(layer.sound, `audioEnvironment.ambience[${i}]`);
      if (!sound) return;
      const gain = (sound.entry.gain ?? 1) * (layer.gain ?? 1) * this.bound(layer.gainFrom, ctx);
      if (gain < (this.live.has(key) ? 0.002 : 0.01)) return;
      const fade = layer.fadeS ?? 1.5;
      desired.push({
        key,
        sound,
        loop: true,
        gain,
        outside: !layer.inside,
        bed: !layer.inside,
        pitchMul: this.bound(layer.pitchFrom, ctx),
        bus: sound.entry.bus ?? 'ambience',
        fadeInS: fade,
        fadeOutS: fade,
        rampS: this.smoothing(0.3, layer.gainFrom, layer.pitchFrom),
        priority: 1,
      });
    });
  }

  private collectZones(ctx: SignalContext, now: number, desired: Desired[]): void {
    const source = ctx.source;
    if (!source) return;
    const p = ctx.listener.position;
    for (const [id, data] of source.each('audioZone')) {
      const zone = data as AudioZoneData;
      this.checkSignals('audioZone', zone, `entity "${id}" audioZone`);
      const key = `zone:${id}`;
      const c = this.entityPos(source, id) ?? [0, 0, 0];
      let outside: number;
      if (zone.shape.kind === 'sphere') outside = dist(p, c) - zone.shape.radius;
      else {
        const h = zone.shape.halfExtents;
        const dx = Math.max(0, Math.abs(p[0] - c[0]) - h[0]);
        const dy = Math.max(0, Math.abs(p[1] - c[1]) - h[1]);
        const dz = Math.max(0, Math.abs(p[2] - c[2]) - h[2]);
        outside = Math.hypot(dx, dy, dz);
      }
      const fade = zone.fade ?? 5;
      const factor = outside <= 0 ? 1 : fade <= 0 ? 0 : Math.max(0, 1 - outside / fade);
      const gate = this.gate(key);
      const entityCtx = { ...ctx, entity: id };
      if (!gate.update(evalWhen(zone.when, entityCtx, gate.active), now)) continue;
      const sound = this.sound(zone.sound, `entity "${id}" audioZone`);
      if (!sound) continue;
      const gain = (sound.entry.gain ?? 1) * (zone.gain ?? 1) * factor;
      if (gain < (this.live.has(key) ? 0.002 : 0.01)) continue;
      desired.push({
        key,
        sound,
        loop: true,
        gain,
        outside: true,
        bed: true,
        pitchMul: 1,
        bus: zone.bus ?? sound.entry.bus ?? 'ambience',
        fadeInS: 1,
        fadeOutS: 1,
        rampS: 0.3,
        priority: 1,
        entity: id,
      });
    }
  }

  /**
   * Entities voiced by a sound profile: the one the listener rides and the nearest others within
   * range, up to `maxEmitters`. Returns every entity a profile claims, voiced or not: their own
   * `audioSource` is replaced by the profile.
   */
  private collectProfiles(
    env: AudioEnvironmentData | undefined,
    ctx: SignalContext,
    now: number,
    tick: number,
    desired: Desired[],
    cmds: VoiceCommand[],
    seenKeys: Set<string>,
  ): Set<EntityId> {
    const claimed = new Set<EntityId>();
    if (!this.profiles || !ctx.source) return claimed;
    const own = ctx.listener.vehicle;
    const near: { id: EntityId; profile: ResolvedSoundProfile; d: number }[] = [];
    for (const id of this.profileCandidates) {
      const profile = this.matchProfile(id, ctx);
      if (!profile) continue;
      claimed.add(id);
      const pos = this.motion.get(id)?.pos;
      if (!pos) continue;
      const d = dist(pos, ctx.listener.position);
      if (id !== own && d > profile.maxDistance) continue;
      near.push({ id, profile, d });
    }
    near.sort((a, b) => (a.id === own ? -1 : b.id === own ? 1 : a.d - b.d));
    const max = env?.maxEmitters ?? 8;
    // A parked car is a candidate too, but silent: only an entity that sounds takes a place, so
    // the street's parked cars do not crowd out the traffic behind them. Evaluating is bounded
    // as well, for a lot full of them.
    let emitters = 0;
    let evaluated = 0;
    for (const { id, profile } of near) {
      if (id !== own && (emitters >= max || evaluated >= max * 4)) break;
      if (id !== own) evaluated++;
      const before = desired.length;
      for (const layer of profile.layers) {
        const key = `prof:${id}:${layer.name}`;
        seenKeys.add(key);
        this.evaluateSource(id, key, layer, ctx, now, tick, desired, cmds, env, {
          perspective: layer.perspective ?? 'exterior',
        });
      }
      if (id !== own && desired.length > before) emitters++;
    }
    return claimed;
  }

  private collectSources(
    env: AudioEnvironmentData | undefined,
    ctx: SignalContext,
    now: number,
    tick: number,
    desired: Desired[],
    cmds: VoiceCommand[],
    profiled: ReadonlySet<EntityId>,
    seenKeys: Set<string>,
  ): void {
    const source = ctx.source;
    if (!source) return;
    for (const [id, data] of source.each('audioSource')) {
      if (profiled.has(id)) continue;
      const key = `src:${id}`;
      seenKeys.add(key);
      this.evaluateSource(id, key, data as AudioSourceData, ctx, now, tick, desired, cmds, env, {});
    }
  }

  private pruneSourceState(seenKeys: ReadonlySet<string>): void {
    for (const key of [...this.firedOnce]) if (!seenKeys.has(key)) this.firedOnce.delete(key);
    for (const key of [...this.startTickFired.keys()])
      if (!seenKeys.has(key)) this.startTickFired.delete(key);
    for (const key of [...this.triggers.keys()]) if (!seenKeys.has(key)) this.triggers.delete(key);
    for (const key of [...this.gates.keys()])
      if ((key.startsWith('src:') || key.startsWith('prof:')) && !seenKeys.has(key))
        this.gates.delete(key);
  }

  /** One emitter: an audioSource, or one layer of an entity's sound profile. */
  private evaluateSource(
    id: EntityId,
    key: string,
    d: AudioSourceData,
    ctx: SignalContext,
    now: number,
    tick: number,
    desired: Desired[],
    cmds: VoiceCommand[],
    env: AudioEnvironmentData | undefined,
    opts: { perspective?: SoundProfilePerspective },
  ): void {
    const source = ctx.source as AudioEntitySource;
    const lateTicks = source.tickRate ?? 30;
    this.checkSignals('audioSource', d, `entity "${id}" audioSource`);
    const sound = this.sound(d.sound, `entity "${id}" audioSource`);
    if (!sound) return;
    const own = ctx.listener.vehicle === id;
    const inCabin = own && (ctx.listener.space ?? 'open') === 'cabin';
    const entityCtx: SignalContext = { ...ctx, entity: id };
    const gate = this.gate(key);
    const perspectiveOk = opts.perspective !== 'interior' || inCabin;
    const active = gate.update(perspectiveOk && evalWhen(d.when, entityCtx, gate.active), now);
    // Profile layers say where they are heard; a plain audioSource is outside unless it is the
    // listener's own vehicle, whose one engine must not be muffled by its own cabin.
    const outside = opts.perspective === undefined ? !own : opts.perspective === 'exterior';
    // The vehicle you ride travels with the ears, unless the camera stays put (a flyby): then it
    // is heard like any other, coming and going.
    const carried = own && !ctx.listener.detached;
    let position = this.entityPos(source, id);
    if (position && carried && !inCabin) {
      // The chase camera's distance must not make the vehicle you drive go quiet.
      const away = dist(position, ctx.listener.position);
      if (away > OWN_HOLD_M) {
        const k = OWN_HOLD_M / away;
        const at = position;
        position = ctx.listener.position.map((v, i) => v + ((at[i] ?? v) - v) * k) as AudioVec3;
      }
    }
    const spatial = this.spatialFor(d.spatial, sound, position);
    let gain = (sound.entry.gain ?? 1) * (d.gain ?? 1) * this.bound(d.gainFrom, entityCtx);
    let pitchMul = (d.pitch ?? 1) * this.bound(d.pitchFrom, entityCtx);
    let lowpassHz: number | undefined;
    if (spatial && position && !carried) {
      const doppler = env?.doppler ?? 1;
      const m = this.motion.get(id);
      if (doppler > 0 && m) {
        const u = ctx.listener.position.map((v, i) => v - (m.pos[i] ?? 0));
        const len = Math.hypot(u[0] ?? 0, u[1] ?? 0, u[2] ?? 0);
        if (len > 1) {
          const vs = (m.vel ?? [0, 0, 0]).reduce((a, v, i) => a + (v * (u[i] ?? 0)) / len, 0);
          const vl = -this.listenerVel.reduce((a, v, i) => a + (v * (u[i] ?? 0)) / len, 0);
          const ratio =
            (SOUND_SPEED + Math.max(-200, Math.min(200, vl))) /
            (SOUND_SPEED - Math.max(-200, Math.min(200, vs)));
          pitchMul *= Math.max(0.5, Math.min(2, ratio ** doppler));
        }
      }
      lowpassHz = airCutoff(dist(position, ctx.listener.position));
    }
    let tone: VoiceTone | undefined;
    const aircraft = source.get(id, 'aircraft') as AircraftData | undefined;
    const state = source.get(id, 'aircraftState') as AircraftStateData | undefined;
    if (aircraft?.spec.model === 'helicopter' && state && sound.entry.tags?.includes('rotor')) {
      const delta = ctx.listener.position.map((v, i) => v - (position?.[i] ?? 0));
      // Inverse quaternion rotation into the aircraft's left/up/forward coordinate frame.
      const q = vec4(source.get(id, 'transform')?.rot);
      const [x, y, z] = delta as AudioVec3;
      const tx = 2 * (q[2] * y - q[1] * z);
      const ty = 2 * (q[0] * z - q[2] * x);
      const tz = 2 * (q[1] * x - q[0] * y);
      const local = [
        x + q[3] * tx - q[1] * tz + q[2] * ty,
        y + q[3] * ty - q[2] * tx + q[0] * tz,
        z + q[3] * tz - q[0] * ty + q[1] * tx,
      ];
      const rotor = rotorAcoustics(
        aircraft.spec,
        state,
        source.get(id, 'aircraftInput') as AircraftInputData | undefined,
        local,
      );
      gain *= rotor.gain;
      tone = {
        lowpassHz: rotor.lowpassHz,
        pulseHz: rotor.pulseHz,
        pulseDepth: rotor.pulseDepth,
      };
    }
    const bus = d.bus ?? sound.entry.bus ?? 'sfx';
    const loop = d.loop ?? sound.entry.loop ?? false;
    const autoplay = d.autoplay ?? true;
    const shotBase = {
      gain,
      pitchMul,
      bus,
      entity: id,
      outside,
      ...(lowpassHz !== undefined ? { lowpassHz } : {}),
      ...(spatial ? { spatial } : {}),
      ...(position ? { position } : {}),
    };

    // A loop driven to silence (an aircraft engine at 0 rpm) holds no voice.
    const audible = gain >= (this.live.has(key) ? 0.002 : 0.01);
    if (loop && autoplay && active && audible) {
      desired.push({
        key,
        sound,
        loop: true,
        gain,
        pitchMul,
        bus,
        outside,
        fadeInS: 0.3,
        fadeOutS: 0.5,
        rampS: this.smoothing(0.15, d.pitchFrom, d.gainFrom),
        priority: own ? 5 : 3,
        ...(tone ? { tone } : {}),
        ...(lowpassHz !== undefined ? { lowpassHz } : {}),
        entity: id,
        ...(spatial ? { spatial } : {}),
        ...(position ? { position } : {}),
      });
    }
    if (!loop && autoplay && active && !this.firedOnce.has(key)) {
      this.firedOnce.add(key);
      this.fireOneShot({ ...shotBase, sound, key }, ctx.listener, now, tick, cmds);
    }
    if (d.startTick !== undefined && this.startTickFired.get(key) !== d.startTick) {
      if (tick >= d.startTick) {
        this.startTickFired.set(key, d.startTick);
        if (tick - d.startTick <= lateTicks)
          this.fireOneShot({ ...shotBase, sound, key }, ctx.listener, now, tick, cmds);
      }
    }
    if (d.triggerFrom) {
      const t = d.triggerFrom;
      const trigger = this.triggers.get(key) ?? { acc: 0 };
      this.triggers.set(key, trigger);
      const raw = resolveSignal(t.signal, entityCtx);
      const value = num(raw);
      let fire = false;
      if (t.every !== undefined && trigger.last !== undefined && active) {
        trigger.acc += Math.abs(value - trigger.last);
        if (trigger.acc >= t.every) {
          fire = true;
          trigger.acc -= t.every;
          if (trigger.acc > t.every) trigger.acc = 0;
        }
      }
      if (t.onChange && active && trigger.lastRaw !== undefined && raw !== trigger.lastRaw)
        fire = true;
      trigger.last = value;
      if (raw !== undefined) trigger.lastRaw = raw;
      if (fire) {
        const shotSound = t.sound ? this.sound(t.sound, `entity "${id}" triggerFrom`) : sound;
        if (shotSound)
          this.fireOneShot(
            {
              ...shotBase,
              sound: shotSound,
              bus: d.bus ?? shotSound.entry.bus ?? 'sfx',
              key: `${key}:t`,
            },
            ctx.listener,
            now,
            tick,
            cmds,
          );
      }
    }
  }

  /** Loud nearby sources (an engine, a train going by) lower the ambience beds under them. */
  private applyMasking(
    desired: Desired[],
    env: AudioEnvironmentData | undefined,
    listener: ListenerCtx,
    dtMs: number,
  ): void {
    const k = env?.masking ?? 0.6;
    const through = 10 ** (-this.enclosure.isolationDb / 20);
    let loud = 0;
    for (const d of desired) {
      if (d.priority < 3) continue;
      const away = d.position ? dist(d.position, listener.position) : 0;
      loud += audibility(d.gain, d.spatial, away) * (d.outside ? through : 1);
    }
    const target = k <= 0 ? 1 : Math.max(0.3, 1 / (1 + 2 * k * loud));
    this.mask += (target - this.mask) * (dtMs > 0 ? 1 - Math.exp(-dtMs / 800) : 1);
    if (this.mask > 0.995) return;
    for (const d of desired) if (d.bed) d.gain *= this.mask;
  }

  private collectScriptLoops(ctx: SignalContext, desired: Desired[]): void {
    for (const [handle, loop] of this.scriptLoops) {
      const sound = this.sound(loop.sound, 'molen.audio.play');
      if (!sound) {
        this.scriptLoops.delete(handle);
        continue;
      }
      const position =
        loop.entity !== undefined ? this.entityPos(ctx.source, loop.entity) : loop.position;
      const spatial = this.spatialFor(undefined, sound, position);
      desired.push({
        key: `script:${handle}`,
        sound,
        loop: true,
        gain: (sound.entry.gain ?? 1) * loop.gain,
        pitchMul: loop.pitch,
        outside: position !== undefined && loop.entity !== ctx.listener.vehicle,
        bus: loop.bus ?? sound.entry.bus ?? 'sfx',
        fadeInS: 0.1,
        fadeOutS: 0.3,
        rampS: 0.1,
        priority: 2,
        ...(loop.entity !== undefined ? { entity: loop.entity } : {}),
        ...(spatial ? { spatial } : {}),
        ...(position ? { position } : {}),
      });
    }
  }

  private resolveAt(
    at: string | undefined,
    payload: JsonValue,
    source: AudioEntitySource | undefined,
  ): { position?: AudioVec3; entity?: EntityId } {
    const obj =
      payload !== null && typeof payload === 'object' && !Array.isArray(payload)
        ? (payload as JsonObject)
        : {};
    const from = (
      v: JsonValue | undefined,
    ): { position?: AudioVec3; entity?: EntityId } | undefined => {
      if (typeof v === 'string') {
        const position = this.entityPos(source, v);
        return position ? { position, entity: v } : { entity: v };
      }
      const position = vec3(v);
      return position ? { position } : undefined;
    };
    if (at === 'listener') return {};
    if (at?.startsWith('payload.')) return from(obj[at.slice(8)]) ?? {};
    for (const field of ['entity', 'position', 'a', 'pos']) {
      const hit = from(obj[field]);
      if (hit?.position) return hit;
    }
    return {};
  }

  private processEvents(
    env: AudioEnvironmentData | undefined,
    ctx: SignalContext,
    now: number,
    tick: number,
    cmds: VoiceCommand[],
  ): void {
    const events = this.events.splice(0);
    for (const { event } of events) {
      const p = (event.payload ?? {}) as JsonObject;
      switch (event.type) {
        case 'audio.play': {
          const soundId = typeof p.sound === 'string' ? p.sound : undefined;
          const handle = typeof p.handle === 'string' ? p.handle : `anon#${this.serial}`;
          if (!soundId) break;
          const sound = this.sound(soundId, 'molen.audio.play');
          if (!sound) break;
          const entity = typeof p.entity === 'string' ? p.entity : undefined;
          const loop = typeof p.loop === 'boolean' ? p.loop : (sound.entry.loop ?? false);
          const gain = typeof p.gain === 'number' ? p.gain : 1;
          const pitch = typeof p.pitch === 'number' ? p.pitch : 1;
          const bus = typeof p.bus === 'string' ? p.bus : undefined;
          const outside = typeof p.outside === 'boolean' ? p.outside : undefined;
          if (loop) {
            const position = vec3(p.position);
            this.scriptLoops.set(handle, {
              sound: soundId,
              gain,
              pitch,
              ...(entity !== undefined ? { entity } : {}),
              ...(position ? { position } : {}),
              ...(bus !== undefined ? { bus } : {}),
            });
          } else {
            const where =
              entity !== undefined ? this.entityPos(ctx.source, entity) : vec3(p.position);
            const spatial = this.spatialFor(undefined, sound, where);
            this.fireOneShot(
              {
                sound,
                gain: (sound.entry.gain ?? 1) * gain,
                pitchMul: pitch,
                bus: bus ?? sound.entry.bus ?? 'sfx',
                handle,
                key: handle,
                ...(outside !== undefined ? { outside } : {}),
                ...(entity !== undefined ? { entity } : {}),
                ...(where ? { position: where } : {}),
                ...(spatial ? { spatial } : {}),
              },
              ctx.listener,
              now,
              tick,
              cmds,
            );
          }
          break;
        }
        case 'audio.stop': {
          const fadeS = typeof p.fadeS === 'number' ? p.fadeS : 0.15;
          const matches = (m: { handle?: string; entity?: EntityId; sound: string }): boolean => {
            if (typeof p.handle === 'string') return m.handle === p.handle;
            if (p.entity === undefined && p.sound === undefined) return false;
            return (
              (p.entity === undefined || m.entity === p.entity) &&
              (p.sound === undefined || m.sound === p.sound)
            );
          };
          for (const [handle, loop] of [...this.scriptLoops]) {
            if (
              matches({
                handle,
                sound: loop.sound,
                ...(loop.entity ? { entity: loop.entity } : {}),
              })
            ) {
              this.scriptLoops.delete(handle);
              this.stopFades.set(`script:${handle}`, fadeS);
            }
          }
          for (let i = this.oneShots.length - 1; i >= 0; i--) {
            const s = this.oneShots[i] as OneShot;
            if (matches(s)) {
              cmds.push({ op: 'stop', voice: s.voice, fadeS });
              this.oneShots.splice(i, 1);
            }
          }
          break;
        }
        case 'audio.music': {
          const list = Array.isArray(p.playlist)
            ? p.playlist.filter((x): x is string => typeof x === 'string')
            : [];
          this.musicOverride = {
            playlist: list,
            ...(typeof p.crossfadeS === 'number' ? { crossfadeS: p.crossfadeS } : {}),
          };
          break;
        }
        default: {
          const rule = env?.events?.[event.type];
          if (!rule) break;
          const sound = this.sound(rule.sound, `audioEnvironment.events.${event.type}`);
          if (!sound) break;
          const { position, entity } = this.resolveAt(rule.at, event.payload, ctx.source);
          const spatial = this.spatialFor(undefined, sound, position);
          this.fireOneShot(
            {
              sound,
              gain: (sound.entry.gain ?? 1) * (rule.gain ?? 1),
              pitchMul: rule.pitch ?? 1,
              bus: rule.bus ?? sound.entry.bus ?? 'sfx',
              key: `event:${event.type}`,
              ...(entity !== undefined ? { entity } : {}),
              ...(position ? { position } : {}),
              ...(spatial ? { spatial } : {}),
            },
            ctx.listener,
            now,
            tick,
            cmds,
          );
        }
      }
    }
  }

  private footsteps(
    env: AudioEnvironmentData | undefined,
    ctx: SignalContext,
    now: number,
    tick: number,
    cmds: VoiceCommand[],
  ): void {
    const f = env?.footsteps;
    const pos = ctx.listener.position;
    const delta =
      this.footLast === undefined
        ? 0
        : Math.hypot(pos[0] - this.footLast[0], pos[2] - this.footLast[2]);
    this.footLast = [...pos];
    const wasGrounded = this.footGrounded;
    this.footGrounded = !!f && ctx.listener.grounded !== false && evalWhen(f.when, ctx);
    if (!f || ctx.listener.grounded === false || !evalWhen(f.when, ctx)) {
      this.footAcc = 0;
      return;
    }
    // Camera bob, landings, mode changes and teleports must not produce phantom steps.
    if (!wasGrounded || delta > 4) {
      this.footAcc = 0;
      return;
    }
    const stride = f.strideM ?? 0.75;
    this.footAcc += delta;
    if (this.footAcc < stride || now - this.footAt < 250) return;
    this.footAt = now;
    this.footAcc -= stride;
    if (this.footAcc > stride) this.footAcc = 0;
    const surface = ctx.listener.surface;
    const id = (surface !== undefined ? f.surfaces?.[surface] : undefined) ?? f.sound;
    const sound = this.sound(id, 'audioEnvironment.footsteps');
    if (!sound) return;
    this.fireOneShot(
      {
        sound,
        gain:
          (sound.entry.gain ?? 1) *
          (f.gain ?? 1) *
          Math.max(0.4, Math.min(1.15, ctx.listener.speed / 3)) *
          (0.9 + 0.1 * unitRandom(this.seed, 'step-gain', this.serial)),
        pitchMul: 1,
        bus: sound.entry.bus ?? 'sfx',
        key: 'footstep',
      },
      ctx.listener,
      now,
      tick,
      cmds,
    );
  }

  private updateMusic(
    env: AudioEnvironmentData | undefined,
    ctx: SignalContext,
    now: number,
    cmds: VoiceCommand[],
  ): void {
    const spec = env?.music;
    const override = this.musicOverride;
    const playlist = override ? override.playlist : (spec?.playlist ?? []);
    const crossfadeS = override?.crossfadeS ?? spec?.crossfadeS ?? 4;
    const shuffle = !override && spec?.mode === 'shuffle';
    const gate = this.gate('music');
    const wanted =
      playlist.length > 0 &&
      (override !== undefined || gate.update(evalWhen(spec?.when, ctx, gate.active), now));
    const key = wanted ? `${shuffle ? 's' : 'q'}:${playlist.join('|')}` : '';
    const state = this.musicState;

    const stopCurrent = (fadeS: number): void => {
      if (state?.voice) cmds.push({ op: 'stop', voice: state.voice, fadeS });
    };
    const startTrack = (s: MusicState, fadeInS: number): void => {
      const id = s.order[s.index] as string;
      const sound = this.sound(id, 'audioEnvironment.music');
      if (!sound) {
        s.voice = undefined;
        s.sound = undefined;
        s.endsAt = undefined;
        return;
      }
      const multi = s.order.length > 1;
      const duration = sound.entry.durationS;
      if (multi && duration === undefined)
        this.warn(`music-duration:${id}`, `music track "${id}" has no durationS; it will loop`);
      const loop = !multi || duration === undefined;
      const voice = `music:${this.serial++}`;
      cmds.push({
        op: 'start',
        voice,
        sound: id,
        ref: sound.refs[this.pickClip(sound, s.round)] as string,
        loop,
        ...(loop && sound.entry.loopStart !== undefined
          ? { loopStart: sound.entry.loopStart }
          : {}),
        ...(loop && sound.entry.loopEnd !== undefined ? { loopEnd: sound.entry.loopEnd } : {}),
        gain: (sound.entry.gain ?? 1) * (override ? 1 : (spec?.gain ?? 1)),
        pitch: 1,
        bus: 'music',
        fadeInS,
      });
      s.voice = voice;
      s.sound = id;
      s.endsAt = loop ? undefined : now + (duration as number) * 1000;
    };
    const orderFor = (list: string[], round: number): string[] => {
      if (!shuffle) return [...list];
      return [...list]
        .map((id, i) => ({ id, r: unitRandom(this.seed, 'music', round, i) }))
        .sort((a, b) => a.r - b.r)
        .map((x) => x.id);
    };

    if (!wanted) {
      if (state) {
        stopCurrent(crossfadeS);
        this.musicState = undefined;
      }
      return;
    }
    if (!state || state.key !== key) {
      stopCurrent(crossfadeS);
      const next: MusicState = { key, order: orderFor(playlist, 0), index: 0, round: 0 };
      this.musicState = next;
      startTrack(next, state ? crossfadeS : 2);
      return;
    }
    if (state.endsAt !== undefined && now >= state.endsAt - crossfadeS * 1000) {
      stopCurrent(crossfadeS);
      state.index++;
      if (state.index >= state.order.length) {
        state.round++;
        state.index = 0;
        state.order = orderFor(playlist, state.round);
      }
      startTrack(state, crossfadeS);
    }
  }

  private reconcile(
    desired: Desired[],
    env: AudioEnvironmentData | undefined,
    listener: ListenerCtx,
    tick: number,
    cmds: VoiceCommand[],
  ): void {
    const scored = desired
      .map((d) => {
        const d2 = d.position ? dist(d.position, listener.position) : 0;
        return { d, distance: d2, score: audibility(d.gain, d.spatial, d2) };
      })
      .filter(({ d, distance }) => {
        if (!d.spatial) return true;
        return distance <= d.spatial.maxDistance * (this.live.has(d.key) ? 1.1 : 1);
      })
      // Interactive emitters must survive ambience crossfades at the voice budget.
      .sort((a, b) => b.d.priority - a.d.priority || b.score - a.score);
    const budget = Math.max(0, (env?.maxVoices ?? 32) - (this.musicState?.voice ? 1 : 0));
    const kept = scored.slice(0, budget).map((s) => s.d);
    const keep = new Set(kept.map((d) => d.key));

    for (const [key, v] of [...this.live]) {
      if (keep.has(key)) continue;
      const fadeS = this.stopFades.get(key) ?? v.fadeOutS;
      this.stopFades.delete(key);
      cmds.push({ op: 'stop', voice: v.voice, fadeS });
      this.live.delete(key);
    }
    for (const d of kept) {
      let live = this.live.get(d.key);
      if (live && live.outside !== d.outside) {
        // The route changed (the listener boarded or left): restart on the new one.
        cmds.push({ op: 'stop', voice: live.voice, fadeS: 0.15 });
        this.live.delete(d.key);
        live = undefined;
      }
      if (!live) {
        const basePitch = this.basePitch(d.sound, tick, d.key);
        const pitch = basePitch * d.pitchMul;
        const clip = this.pickClip(d.sound, tick, d.key);
        const voice = `${d.key}~${this.serial++}`;
        const { entry } = d.sound;
        cmds.push({
          op: 'start',
          voice,
          sound: d.sound.id,
          ref: d.sound.refs[clip] as string,
          loop: d.loop,
          ...(entry.loopStart !== undefined ? { loopStart: entry.loopStart } : {}),
          ...(entry.loopEnd !== undefined ? { loopEnd: entry.loopEnd } : {}),
          gain: d.gain,
          pitch,
          bus: d.bus,
          ...(d.spatial && d.position ? { spatial: { ...d.spatial, position: d.position } } : {}),
          fadeInS: d.fadeInS,
          ...(d.tone ? { tone: d.tone } : {}),
          ...(d.outside ? { outside: true } : {}),
          ...(d.lowpassHz !== undefined && d.lowpassHz < 19000 ? { lowpassHz: d.lowpassHz } : {}),
        });
        this.live.set(d.key, {
          key: d.key,
          outside: d.outside,
          ...(d.lowpassHz !== undefined ? { lowpassHz: d.lowpassHz } : {}),
          voice,
          sound: d.sound.id,
          bus: d.bus,
          loop: d.loop,
          gain: d.gain,
          pitch,
          basePitch,
          fadeOutS: d.fadeOutS,
          ...(d.tone ? { tone: d.tone } : {}),
          ...(d.position ? { position: d.position } : {}),
          ...(d.entity !== undefined ? { entity: d.entity } : {}),
        });
        continue;
      }
      const pitch = live.basePitch * d.pitchMul;
      const set: Extract<VoiceCommand, { op: 'set' }> = { op: 'set', voice: live.voice };
      let changed = false;
      if (
        d.tone &&
        (!live.tone ||
          Math.abs(d.tone.lowpassHz - live.tone.lowpassHz) > 20 ||
          Math.abs(d.tone.pulseHz - live.tone.pulseHz) > 0.02 ||
          Math.abs(d.tone.pulseDepth - live.tone.pulseDepth) > 0.005)
      ) {
        set.tone = d.tone;
        live.tone = d.tone;
        changed = true;
      }
      if (Math.abs(d.gain - live.gain) > 0.005) {
        set.gain = d.gain;
        live.gain = d.gain;
        changed = true;
      }
      if (Math.abs(pitch - live.pitch) > 0.002) {
        set.pitch = pitch;
        live.pitch = pitch;
        changed = true;
      }
      if (d.position && (!live.position || dist(d.position, live.position) > 0.05)) {
        set.position = d.position;
        live.position = d.position;
        changed = true;
      }
      const air = d.lowpassHz ?? 20000;
      if (
        Math.abs(air - (live.lowpassHz ?? 20000)) >
        0.08 * Math.min(air, live.lowpassHz ?? 20000)
      ) {
        set.lowpassHz = air;
        live.lowpassHz = air;
        changed = true;
      }
      live.fadeOutS = d.fadeOutS;
      if (changed) {
        set.rampS = d.rampS;
        cmds.push(set);
      }
    }
  }
}
