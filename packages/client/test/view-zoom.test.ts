import { describe, expect, it } from 'vitest';
import { VIEW_ZOOM_MAX, VIEW_ZOOM_MIN, ViewZoom, zoomedFov } from '../src/navigation/view-zoom';

describe('ViewZoom', () => {
  it('starts the cockpit wide at 0.75x, the chase at 1x and the flyby at 2x', () => {
    const zoom = new ViewZoom();
    expect(zoom.update('car', 'cockpit')).toBe(0.75);
    expect(zoom.update('car', 'chase')).toBe(1);
    expect(zoom.update('car', 'flyby')).toBe(2);
    expect(zoom.zoom).toBe(2);
  });

  it('keeps a zoom per view until the subject changes', () => {
    const zoom = new ViewZoom();
    expect(zoom.update('plane', 'flyby', Math.log(2))).toBeCloseTo(4, 9);
    expect(zoom.update('plane', 'cockpit', Math.log(1.5))).toBeCloseTo(1.125, 9);
    expect(zoom.update('plane', 'flyby')).toBeCloseTo(4, 9);
    // No view (a crash camera, on foot) draws at 1x and keeps what was set.
    expect(zoom.update('plane', undefined, 3)).toBe(1);
    expect(zoom.zoom).toBe(1);
    expect(zoom.update('plane', 'flyby')).toBeCloseTo(4, 9);
    // Another subject, or none, starts again from the defaults.
    expect(zoom.update('other', 'flyby')).toBe(2);
    zoom.update('other', 'cockpit', 1);
    expect(zoom.update(undefined, 'cockpit', 1)).toBe(1);
    expect(zoom.update('other', 'cockpit')).toBe(0.75);
  });

  it('stays between the widest and the narrowest lens', () => {
    const zoom = new ViewZoom();
    expect(zoom.update('car', 'chase', 100)).toBe(VIEW_ZOOM_MAX);
    expect(zoom.update('car', 'chase', -100)).toBe(VIEW_ZOOM_MIN);
    expect(zoom.update('car', 'chase', Number.NaN)).toBe(VIEW_ZOOM_MIN);
  });

  it('narrows the field of view so things look zoom times as large', () => {
    expect(zoomedFov(60, 1)).toBe(60);
    const half = (fov: number) => Math.tan((fov * Math.PI) / 360);
    expect(half(zoomedFov(60, 2))).toBeCloseTo(half(60) / 2, 12);
    expect(zoomedFov(60, 2)).toBeCloseTo(32.204, 3);
    expect(zoomedFov(60, 0.5)).toBeGreaterThan(90);
  });
});
