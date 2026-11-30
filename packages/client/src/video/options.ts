/**
 * Video export settings: quality presets, the bitrate they choose, and the checks a size and frame
 * rate must pass before an encoder is built.
 *
 * Adapted from `@bendyline/squisq-video` 2.4.31 (MIT, Bendyline): `QUALITY_PRESETS`,
 * `bitrateForQuality` and `validateVideoExportOptions`, without its ffmpeg presets.
 */

/** How hard the encoder works for the picture: 2, 4 or 8 bits a pixel each second. */
export type VideoQuality = 'draft' | 'normal' | 'high';

/** Bits per pixel each second a quality targets (see {@link bitrateForQuality}). */
export const VIDEO_BITS_PER_PIXEL: Readonly<Record<VideoQuality, number>> = {
  draft: 2,
  normal: 4,
  high: 8,
};

/** The AAC bitrate, bits a second, a quality targets for a muxed audio track. */
export const VIDEO_AUDIO_BITRATE: Readonly<Record<VideoQuality, number>> = {
  draft: 96_000,
  normal: 128_000,
  high: 192_000,
};

/** The H.264 bitrate, bits a second, for `quality` at `width` × `height`. */
export function bitrateForQuality(quality: VideoQuality, width: number, height: number): number {
  return Math.round(
    width * height * (VIDEO_BITS_PER_PIXEL[quality] ?? VIDEO_BITS_PER_PIXEL.normal),
  );
}

/** A video's size and frame rate, and its quality, as an encoder takes them. */
export interface VideoSize {
  width?: number;
  height?: number;
  fps?: number;
  quality?: VideoQuality;
}

/**
 * Throw a `RangeError` for a size or frame rate an H.264 encoder cannot take: a frame rate outside
 * 1 to 120, a dimension that is not a positive even integer (yuv420p halves both), or an unknown
 * quality.
 */
export function validateVideoSize(options: VideoSize): void {
  if (
    options.fps !== undefined &&
    (!Number.isFinite(options.fps) || options.fps <= 0 || options.fps > 120)
  ) {
    throw new RangeError('Video FPS must be a finite number between 1 and 120.');
  }
  for (const [label, value] of [
    ['width', options.width],
    ['height', options.height],
  ] as const) {
    if (value !== undefined && (!Number.isSafeInteger(value) || value <= 0)) {
      throw new RangeError(`Video ${label} must be a positive integer.`);
    }
    if (value !== undefined && value % 2 !== 0) {
      throw new RangeError(
        `Video ${label} must be an even number of pixels (got ${value}): H.264 (yuv420p) cannot encode odd dimensions. Use ${value - 1} or ${value + 1}.`,
      );
    }
  }
  if (options.quality !== undefined && !Object.hasOwn(VIDEO_BITS_PER_PIXEL, options.quality)) {
    throw new RangeError(`Unknown video quality: ${String(options.quality)}.`);
  }
}
