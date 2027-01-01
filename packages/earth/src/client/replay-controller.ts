/**
 * A replay as a host's panel drives it: `createEarthReplayController` holds one clip, mounts the
 * view that plays it (through the host's `mount`, so the host decides where and how: a second
 * view beside a paused live one, or one in its place), and keeps the state a VCR shows: the time,
 * the span, the camera and the subject, the cuts and beats to mark on a scrubber, and an export's
 * progress. It does no drawing of its own and needs no DOM beyond the view's.
 *
 * Everything a panel does goes through it: play, pause, seek and step a frame, the span's ends,
 * the camera (a profile, or a spec with the viewer's adjust), a drag, and `export`, which films
 * the span with the previewed camera through `createClipVideoSource` and `exportVideo`
 * (`@bendyline/molen-client/video`, loaded when first used), into a Blob or the host's sink.
 * `subscribe` is told when the state changes: at most once a sample while playing.
 *
 * The same controller serves any clip a host makes, so later kinds of recording (a scene filmed
 * along waypoints) use it unchanged with a shot list of their own.
 *
 * Related: clip-playback.ts (the playback it drives), clip-export.ts (the frames),
 * replay-camera.ts (cameras), replay-director.ts (beats), replay-subject.ts (the subject).
 */

import type {
  VideoExportPhase,
  VideoOutputSink,
  VideoQuality,
} from '@bendyline/molen-client/video';
import type { EarthClip } from './clip';
import {
  createClipVideoSource,
  type EarthClipIncompleteFrame,
  type EarthClipVideoOptions,
} from './clip-export';
import type { EarthPlayback, EarthPlaybackCamera } from './clip-playback';
import { EARTH_RECORDER_MAX_SECONDS } from './clip-recorder';
import {
  EARTH_REPLAY_PROFILES,
  type EarthClipRange,
  type EarthReplayAdjust,
  type EarthReplayCameraSpec,
  type EarthReplayProfile,
  earthClipProfiles,
  earthReplaySpec,
} from './replay-camera';
import { analyzeEarthClip, type EarthClipBeat } from './replay-director';
import { describeEarthClipSubject, type EarthClipSubjectInfo } from './replay-subject';

/** What this molen's replays can do, for a host built against an older one. */
export interface EarthReplayFeatures {
  /** The profiles `setCamera` takes. */
  readonly profiles: readonly EarthReplayProfile[];
  /** Host shot lists (`EarthReplayCameraSpec.shots`). */
  readonly shots: boolean;
  /** The viewer's adjust and drag, and `interactive` playback. */
  readonly adjust: boolean;
  /** Playback ranges and exports of a span. */
  readonly range: boolean;
  /** An export's own quality (`createClipVideoSource({ quality })`), overlay and stall breaker. */
  readonly exportQuality: boolean;
  /** The player's body recorded while out of sight, shown to outside cameras. */
  readonly playerFigure: boolean;
  /** The sky clock recorded and replayed. */
  readonly environment: boolean;
  /** `createEarthReplayController`. */
  readonly controller: boolean;
  /** A replay drawn in the live view itself (not yet: replays mount a view of their own). */
  readonly inPlace: boolean;
  /** The longest recording window, seconds. */
  readonly maxSeconds: number;
  /** `recorder.mark()`: spans the window never trims. */
  readonly spans: boolean;
  /** `encodeEarthClip` / `decodeEarthClip`: a recorded clip written to bytes and read back. */
  readonly files: boolean;
  /**
   * Scenes (a Ferris wheel, a carousel) and cableways recorded and shown again, turning as they
   * turned, in replays and exports.
   */
  readonly scenes: boolean;
}

export const EARTH_REPLAY_FEATURES: EarthReplayFeatures = {
  profiles: EARTH_REPLAY_PROFILES,
  shots: true,
  adjust: true,
  range: true,
  exportQuality: true,
  playerFigure: true,
  environment: true,
  controller: true,
  inPlace: false,
  maxSeconds: EARTH_RECORDER_MAX_SECONDS,
  spans: true,
  files: true,
  scenes: true,
};

/** The view a controller plays its clip in: an `EarthView` mounted with `playback`. */
export interface EarthReplayView {
  readonly playback: EarthPlayback | undefined;
  /** How ready what the camera sees is (an `EarthView`'s `readiness`), when it can say. */
  readiness?(options?: { radius?: number }): { ready: boolean; models?: number };
  dispose(): void;
}

/** What `mount` is asked for. */
export interface EarthReplayMountRequest {
  clip: EarthClip;
  camera: EarthReplayCameraSpec;
  range: EarthClipRange;
  /** Aborted when the replay is closed before the view is up. */
  signal: AbortSignal;
}

/** `createEarthReplayController` options. */
export interface EarthReplayControllerOptions {
  clip: EarthClip;
  /** Mount the view that plays the clip (`mountEarthView({ playback: { clip, … } })`). */
  mount(request: EarthReplayMountRequest): Promise<EarthReplayView>;
  /** The camera to open with (default `recorded`). */
  camera?: EarthPlaybackCamera | EarthReplayCameraSpec;
  /** The span to open with (default the whole clip). */
  range?: Partial<EarthClipRange>;
  /**
   * Play once the view has settled (default true): until then the playback holds at the span's
   * start, so the first seconds are seen with their ground and models loaded, not played under a
   * host's loading veil. A play or seek before then leaves the start to the viewer.
   */
  autoplay?: boolean;
  /**
   * How long to wait for the view's ground before it counts as settled anyway, ms (20 000). Models
   * still loading (the player's car or aircraft) are waited for up to three times as long.
   */
  settleTimeoutMs?: number;
}

/** An export under way. */
export interface EarthReplayExportState {
  phase: VideoExportPhase;
  /** 0 to 1 over the whole export. */
  fraction: number;
  frame: number;
  frames: number;
  secondsLeft?: number;
  /** The frame is waiting for map data to load. */
  waiting: boolean;
  /** Frames drawn before everything in view had loaded, so far. */
  incomplete: number;
}

/** A replay as a panel shows it. */
export interface EarthReplayState {
  /** `loading` until the view is up, `ready` to play, `exporting` while a video is made. */
  phase: 'idle' | 'loading' | 'ready' | 'exporting' | 'closed' | 'failed';
  /** The view's first ground has loaded (or the wait for it ran out). */
  settled: boolean;
  /** Clip seconds. */
  time: number;
  duration: number;
  playing: boolean;
  loop: boolean;
  rate: number;
  range: EarthClipRange;
  /** The profile in use; the full camera is `cameraSpec`. */
  camera: EarthPlaybackCamera;
  cameraSpec: EarthReplayCameraSpec;
  /** The profiles this clip can be watched in. */
  profiles: readonly EarthReplayProfile[];
  /** What is watched now (undefined on a clip with no player to watch). */
  subject: EarthClipSubjectInfo | undefined;
  /** Where the camera cuts, clip seconds. */
  cuts: readonly number[];
  beats: readonly EarthClipBeat[];
  exporting?: EarthReplayExportState;
  error?: string;
}

/** `EarthReplayController.export` options. */
export interface EarthReplayExportOptions
  extends Omit<EarthClipVideoOptions, 'camera' | 'from' | 'to' | 'onWait'> {
  /** Bits a pixel of the encoding (default `high`). */
  videoQuality?: VideoQuality;
  /** Write the MP4 here as it is made, instead of a Blob. */
  sink?: VideoOutputSink;
  signal?: AbortSignal;
  /** Every `previewEvery`th frame (default 15), after it is encoded. */
  onPreview?(canvas: HTMLCanvasElement | OffscreenCanvas, index: number): void;
  previewEvery?: number;
}

/** A finished export. */
export interface EarthReplayExportResult {
  /** The MP4, unless a sink took it. */
  blob?: Blob;
  bytes: number;
  width: number;
  height: number;
  fps: number;
  frames: number;
  duration: number;
  audio: boolean;
  audioSkipped?: string;
  /** Frames drawn before everything in view had loaded, and what each waited on. */
  incomplete: readonly EarthClipIncompleteFrame[];
}

/** A replay's controls and state (see the module comment). */
export interface EarthReplayController {
  readonly clip: EarthClip;
  /** The view playing the clip, once open. */
  readonly view: EarthReplayView | undefined;
  getState(): EarthReplayState;
  /** Hear state changes; returns the unsubscribe. */
  subscribe(listener: () => void): () => void;
  /** Mount the view (once). Rejects when `mount` does; the state is then `failed`. */
  open(): Promise<void>;
  /** Stop any export, dispose the view. The controller is spent. */
  close(): void;
  play(): void;
  pause(): void;
  toggle(): void;
  seek(time: number): void;
  /** Move `frames` samples on (or back), paused. */
  step(frames: number): void;
  setRate(rate: number): void;
  setLoop(loop: boolean): void;
  setRange(range: Partial<EarthClipRange> | undefined): void;
  setCamera(camera: EarthPlaybackCamera | EarthReplayCameraSpec): void;
  adjustBy(delta: EarthReplayAdjust): void;
  /** A drag from the host's own gesture surface (see `EarthPlayback.drag`). */
  drag(right: number, down: number, zoom?: number): void;
  resetAdjust(): void;
  /** Frames and about how many bytes an export of the span would be. */
  estimate(options: {
    width: number;
    height: number;
    videoQuality?: VideoQuality;
    audio?: boolean;
  }): Promise<{ frames: number; seconds: number; bytes: number }>;
  /** Film the span with the camera as previewed. One at a time. */
  export(options?: EarthReplayExportOptions): Promise<EarthReplayExportResult>;
  cancelExport(): void;
}

/** A replay controller over `options.clip` (see the module comment). */
export function createEarthReplayController(
  options: EarthReplayControllerOptions,
): EarthReplayController {
  const clip = options.clip;
  const listeners = new Set<() => void>();
  const opening = new AbortController();
  let phase: EarthReplayState['phase'] = 'idle';
  let view: EarthReplayView | undefined;
  let error: string | undefined;
  let settled = false;
  let openedAt = 0;
  let exporting: EarthReplayExportState | undefined;
  let exportAbort: AbortController | undefined;
  let poll: number | undefined;
  let state: EarthReplayState | undefined;
  let lastKey = '';
  // Before the view is up: the camera and span asked for.
  let pendingCamera = earthReplaySpec(options.camera);
  let pendingRange: EarthClipRange = {
    from: Math.max(0, options.range?.from ?? 0),
    to: Math.min(clip.duration, options.range?.to ?? clip.duration),
  };
  let beats: readonly EarthClipBeat[] | undefined;
  let profiles: readonly EarthReplayProfile[] | undefined;
  const settleTimeout = options.settleTimeoutMs ?? 20_000;
  /** Start playing once settled (autoplay, unless the viewer has taken the transport). */
  let startOnSettle = options.autoplay !== false;

  const playback = (): EarthPlayback | undefined => view?.playback;

  const snapshot = (): EarthReplayState => {
    const player = playback();
    beats ??= analyzeEarthClip(clip);
    profiles ??= earthClipProfiles(clip);
    const rate = clip.sampleRate ?? 30;
    const time = player?.time ?? pendingRange.from;
    const at = Math.min(clip.duration, Math.floor(time * rate + 1e-6) / rate);
    return {
      phase,
      settled,
      time,
      duration: clip.duration,
      playing: player?.playing ?? false,
      loop: player?.loop ?? true,
      rate: player?.rate ?? 1,
      range: player?.range ?? { ...pendingRange },
      camera: player?.camera ?? pendingCamera.profile ?? 'recorded',
      cameraSpec: player?.cameraSpec ?? earthReplaySpec(pendingCamera),
      profiles,
      subject: describeEarthClipSubject(clip, at),
      cuts: player?.plan.cuts ?? [],
      beats,
      ...(exporting !== undefined ? { exporting: { ...exporting } } : {}),
      ...(error !== undefined ? { error } : {}),
    };
  };

  /** Tell listeners when what a panel shows has changed (time at the sample). */
  const notify = (force = false): void => {
    const next = snapshot();
    const rate = clip.sampleRate ?? 30;
    const key = JSON.stringify({
      ...next,
      time: Math.round(next.time * rate),
      subject: next.subject?.id,
      cuts: next.cuts.length,
      beats: next.beats.length,
    });
    state = next;
    if (!force && key === lastKey) return;
    lastKey = key;
    for (const listener of [...listeners]) {
      try {
        listener();
      } catch {
        // A listener's failure is its own.
      }
    }
  };

  const tick = (): void => {
    poll = undefined;
    if (phase === 'closed' || phase === 'failed') return;
    if (!settled && view !== undefined && phase !== 'exporting') {
      const readiness = view.readiness?.();
      const waited = performance.now() - openedAt;
      const modelsLoading = (readiness?.models ?? 0) > 0;
      if (
        (readiness?.ready ?? true) ||
        (!modelsLoading && waited > settleTimeout) ||
        waited > settleTimeout * 3
      ) {
        settled = true;
        const player = playback();
        if (startOnSettle && player !== undefined) {
          player.seek(player.range.from);
          player.play();
        }
      }
    }
    if (phase !== 'exporting') notify();
    schedule();
  };
  const schedule = (): void => {
    if (poll !== undefined || phase === 'closed' || phase === 'failed') return;
    poll =
      typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame(tick)
        : (setTimeout(tick, 33) as unknown as number);
  };
  const unschedule = (): void => {
    if (poll === undefined) return;
    if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(poll);
    clearTimeout(poll);
    poll = undefined;
  };

  /** The viewer's own play, pause or seek: from then on the start is theirs, not autoplay's. */
  const transport = (apply: (player: EarthPlayback) => void): void => {
    startOnSettle = false;
    act(apply);
  };

  /** Apply to the playback when there is one, else keep for when it comes. */
  const act = (apply: (player: EarthPlayback) => void): void => {
    const player = playback();
    if (player !== undefined && phase !== 'exporting') apply(player);
    notify();
  };

  const controller: EarthReplayController = {
    clip,
    get view() {
      return view;
    },
    getState() {
      state ??= snapshot();
      return state;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    async open() {
      if (phase !== 'idle') return;
      phase = 'loading';
      openedAt = performance.now();
      notify(true);
      try {
        const mounted = await options.mount({
          clip,
          camera: pendingCamera,
          range: pendingRange,
          signal: opening.signal,
        });
        if (opening.signal.aborted) {
          mounted.dispose();
          return;
        }
        view = mounted;
        const player = mounted.playback;
        if (player === undefined) throw new Error('The replay view is not playing the clip');
        player.setCamera(pendingCamera);
        player.setRange(pendingRange);
        if (player.time < pendingRange.from || player.time > pendingRange.to)
          player.seek(pendingRange.from);
        // Held at the start until the view has settled (see `autoplay`).
        player.pause();
        phase = 'ready';
        notify(true);
        schedule();
      } catch (caught) {
        if (opening.signal.aborted) return;
        phase = 'failed';
        error = caught instanceof Error ? caught.message : String(caught);
        notify(true);
        throw caught;
      }
    },

    close() {
      if (phase === 'closed') return;
      exportAbort?.abort(new DOMException('The replay was closed', 'AbortError'));
      opening.abort(new DOMException('The replay was closed', 'AbortError'));
      phase = 'closed';
      unschedule();
      const mounted = view;
      view = undefined;
      try {
        mounted?.dispose();
      } finally {
        notify(true);
        listeners.clear();
      }
    },

    play: () => transport((player) => player.play()),
    pause: () => transport((player) => player.pause()),
    toggle: () => transport((player) => (player.playing ? player.pause() : player.play())),
    seek: (time) => transport((player) => player.seek(time)),
    step: (frames) =>
      transport((player) => {
        player.pause();
        const rate = clip.sampleRate ?? 30;
        const at = Math.round(player.time * rate) + Math.round(frames);
        player.seek(Math.max(0, Math.min(clip.duration, at / rate)));
      }),
    setRate: (rate) => act((player) => player.setRate(rate)),
    setLoop: (loop) => act((player) => player.setLoop(loop)),
    setRange(range) {
      const player = playback();
      if (player === undefined || phase === 'exporting') {
        pendingRange = {
          from: Math.max(0, range?.from ?? (range ? pendingRange.from : 0)),
          to: Math.min(clip.duration, range?.to ?? (range ? pendingRange.to : clip.duration)),
        };
        notify();
        return;
      }
      act((p) => p.setRange(range));
    },
    setCamera(camera) {
      pendingCamera = earthReplaySpec(camera);
      act((player) => player.setCamera(camera));
    },
    adjustBy: (delta) => act((player) => player.adjustBy(delta)),
    drag: (right, down, zoom) => act((player) => player.drag(right, down, zoom)),
    resetAdjust: () => act((player) => player.setAdjust(undefined)),

    async estimate(o) {
      const { estimateVideoBytes } = await import('@bendyline/molen-client/video');
      const range = playback()?.range ?? pendingRange;
      const rate = clip.sampleRate ?? 30;
      const seconds = Math.max(0, range.to - range.from);
      const frames = Math.floor(seconds * rate + 1e-6) + 1;
      return {
        frames,
        seconds,
        bytes: estimateVideoBytes({
          width: o.width,
          height: o.height,
          seconds: frames / rate,
          ...(o.videoQuality !== undefined ? { quality: o.videoQuality } : {}),
          ...(o.audio !== undefined ? { audio: o.audio } : {}),
        }),
      };
    },

    async export(o = {}) {
      const mounted = view;
      const player = playback();
      if (mounted === undefined || player === undefined || phase !== 'ready') {
        throw new Error('The replay is not ready to export');
      }
      const { exportVideo } = await import('@bendyline/molen-client/video');
      const abort = new AbortController();
      exportAbort = abort;
      const outside = o.signal;
      const onOutside = (): void => abort.abort(outside?.reason);
      if (outside?.aborted) abort.abort(outside.reason);
      else outside?.addEventListener('abort', onOutside, { once: true });
      phase = 'exporting';
      exporting = {
        phase: 'checking',
        fraction: 0,
        frame: 0,
        frames: 0,
        waiting: false,
        incomplete: 0,
      };
      notify(true);
      const { videoQuality, sink, signal: _signal, onPreview, previewEvery, ...videoOptions } = o;
      const source = createClipVideoSource(mounted, {
        ...videoOptions,
        camera: player.cameraSpec,
        from: player.range.from,
        to: player.range.to,
        onWait: () => {
          if (exporting === undefined || exporting.waiting) return;
          exporting = { ...exporting, waiting: true };
          notify(true);
        },
      });
      try {
        const common = {
          ...(videoQuality !== undefined ? { quality: videoQuality } : {}),
          signal: abort.signal,
          ...(onPreview !== undefined ? { onPreview } : {}),
          ...(previewEvery !== undefined ? { previewEvery } : {}),
          onProgress: (progress: {
            phase: VideoExportPhase;
            fraction: number;
            frame: number;
            frames: number;
            secondsLeft?: number;
          }) => {
            exporting = {
              phase: progress.phase,
              fraction: progress.fraction,
              frame: progress.frame,
              frames: progress.frames,
              ...(progress.secondsLeft !== undefined ? { secondsLeft: progress.secondsLeft } : {}),
              waiting: false,
              incomplete: source.incomplete.length,
            };
            notify(true);
          },
        };
        const result =
          sink !== undefined
            ? await exportVideo(source, { ...common, sink })
            : await exportVideo(source, common);
        return {
          ...('blob' in result && result.blob instanceof Blob ? { blob: result.blob } : {}),
          bytes: result.bytes,
          width: result.width,
          height: result.height,
          fps: result.fps,
          frames: result.frames,
          duration: result.duration,
          audio: result.audio,
          ...(result.audioSkipped !== undefined ? { audioSkipped: result.audioSkipped } : {}),
          incomplete: [...source.incomplete],
        };
      } finally {
        outside?.removeEventListener('abort', onOutside);
        source.dispose();
        exportAbort = undefined;
        exporting = undefined;
        if (phase === 'exporting') phase = 'ready';
        notify(true);
      }
    },

    cancelExport() {
      exportAbort?.abort(new DOMException('The export was cancelled', 'AbortError'));
    },
  };
  return controller;
}
