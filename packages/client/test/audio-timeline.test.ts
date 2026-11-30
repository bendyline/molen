import { describe, expect, it } from 'vitest';
import { createTimelineBackend, renderAudioTimeline } from '../src/audio/timeline';
import type { VoiceCommand } from '../src/audio/types';

const start = (voice: string, ref: string): VoiceCommand => ({
  op: 'start',
  voice,
  sound: voice,
  ref,
  bus: 'sfx',
  gain: 1,
  pitch: 1,
  loop: false,
});

describe('audio timeline backend', () => {
  it('stamps each batch with the time set before it, merging a moment’s batches', () => {
    const timeline = createTimelineBackend();
    expect(timeline.unlocked).toBe(true);
    timeline.setTime(0);
    timeline.apply([start('a', 'clips/a.ogg')]);
    timeline.apply([{ op: 'set', voice: 'a', gain: 0.5 }]);
    timeline.setTime(0.5);
    timeline.apply([]);
    timeline.setTime(1);
    timeline.apply([start('b', 'clips/b.ogg'), { op: 'stop', voice: 'a' }]);
    expect(timeline.batches.map((batch) => batch.time)).toEqual([0, 1]);
    expect(timeline.batches[0]?.commands).toHaveLength(2);
    expect(timeline.refs().sort()).toEqual(['clips/a.ogg', 'clips/b.ogg']);
  });

  it('rewinds when a moment is recorded again', () => {
    const timeline = createTimelineBackend();
    for (const t of [0, 0.1, 0.2, 0.3]) {
      timeline.setTime(t);
      timeline.apply([start(`v${t}`, `clips/${t}.ogg`)]);
    }
    // The frame at 0.2 is drawn again: it and everything after it are recorded afresh.
    timeline.setTime(0.2);
    expect(timeline.batches.map((batch) => batch.time)).toEqual([0, 0.1]);
    timeline.apply([start('again', 'clips/again.ogg')]);
    expect(timeline.batches.map((batch) => batch.time)).toEqual([0, 0.1, 0.2]);
  });

  it('keeps its record after the layer that wrote it is disposed', () => {
    const timeline = createTimelineBackend();
    timeline.apply([start('a', 'clips/a.ogg')]);
    timeline.dispose();
    expect(timeline.batches).toHaveLength(1);
  });

  it('says so where sound cannot be rendered offline', async () => {
    await expect(
      renderAudioTimeline([], {
        duration: 1,
        provider: { load: async () => new ArrayBuffer(0) } as never,
      }),
    ).rejects.toThrow(/OfflineAudioContext/);
  });
});
