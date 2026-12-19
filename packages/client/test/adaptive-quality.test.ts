import { describe, expect, it } from 'vitest';
import {
  type AdaptiveQualityChange,
  AdaptiveQualityController,
  type AdaptiveQualitySample,
} from '../src/adaptive-quality';

function run(
  controller: AdaptiveQualityController,
  durationMs: number,
  frameMs = 1000 / 60,
  sample: AdaptiveQualitySample = {},
): AdaptiveQualityChange[] {
  const changes: AdaptiveQualityChange[] = [];
  for (let elapsed = 0; elapsed < durationMs; elapsed += frameMs) {
    const change = controller.sample(frameMs, sample);
    if (change) changes.push(change);
  }
  return changes;
}

describe('AdaptiveQualityController', () => {
  it('reduces detail after sustained slow frames and respects its lower bound', () => {
    const controller = new AdaptiveQualityController({ minLevel: 1, maxLevel: 5, initialLevel: 5 });
    expect(run(controller, 1000, 40)).toEqual([]);
    const changes = run(controller, 20000, 40);
    expect(changes.map((change) => change.level)).toEqual([4, 3, 2, 1]);
    expect(changes.every((change) => change.reason === 'frame-time')).toBe(true);
    expect(controller.getStats().smoothedFrameMs).toBeCloseTo(40);
  });

  it('remains stable around the target and ignores isolated streaming hitches', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 5 });
    const changes: AdaptiveQualityChange[] = [];
    for (let frame = 0; frame < 1800; frame++) {
      const change = controller.sample(frame % 100 === 0 ? 200 : 1000 / 60);
      if (change) changes.push(change);
    }
    expect(changes).toEqual([]);
    expect(controller.getStats().smoothedFrameMs).toBeLessThan(18);
  });

  it('reacts to frequent hitches and genuine sustained very slow rendering', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 3 });
    for (let frame = 0; frame < 200; frame++) {
      controller.sample(frame % 3 === 0 ? 90 : 1000 / 60);
    }
    expect(controller.getStats().level).toBe(0);
    controller.setLevel(3);
    run(controller, 15000, 200);
    expect(controller.getStats().level).toBe(0);
  });

  it('excludes suspension and isolated tab-resume pauses from quality decisions', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 3 });
    run(controller, 800, 40);
    controller.sample(10000, { active: false });
    controller.sample(20000);
    expect(controller.getStats().smoothedFrameMs).toBeUndefined();
    expect(run(controller, 2000)).toEqual([]);
    expect(controller.getStats().level).toBe(3);
  });

  it('does not ignore consecutive extreme frame times forever', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 2 });
    run(controller, 50000, 2000);
    expect(controller.getStats().level).toBe(0);
  });

  it('probes higher detail slowly at display-limited cadence and respects its ceiling', () => {
    const controller = new AdaptiveQualityController({ minLevel: 0, maxLevel: 2, initialLevel: 0 });
    expect(run(controller, 7000)).toEqual([]);
    const changes = run(controller, 25000);
    expect(changes.map((change) => change.level)).toEqual([1, 2]);
    expect(changes.every((change) => change.reason === 'headroom')).toBe(true);
  });

  it('holds promotions during loading, but can still reduce an overloaded scene', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 2 });
    expect(run(controller, 20000, 1000 / 60, { loading: true })).toEqual([]);
    const changes = run(controller, 9000, 50, { loading: true });
    expect(changes.map((change) => change.level)).toEqual([1, 0]);
  });

  it('does not lower detail for loading-bound frames when measured frame work fits', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 3 });
    expect(run(controller, 9000, 50, { loading: true, cpuFrameMs: 4, gpuFrameMs: 2 })).toEqual([]);
    const changes = run(controller, 1500, 50, { loading: true, cpuFrameMs: 20 });
    expect(changes).toEqual([{ previousLevel: 3, level: 2, reason: 'frame-time' }]);
  });

  it('keeps its level while the view settles, then adapts to what the settled view costs', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 3 });
    // Slow frames and render-bound measured work while the view arrives change nothing.
    const arriving = { loading: true, settling: true, cpuFrameMs: 20, gpuFrameMs: 18 };
    expect(run(controller, 20000, 50, arriving)).toEqual([]);
    // Nor do repeated stalls (shader builds, first uploads) inside the minute.
    expect(controller.sample(1500, arriving)).toBeUndefined();
    run(controller, 500, 1000 / 60, arriving);
    expect(controller.sample(1500, arriving)).toBeUndefined();
    // Nor does headroom raise it.
    expect(run(controller, 30000, 1000 / 60, { settling: true })).toEqual([]);
    expect(controller.getStats().level).toBe(3);
    // Once settled, a level the device cannot afford still steps down.
    const changes = run(controller, 6000, 50);
    expect(changes[0]).toEqual({ previousLevel: 3, level: 2, reason: 'frame-time' });
  });

  it('still lowers detail while the view settles when the GPU measurably cannot draw the level', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 3 });
    // A software rasterizer or a weak GPU: arrival work never takes twice the frame on the GPU.
    const changes = run(controller, 6000, 60, { loading: true, settling: true, gpuFrameMs: 45 });
    expect(changes[0]).toEqual({ previousLevel: 3, level: 2, reason: 'frame-time' });
  });

  it('still lowers detail for memory pressure while the view settles', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 3 });
    const changes = run(controller, 3000, 1000 / 60, { settling: true, memoryPressure: 1.3 });
    expect(changes[0]).toEqual({ previousLevel: 3, level: 2, reason: 'memory-pressure' });
  });

  it('recovers during continuous flight streaming only with sustained CPU and GPU headroom', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 0, maxLevel: 2 });
    // Streaming never becomes idle while flying. CPU submission alone cannot prove GPU margin.
    expect(run(controller, 20000, 1000 / 60, { loading: true, cpuFrameMs: 5 })).toEqual([]);
    expect(run(controller, 20000, 1000 / 60, { loading: true, gpuFrameMs: 5 })).toEqual([]);
    expect(
      run(controller, 20000, 1000 / 60, { loading: true, cpuFrameMs: 5, gpuFrameMs: 16 }),
    ).toEqual([]);
    const samples = { loading: true, cpuFrameMs: 5, gpuFrameMs: 6 };
    expect(run(controller, 7000, 1000 / 60, samples)).toEqual([]);
    expect(run(controller, 16000, 1000 / 60, samples).map((change) => change.level)).toEqual([
      1, 2,
    ]);
  });

  it('requires spare measured CPU/GPU time before increasing detail', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 1, maxLevel: 2 });
    expect(run(controller, 15000, 1000 / 60, { cpuFrameMs: 16 })).toEqual([]);
    expect(run(controller, 15000, 1000 / 60, { cpuFrameMs: 4, gpuFrameMs: 16 })).toEqual([]);
    expect(run(controller, 15000, 1000 / 60, { cpuFrameMs: 4, gpuFrameMs: 6 })).toEqual([
      { previousLevel: 1, level: 2, reason: 'headroom' },
    ]);
  });

  it('does not dilute sparse asynchronous GPU timings with CPU-only frames', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 1, maxLevel: 2 });
    const changes: AdaptiveQualityChange[] = [];
    for (let frame = 0; frame < 1200; frame++) {
      const change = controller.sample(1000 / 60, {
        cpuFrameMs: 3,
        gpuFrameMs: frame % 4 === 0 ? 16 : undefined,
      });
      if (change) changes.push(change);
    }
    expect(changes).toEqual([]);
    expect(controller.getStats().level).toBe(1);
  });
  it('lowers quality for memory pressure independently of frame rate and blocks early recovery', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 3, cooldownMs: 10000 });
    const changes = run(controller, 4500, 1000 / 60, { memoryPressure: 1.2 });
    expect(changes.map((change) => change.level)).toEqual([2, 1, 0]);
    expect(changes.every((change) => change.reason === 'memory-pressure')).toBe(true);
    expect(run(controller, 20000, 1000 / 60, { memoryPressure: 0.9 })).toEqual([]);
    expect(run(controller, 12000, 1000 / 60, { memoryPressure: 0.5 })).toHaveLength(1);
  });

  it('lets a memory step load its replacements before stepping again', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 3 });
    const pressured = { memoryPressure: 1.2, loading: true };
    expect(run(controller, 9000, 1000 / 60, pressured).map((change) => change.level)).toEqual([2]);
    // Still over budget after the recovery delay: the next step is taken.
    expect(run(controller, 4000, 1000 / 60, pressured).map((change) => change.level)).toEqual([1]);
    // Settled but still over budget: step immediately.
    expect(run(controller, 2500, 1000 / 60, { memoryPressure: 1.2 })).toEqual([
      { previousLevel: 1, level: 0, reason: 'memory-pressure' },
    ]);
  });

  it('backs off failed upgrades instead of repeatedly bouncing between neighboring levels', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 1, maxLevel: 2 });
    run(controller, 11000);
    expect(controller.getStats().level).toBe(2);
    run(controller, 2200, 40);
    expect(controller.getStats().level).toBe(1);
    expect(controller.getStats().recoveryDelayMs).toBe(20000);
    expect(run(controller, 14000)).toEqual([]);
    expect(run(controller, 9000)).toEqual([{ previousLevel: 1, level: 2, reason: 'headroom' }]);
  });

  it('clears stale samples when switching modes and clamps newly changed bounds', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 3 });
    run(controller, 1000, 100);
    controller.setLevel(3);
    expect(run(controller, 2000)).toEqual([]);
    expect(controller.setBounds(0, 1)).toEqual({ previousLevel: 3, level: 1, reason: 'manual' });
    expect(controller.setLevel(99)).toBeUndefined();
    expect(controller.setBounds(2, 4)).toEqual({ previousLevel: 1, level: 2, reason: 'manual' });
    expect(controller.getStats().smoothedFrameMs).toBeUndefined();
  });

  it('supports other target frame rates without changing the simulation rate', () => {
    const controller = new AdaptiveQualityController({ targetFrameMs: 1000 / 30, initialLevel: 5 });
    expect(run(controller, 10000, 1000 / 30)).toEqual([]);
    expect(run(controller, 3000, 60).some((change) => change.reason === 'frame-time')).toBe(true);
  });

  it('rejects invalid settings and safely ignores invalid measurements', () => {
    expect(() => new AdaptiveQualityController({ minLevel: 2, maxLevel: 1 })).toThrow(RangeError);
    expect(() => new AdaptiveQualityController({ maxLevel: 1.5 })).toThrow(RangeError);
    expect(() => new AdaptiveQualityController({ targetFrameMs: 0 })).toThrow(RangeError);
    const controller = new AdaptiveQualityController();
    for (const frameMs of [Number.NaN, Number.POSITIVE_INFINITY, 0, -1]) {
      expect(controller.sample(frameMs)).toBeUndefined();
    }
    expect(controller.getStats().samples).toBe(0);
    expect(() => controller.setLevel(Number.NaN)).toThrow(RangeError);
    expect(() => controller.setBounds(4, 2)).toThrow(RangeError);
  });

  it('lowers detail on a second long stall within a minute, and not on the first', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 3 });
    run(controller, 3000);
    expect(controller.sample(1500)).toBeUndefined();
    run(controller, 3000);
    expect(controller.sample(1500)).toEqual({ previousLevel: 3, level: 2, reason: 'frame-time' });
    // The step starts the count again: one more stall is a first one.
    run(controller, 3000);
    expect(controller.sample(1500)).toBeUndefined();
    expect(controller.getStats().level).toBe(2);
  });

  it('forgets a stall after a minute of rendering, and can ignore repeats altogether', () => {
    const spaced = new AdaptiveQualityController({ initialLevel: 3, maxLevel: 3 });
    expect(spaced.sample(1500)).toBeUndefined();
    run(spaced, 61000);
    expect(spaced.sample(1500)).toBeUndefined();
    const tolerant = new AdaptiveQualityController({ initialLevel: 3, pauseRepeatMs: 0 });
    expect(tolerant.sample(1500)).toBeUndefined();
    run(tolerant, 1000);
    expect(tolerant.sample(1500)).toBeUndefined();
  });

  it('holds upgrades while streaming is strained and steps down once it is sustained', () => {
    const controller = new AdaptiveQualityController({ initialLevel: 2, strainDelayMs: 4000 });
    expect(run(controller, 3500, 1000 / 60, { strained: true })).toEqual([]);
    expect(run(controller, 2000, 1000 / 60, { strained: true })).toEqual([
      { previousLevel: 2, level: 1, reason: 'streaming' },
    ]);
    // Strain that clears starts the count again and lets recovery proceed.
    const recovering = new AdaptiveQualityController({ initialLevel: 2 });
    expect(run(recovering, 9000, 1000 / 60, { strained: true })).toEqual([]);
    expect(run(recovering, 11000).map((change) => change.level)).toEqual([3]);
  });

  it('requires the configured share of frame work before stepping up', () => {
    const strict = new AdaptiveQualityController({ initialLevel: 2, upgradeWorkFraction: 0.6 });
    expect(run(strict, 30000, 1000 / 60, { cpuFrameMs: 12 })).toEqual([]);
    expect(run(strict, 11000, 1000 / 60, { cpuFrameMs: 8 }).map((change) => change.level)).toEqual([
      3,
    ]);
    const lenient = new AdaptiveQualityController({ initialLevel: 2 });
    expect(
      run(lenient, 11000, 1000 / 60, { cpuFrameMs: 12 }).map((change) => change.level),
    ).toEqual([3]);
  });

  it('predicts a dearer level from measured work instead of probing it', () => {
    const upgradeCost = { cpu: 1.5, gpu: 2 };
    const predicting = () => new AdaptiveQualityController({ initialLevel: 3, maxLevel: 4 });
    const levels = (sample: AdaptiveQualitySample) =>
      run(predicting(), 14000, 1000 / 60, { upgradeCost, ...sample }).map((change) => change.level);
    // Each kind of work is held to its own multiple: 15 ms of a 16.7 ms frame at most.
    expect(levels({ cpuFrameMs: 8, gpuFrameMs: 6 })).toEqual([4]);
    expect(levels({ cpuFrameMs: 8, gpuFrameMs: 9 })).toEqual([]);
    expect(levels({ cpuFrameMs: 12, gpuFrameMs: 3 })).toEqual([]);
    // Without both measurements there is nothing to predict from, however steady the frames are.
    expect(levels({})).toEqual([]);
    expect(levels({ cpuFrameMs: 2 })).toEqual([]);
    expect(levels({ gpuFrameMs: 2 })).toEqual([]);
    // A level whose cost is not predicted is still probed.
    expect(run(predicting(), 14000).map((change) => change.level)).toEqual([4]);
  });
});
