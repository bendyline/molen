import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createMp4Muxer,
  estimateVideoBytes,
  exportVideo,
  h264Codec,
  type VideoExportProgress,
  type VideoFrameSource,
  validateVideoSize,
} from '../src/video';

/** A stub avcC (High@4.0) so the always-present video track can finalize. */
const AVC_DESCRIPTION = new Uint8Array([
  0x01, 0x64, 0x00, 0x28, 0xff, 0xe1, 0x00, 0x04, 0x67, 0x64, 0x00, 0x28, 0x01, 0x00, 0x04, 0x68,
  0xee, 0x3c, 0x80,
]);

/** Top-level and nested MP4 boxes by type, with their payload offsets. */
function findBox(bytes: Uint8Array, type: string): number {
  const pattern = Array.from(type, (c) => c.charCodeAt(0));
  outer: for (let i = 4; i + 4 <= bytes.length; i++) {
    for (let j = 0; j < 4; j++) if (bytes[i + j] !== pattern[j]) continue outer;
    return i;
  }
  return -1;
}

/** The sample count an MP4's first `stsz` box records. */
function sampleCount(bytes: Uint8Array): number {
  const at = findBox(bytes, 'stsz');
  if (at < 0) return -1;
  // type(4) version+flags(4) sample_size(4) sample_count(4)
  const view = new DataView(bytes.buffer, bytes.byteOffset + at + 12, 4);
  return view.getUint32(0);
}

describe('MP4 muxer', () => {
  it('writes a video track with one sample a frame, and an audio track only when asked', async () => {
    const muxer = createMp4Muxer({ width: 320, height: 180, fps: 30 });
    for (let i = 0; i < 5; i++) {
      muxer.addVideoChunkRaw(
        new Uint8Array([0, 0, 0, 2, 9, 16]),
        i === 0 ? 'key' : 'delta',
        Math.round((i * 1_000_000) / 30),
        33_333,
        i === 0
          ? { decoderConfig: { codec: 'avc1.640028', description: AVC_DESCRIPTION } }
          : undefined,
      );
    }
    expect(muxer.hasAudioTrack).toBe(false);
    const bytes = new Uint8Array(await muxer.finalizeBlob().arrayBuffer());
    expect(String.fromCharCode(...bytes.slice(4, 8))).toBe('ftyp');
    for (const box of ['moov', 'mdat', 'avcC']) expect(findBox(bytes, box)).toBeGreaterThan(0);
    expect(findBox(bytes, 'mp4a')).toBe(-1);
    expect(sampleCount(bytes)).toBe(5);

    const withAudio = createMp4Muxer({
      width: 320,
      height: 180,
      fps: 30,
      audio: { numberOfChannels: 2, sampleRate: 48_000 },
    });
    withAudio.addVideoChunkRaw(new Uint8Array([0, 0, 0, 2, 9, 16]), 'key', 0, 33_333, {
      decoderConfig: { codec: 'avc1.640028', description: AVC_DESCRIPTION },
    });
    withAudio.addAudioChunkRaw(new Uint8Array(8), 'key', 0, 21_333);
    expect(findBox(new Uint8Array(withAudio.finalize()), 'mp4a')).toBeGreaterThan(0);
  });
});

describe('H.264 settings', () => {
  it('chooses level 4 up to 1080p and 5.1 above it', () => {
    expect(h264Codec('high', 1920, 1080)).toBe('avc1.640028');
    expect(h264Codec('high', 1080, 1920)).toBe('avc1.640028');
    expect(h264Codec('baseline', 1280, 720)).toBe('avc1.42002a');
    expect(h264Codec('high', 2560, 1440)).toBe('avc1.640033');
    expect(h264Codec('baseline', 3840, 2160)).toBe('avc1.420033');
    // The rate counts too: 1080p at 60 is 4.2, 4K at 60 is 5.2.
    expect(h264Codec('high', 1920, 1080, 60)).toBe('avc1.64002a');
    expect(h264Codec('high', 3840, 2160, 60)).toBe('avc1.640034');
    expect(h264Codec('high', 1920, 1080, 30)).toBe('avc1.640028');
  });

  it('refuses sizes H.264 cannot encode', () => {
    expect(() => validateVideoSize({ width: 1921, height: 1080 })).toThrow(/even/);
    expect(() => validateVideoSize({ fps: 0 })).toThrow(/FPS/);
    expect(() => validateVideoSize({ width: 1920, height: 1080, fps: 30 })).not.toThrow();
  });
});

/**
 * Stand-ins for WebCodecs: a `VideoFrame` that remembers its timestamp, and a `VideoEncoder` that
 * emits one chunk a frame (with the avcC on the first) and drains on flush.
 */
function stubWebCodecs(options: { supported?: boolean } = {}): { encoded: number[] } {
  const encoded: number[] = [];
  class FakeEncodedVideoChunk {
    readonly type: 'key' | 'delta';
    readonly timestamp: number;
    readonly duration: number;
    private readonly data: Uint8Array;
    constructor(init: {
      type: 'key' | 'delta';
      timestamp: number;
      duration: number;
      data: Uint8Array;
    }) {
      this.type = init.type;
      this.timestamp = init.timestamp;
      this.duration = init.duration;
      this.data = init.data;
    }
    get byteLength(): number {
      return this.data.byteLength;
    }
    copyTo(target: Uint8Array): void {
      target.set(this.data);
    }
  }
  class FakeVideoFrame {
    readonly timestamp: number;
    constructor(_source: unknown, init: { timestamp: number }) {
      this.timestamp = init.timestamp;
    }
    close(): void {}
  }
  class FakeVideoEncoder {
    static async isConfigSupported(): Promise<{ supported: boolean }> {
      return { supported: options.supported !== false };
    }
    state = 'unconfigured';
    encodeQueueSize = 0;
    private pending: { timestamp: number; key: boolean }[] = [];
    private sentDescription = false;
    constructor(private readonly init: { output: (chunk: unknown, meta?: unknown) => void }) {}
    configure(): void {
      this.state = 'configured';
    }
    encode(frame: FakeVideoFrame, opts?: { keyFrame?: boolean }): void {
      this.pending.push({ timestamp: frame.timestamp, key: opts?.keyFrame === true });
      this.encodeQueueSize = this.pending.length;
    }
    async flush(): Promise<void> {
      for (const { timestamp, key } of this.pending.splice(0)) {
        encoded.push(timestamp);
        const chunk = new FakeEncodedVideoChunk({
          type: key ? 'key' : 'delta',
          timestamp,
          duration: 33_333,
          data: new Uint8Array([0, 0, 0, 2, 9, 16]),
        });
        const meta = this.sentDescription
          ? undefined
          : { decoderConfig: { codec: 'avc1.640028', description: AVC_DESCRIPTION } };
        this.sentDescription = true;
        this.init.output(chunk, meta);
      }
      this.encodeQueueSize = 0;
    }
    close(): void {
      this.state = 'closed';
    }
  }
  vi.stubGlobal('EncodedVideoChunk', FakeEncodedVideoChunk);
  vi.stubGlobal('VideoFrame', FakeVideoFrame);
  vi.stubGlobal('VideoEncoder', FakeVideoEncoder);
  return { encoded };
}

function testSource(frames: number, drawn: number[]): VideoFrameSource {
  return {
    width: 320,
    height: 180,
    fps: 30,
    frameCount: frames,
    async prepare(_signal, progress) {
      progress(0.5);
      progress(1);
    },
    async frame(index) {
      drawn.push(index);
      return {} as HTMLCanvasElement;
    },
  };
}

describe('exportVideo', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('draws every frame in order and muxes one sample each', async () => {
    const { encoded } = stubWebCodecs();
    const drawn: number[] = [];
    const progress: VideoExportProgress[] = [];
    const previews: number[] = [];
    const result = await exportVideo(testSource(12, drawn), {
      onProgress: (p) => progress.push(p),
      onPreview: (_canvas, index) => previews.push(index),
      previewEvery: 5,
    });
    expect(drawn).toEqual([...Array(12).keys()]);
    expect(encoded).toEqual([...Array(12).keys()].map((i) => Math.round((i * 1_000_000) / 30)));
    expect(result).toMatchObject({ width: 320, height: 180, fps: 30, frames: 12, profile: 'high' });
    expect(result.duration).toBeCloseTo(0.4, 9);
    expect(result.blob.type).toBe('video/mp4');
    expect(sampleCount(new Uint8Array(await result.blob.arrayBuffer()))).toBe(12);
    expect(previews).toEqual([0, 5, 10]);
    // Progress runs through each phase in order and ends at 1.
    expect(progress.map((p) => p.phase).filter((p, i, all) => p !== all[i - 1])).toEqual([
      'checking',
      'preparing',
      'rendering',
      'finishing',
    ]);
    expect(progress.at(-1)?.fraction).toBe(1);
    expect(progress.find((p) => p.phase === 'preparing' && p.fraction === 0.05)).toBeDefined();
  });

  it('stops when aborted, with the abort reason', async () => {
    stubWebCodecs();
    const controller = new AbortController();
    const drawn: number[] = [];
    const source = testSource(30, drawn);
    const frame = source.frame.bind(source);
    source.frame = async (index, signal) => {
      if (index === 4) controller.abort(new Error('closed by the user'));
      return frame(index, signal);
    };
    await expect(exportVideo(source, { signal: controller.signal })).rejects.toThrow(
      'closed by the user',
    );
    expect(drawn.length).toBeLessThanOrEqual(5);
  });

  it('says so when the browser cannot encode H.264', async () => {
    stubWebCodecs({ supported: false });
    await expect(exportVideo(testSource(3, []))).rejects.toThrow(/cannot encode H\.264/);
  });

  it('writes the file to a sink as it is made, the same bytes a Blob would hold', async () => {
    stubWebCodecs();
    const blobbed = await exportVideo(testSource(20, []));
    const expected = new Uint8Array(await blobbed.blob.arrayBuffer());
    stubWebCodecs();
    // A file in memory that takes writes anywhere, slowly.
    let file = new Uint8Array(0);
    const writes: { at: number; size: number }[] = [];
    let closedAt: number | undefined;
    const result = await exportVideo(testSource(20, []), {
      sink: {
        async write(data, position) {
          await new Promise((resolve) => setTimeout(resolve, 0));
          writes.push({ at: position, size: data.byteLength });
          if (position + data.byteLength > file.byteLength) {
            const grown = new Uint8Array(position + data.byteLength);
            grown.set(file);
            file = grown;
          }
          file.set(data, position);
        },
        close(size) {
          closedAt = size;
        },
      },
    });
    expect('blob' in result).toBe(false);
    expect(result.bytes).toBe(expected.byteLength);
    expect(closedAt).toBe(expected.byteLength);
    expect(file).toEqual(expected);
    // Writes are joined while they follow one another; finishing the file goes back to patch
    // a size inside what was already written.
    let end = 0;
    let patched = false;
    for (const write of writes) {
      if (write.at < end) patched = true;
      end = Math.max(end, write.at + write.size);
    }
    expect(patched).toBe(true);
  });

  it('tells the sink when the export fails', async () => {
    stubWebCodecs();
    const controller = new AbortController();
    const source = testSource(30, []);
    const frame = source.frame.bind(source);
    source.frame = async (index, signal) => {
      if (index === 3) controller.abort(new Error('cancelled'));
      return frame(index, signal);
    };
    let aborted: unknown;
    await expect(
      exportVideo(source, {
        signal: controller.signal,
        sink: {
          write: () => {},
          abort: (reason) => {
            aborted = reason;
          },
        },
      }),
    ).rejects.toThrow('cancelled');
    expect(String(aborted)).toMatch(/cancelled/);
  });

  it('estimates a video by its bitrates', () => {
    // 1080p at 4 bits a pixel and 128 kbit/s of AAC, for a minute.
    const bytes = estimateVideoBytes({
      width: 1920,
      height: 1080,
      seconds: 60,
      quality: 'normal',
    });
    expect(bytes / 1e6).toBeGreaterThan(62);
    expect(bytes / 1e6).toBeLessThan(65);
    expect(
      estimateVideoBytes({
        width: 1920,
        height: 1080,
        seconds: 60,
        quality: 'normal',
        audio: false,
      }),
    ).toBeLessThan(bytes);
  });
});
