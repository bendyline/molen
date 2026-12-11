/**
 * The Earth view's sky clock (`EarthView.setSkyClock`, the `skyClock` mount option): the sky at
 * a host's instant instead of the style's fixed sun. Under it the sun, the moon and the stars
 * stand where they stood over the camera at that UTC instant, and the light, the haze, the street
 * lamps, lit windows and the soundscape follow them through dusk and night. A host that keeps its
 * own time (a game day, a replayed flight) hands the view the instant and a rate, and the view
 * moves the sky on at that rate between the host's calls.
 *
 * This module holds the pure half: checking a host's clock, moving it on, and the observer the
 * sky is computed for (the camera's place, in steps of about 100 m so the sky is not recomputed
 * for every metre travelled). earth-view.ts applies it to the renderer.
 */

/** A host's sky clock. */
export interface EarthSkyClock {
  /**
   * The instant the sky shows now, UTC Unix milliseconds, from 1901 through 2099 (the sky's
   * ephemeris range).
   */
  utcMs: number;
  /**
   * Sky seconds per second of the view's frame clock: 1 is real time, 4 four times as fast, 0
   * holds the sky at `utcMs` (default 1). At most `SKY_CLOCK_MAX_RATE`; never negative.
   */
  rate?: number;
}

/** The sky clock as the view runs it (`EarthView.skyClock()`). */
export interface EarthSkyClockState {
  /** The instant the sky shows, UTC Unix milliseconds. */
  readonly utcMs: number;
  /** Sky seconds per second of the frame clock. */
  readonly rate: number;
  /**
   * The sun's altitude over the camera, degrees (negative below the horizon), once the sky has
   * been drawn at least once; undefined before.
   */
  readonly sunAltitudeDeg: number | undefined;
}

/** A checked clock: both fields present. */
export interface ResolvedSkyClock {
  utcMs: number;
  rate: number;
}

/** The earliest instant a sky clock may show: 1901-01-01T00:00:00Z. */
export const SKY_CLOCK_MIN_MS: number = Date.UTC(1901, 0, 1);
/** The latest instant a sky clock may show: 2099-12-31T23:59:59.999Z. */
export const SKY_CLOCK_MAX_MS: number = Date.UTC(2099, 11, 31, 23, 59, 59, 999);
/** The fastest a sky clock may run: a day every second. */
export const SKY_CLOCK_MAX_RATE = 86_400;

/**
 * A host's clock checked and filled in. Throws a RangeError on an instant outside 1901–2099 or a
 * rate that is negative, too fast or not a number.
 */
export function resolveSkyClock(clock: EarthSkyClock): ResolvedSkyClock {
  const { utcMs } = clock;
  const rate = clock.rate ?? 1;
  if (!Number.isFinite(utcMs) || utcMs < SKY_CLOCK_MIN_MS || utcMs > SKY_CLOCK_MAX_MS)
    throw new RangeError('Sky clock utcMs must be an instant from 1901 through 2099');
  if (!Number.isFinite(rate) || rate < 0 || rate > SKY_CLOCK_MAX_RATE)
    throw new RangeError(`Sky clock rate must be from 0 to ${SKY_CLOCK_MAX_RATE}`);
  return { utcMs, rate };
}

/**
 * The clock `seconds` of frame time later. It stops at the end of the ephemeris range rather
 * than running past it.
 */
export function advanceSkyClock(clock: ResolvedSkyClock, seconds: number): ResolvedSkyClock {
  if (!(seconds > 0) || clock.rate === 0) return clock;
  return {
    utcMs: Math.min(SKY_CLOCK_MAX_MS, clock.utcMs + seconds * 1000 * clock.rate),
    rate: clock.rate,
  };
}

/** Where the sky is computed from, and a key that changes only when it does. */
export interface SkyObserverSample {
  observer: { latitude: number; longitude: number; elevation: number };
  key: string;
}

/**
 * The observer for a camera at a place: latitude and longitude to a thousandth of a degree
 * (about 100 m) and elevation to 10 m, kept within the sky's limits.
 */
export function skyObserverAt(
  latitude: number,
  longitude: number,
  elevation: number,
): SkyObserverSample {
  const observer = {
    latitude: Math.round(Math.max(-90, Math.min(90, latitude)) * 1000) / 1000,
    longitude: Math.round((((((longitude + 180) % 360) + 360) % 360) - 180) * 1000) / 1000,
    elevation: Math.round(Math.max(-500, Math.min(100_000, elevation)) / 10) * 10,
  };
  return {
    observer,
    key: `${observer.latitude},${observer.longitude},${observer.elevation}`,
  };
}
