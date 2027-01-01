import type { Vec3 } from '@bendyline/molen-schema';
import type {
  DioramaFactory,
  DioramaInstance,
  DioramaMoment,
  DioramaMount,
  DioramaPlacement,
  DioramaPose,
  DioramaStatus,
} from '../types';

interface Entry {
  placement: DioramaPlacement;
  status: DioramaStatus;
  request?: AbortController;
  instance?: DioramaInstance;
  /** Within its play radius when last updated: stepped (`playing`) rather than `held`. */
  stepping: boolean;
  /** Holds on it (`pin`): it plays wherever the observer is, ahead of every other scene. */
  pins: number;
}

export interface DioramaDirectorOptions {
  /** Includes loading instances; default 2. */
  maxActive?: number;
  create: DioramaFactory;
  onError?: (error: unknown, id: string) => void;
}

/** Proximity/schedule selection and cancellation. No network or kernel is loaded until selected. */
export class DioramaDirector {
  private readonly entries = new Map<string, Entry>();
  private readonly pending = new Set<Promise<void>>();
  private readonly maxActive: number;
  private disposed = false;

  constructor(private readonly options: DioramaDirectorOptions) {
    this.maxActive = options.maxActive ?? 2;
    if (!Number.isSafeInteger(this.maxActive) || this.maxActive < 0)
      throw new Error('Diorama maxActive must be a nonnegative integer');
  }

  add(placement: DioramaPlacement): void {
    if (this.disposed) throw new Error('Diorama director is disposed');
    if (!placement.id || this.entries.has(placement.id))
      throw new Error(`Duplicate or empty diorama id: ${placement.id}`);
    const enter = placement.enterDistance ?? 350;
    const exit = placement.exitDistance ?? enter * 1.2;
    const hold = placement.holdDistance ?? exit;
    if (
      !Number.isFinite(enter) ||
      enter < 0 ||
      !Number.isFinite(exit) ||
      exit < enter ||
      !Number.isFinite(hold) ||
      hold < exit ||
      placement.position.length !== 3 ||
      placement.position.some((n) => !Number.isFinite(n)) ||
      !Number.isFinite(placement.yaw ?? 0)
    )
      throw new Error('Invalid diorama placement distances or pose');
    this.entries.set(placement.id, {
      placement: { ...placement, position: [...placement.position] },
      status: 'idle',
      stepping: false,
      pins: 0,
    });
  }

  /**
   * Keep a scene playing (a rider is aboard): it is selected first, stepped whatever the
   * observer's distance or its `active` schedule, until every pin is released. A pin does not
   * keep a scene that is removed, fails or is disposed. Returns the release (idempotent).
   */
  pin(id: string): () => void {
    const entry = this.entries.get(id);
    if (!entry) return () => undefined;
    entry.pins += 1;
    let released = false;
    return () => {
      if (released) return;
      released = true;
      entry.pins = Math.max(0, entry.pins - 1);
    };
  }

  /** A loaded scene's mounts (`DioramaInstance.mounts`); empty while it is not loaded. */
  mounts(id: string): readonly DioramaMount[] {
    return this.entries.get(id)?.instance?.mounts?.() ?? [];
  }

  /** Where an entity of a loaded scene is drawn this frame (`DioramaInstance.pose`). */
  pose(id: string, entity: string): DioramaPose | undefined {
    return this.entries.get(id)?.instance?.pose?.(entity);
  }

  remove(id: string): void {
    const entry = this.entries.get(id);
    if (entry) this.stop(entry);
    this.entries.delete(id);
  }

  list(): readonly string[] {
    return [...this.entries.keys()];
  }
  status(id: string): DioramaStatus | undefined {
    return this.entries.get(id)?.status;
  }
  setPosition(id: string, position: Vec3): void {
    if (position.length !== 3 || position.some((n) => !Number.isFinite(n)))
      throw new Error('Invalid diorama position');
    const entry = this.entries.get(id);
    if (!entry || position.every((n, axis) => n === entry.placement.position[axis])) return;
    entry.placement.position = [...position];
    if (entry.instance?.setPosition) entry.instance.setPosition(position);
    else if (entry.instance) this.stop(entry);
  }
  /** A failed load/script stays failed until explicitly retried, preventing fetch loops. */
  retry(id: string): void {
    const entry = this.entries.get(id);
    if (entry?.status === 'failed') entry.status = 'idle';
  }

  private stop(entry: Entry): void {
    entry.request?.abort();
    entry.request = undefined;
    entry.instance?.dispose();
    entry.instance = undefined;
    entry.stepping = false;
    if (entry.status !== 'failed') entry.status = 'idle';
  }

  private start(entry: Entry): void {
    const request = new AbortController();
    entry.request = request;
    entry.status = 'loading';
    // Start on a microtask so synchronous loader throws take the same failure path.
    const pending = Promise.resolve()
      .then(() => {
        request.signal.throwIfAborted();
        return entry.placement.load(request.signal);
      })
      .then(async (definition) => {
        if (this.disposed || request.signal.aborted || entry.request !== request) return;
        const instance = await this.options.create(definition, entry.placement);
        if (this.disposed || request.signal.aborted || entry.request !== request) {
          instance.dispose();
          return;
        }
        entry.instance = instance;
        instance.setPosition?.(entry.placement.position);
        entry.status = entry.stepping ? 'playing' : 'held';
      })
      .catch((error: unknown) => {
        if (request.signal.aborted || entry.request !== request) return;
        this.stop(entry);
        entry.status = 'failed';
        this.options.onError?.(error, entry.placement.id);
      })
      .finally(() => {
        this.pending.delete(pending);
      });
    this.pending.add(pending);
  }

  /** Placements being loaded now. */
  get loading(): number {
    let count = 0;
    for (const entry of this.entries.values()) if (entry.status === 'loading') count++;
    return count;
  }

  /** The moment each loaded scene is drawn at now, for a recording (`present` shows them again). */
  moments(): { id: string; moment: DioramaMoment; tickRate: number }[] {
    const drawn: { id: string; moment: DioramaMoment; tickRate: number }[] = [];
    for (const [id, entry] of this.entries) {
      if (entry.status !== 'playing' && entry.status !== 'held') continue;
      const { instance } = entry;
      const moment = instance?.moment?.();
      if (moment !== undefined && instance?.tickRate !== undefined)
        drawn.push({ id, moment, tickRate: instance.tickRate });
    }
    return drawn;
  }

  /** timeMs is a host clock for eligibility only; scripts advance on their own fixed ticks. */
  update(observer: Vec3, seconds: number, timeMs: number): void {
    if (this.disposed) return;
    if (!Number.isFinite(seconds) || seconds < 0)
      throw new Error('Invalid diorama observer, time or elapsed seconds');
    this.run(observer, timeMs, false, (entry) => entry.instance?.update(seconds));
  }

  /**
   * A playback's update: the scenes in reach drawn at the moments `momentOf` gives (one without a
   * moment stands as it is), none stepped by a clock. Which scenes are drawn follows from where
   * the observer is alone, never from how they came there: a scene is in reach out to its exit or
   * hold distance, so a frame reached by a jump shows what playing up to it would have.
   */
  present(
    observer: Vec3,
    timeMs: number,
    momentOf: (id: string, tickRate: number) => DioramaMoment | undefined,
  ): void {
    this.run(observer, timeMs, true, (entry) => {
      const { instance } = entry;
      const moment = momentOf(entry.placement.id, instance?.tickRate ?? 30);
      if (moment !== undefined) instance?.present?.(moment);
    });
  }

  /** Select what the observer is near enough to, load and release scenes, and `step` the loaded. */
  private run(
    observer: Vec3,
    timeMs: number,
    byPlace: boolean,
    step: (entry: Entry) => void,
  ): void {
    if (this.disposed) return;
    if (
      observer.length !== 3 ||
      observer.some((n) => !Number.isFinite(n)) ||
      !Number.isFinite(timeMs)
    )
      throw new Error('Invalid diorama observer, time or elapsed seconds');
    const eligible = [...this.entries.values()]
      .map((entry) => {
        const p = entry.placement;
        const distance = Math.hypot(...p.position.map((n, axis) => n - (observer[axis] as number)));
        // By place, every scene counts as one already playing: no state decides.
        const retained =
          byPlace ||
          entry.status === 'playing' ||
          entry.status === 'loading' ||
          entry.status === 'held';
        const enter = p.enterDistance ?? 350;
        const exit = p.exitDistance ?? enter * 1.2;
        const hold = p.holdDistance ?? 0;
        // Hysteresis: a scene that plays keeps playing until its exit radius.
        const pinned = entry.pins > 0;
        const kept = distance <= Math.max(retained ? exit : enter, hold);
        const plays =
          pinned || (byPlace ? kept : distance <= (retained && entry.stepping ? exit : enter));
        return {
          entry,
          distance,
          plays,
          // Pinned scenes (a rider aboard), retained scenes that play, then new ones that would,
          // then held ones, then new ones in a hold band: a scene held from afar never keeps a
          // nearer one from playing.
          rank: pinned ? -1 : plays ? (retained ? 0 : 1) : retained ? 2 : 3,
          eligible: entry.status !== 'failed' && (pinned || (kept && (p.active?.(timeMs) ?? true))),
        };
      })
      .filter((candidate) => candidate.eligible)
      .sort((a, b) => a.rank - b.rank || a.distance - b.distance);
    const selected = new Map(eligible.slice(0, this.maxActive).map((c) => [c.entry, c.plays]));
    for (const entry of this.entries.values()) {
      const plays = selected.get(entry);
      if (plays === undefined) {
        this.stop(entry);
        continue;
      }
      entry.stepping = plays;
      if (entry.status === 'idle') this.start(entry);
      if (entry.instance) {
        // Held: drawn as it last was, not stepped.
        entry.status = plays ? 'playing' : 'held';
        if (!plays) continue;
        try {
          step(entry);
        } catch (error) {
          this.stop(entry);
          entry.status = 'failed';
          this.options.onError?.(error, entry.placement.id);
        }
      }
    }
  }

  async whenIdle(): Promise<void> {
    await Promise.all([...this.pending]);
  }
  dispose(): void {
    this.disposed = true;
    for (const entry of this.entries.values()) this.stop(entry);
    this.entries.clear();
  }
}
