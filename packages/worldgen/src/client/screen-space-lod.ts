/**
 * Levels of detail chosen by their error on screen, for a building cell's levels and other models
 * a host builds at several levels (see building-lod.ts).
 *
 * A change of level dissolves over `policy.fadeMilliseconds` (default 400 ms): both levels are
 * drawn for that long, the old one fading out and the new one fading in through complementary
 * screen-door twins of their materials (molen-client's `LodFade`), so each pixel shows one of the
 * two and nothing is sorted or blended. The levels ask for their twins ahead, every half second
 * until all are built, so a first change can fade too. A change starts a fade only where every
 * material of both levels can fade now (`lodFadeReady`, which builds what is missing for next
 * time; meshes that can never fade draw whole through it); otherwise,
 * and while a preparing renderer still holds a level back (its guard wraps `update`), the level
 * changes at once as before. A fade cut short by the camera turning back ends on the level the
 * camera wants, at once. A camera that draws beside the view (molen-client's `keepViewLevels`)
 * chooses nothing. A fade ends in `update`, which three calls only for a level it walks: one
 * whose owner was hidden or let go mid-fade is ended by a timer instead (`endOverdueLodFades`).
 *
 * Related: molen-client's three/lod-fade.ts (the twins and the shader test), building-lod.ts,
 * instanced-lod.ts (instanced batches, which swap materials through `setLodFadeMaterial`).
 * Gotcha: a group drawn from a kept list (more than 250 m away, see molen-client's
 * group-draw-lists.ts) is updated only when three walks it, so a fade there ends at the next walk
 * after its time, within half a second; its twins keep their own clock meanwhile.
 */
import {
  keepsViewLevels,
  LOD_FADE_MILLISECONDS,
  LodFade,
  lodFadeReady,
} from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import type { BuildingDetailBudget } from './building-detail';

/** Shared mutable rendering policy. Mutations affect resident LODs without regenerating geometry. */
export interface ScreenSpaceLodPolicy {
  /** Actual drawing-buffer height, not CSS height. */
  viewportHeight: number;
  /** Optional independently adjustable generated facades and window lighting. */
  buildings?: BuildingDetailBudget;
  /** Maximum projected geometric/detail error, in rendered pixels. */
  maxPixelError: number;
  /**
   * The same budget for the handover to a model's horizon level (default `maxPixelError`). Both
   * levels there are plain opaque geometry, so a host that relaxes `maxPixelError` with camera
   * height, to shed leaf cards, keeps this at its base value: an aircraft otherwise sees every
   * conifer below it as the horizon level's single cone.
   */
  horizonPixelError?: number;
  /**
   * Whether an instanced model's distant level casts sun shadows too (default false: only the
   * near levels do; a horizon level never does). From the air the distant level starts a few
   * hundred meters out, well inside the shadow map, and the ground under an aircraft showed a
   * disc of tree shadows that moved with it. A host turns this on where its shadow map can
   * afford to draw every tree out to the horizon level.
   */
  distantShadows?: boolean;
  /**
   * Whether plants of different species at their distant levels are drawn together, one draw a
   * cell (default true), where the host's groups allow it (`PlacementSetGroup.mergeDistant`).
   * WebGL only, and not while `distantShadows` is on: together they cast none. A host whose
   * renderer does not run three's shader hooks (`onBeforeCompile`) turns it off.
   */
  mergeDistant?: boolean;
  /**
   * How long a change of level dissolves from one level to the other, ms (default 400; 0 changes
   * at once). Both levels are drawn for its length, and both cast shadows.
   */
  fadeMilliseconds?: number;
}

/** How often a level of detail asks for its levels' twins until they are built, ms. */
const WARM_EVERY_MS = 500;

/**
 * How long past its end a fade waits for its level's next `update` before it is ended without
 * one, ms: a level drawn from a kept list is walked again within half a second.
 */
const FADE_OVERDUE_MS = 1000;
/** How often the levels mid-fade are looked through for fades overdue, ms. */
const OVERDUE_CHECK_MS = 500;

/**
 * The levels of detail mid-fade. A fade ends in its level's `update`, and three calls that only
 * for a level it walks: a building cell whose owner was hidden, or let go, in the 400 ms of a
 * change kept its fade for as long as it stayed out of sight, and the fade its twins. They never
 * went back to their pools, so each later fade made its own: a minute's flight over Seattle left
 * 4,600 materials where 730 stood at rest, each with its own uniforms, and a twin a live mesh
 * still knew led through its fade to every mesh of an owner long evicted.
 */
const fadingLods = new Set<ScreenSpaceLod>();
let overdueTimer: ReturnType<typeof setTimeout> | undefined;

function watchFade(lod: ScreenSpaceLod): void {
  fadingLods.add(lod);
  scheduleOverdueCheck();
}

function scheduleOverdueCheck(): void {
  if (overdueTimer !== undefined || fadingLods.size === 0) return;
  overdueTimer = setTimeout(() => {
    overdueTimer = undefined;
    endOverdueLodFades();
  }, OVERDUE_CHECK_MS);
  // Never the reason a process without a page stays up.
  (overdueTimer as { unref?: () => void }).unref?.();
}

/**
 * End every fade whose time ran out a second ago with no `update` since to end it (its level is
 * hidden, or gone from the scene), each on the level last selected. Runs by itself, twice a
 * second while any level is mid-fade; returns how many it ended.
 */
export function endOverdueLodFades(nowMs: number = performance.now()): number {
  let ended = 0;
  for (const lod of fadingLods) if (lod.endOverdueFade(nowMs)) ended++;
  scheduleOverdueCheck();
  return ended;
}

/** Screen-space error with conservative bounds and 15% hysteresis. No GPU readbacks. */
export class ScreenSpaceLod extends THREE.LOD {
  private readonly errors: number[] = [];
  private selectedLevel = 0;
  /** Only generated building cells can shed trim under memory pressure. */
  buildingCell: boolean = false;
  /** The level drawn outside a fade: the one a fade starts from. */
  private shownLevel = 0;
  private crossFade: { from: number; to: number; fadeOut: LodFade; fadeIn: LodFade } | undefined;
  /** When the levels' twins were last asked for, until all are built (then undefined). */
  private warmedAt: number | undefined = Number.NEGATIVE_INFINITY;
  constructor(
    readonly policy: ScreenSpaceLodPolicy,
    readonly radius: number,
  ) {
    super();
  }

  addDetail(object: THREE.Object3D, errorMeters: number): this {
    if (
      !Number.isFinite(errorMeters) ||
      errorMeters < 0 ||
      (this.errors.length > 0 && errorMeters <= (this.errors[this.errors.length - 1] as number))
    )
      throw new Error('LOD errors must be finite, nonnegative and strictly increasing');
    this.errors.push(errorMeters);
    this.addLevel(object, this.errors.length === 1 ? 0 : errorMeters, 0.15);
    object.visible = this.errors.length === 1;
    return this;
  }

  override getCurrentLevel(): number {
    return this.selectedLevel;
  }

  override update(camera: THREE.Camera): void {
    // A camera beside the view (a reflection probe's faces) draws the levels, and the fade, the
    // view chose: choosing for it ended the view's fades and restarted them from its choice.
    if (keepsViewLevels(camera)) return;
    const scale = this.matrixWorld.getMaxScaleOnAxis();
    const height = Math.max(1, this.policy.viewportHeight);
    const error = Math.max(0.1, this.policy.maxPixelError);
    const perspective = camera as THREE.PerspectiveCamera;
    if (perspective.isPerspectiveCamera) {
      const focal = height / (2 * Math.tan((perspective.fov * Math.PI) / 360));
      const limited = this.buildingCell && this.policy.buildings?.pressured;
      for (let i = 1; i < this.levels.length; i++) {
        const level = this.levels[i];
        if (!level) continue;
        const normal = ((this.errors[i] as number) * focal) / error;
        // Keep the ordinary choice within 60 m of the cell, even allowing for hysteresis.
        const distance = limited
          ? Math.min(
              normal,
              Math.max(((this.radius + 60) / 0.85 - this.radius) / perspective.zoom, normal * 0.7),
            )
          : normal;
        level.distance = scale * (this.radius / perspective.zoom + distance);
      }
      // THREE.LOD divides camera distance by zoom. Compensating the bounds term preserves
      // the near region while geometric error naturally follows magnification.
      super.update(camera);
      this.selectedLevel = super.getCurrentLevel();
      this.fadeTo(this.selectedLevel);
      return;
    }
    const ortho = camera as THREE.OrthographicCamera;
    if (!ortho.isOrthographicCamera) {
      super.update(camera);
      return;
    }
    const pixelsPerMeter = (height * ortho.zoom) / Math.max(0.001, ortho.top - ortho.bottom);
    let selected = 0;
    for (let i = 1; i < this.levels.length; i++) {
      const level = this.levels[i];
      const threshold = level?.object.visible ? error * 1.15 : error;
      if ((this.errors[i] as number) * scale * pixelsPerMeter <= threshold) selected = i;
    }
    this.selectedLevel = selected;
    this.levels.forEach((level, i) => {
      level.object.visible = i === selected;
    });
    this.fadeTo(selected);
  }

  /** Whether a change of level is dissolving now. */
  get fading(): boolean {
    return this.crossFade !== undefined;
  }

  /**
   * After a selection has shown only `selected`: start, carry on or finish the fade to it, showing
   * the level faded from beside it while one runs.
   */
  private fadeTo(selected: number, nowMs = performance.now()): void {
    const running = this.crossFade;
    if (running !== undefined) {
      if (selected === running.to && !running.fadeIn.done(nowMs)) {
        (this.levels[running.from] as THREE.LOD['levels'][number]).object.visible = true;
        return;
      }
      this.endFade();
    }
    const from = this.shownLevel;
    this.shownLevel = selected;
    const duration = this.policy.fadeMilliseconds ?? LOD_FADE_MILLISECONDS;
    if (selected === from && running === undefined && duration > 0) this.warm(nowMs);
    if (selected === from || running !== undefined || !(duration > 0)) return;
    // A preparing renderer holding a level back wraps `update` with its own guard until every
    // level is ready: it may hide the new level after this, so that change stays a cut.
    if (Object.hasOwn(this, 'update')) return;
    const fromObject = this.levels[from]?.object;
    const toObject = this.levels[selected]?.object;
    if (fromObject === undefined || toObject === undefined) return;
    // Nothing to dissolve between two empty levels.
    if (!holdsMesh(fromObject) && !holdsMesh(toObject)) return;
    if (!lodFadeReady([fromObject, toObject], { skipUnfadeable: true })) return;
    fromObject.visible = true;
    const fadeIn = new LodFade('in', nowMs, duration).attach(toObject, { builtOnly: true });
    // Whole while the new level is not drawn (a renderer may hold it back after all).
    const fadeOut = new LodFade('out', nowMs, duration)
      .holdWhile(() => !toObject.visible)
      .attach(fromObject, { builtOnly: true });
    this.crossFade = { from, to: selected, fadeOut, fadeIn };
    this.shownLevel = from;
    watchFade(this);
  }

  /**
   * Ask for every level's twins ahead of its first change, at most every half second until all
   * are built: a level not yet drawn has nothing built, and its first change would be a cut.
   */
  private warm(nowMs: number): void {
    if (this.warmedAt === undefined || nowMs - this.warmedAt < WARM_EVERY_MS) return;
    this.warmedAt = nowMs;
    // Not before a preparing renderer has prepared the levels: nothing could be built yet.
    if (Object.hasOwn(this, 'update')) return;
    const levels = this.levels.map((level) => level.object);
    if (lodFadeReady(levels, { skipUnfadeable: true })) this.warmedAt = undefined;
  }

  private endFade(): void {
    const running = this.crossFade;
    if (running === undefined) return;
    this.crossFade = undefined;
    fadingLods.delete(this);
    running.fadeOut.detach();
    running.fadeIn.detach();
    const from = this.levels[running.from]?.object;
    // Whichever level the selection showed stays; the one faded from goes.
    if (from !== undefined && this.selectedLevel !== running.from) from.visible = false;
    this.shownLevel = running.to;
  }

  /** End any fade at once on the level selected (for a host disposing or hiding this). */
  cancelFade(): void {
    this.endFade();
    this.shownLevel = this.selectedLevel;
  }

  /**
   * End a fade whose time ran out `FADE_OVERDUE_MS` ago, as `cancelFade` does; whether it did
   * (see `endOverdueLodFades`).
   */
  endOverdueFade(nowMs: number): boolean {
    if (this.crossFade?.fadeIn.done(nowMs - FADE_OVERDUE_MS) !== true) return false;
    this.cancelFade();
    return true;
  }
}

function holdsMesh(object: THREE.Object3D): boolean {
  let found = false;
  object.traverse((child) => {
    if ((child as THREE.Mesh).isMesh === true) found = true;
  });
  return found;
}
