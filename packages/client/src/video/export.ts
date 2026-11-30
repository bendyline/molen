/**
 * Turning frames into an MP4: `exportVideo` asks a frame source for each frame in order, encodes
 * it with WebCodecs H.264 and muxes the result into an MP4 Blob, with progress, cancellation, a
 * screen held awake, a pause while the page is hidden, and a restart from the first lost frame when
 * the browser takes the codec away.
 *
 * The source does the drawing and owns the timeline, so the same exporter serves anything that can
 * draw frame `k` on request: a replay of an Earth view, a scripted camera move, a test pattern.
 * Rendering may be far slower than realtime; the video's clock is the frame index, not wall time.
 *
 * Follows `useVideoExport` in `@bendyline/squisq-video-react` 2.5.41 (MIT, Bendyline), without its
 * document model, React state or ffmpeg fallback.
 */

import { encodeAacTrack, supportsWebCodecsAac } from './aac';
import { createEncoder, probeWebCodecsH264, type WebCodecsH264Profile } from './encoder';
import { VideoEncodingInterruptedError } from './encoding-interruption';
import { VIDEO_AUDIO_BITRATE, type VideoQuality } from './options';
import { holdScreenWakeLock, watchBackgroundInterruptions } from './settle';

/** A video's sound: rendered once, before its frames, and muxed as AAC. */
export interface VideoAudioSource {
  /** Of the buffer `render` returns (48 000 is AAC's usual). */
  readonly sampleRate: number;
  readonly channels: number;
  /** The whole track, from the video's first frame; undefined when there is nothing to hear. */
  render(signal: AbortSignal): Promise<AudioBuffer | undefined>;
}

/** What an export draws its frames from. */
export interface VideoFrameSource {
  /** Output size, pixels; both even. */
  readonly width: number;
  readonly height: number;
  /** Frames a second of the video. */
  readonly fps: number;
  /** Frames to encode: frame `k` shows time `k / fps`. */
  readonly frameCount: number;
  /** Get ready to draw (load what the frames will show), reporting 0 to 1 as it goes. */
  prepare?(signal: AbortSignal, progress: (fraction: number) => void): Promise<void>;
  /**
   * Draw frame `index` and return a canvas holding it at `width` × `height`. Its pixels must stay
   * until the next call: a 2D canvas, or a WebGL one with a preserved drawing buffer. A frame may
   * be asked for again after a later one (the encoder lost its codec and frames are resubmitted).
   */
  frame(index: number, signal: AbortSignal): Promise<HTMLCanvasElement | OffscreenCanvas>;
  /** Its sound, when it has any. */
  readonly audio?: VideoAudioSource;
}

/** Where an export is. */
export type VideoExportPhase = 'checking' | 'preparing' | 'rendering' | 'finishing';

/** An export's progress, as `onProgress` hears it. */
export interface VideoExportProgress {
  phase: VideoExportPhase;
  /** Frames encoded so far, of `frames`. */
  frame: number;
  frames: number;
  /** 0 to 1 over the whole export: preparing to 0.1, rendering to 0.98, finishing to 1. */
  fraction: number;
  /** Frames a second over the last thirty, while rendering. */
  framesPerSecond?: number;
  /** Seconds left at that rate. */
  secondsLeft?: number;
}

/** `exportVideo` options. */
export interface VideoExportOptions {
  /** Bits a pixel (see options.ts); default `high`. */
  quality?: VideoQuality;
  /** Aborting it stops the export; the returned promise rejects with the abort reason. */
  signal?: AbortSignal;
  onProgress?(progress: VideoExportProgress): void;
  /**
   * How long the encoder check waits for a test batch to drain, ms (default 8 000). A busy main
   * thread or a software encoder can take seconds; an encoder that never drains (WebKit's High
   * profile) costs this long before Baseline is tried.
   */
  probeTimeoutMs?: number;
  /** Every `previewEvery`th frame (default 15), after it is encoded: for a preview. */
  onPreview?(canvas: HTMLCanvasElement | OffscreenCanvas, index: number): void;
  previewEvery?: number;
}

/** A finished export. */
export interface VideoExportResult {
  blob: Blob;
  width: number;
  height: number;
  fps: number;
  frames: number;
  /** Seconds of video. */
  duration: number;
  /** The H.264 profile the browser could encode with. */
  profile: WebCodecsH264Profile;
  /** Whether the file has a sound track. */
  audio: boolean;
  /** Why a source's sound is not in the file (this browser cannot encode AAC, say). */
  audioSkipped?: string;
}

/** Frame boundaries the rolling frame rate is measured over. */
const RATE_WINDOW = 30;

/**
 * Encode `source` into an MP4. Rejects when this browser cannot encode H.264 with WebCodecs, when
 * the source or encoder fails, or with the abort reason when `signal` aborts.
 */
export async function exportVideo(
  source: VideoFrameSource,
  options: VideoExportOptions = {},
): Promise<VideoExportResult> {
  const signal = options.signal ?? new AbortController().signal;
  const quality = options.quality ?? 'high';
  const { width, height, fps, frameCount } = source;
  const frames = Math.max(0, Math.floor(frameCount));
  const report = (progress: VideoExportProgress): void => options.onProgress?.(progress);
  signal.throwIfAborted();
  if (frames === 0) throw new Error('There are no frames to export.');

  report({ phase: 'checking', frame: 0, frames, fraction: 0 });
  const config = { width, height, fps, quality, totalFrames: frames };
  const support = await probeWebCodecsH264(config, {
    flushTimeoutMs: options.probeTimeoutMs ?? 8_000,
  });
  signal.throwIfAborted();
  if (support === null) {
    throw new Error(
      'This browser cannot encode H.264 video with WebCodecs. Try Chrome, Edge or Safari on a desktop.',
    );
  }

  const doc = typeof document === 'undefined' ? undefined : document;
  const releaseWakeLock = doc !== undefined ? holdScreenWakeLock(doc) : () => {};
  const background = doc !== undefined ? watchBackgroundInterruptions(doc) : undefined;
  try {
    report({ phase: 'preparing', frame: 0, frames, fraction: 0 });
    await source.prepare?.(signal, (fraction) =>
      report({
        phase: 'preparing',
        frame: 0,
        frames,
        fraction: 0.1 * Math.max(0, Math.min(1, fraction)),
      }),
    );
    signal.throwIfAborted();

    // The sound first, as AAC into the muxer before any frame (its track must be declared when
    // the muxer is made, and a sound that fails leaves a silent video rather than none).
    let sound: AudioBuffer | undefined;
    let audioSkipped: string | undefined;
    const bitrate = VIDEO_AUDIO_BITRATE[quality];
    if (source.audio !== undefined) {
      if (!(await supportsWebCodecsAac(source.audio.sampleRate, source.audio.channels, bitrate))) {
        audioSkipped = 'This browser cannot encode AAC sound.';
      } else {
        report({ phase: 'preparing', frame: 0, frames, fraction: 0.1 });
        try {
          sound = await source.audio.render(signal);
          if (sound === undefined) audioSkipped = 'There was nothing to hear.';
        } catch (error) {
          signal.throwIfAborted();
          audioSkipped = `The sound could not be rendered: ${error instanceof Error ? error.message : String(error)}`;
        }
      }
    }
    signal.throwIfAborted();

    const encoder = createEncoder({
      ...config,
      h264Profile: support.profile,
      spillOutputToBlob: true,
      ...(sound !== undefined
        ? { audio: { numberOfChannels: sound.numberOfChannels, sampleRate: sound.sampleRate } }
        : {}),
    });
    try {
      if (sound !== undefined) {
        await encodeAacTrack(
          sound,
          { addAudioChunk: (chunk, meta) => encoder.addAudioChunk?.(chunk, meta) },
          bitrate,
          signal,
        );
      }
      const previewEvery = Math.max(1, Math.floor(options.previewEvery ?? 15));
      const boundaries: number[] = [];
      let index = 0;
      for (;;) {
        while (index < frames) {
          signal.throwIfAborted();
          if (background?.hidden === true) {
            await background.waitUntilVisible(signal);
            signal.throwIfAborted();
            // Time spent hidden is not rendering time.
            boundaries.length = 0;
          }
          const canvas = await source.frame(index, signal);
          signal.throwIfAborted();
          try {
            await encoder.encodeFrame(canvas, index);
          } catch (error) {
            if (!(error instanceof VideoEncodingInterruptedError)) throw error;
            // A replacement codec is running: submit again from the first frame it lost.
            index = error.resumeFrom;
            boundaries.length = 0;
            continue;
          }
          if (index % previewEvery === 0) options.onPreview?.(canvas, index);
          index++;
          boundaries.push(performance.now());
          if (boundaries.length > RATE_WINDOW + 1) boundaries.shift();
          const framesPerSecond = rollingRate(boundaries);
          report({
            phase: 'rendering',
            frame: index,
            frames,
            fraction: 0.1 + 0.88 * (index / frames),
            ...(framesPerSecond !== undefined
              ? { framesPerSecond, secondsLeft: (frames - index) / framesPerSecond }
              : {}),
          });
        }
        report({ phase: 'finishing', frame: frames, frames, fraction: 0.98 });
        try {
          await encoder.drain?.();
          break;
        } catch (error) {
          if (!(error instanceof VideoEncodingInterruptedError)) throw error;
          index = error.resumeFrom;
          boundaries.length = 0;
        }
      }
      signal.throwIfAborted();
      const blob = encoder.finalizeBlob
        ? await encoder.finalizeBlob()
        : new Blob([await encoder.finalize()], { type: 'video/mp4' });
      report({ phase: 'finishing', frame: frames, frames, fraction: 1 });
      return {
        blob,
        width,
        height,
        fps,
        frames,
        duration: frames / fps,
        profile: support.profile,
        audio: sound !== undefined,
        ...(audioSkipped !== undefined ? { audioSkipped } : {}),
      };
    } finally {
      encoder.close();
    }
  } finally {
    releaseWakeLock();
    background?.dispose();
  }
}

/** Frames a second across the boundaries kept, or undefined with fewer than two. */
function rollingRate(boundaries: readonly number[]): number | undefined {
  if (boundaries.length < 2) return undefined;
  const elapsed = (boundaries.at(-1) as number) - (boundaries[0] as number);
  return elapsed > 0 ? ((boundaries.length - 1) * 1000) / elapsed : undefined;
}
