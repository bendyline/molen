/**
 * A playback view as a video's frames: `createClipVideoSource(view)` turns an Earth view mounted
 * with `playback` into a frame source for `exportVideo` (`@bendyline/molen-client/video`).
 *
 * Creating one takes the view over at once: the view's own frame loop stops (so nothing competes
 * with the encoder check) and it draws at the export's size.
 * Frame `k` shows clip time `k / fps`. Each frame is posed, then held until what the camera sees
 * has finished loading (terrain tiles at their selected detail with every layer, tiles done
 * morphing, the renderer's queued uploads and shader work, landmark models, vehicle and aircraft
 * models), drawing in between so levels of detail are chosen and prepared, and only then drawn
 * and copied out. A frame still waiting after `frameTimeoutMs` is drawn as it is and listed in
 * `incompleteFrames`. Rendering is as slow as loading makes it; the video's clock is the frame
 * index.
 *
 * `prepare` first walks the clip every `preloadStep` seconds, so the ground ahead is read into the
 * caches and its builds are under way before the frames that need them, and bakes the building
 * materials a first frame would. The sound (`audio`) is a pass of its own before the frames: the
 * clip heard frame by frame through the view's own sound rules into a timeline, mixed offline.
 *
 * Related: clip-playback.ts (the playback and its offline hooks), earth-view.ts (the hooks' view
 * side), @bendyline/molen-client/video (the encoder).
 */

import { renderAudioTimeline } from '@bendyline/molen-client/audio';
import type { VideoAudioSource, VideoFrameSource } from '@bendyline/molen-client/video';
import type {
  EarthPlayback,
  EarthPlaybackCamera,
  PlaybackOffline,
  PlaybackReadiness,
} from './clip-playback';

/** `createClipVideoSource` options. */
export interface EarthClipVideoOptions {
  /** Output size in pixels, both even (default 1920 × 1080). */
  width?: number;
  height?: number;
  /** Frames a second (default 30). */
  fps?: number;
  /** The camera to film with (default: the playback's own). */
  camera?: EarthPlaybackCamera;
  /** The longest a frame waits for its scene before it is drawn as it is, ms (default 20 000). */
  frameTimeoutMs?: number;
  /** Seconds between the poses `prepare` walks the clip at (default 2; 0 skips the walk). */
  preloadStep?: number;
  /** The longest `prepare` waits at each pose, ms (default 8 000). */
  preloadTimeoutMs?: number;
  /**
   * A sound track (default true): what the view's sound would have played, heard from the
   * camera, mixed offline. Needs the content packs' sound banks; without them the video is
   * silent. Music is left out.
   */
  audio?: boolean;
}

/** A playback view's frames, for `exportVideo`. Creating one takes the view over at once. */
export interface EarthClipVideoSource extends VideoFrameSource {
  /** Frames drawn before everything in view had loaded (they waited `frameTimeoutMs`). */
  readonly incompleteFrames: readonly number[];
  /** What the last frame waited on. */
  readonly lastReadiness: PlaybackReadiness | undefined;
  /** Give the view back its own frame loop, size and playback state. */
  dispose(): void;
}

/** Whatever has a playback: an `EarthView` mounted with `playback`. */
interface PlaybackHost {
  readonly playback: EarthPlayback | undefined;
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
  const width = evenSize(options.width ?? 1920);
  const height = evenSize(options.height ?? 1080);
  const fps = options.fps ?? 30;
  if (!(fps > 0 && fps <= 120)) throw new RangeError('fps must be between 0 and 120');
  const frameTimeoutMs = options.frameTimeoutMs ?? 20_000;
  const preloadStep = options.preloadStep ?? 2;
  const preloadTimeoutMs = options.preloadTimeoutMs ?? 8_000;
  const duration = player.duration;
  const frameCount = Math.max(1, Math.floor(duration * fps + 1e-6) + 1);
  const restore = { camera: player.camera, time: player.time, playing: player.playing };
  const incomplete: number[] = [];
  let lastReadiness: PlaybackReadiness | undefined;
  let begun = false;
  let disposed = false;
  let next = -1;
  const output = createOutputCanvas(width, height);
  const context = output.getContext('2d') as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null;
  if (context === null) throw new Error('A 2D canvas is needed to copy frames out');
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';

  /** Take the view over: its own loop stops (nothing else competes for the main thread). */
  const begin = (): void => {
    if (begun || disposed) return;
    begun = true;
    player.pause();
    if (options.camera !== undefined) player.setCamera(options.camera);
    offline.begin({ width, height });
  };

  /** Hold until what the camera sees is ready, or `timeoutMs` passes; true when it was. */
  const waitReady = async (signal: AbortSignal, timeoutMs: number): Promise<boolean> => {
    const started = performance.now();
    let readiness = offline.readiness();
    while (!readiness.ready) {
      signal.throwIfAborted();
      if (performance.now() - started > timeoutMs) break;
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
            const record = await offline.recordAudio(fps, signal);
            next = -1;
            if (record === undefined || record.batches.length === 0) return undefined;
            return renderAudioTimeline(record.batches, {
              duration: frameCount / fps,
              provider: record.provider,
              sampleRate: 48_000,
              channels: 2,
              signal,
            });
          },
        };

  begin();
  return {
    width,
    height,
    fps,
    frameCount,
    ...(audio !== undefined ? { audio } : {}),
    get incompleteFrames() {
      return incomplete;
    },
    get lastReadiness() {
      return lastReadiness;
    },

    async prepare(signal, progress) {
      begin();
      const steps = preloadStep > 0 ? Math.max(1, Math.ceil(duration / preloadStep)) : 0;
      player.seek(0);
      for (let i = 0; i <= steps; i++) {
        signal.throwIfAborted();
        const t = Math.min(duration, i * preloadStep);
        // Each walk pose is a cut: its cameras start afresh.
        player.seek(t);
        offline.pose(0);
        await waitReady(signal, preloadTimeoutMs);
        progress(steps === 0 ? 0.9 : (0.9 * (i + 1)) / (steps + 1));
      }
      await offline.settle();
      signal.throwIfAborted();
      player.seek(0);
      next = -1;
      progress(1);
    },

    async frame(index, signal) {
      begin();
      const t = Math.min(duration, index / fps);
      // In order, the eased cameras move on as in playing; out of order (a resubmission after
      // the encoder lost its codec) the frame is a cut.
      if (index === next) player.setTime(t);
      else player.seek(t);
      offline.pose(index === next ? 1 / fps : 0);
      next = index + 1;
      if (!(await waitReady(signal, frameTimeoutMs)) && !incomplete.includes(index))
        incomplete.push(index);
      signal.throwIfAborted();
      offline.render();
      // In the same task as the draw: the view's drawing buffer is not kept past it.
      context.clearRect(0, 0, width, height);
      context.drawImage(offline.canvas, 0, 0, width, height);
      return output;
    },

    dispose() {
      if (disposed) return;
      disposed = true;
      if (!begun) return;
      offline.end();
      player.setCamera(restore.camera);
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
