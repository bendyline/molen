/**
 * A playback view as a video's frames: `createClipVideoSource(view)` turns an Earth view mounted
 * with `playback` into a frame source for `exportVideo` (`@bendyline/molen-client/video`).
 *
 * Creating one takes the view over at once: the view's own frame loop stops (so nothing competes
 * with the encoder check), it draws at the export's size and, with `quality`, at the export's
 * quality (`'ultra'` for the finest models and supersampling), and the renderer's queued work is
 * admitted as at an arrival. Frame `k` shows clip time `from + k / fps`, through the replay camera
 * the source was given (a profile or shot list, with the viewer's adjust: the preview's camera).
 *
 * Each frame is posed, then held until what the camera sees has finished loading (terrain tiles
 * at their selected detail with every layer, tiles done morphing, the renderer's queued uploads and
 * shader work, landmark models, vehicle and aircraft models), drawing in between so levels of
 * detail are chosen and prepared, and only then drawn and copied out. A frame still waiting after
 * `frameTimeoutMs` is drawn as it is and listed in `incomplete` with what it waited on; after one,
 * frames still waiting on no more than the same things wait only `stallTimeoutMs` (a tile that
 * never comes does not cost every frame twenty seconds), until a frame is ready again. `onWait`
 * hears about a frame that waits. Rendering is as slow as loading makes it; the video's clock is
 * the frame index, and the view's own clock moves by the frame's time.
 *
 * `prepare` first walks the span every `preloadStep` seconds and at each cut, so the ground ahead
 * is read into the caches and its builds are under way before the frames that need them, bakes
 * the building materials a first frame would, and plays the `prerollSeconds` before the span
 * without drawing, so eased cameras and figures are settled at frame 0. The sound (`audio`) is a
 * pass of its own: the span heard frame by frame through the view's own sound rules from a little
 * before it (so engines already running are heard from the first sample), mixed offline.
 *
 * `credits` burns the view's data credits (`EarthView.credits`) into a corner of every frame, so a
 * published video carries the attribution the map data asks for; `overlay` then draws over each
 * frame after it is copied out (a title, a watermark), in the output's pixels.
 *
 * Related: clip-playback.ts (the playback and its offline hooks), replay-camera.ts (cameras),
 * earth-view.ts (the hooks' view side), @bendyline/molen-client/video (the encoder).
 */

import { renderAudioTimeline } from '@bendyline/molen-client/audio';
import type { VideoAudioSource, VideoFrameSource } from '@bendyline/molen-client/video';
import { drawEarthCredits, type EarthCredit } from './attribution';
import type {
  EarthPlayback,
  EarthPlaybackCamera,
  PlaybackOffline,
  PlaybackReadiness,
} from './clip-playback';
import type { EarthReplayCameraSpec } from './replay-camera';

/** A 2D context frames are copied into (an overlay draws on it). */
export type EarthClipFrameContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** A frame drawn before everything in view had loaded, and what it waited on. */
export interface EarthClipIncompleteFrame {
  frame: number;
  /** Clip seconds. */
  time: number;
  readiness: PlaybackReadiness;
}

/** `createClipVideoSource` options. */
export interface EarthClipVideoOptions {
  /** Output size in pixels, both even (default 1920 × 1080). */
  width?: number;
  height?: number;
  /**
   * Frames a second (default the clip's sample rate, 30). The clip's world holds a state per
   * sample and is not interpolated: other rates repeat or skip states.
   */
  fps?: number;
  /** The camera to film with, a profile or a spec (default: the playback's own, as previewed). */
  camera?: EarthPlaybackCamera | EarthReplayCameraSpec;
  /** The span to film, clip seconds (default: the playback's range). */
  from?: number;
  to?: number;
  /**
   * The view's quality while it is filmed (default its own): `'ultra'` draws the finest models,
   * supersampled; `'cinema'` is Ultra with that detail kept much farther out (finer ground, models
   * refined sooner), so fewer levels change on screen. Put back by `dispose`. Leave it out on a
   * device short of memory.
   */
  quality?: 'auto' | 'economy' | 'balanced' | 'high' | 'ultra' | 'cinema';
  /** The longest a frame waits for its scene before it is drawn as it is, ms (default 20 000). */
  frameTimeoutMs?: number;
  /**
   * After a frame that timed out, the longest later frames wait on no more than what it waited
   * on, ms (default 2 000).
   */
  stallTimeoutMs?: number;
  /** Seconds between the poses `prepare` walks the span at (default 2; 0 skips the walk). */
  preloadStep?: number;
  /** The longest `prepare` waits at each pose, ms (default 8 000). */
  preloadTimeoutMs?: number;
  /** Seconds before the span played without drawing, to settle eased cameras (default 1.5). */
  prerollSeconds?: number;
  /**
   * A sound track (default true): what the view's sound would have played, heard from the
   * camera, mixed offline. Needs the content packs' sound banks; without them the video is
   * silent. Music is left out.
   */
  audio?: boolean;
  /** Seconds of sound before the span mixed in and cut, so what sounds at its start is heard (1.5). */
  audioLeadSeconds?: number;
  /**
   * Burn the view's data credits (`EarthView.credits`: OpenStreetMap, the terrain and land-cover
   * sources) into the bottom-right corner of every frame (default false). The licences behind
   * them (ODbL, CC BY) ask for the credit to travel with the picture: turn it on for a video that
   * is shared. Drawn before `overlay`.
   */
  credits?: boolean;
  /** Draw over each frame, in output pixels, after it is copied out (after `credits`). */
  overlay?: (
    context: EarthClipFrameContext,
    frame: { index: number; time: number; width: number; height: number },
  ) => void;
  /** A frame is waiting for its scene (called a few times a second while it waits). */
  onWait?: (wait: { frame: number; waitedMs: number; readiness: PlaybackReadiness }) => void;
}

/** A playback view's frames, for `exportVideo`. Creating one takes the view over at once. */
export interface EarthClipVideoSource extends VideoFrameSource {
  /** The span filmed, clip seconds. */
  readonly from: number;
  readonly to: number;
  /** Frames drawn before everything in view had loaded (they waited out their time). */
  readonly incompleteFrames: readonly number[];
  /** The same frames, with their time and what they waited on. */
  readonly incomplete: readonly EarthClipIncompleteFrame[];
  /** What the last frame waited on. */
  readonly lastReadiness: PlaybackReadiness | undefined;
  /** Give the view back its own frame loop, size, quality and playback state. */
  dispose(): void;
}

/** Whatever has a playback: an `EarthView` mounted with `playback`. */
interface PlaybackHost {
  readonly playback: EarthPlayback | undefined;
  /** The view's data credits, drawn into the frames with `credits: true`. */
  readonly credits?: readonly EarthCredit[];
}

/** The readiness counters that are not yet zero, as a set's key. */
const OUTSTANDING: readonly (keyof Omit<PlaybackReadiness, 'ready'>)[] = [
  'tiles',
  'layers',
  'morphing',
  'incomplete',
  'admission',
  'structures',
  'models',
  'scenes',
];
function outstanding(readiness: PlaybackReadiness): Set<string> {
  return new Set(OUTSTANDING.filter((key) => readiness[key] > 0));
}

/**
 * The frames of `view`'s playback as a video source. Throws when the view is not playing a clip.
 * Dispose it after the export (or on failure) to hand the view back.
 */
export function createClipVideoSource(
  view: PlaybackHost,
  options: EarthClipVideoOptions = {},
): EarthClipVideoSource {
  // By shape, not class: a page can load two copies of this package.
  const player = view.playback as (EarthPlayback & { offline?: PlaybackOffline }) | undefined;
  if (player?.offline === undefined) {
    throw new Error('createClipVideoSource needs an Earth view mounted with `playback`');
  }
  const offline: PlaybackOffline = player.offline;
  const clip = player.clip;
  const width = evenSize(options.width ?? 1920);
  const height = evenSize(options.height ?? 1080);
  const fps = options.fps ?? clip.sampleRate ?? 30;
  if (!(fps > 0 && fps <= 120)) throw new RangeError('fps must be between 0 and 120');
  const frameTimeoutMs = options.frameTimeoutMs ?? 20_000;
  const stallTimeoutMs = Math.min(frameTimeoutMs, options.stallTimeoutMs ?? 2_000);
  const preloadStep = options.preloadStep ?? 2;
  const preloadTimeoutMs = options.preloadTimeoutMs ?? 8_000;
  const preroll = Math.max(0, options.prerollSeconds ?? 1.5);
  const audioLead = Math.max(0, options.audioLeadSeconds ?? 1.5);
  const duration = player.duration;
  const span = player.range;
  const from = Math.max(0, Math.min(duration, options.from ?? span.from));
  const to = Math.max(from, Math.min(duration, options.to ?? span.to));
  const frameCount = Math.max(1, Math.floor((to - from) * fps + 1e-6) + 1);
  const restore = {
    camera: player.cameraSpec,
    range: span,
    time: player.time,
    playing: player.playing,
  };
  const incomplete: EarthClipIncompleteFrame[] = [];
  let lastReadiness: PlaybackReadiness | undefined;
  /** What a frame that timed out waited on; later frames waiting on no more wait briefly. */
  let stalledOn: Set<string> | undefined;
  let begun = false;
  let disposed = false;
  let next = -1;
  const output = createOutputCanvas(width, height);
  const context = output.getContext('2d') as EarthClipFrameContext | null;
  if (context === null) throw new Error('A 2D canvas is needed to copy frames out');
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';

  /** Take the view over: its own loop stops (nothing else competes for the main thread). */
  const begin = (): void => {
    if (begun || disposed) return;
    begun = true;
    player.pause();
    if (options.camera !== undefined) player.setCamera(options.camera);
    // The span filmed is the playback's range meanwhile (a director cuts clear of its ends).
    player.setRange({ from, to });
    offline.begin({
      width,
      height,
      ...(options.quality !== undefined ? { quality: options.quality } : {}),
    });
  };

  /** Hold until what the camera sees is ready, or the frame's time is up; true when it was. */
  const waitReady = async (
    signal: AbortSignal,
    timeoutMs: number,
    frame: number | undefined,
  ): Promise<boolean> => {
    const started = performance.now();
    let readiness = offline.readiness();
    let toldAt = Number.NEGATIVE_INFINITY;
    while (!readiness.ready) {
      signal.throwIfAborted();
      const waited = performance.now() - started;
      // Past a stall, a frame waiting on no more than it did gives up soon.
      const brief =
        stalledOn !== undefined && [...outstanding(readiness)].every((key) => stalledOn?.has(key));
      if (waited > (brief ? stallTimeoutMs : timeoutMs)) break;
      if (frame !== undefined && waited > 500 && waited - toldAt > 250) {
        toldAt = waited;
        options.onWait?.({ frame, waitedMs: waited, readiness });
      }
      // Drawing lets levels of detail be chosen and prepared; the frame is not kept.
      offline.render();
      await animationFrame();
      offline.refresh();
      readiness = offline.readiness();
    }
    lastReadiness = readiness;
    return readiness.ready;
  };

  const audio: VideoAudioSource | undefined =
    options.audio === false
      ? undefined
      : {
          sampleRate: 48_000,
          channels: 2,
          async render(signal) {
            const heardFrom = Math.max(0, from - audioLead);
            const record = await offline.recordAudio(fps, signal, { from: heardFrom, to });
            next = -1;
            if (record === undefined || record.batches.length === 0) return undefined;
            return renderAudioTimeline(record.batches, {
              duration: frameCount / fps,
              start: from - heardFrom,
              provider: record.provider,
              sampleRate: 48_000,
              channels: 2,
              signal,
            });
          },
        };

  /** The times `prepare` walks: every `preloadStep` over the span, and each cut in it. */
  const walkTimes = (): number[] => {
    if (preloadStep <= 0) return [from];
    const times = new Set<number>();
    for (let t = from; t < to; t += preloadStep) times.add(t);
    times.add(to);
    for (const cut of player.plan.cuts) if (cut > from && cut < to) times.add(cut);
    return [...times].sort((a, b) => a - b);
  };

  begin();
  return {
    width,
    height,
    fps,
    frameCount,
    from,
    to,
    ...(audio !== undefined ? { audio } : {}),
    get incompleteFrames() {
      return incomplete.map((frame) => frame.frame);
    },
    get incomplete() {
      return incomplete;
    },
    get lastReadiness() {
      return lastReadiness;
    },

    async prepare(signal, progress) {
      begin();
      const times = walkTimes();
      for (let i = 0; i < times.length; i++) {
        signal.throwIfAborted();
        // Each walk pose is a cut: its cameras start afresh.
        player.seek(times[i] as number);
        offline.pose(0);
        await waitReady(signal, preloadTimeoutMs, undefined);
        progress((0.85 * (i + 1)) / (times.length + 1));
      }
      await offline.settle();
      signal.throwIfAborted();
      // The seconds before the span, played without drawing: eased cameras, figures' poses and
      // models chosen near the camera are as playing would have left them at frame 0.
      const start = Math.max(0, from - preroll);
      player.seek(start);
      offline.pose(0);
      for (let t = start + 1 / fps; t < from - 1e-9; t += 1 / fps) {
        signal.throwIfAborted();
        player.setTime(t);
        offline.pose(1 / fps);
      }
      await waitReady(signal, preloadTimeoutMs, undefined);
      progress(0.95);
      // Frame 0 continues from the pre-roll.
      next = 0;
      progress(1);
    },

    async frame(index, signal) {
      begin();
      const t = Math.min(to, from + index / fps);
      // In order, the eased cameras move on as in playing; out of order (a resubmission after
      // the encoder lost its codec) the frame is a cut.
      if (index === next) player.setTime(t);
      else player.seek(t);
      offline.pose(index === next ? 1 / fps : 0);
      next = index + 1;
      const ready = await waitReady(signal, frameTimeoutMs, index);
      if (ready) stalledOn = undefined;
      else {
        const waitedOn = lastReadiness ?? offline.readiness();
        stalledOn = outstanding(waitedOn);
        if (!incomplete.some((frame) => frame.frame === index))
          incomplete.push({ frame: index, time: t, readiness: waitedOn });
      }
      signal.throwIfAborted();
      offline.render();
      // In the same task as the draw: the view's drawing buffer is not kept past it.
      context.clearRect(0, 0, width, height);
      context.drawImage(offline.canvas, 0, 0, width, height);
      if (options.credits === true) drawEarthCredits(context, view.credits ?? [], width, height);
      options.overlay?.(context, { index, time: t, width, height });
      return output;
    },

    dispose() {
      if (disposed) return;
      disposed = true;
      if (!begun) return;
      offline.end();
      player.setCamera(restore.camera);
      player.setRange(restore.range);
      player.seek(restore.time);
      if (restore.playing) player.play();
    },
  };
}

function evenSize(value: number): number {
  const rounded = Math.max(2, Math.round(value));
  return rounded % 2 === 0 ? rounded : rounded + 1;
}

function createOutputCanvas(width: number, height: number): HTMLCanvasElement | OffscreenCanvas {
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
  return new OffscreenCanvas(width, height);
}

function animationFrame(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => resolve());
    else setTimeout(resolve, 16);
  });
}
