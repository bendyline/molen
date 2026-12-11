/**
 * Sound on a timeline, for a video: a backend that records what the director asks for at each
 * moment of a replay (rather than playing it), and `renderAudioTimeline`, which plays the record
 * into an `OfflineAudioContext` as fast as it can and hands back the mix.
 *
 * The host sets the timeline's clock before each `layer.update` (the replay's time, not the wall
 * clock), so each batch of commands is stamped with the moment it belongs to. Rendering suspends
 * the offline context at each stamp, applies the batch through the same `WebAudioBackend` the live
 * view plays through (so buses, panners, the cabin's muffling and reverb are the live mix's),
 * waits for its clips to start, and resumes. Commands land on the render quantum at or after
 * their time: within 3 ms at 48 kHz.
 *
 * A video of part of a replay records from a little before it and renders with `start`: the
 * lead-in is mixed, so engines and tails already sounding are heard from the first sample, and
 * then cut.
 */

import type { AssetProvider } from '../assets';
import type { AudioBackend, AudioBackendStats, VoiceCommand } from './types';
import { WebAudioBackend } from './web-audio-backend';

/** One moment's commands. */
export interface AudioTimelineBatch {
  /** Seconds from the start of the timeline. */
  time: number;
  commands: readonly VoiceCommand[];
}

/** A backend that records commands with the time they were given at. */
export interface AudioTimelineBackend extends AudioBackend {
  /**
   * The moment the next commands belong to, seconds. Setting a time at or before the last batch
   * rewinds: batches from that time on are dropped (a frame drawn again records again).
   */
  setTime(seconds: number): void;
  readonly time: number;
  /** Batches recorded so far, in time order. */
  readonly batches: readonly AudioTimelineBatch[];
  /** Clips the recorded commands play. */
  refs(): string[];
  clear(): void;
}

/** A silent backend that records each `apply` at the time last set. Always unlocked. */
export function createTimelineBackend(): AudioTimelineBackend {
  let time = 0;
  let batches: AudioTimelineBatch[] = [];
  return {
    get time() {
      return time;
    },
    get batches() {
      return batches;
    },
    unlocked: true,
    setTime(seconds) {
      time = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
      if (batches.length > 0 && (batches.at(-1) as AudioTimelineBatch).time >= time)
        batches = batches.filter((batch) => batch.time < time);
    },
    apply(commands) {
      if (commands.length === 0) return;
      const last = batches.at(-1);
      if (last !== undefined && last.time === time) {
        batches[batches.length - 1] = { time, commands: [...last.commands, ...commands] };
      } else batches.push({ time, commands: [...commands] });
    },
    async unlock() {},
    async preload() {},
    refs() {
      const refs = new Set<string>();
      for (const batch of batches)
        for (const command of batch.commands) if (command.op === 'start') refs.add(command.ref);
      return [...refs];
    },
    stats(): AudioBackendStats {
      return { voices: 0, decoded: 0, pending: 0, state: 'running' };
    },
    clear() {
      batches = [];
      time = 0;
    },
    // The record outlives the layer that wrote it: a host renders it after disposing the layer.
    dispose() {},
  };
}

/** `renderAudioTimeline` options. */
export interface RenderAudioTimelineOptions {
  /** Seconds of sound to render. */
  duration: number;
  /**
   * Seconds of the timeline before the sound starts (default 0): played into the mix, so what
   * was sounding by then (an engine, a tail) is heard from the first sample, then cut. The result
   * is `duration` long either way.
   */
  start?: number;
  /** Loads the clips the commands name (the same provider the live view plays from). */
  provider: AssetProvider;
  /** Default 48 000. */
  sampleRate?: number;
  /** Default 2. */
  channels?: number;
  signal?: AbortSignal;
  onError?: (message: string) => void;
}

/**
 * Play recorded batches into an `OfflineAudioContext` and resolve with the mix. Rejects without
 * `OfflineAudioContext`, or with the abort reason when `signal` aborts (at the next batch).
 */
export async function renderAudioTimeline(
  batches: readonly AudioTimelineBatch[],
  options: RenderAudioTimelineOptions,
): Promise<AudioBuffer> {
  if (typeof OfflineAudioContext === 'undefined') {
    throw new Error('This browser cannot render sound offline (no OfflineAudioContext).');
  }
  const sampleRate = options.sampleRate ?? 48_000;
  const channels = options.channels ?? 2;
  const lead = Math.max(0, Number.isFinite(options.start) ? (options.start as number) : 0);
  const leadLength = Math.round(lead * sampleRate);
  const outLength = Math.max(1, Math.ceil(options.duration * sampleRate));
  const length = leadLength + outLength;
  const end = length / sampleRate;
  const signal = options.signal;
  signal?.throwIfAborted();
  const context = new OfflineAudioContext({ numberOfChannels: channels, length, sampleRate });
  const backend = new WebAudioBackend({
    provider: options.provider,
    context,
    ...(options.onError !== undefined ? { onError: options.onError } : {}),
  });
  try {
    const refs = new Set<string>();
    for (const batch of batches)
      for (const command of batch.commands) if (command.op === 'start') refs.add(command.ref);
    await backend.preload([...refs]);
    signal?.throwIfAborted();
    // The render quantum a time falls on or after: a suspend lands on quantum boundaries.
    const quantum = 128 / sampleRate;
    const slot = (time: number): number => Math.ceil(time / quantum - 1e-9) * quantum;
    let index = 0;
    // What is due at the start plays before rendering begins.
    while (index < batches.length && slot((batches[index] as AudioTimelineBatch).time) <= 0) {
      backend.apply((batches[index] as AudioTimelineBatch).commands);
      index++;
    }
    await backend.whenSettled();
    let failure: unknown;
    const scheduleNext = (): void => {
      if (index >= batches.length) return;
      const at = slot((batches[index] as AudioTimelineBatch).time);
      // Past the end there is nothing left to hear.
      if (at >= end) return;
      context.suspend(at).then(
        async () => {
          try {
            signal?.throwIfAborted();
            while (
              index < batches.length &&
              slot((batches[index] as AudioTimelineBatch).time) <= at
            ) {
              backend.apply((batches[index] as AudioTimelineBatch).commands);
              index++;
            }
            await backend.whenSettled();
            scheduleNext();
          } catch (error) {
            failure ??= error;
          }
          void context.resume();
        },
        (error: unknown) => {
          failure ??= error;
        },
      );
    };
    scheduleNext();
    const rendered = await context.startRendering();
    if (failure !== undefined) throw failure;
    if (leadLength === 0) return rendered;
    // The lead-in was only for what sounds at the start: cut it.
    const out = context.createBuffer(channels, outLength, sampleRate);
    for (let c = 0; c < channels; c++)
      out.copyToChannel(rendered.getChannelData(c).subarray(leadLength, leadLength + outLength), c);
    return out;
  } finally {
    backend.dispose();
  }
}
