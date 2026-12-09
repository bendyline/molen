import {
  createNightUniforms,
  NIGHT_GLOW_STRIDE,
  nightScheduleIndex,
} from '@bendyline/molen-client';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  createModelNightExtras,
  createNightBeamGeometry,
  createNightSurfaceGeometry,
  NIGHT_EFFECT_STRIDE,
  nightEffectKind,
  nightGlowLights,
} from '../../src/client/night-surfaces';
import {
  createNightWindowMaterial,
  NIGHT_PANE_ATTRIBUTE,
  NIGHT_TINT_ATTRIBUTE,
  NIGHT_TINT_GLASS,
  NightWindowLighting,
} from '../../src/client/night-windows';
import { StructureModelLibrary } from '../../src/client/structure-models';
import { MODEL_NIGHT_EFFECTS } from '../../src/kernel/model-night';

const identity = new THREE.Matrix4();
const box = () => new THREE.BoxGeometry(20, 100, 20, 1, 4, 1).translate(0, 50, 0);

function source(geometry: THREE.BufferGeometry, names: string[] = ['wall']) {
  return { geometry, toModel: identity, materialName: (i: number) => names[i] };
}

describe('night surfaces', () => {
  it('codes each effect past the schedule rows, lit all night', () => {
    const always = nightScheduleIndex('always');
    expect(MODEL_NIGHT_EFFECTS.map(nightEffectKind)).toEqual([
      always + NIGHT_EFFECT_STRIDE,
      always + 2 * NIGHT_EFFECT_STRIDE,
      always + 3 * NIGHT_EFFECT_STRIDE,
      always + 4 * NIGHT_EFFECT_STRIDE,
    ]);
    expect(Math.max(...MODEL_NIGHT_EFFECTS.map(nightEffectKind))).toBeLessThan(256);
  });

  it('covers the selected faces only, rising from the base to the top', () => {
    const geometry = box();
    const overlay = createNightSurfaceGeometry(source(geometry), [
      {
        select: {
          box: [
            [-20, 50, -20],
            [20, 101, 20],
          ],
          facing: 'side',
        },
        color: '#ffffff',
        strength: 1,
        rise: [50, 100],
        base: 0.2,
      },
    ]);
    expect(overlay).toBeDefined();
    const position = overlay?.getAttribute('position') as THREE.BufferAttribute;
    const index = overlay?.index as THREE.BufferAttribute;
    // Four sides, the upper two of four rows each, two triangles a row; no roof.
    expect(index.count / 3).toBe(4 * 2 * 2);
    for (let i = 0; i < index.count; i += 3) {
      const ys = [0, 1, 2].map((k) => position.getY(index.getX(i + k)));
      expect(Math.min(...ys)).toBeGreaterThanOrEqual(50 - 1e-6);
    }
    const tint = overlay?.getAttribute('nightTint') as THREE.BufferAttribute;
    const pane = overlay?.getAttribute(NIGHT_PANE_ATTRIBUTE) as THREE.BufferAttribute;
    for (let v = 0; v < position.count; v++) {
      const y = position.getY(v);
      const level = y >= 100 - 1e-6 ? 1 : y <= 50 + 1e-6 ? 0.2 : Number.NaN;
      if (!Number.isNaN(level)) expect(tint.getX(v)).toBeCloseTo(level, 1);
      expect(tint.getW(v)).toBe(1);
      expect(Math.round(pane.getW(v) * 255)).toBe(nightEffectKind('wash'));
      expect(Math.round(pane.getZ(v) * 255)).toBe(255);
    }
  });

  it('selects by material name, by facing and round an axis', () => {
    const geometry = box();
    geometry.clearGroups();
    const count = geometry.index?.count ?? 0;
    geometry.addGroup(0, count / 2, 0);
    geometry.addGroup(count / 2, count / 2, 1);
    const named = createNightSurfaceGeometry(source(geometry, ['glass', 'stone']), [
      { select: { materials: ['stone'] }, color: '#ff0000' },
    ]);
    expect((named?.index?.count ?? 0) / 3).toBe(count / 6);
    const roof = createNightSurfaceGeometry(source(box()), [
      { select: { facing: 'up' }, color: '#00ff00' },
    ]);
    expect((roof?.index?.count ?? 0) / 3).toBe(2);
    const east = createNightSurfaceGeometry(source(box()), [
      { select: { facing: [1, 0] }, color: '#00ff00' },
    ]);
    expect((east?.index?.count ?? 0) / 3).toBe(8);
    const none = createNightSurfaceGeometry(source(box()), [
      {
        select: { around: { center: [0, 0, 0], axis: 'y', radius: [100, 200] } },
        color: '#00ff00',
      },
    ]);
    expect(none).toBeUndefined();
  });

  it('runs chase cells round the axis in whole rings, carrying faces across the seam', () => {
    const ring = new THREE.CylinderGeometry(50, 50, 10, 24, 1, true);
    const overlay = createNightSurfaceGeometry(source(ring), [
      {
        select: { around: { center: [0, 0, 0], axis: 'y', radius: [40, 60] } },
        color: '#ffffff',
        effect: 'chase',
        cell: [4, 5],
      },
    ]);
    const cells = overlay?.getAttribute('nightCell') as THREE.BufferAttribute;
    const index = overlay?.index as THREE.BufferAttribute;
    // 2π·50 m / 4 m ≈ 78.5 cells, rounded to whole multiples of 16: 80.
    let most = 0;
    for (let i = 0; i < index.count; i += 3) {
      const xs = [0, 1, 2].map((k) => cells.getX(index.getX(i + k)));
      // No face spans the ring: the seam's faces are carried a turn on.
      expect(Math.max(...xs) - Math.min(...xs)).toBeLessThan(80 / 2);
      most = Math.max(most, ...xs);
    }
    expect(most).toBeGreaterThan(79);
    expect(most).toBeLessThanOrEqual(80 + 80 / 24 + 1e-6);
  });

  it('fades beams to nothing at the top and packs glows eight floats each', () => {
    const beam = createNightBeamGeometry([{ from: [0, 100, 0], length: 1000, color: '#ffffff' }]);
    const position = beam?.getAttribute('position') as THREE.BufferAttribute;
    const tint = beam?.getAttribute('nightTint') as THREE.BufferAttribute;
    let top = 0;
    for (let v = 0; v < position.count; v++) {
      if (position.getY(v) > 1099) top = Math.max(top, tint.getX(v));
      if (position.getY(v) < 101) expect(tint.getX(v)).toBeGreaterThan(0.5);
    }
    expect(top).toBe(0);
    const lights = nightGlowLights([
      { kind: 'point', at: [1, 2, 3], color: '#ff0000', strength: 2 },
      { kind: 'ring', at: [0, 10, 0], radius: 5, axis: 'z', count: 8, color: '#ffffff' },
      { kind: 'line', at: [0, 0, 0], to: [0, 30, 0], count: 4, color: '#ffffff' },
    ]);
    expect(lights.length).toBe((1 + 8 + 4) * NIGHT_GLOW_STRIDE);
    expect([...lights.slice(0, 3)]).toEqual([1, 2, 3]);
    expect(lights[4]).toBeCloseTo(2);
    // The ring turns about z: every point is 5 m from (0, 10) in X/Y, at z = 0.
    for (let i = 1; i < 9; i++) {
      const at = i * NIGHT_GLOW_STRIDE;
      expect(Math.hypot(lights[at] as number, (lights[at + 1] as number) - 10)).toBeCloseTo(5);
      expect(lights[at + 2]).toBeCloseTo(0);
    }
    expect(lights[12 * NIGHT_GLOW_STRIDE + 1]).toBeCloseTo(30);
  });

  it('builds a placement’s extras from the layers it is given, none without them', () => {
    const night = {
      beams: [{ from: [0, 0, 0] as [number, number, number], color: '#ffffff' }],
      glows: [{ kind: 'point' as const, at: [0, 0, 0] as [number, number, number], color: '#f00' }],
    };
    expect(createModelNightExtras(night, {})).toBeUndefined();
    const windows = new THREE.MeshBasicMaterial();
    const glow = new THREE.MeshBasicMaterial();
    const extras = createModelNightExtras(night, { windows, glow });
    expect(extras?.children.map((c) => c.name)).toEqual(['model-night:beams', 'model-night:glows']);
    extras?.traverse((object) => {
      expect(object.userData.walkIgnore).toBe(true);
      expect(object.userData.shadowCaster).toBe(false);
    });
  });

  it('lights a model by its sheet as the library loads it: window row and surfaces', async () => {
    const night = new NightWindowLighting({ uniforms: createNightUniforms() });
    const glass = new THREE.MeshStandardMaterial({ name: 'glass' });
    glass.userData.molenNightLight = { kind: 'window' };
    const stone = new THREE.MeshStandardMaterial({ name: 'stone' });
    const scene = new THREE.Group();
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(30, 30).translate(0, 15, 0), glass));
    scene.add(new THREE.Mesh(box(), stone));
    const library = new StructureModelLibrary(async () => scene, { nightWindows: night });
    await library.acquire('resort', {
      night: {
        windows: 'late',
        surfaces: [{ select: { materials: ['stone'] }, color: '#ffc24d', effect: 'cycle' }],
      },
    });
    const layers: THREE.Mesh[] = [];
    scene.traverse((object) => {
      if (object.name.startsWith('worldgen:night-')) layers.push(object as THREE.Mesh);
    });
    const windows = layers.find((layer) => layer.name === 'worldgen:night-windows');
    const surfaces = layers.find((layer) => layer.name === 'worldgen:night-surfaces');
    const rowOf = (mesh?: THREE.Mesh) =>
      Math.round((mesh?.geometry.getAttribute(NIGHT_PANE_ATTRIBUTE).getW(0) ?? -1) * 255);
    expect(rowOf(windows)).toBe(nightScheduleIndex('late'));
    expect(rowOf(surfaces)).toBe(nightEffectKind('cycle'));
    expect(surfaces?.material).toBe(night.material);
    expect(windows?.parent?.name).not.toBe('worldgen:night-windows');
    library.release('resort');
    library.dispose();
    night.dispose();
  });

  it('lights glazing the sheet names as windows, and no other unmarked material', () => {
    const night = new NightWindowLighting({ uniforms: createNightUniforms() });
    const scene = new THREE.Group();
    const glazing = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      new THREE.MeshStandardMaterial({ name: 'opaque glazing' }),
    );
    const stone = new THREE.Mesh(box(), new THREE.MeshStandardMaterial({ name: 'stone' }));
    scene.add(glazing, stone);
    night.attachModel(scene, { windows: 'late', glass: ['opaque glazing'] });
    expect(glazing.children.map((c) => c.name)).toEqual(['worldgen:night-windows']);
    expect(stone.children).toHaveLength(0);
    night.dispose();
  });

  it('colours windows through tinted glass, and keeps far facades dim and patchy', () => {
    const night = new NightWindowLighting({ uniforms: createNightUniforms() });
    const glazing = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      new THREE.MeshStandardMaterial({ name: 'opaque glazing' }),
    );
    const scene = new THREE.Group();
    scene.add(glazing);
    night.attachModel(scene, { glass: ['opaque glazing'], glassTint: '#6effa8' });
    const layer = glazing.children[0] as THREE.Mesh;
    const tint = layer.geometry.getAttribute(NIGHT_TINT_ATTRIBUTE);
    // Glass, not a colour of its own: the shader multiplies the whites by it, brightest channel whole.
    expect(Math.round(tint.getW(0) * 255)).toBe(NIGHT_TINT_GLASS);
    expect(tint.getY(0)).toBeCloseTo(1, 2);
    expect(tint.getX(0)).toBeLessThan(tint.getY(0));
    const material = createNightWindowMaterial();
    const shader = {
      uniforms: {},
      vertexShader: '#include <begin_vertex>',
      fragmentShader: '#include <color_fragment>',
    } as unknown as THREE.WebGLProgramParametersWithUniforms;
    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    expect(shader.fragmentShader).toContain('floor(c / 4.0)');
    expect(shader.fragmentShader).toContain('floor(c / 16.0)');
    material.dispose();
    night.dispose();
  });
});
