/**
 * AAC for an MP4's sound track: `encodeAacTrack` encodes an `AudioBuffer` with WebCodecs and
 * hands the chunks to the muxer, in one continuous stream flushed once.
 *
 * Copied from `@bendyline/squisq-video-react` 2.5.41 `src/audioTrack.ts` (`encodeAacTrack`; MIT,
 * Bendyline), with an abort signal added.
 */

/** Samples in one AAC frame. */
const AAC_FRAME_SAMPLES = 1024;
/** Seconds of PCM held in the encoder at most. */
const MAX_AAC_QUEUE_SECONDS = 2;

/** What `encodeAacTrack` writes to: the encoder's (or a muxer's) audio input. */
export interface AudioChunkSink {
  addAudioChunk(chunk: EncodedAudioChunk, meta?: EncodedAudioChunkMetadata): void;
}

/** Whether WebCodecs can encode AAC-LC (`mp4a.40.2`) at this rate and channel count. */
export async function supportsWebCodecsAac(
  sampleRate: number,
  numberOfChannels: number,
  bitrate: number,
): Promise<boolean> {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') return false;
  try {
    const support = await AudioEncoder.isConfigSupported({
      codec: 'mp4a.40.2',
      sampleRate,
      numberOfChannels,
      bitrate,
    });
    return support.supported === true;
  } catch {
    return false;
  }
}

/**
 * Encode `audioBuffer` to AAC and feed the chunks to `sink`. Resolves once every chunk is in;
 * rejects if the `AudioEncoder` fails, or with the abort reason.
 */
export async function encodeAacTrack(
  audioBuffer: AudioBuffer,
  sink: AudioChunkSink,
  bitrate: number,
  signal?: AbortSignal,
): Promise<void> {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') {
    throw new Error('WebCodecs AudioEncoder is not available.');
  }
  const sampleRate = audioBuffer.sampleRate;
  const channels = audioBuffer.numberOfChannels;
  let encodeError: Error | null = null;
  let inFlight = 0;
  let wake: (() => void) | undefined;
  const encoder = new AudioEncoder({
    output: (chunk, meta) => {
      inFlight = Math.max(0, inFlight - 1);
      try {
        sink.addAudioChunk(chunk, meta ?? undefined);
      } catch (error: unknown) {
        encodeError = error instanceof Error ? error : new Error(String(error));
      }
      wake?.();
    },
    error: (err) => {
      encodeError = err instanceof Error ? err : new Error(String(err));
      wake?.();
    },
  });
  encoder.configure({ codec: 'mp4a.40.2', sampleRate, numberOfChannels: channels, bitrate });
  const total = audioBuffer.length;
  const queueLimit = Math.max(
    1,
    Math.ceil((sampleRate * MAX_AAC_QUEUE_SECONDS) / AAC_FRAME_SAMPLES),
  );
  const channelData: Float32Array[] = [];
  for (let ch = 0; ch < channels; ch++) channelData.push(audioBuffer.getChannelData(ch));
  try {
    for (let offset = 0; offset < total; offset += AAC_FRAME_SAMPLES) {
      signal?.throwIfAborted();
      if (encodeError) throw encodeError;
      // Bound native PCM by completed output, not just the request queue. A flush mid-stream
      // restarts AAC priming on macOS and overlaps timestamps: one continuous stream, one flush.
      while (inFlight >= queueLimit) {
        await new Promise<void>((resolve) => {
          wake = resolve;
        });
        wake = undefined;
        if (encodeError) throw encodeError;
      }
      const count = Math.min(AAC_FRAME_SAMPLES, total - offset);
      // Planar: all of channel 0, then all of channel 1, …
      const planar = new Float32Array(count * channels);
      for (let ch = 0; ch < channels; ch++)
        planar.set((channelData[ch] as Float32Array).subarray(offset, offset + count), ch * count);
      const audioData = new AudioData({
        format: 'f32-planar',
        sampleRate,
        numberOfFrames: count,
        numberOfChannels: channels,
        timestamp: Math.round((offset / sampleRate) * 1_000_000),
        data: planar,
      });
      try {
        inFlight++;
        encoder.encode(audioData);
      } finally {
        audioData.close();
      }
    }
    await encoder.flush();
    if (encodeError) throw encodeError;
  } finally {
    if (encoder.state !== 'closed') encoder.close();
  }
}
