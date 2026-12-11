import type { LiveryData } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { expect, it, vi } from 'vitest';
import { AssetCache } from '../src/assets';
import { applyLivery, liveryGraphicTexture } from '../src/livery';
import { WalkCollision } from '../src/navigation/walk-collision';
import { SceneMirror } from '../src/sync';
import { ThreeSceneBackend } from '../src/three/backend';

const graphic = {
  label: 'bar',
  shapes: [
    {
      color: '#eeeadd',
      points: [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ] as [number, number][],
    },
  ],
};
const data: LiveryData = {
  selected: 'red',
  slots: { body: { materials: ['paint'] } },
  anchors: {
    side: {
      slot: 'body',
      position: [1, 0.5, 0.5],
      size: [0.5, 0.5, 0.1],
      rotation: [0, Math.PI / 2, 0],
    },
  },
  variants: [
    {
      id: 'red',
      label: 'Red',
      paints: { body: { color: '#bb4433' } },
      markings: [{ anchor: 'side', graphic }],
      provenance: { kind: 'original', note: 'Test', references: [] },
    },
    {
      id: 'camo',
      label: 'Camo',
      paints: {
        body: {
          color: '#ffffff',
          camouflage: { colors: ['#556644', '#aa9977'], scale: 1, seed: 19 },
        },
      },
      provenance: { kind: 'original', note: 'Test', references: [] },
    },
    {
      id: 'authored',
      label: 'Authored',
      paints: {},
      provenance: { kind: 'original', note: 'Test', references: [] },
    },
  ],
};
function fixture() {
  const root = new THREE.Group(),
    door = new THREE.Group();
  door.name = 'door';
  const material = new THREE.MeshStandardMaterial({ color: '#909090' });
  material.name = 'paint';
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), material);
  mesh.name = 'body';
  door.add(mesh);
  root.add(door);
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ color: '#556677' }),
  );
  glass.position.y = 2;
  root.add(glass);
  return { root, door, mesh, glass, material };
}
it('keeps named paint slots on panels moved into separate animation hinges', () => {
  const { root, mesh, material } = fixture();
  const hinge = new THREE.Group();
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material);
  panel.userData.liverySourceNodes = ['body'];
  hinge.add(panel);
  root.add(hinge);
  const appearance = applyLivery(root, {
    ...data,
    slots: { body: { materials: ['paint'], node: 'body' } },
  });
  expect(appearance.warnings).toEqual([]);
  expect((panel.material as THREE.MeshStandardMaterial).color.getHexString()).toBe('bb4433');
  expect((mesh.material as THREE.MeshStandardMaterial).color.getHexString()).toBe('bb4433');
  appearance.dispose();
  expect(panel.material).toBe(material);
});

it('isolates paint and decals, excludes glass, follows moving parts and restores resources', () => {
  const { root, door, mesh, glass, material } = fixture();
  const sibling = root.clone(true),
    originalGeometry = mesh.geometry;
  const appearance = applyLivery(root, data);
  expect(appearance.warnings).toEqual([]);
  expect(mesh.material).not.toBe(material);
  expect((mesh.material as THREE.MeshStandardMaterial).color.getHexString()).toBe('bb4433');
  expect((sibling.getObjectByName('body') as THREE.Mesh).material).toBe(material);
  expect(glass.children).toHaveLength(0);
  const decal = mesh.children[0] as THREE.Mesh;
  const local = Array.from(decal.geometry.getAttribute('position').array);
  const texture = (decal.material as THREE.MeshStandardMaterial).map as THREE.DataTexture;
  const dispose = vi.spyOn(texture, 'dispose'),
    geometryDispose = vi.spyOn(decal.geometry, 'dispose');
  door.rotation.y = 1;
  appearance.dispose();
  appearance.dispose();
  expect(dispose).toHaveBeenCalledTimes(1);
  expect(geometryDispose).toHaveBeenCalledTimes(1);
  expect(mesh.material).toBe(material);
  expect(mesh.geometry).toBe(originalGeometry);
  expect(mesh.children).toHaveLength(0);
  const next = applyLivery(root, data);
  expect(
    Array.from((mesh.children[0] as THREE.Mesh).geometry.getAttribute('position').array),
  ).toEqual(local);
  next.dispose();
});
it('stands markings 2 mm off the skin, where no depth mode can tie them with it', () => {
  // Under a logarithmic depth buffer polygon offset does nothing, and a marking flush with the skin
  // fought it in speckles; it stands off along the surface normals instead.
  const { root, mesh } = fixture();
  const appearance = applyLivery(root, data);
  const position = (mesh.children[0] as THREE.Mesh).geometry.getAttribute('position');
  expect(position.count).toBeGreaterThan(0);
  for (let i = 0; i < position.count; i++) expect(position.getX(i)).toBeCloseTo(1.002, 6);
  appearance.dispose();
});

it('keeps markings out of collision, so a vehicle never strikes its own paint', () => {
  const { root, mesh } = fixture();
  // Hosts flag a model's meshes as vehicle geometry before they apply its livery.
  root.traverse((object) => {
    object.userData.vehicleGeometry = true;
  });
  const appearance = applyLivery(root, data);
  expect(mesh.children[0]?.name).toBe('livery:markings');
  const sideways = new THREE.Ray(new THREE.Vector3(3, 0, 0), new THREE.Vector3(-1, 0, 0));
  // An aircraft's or car's own obstacle scan skips vehicles: nothing of this one may remain.
  const own = new WalkCollision({ ignoreVehicles: true });
  own.update(root, 0, 0);
  expect(own.octree.rayIntersect(sideways)).toBeFalsy();
  // A walker still meets the hull under the paint.
  const walker = new WalkCollision();
  walker.update(root, 0, 0);
  expect(walker.octree.rayIntersect(sideways)?.distance).toBeCloseTo(2, 5);
  appearance.dispose();
});
it('projects camouflage on a private UV channel, preserves source UVs and is reproducible', () => {
  const { root, mesh } = fixture(),
    original = mesh.geometry;
  const a = applyLivery(root, { ...data, selected: 'camo' });
  expect(mesh.geometry).not.toBe(original);
  expect(mesh.geometry.getAttribute('uv3')).toBeDefined();
  const tex = (mesh.material as THREE.MeshStandardMaterial).map as THREE.DataTexture;
  expect(tex.channel).toBe(3);
  const bytes = Array.from(tex.image.data);
  a.dispose();
  expect(mesh.geometry).toBe(original);
  const b = applyLivery(root, { ...data, selected: 'camo' });
  expect(
    Array.from(((mesh.material as THREE.MeshStandardMaterial).map as THREE.DataTexture).image.data),
  ).toEqual(bytes);
  b.dispose();
  expect(liveryGraphicTexture(graphic).image.data.slice(0, 4)).toEqual(
    new Uint8Array([238, 234, 221, 255]),
  );
});
it('reports stale material/anchor bindings rather than silently accepting a model revision', () => {
  const { root } = fixture();
  const visual = applyLivery(root, { ...data, slots: { body: { materials: ['renamed-paint'] } } });
  expect(visual.warnings.join(' ')).toContain('no matching surface');
  visual.dispose();
});

it('preserves vertex trim masks when the body and tires share a paint material', () => {
  const { root, mesh, material } = fixture();
  const colors = new Float32Array(mesh.geometry.getAttribute('position').count * 3).fill(0.04);
  mesh.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  material.vertexColors = true;
  const visual = applyLivery(root, data);
  expect((mesh.material as THREE.MeshStandardMaterial).vertexColors).toBe(true);
  expect(mesh.geometry.getAttribute('color').array).toBe(colors);
  visual.dispose();
});

it('chooses a free camouflage UV channel without disturbing a model normal map', () => {
  const { root, mesh, material } = fixture();
  material.normalMap = new THREE.Texture();
  material.normalMap.channel = 3;
  mesh.geometry.setAttribute('uv3', mesh.geometry.getAttribute('uv').clone());
  const original = mesh.geometry.toNonIndexed();
  const visual = applyLivery(root, { ...data, selected: 'camo' });
  expect((mesh.material as THREE.MeshStandardMaterial).map?.channel).toBe(2);
  expect((mesh.material as THREE.MeshStandardMaterial).normalMap).toBe(material.normalMap);
  expect(mesh.geometry.getAttribute('uv3').array).toEqual(original.getAttribute('uv3').array);
  visual.dispose();
  original.dispose();
  material.normalMap.dispose();
});

it('projects onto inward-wound two-sided shells without painting the opposite wall', () => {
  const { root, mesh, material } = fixture();
  const geometry = mesh.geometry.toNonIndexed();
  const normals = geometry.getAttribute('normal');
  for (let i = 0; i < normals.count; i++)
    normals.setXYZ(i, -normals.getX(i), -normals.getY(i), -normals.getZ(i));
  mesh.geometry = geometry;
  material.side = THREE.DoubleSide;
  const visual = applyLivery(root, data);
  expect(visual.warnings).toEqual([]);
  const decal = mesh.children[0] as THREE.Mesh;
  const p = decal.geometry.getAttribute('position');
  for (let i = 0; i < p.count; i++) expect(p.getX(i)).toBeCloseTo(1);
  visual.dispose();
});
it('reconciles latest selection during loading, changes without a reload and restores on removal', async () => {
  const { root } = fixture();
  let finish: (gltf: unknown) => void = () => {};
  const load = vi.fn(async () => new ArrayBuffer(1));
  const cache = new AssetCache({ load, loadText: async () => '' }, {
    parse: (_b: ArrayBuffer, _p: string, done: (gltf: unknown) => void) => {
      finish = done;
    },
  } as never);
  const scene = new THREE.Scene(),
    backend = new ThreeSceneBackend(scene, cache),
    sync = new SceneMirror();
  sync.applyKeyframe({
    format: 'molen/keyframe@1',
    tick: 0,
    entities: { a: { renderable: { kind: 'gltf', ref: 'car' }, livery: data } },
  } as never);
  sync.reconcile(backend);
  await Promise.resolve();
  backend.setLivery('a', { ...data, selected: 'camo' });
  finish({ scene: root, animations: [] });
  await cache.whenIdle();
  const mesh = scene.getObjectByName('body') as THREE.Mesh;
  expect((mesh.material as THREE.MeshStandardMaterial).map).not.toBeNull();
  backend.setLivery('a', { ...data, selected: 'red' });
  expect(mesh.children).toHaveLength(1);
  expect(load).toHaveBeenCalledTimes(1);
  backend.setLivery('a', undefined);
  expect(mesh.children).toHaveLength(0);
  expect((mesh.material as THREE.MeshStandardMaterial).color.getHexString()).toBe('909090');
  backend.destroy('a');
  cache.dispose();
});

it('rasterizes holes even-odd and anti-aliases shape edges', () => {
  const ring = (a: number, b: number): [number, number][] => [
    [a, a],
    [b, a],
    [b, b],
    [a, b],
  ];
  const texture = liveryGraphicTexture(
    { shapes: [{ color: '#ff0000', points: ring(0.1, 0.9), holes: [ring(0.4, 0.6)] }] },
    64,
  );
  const alpha = (x: number, y: number): number =>
    texture.image.data[(y * 64 + x) * 4 + 3] as number;
  expect(alpha(16, 16)).toBe(255);
  expect(alpha(32, 32)).toBe(0); // inside the hole
  // 0.1 * 64 = 6.4: the edge column is 60% covered, not all or nothing.
  expect(alpha(6, 32)).toBeGreaterThan(120);
  expect(alpha(6, 32)).toBeLessThan(170);
  texture.dispose();
});

it('bleeds edge colors three texels into the transparent surround, pass by pass', () => {
  // The straightforward form: each pass reads a copy taken when the pass began.
  const reference = (bytes: Uint8Array, width: number, height: number): void => {
    for (let pass = 0; pass < 3; pass++) {
      const source = bytes.slice();
      const filled = (o: number): boolean =>
        (source[o + 3] as number) > 0 || (source[o] as number) > 0;
      for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++) {
          const o = (y * width + x) * 4;
          if (filled(o)) continue;
          const sum = [0, 0, 0];
          let n = 0;
          for (const [dx, dy] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ] as const) {
            const nx = x + dx,
              ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
            const q = (ny * width + nx) * 4;
            if (!filled(q)) continue;
            for (let c = 0; c < 3; c++) sum[c] = (sum[c] as number) + (source[q + c] as number);
            n++;
          }
          if (!n) continue;
          bytes[o] = Math.max(1, Math.round((sum[0] as number) / n));
          bytes[o + 1] = Math.round((sum[1] as number) / n);
          bytes[o + 2] = Math.round((sum[2] as number) / n);
        }
    }
  };
  const size = 48;
  const box = (x0: number, y0: number, x1: number, y1: number): [number, number][] => [
    [x0 / size, y0 / size],
    [x1 / size, y0 / size],
    [x1 / size, y1 / size],
    [x0 / size, y1 / size],
  ];
  // Two colors a few texels apart, a hole, a shape against the border, and edges off the texel
  // grid. Edges run along the axes so that every texel the art touches keeps some alpha: the
  // check below takes alpha 0 to mean "not painted".
  const texture = liveryGraphicTexture(
    {
      shapes: [
        { color: '#2040c0', points: box(5.4, 6.25, 30.6, 40.5), holes: [box(14, 16, 20, 24)] },
        { color: '#e0a010', points: box(33, 0, 48, 12.5) },
      ],
    },
    size,
  );
  const painted = texture.image.data as Uint8Array;
  // What was painted before the bleed: only artwork has alpha, the bleed leaves alpha at 0.
  const expected = painted.slice();
  for (let o = 0; o < expected.length; o += 4)
    if (expected[o + 3] === 0) expected.fill(0, o, o + 4);
  let bled = 0;
  for (let o = 0; o < painted.length; o += 4)
    if (painted[o + 3] === 0 && (painted[o] as number) > 0) bled++;
  expect(bled).toBeGreaterThan(200);
  reference(expected, size, size);
  expect(Array.from(painted)).toEqual(Array.from(expected));
  texture.dispose();
});

it('takes a marking surface from an indexed, quantized mesh by its material groups', () => {
  // As glTF mesh quantization stores it: normalized 16-bit positions and 8-bit normals, drawn
  // through an index, with one material per box face.
  const box = new THREE.BoxGeometry(2, 2, 2);
  const position = box.getAttribute('position'),
    normal = box.getAttribute('normal');
  const quantized = new THREE.BufferGeometry();
  quantized.setAttribute(
    'position',
    new THREE.BufferAttribute(
      Int16Array.from(position.array, (value) => Math.round(value * 32767)),
      3,
      true,
    ),
  );
  quantized.setAttribute(
    'normal',
    new THREE.BufferAttribute(
      Int8Array.from(normal.array, (value) => Math.round(value * 127)),
      3,
      true,
    ),
  );
  quantized.setIndex(box.index);
  for (const group of box.groups) quantized.addGroup(group.start, group.count, group.materialIndex);
  const paint = new THREE.MeshStandardMaterial({ color: '#909090' }),
    other = new THREE.MeshStandardMaterial({ color: '#404040' });
  paint.name = 'paint';
  other.name = 'other';
  // Box faces in group order: +x, -x, +y, -y, +z, -z. Only +x and +y are paint.
  const mesh = new THREE.Mesh(quantized, [paint, other, paint, other, other, other]);
  const root = new THREE.Group().add(mesh);
  const visual = applyLivery(root, {
    ...data,
    // The slot's bounds are the two painted faces: x and y reach 1, z spans the box.
    anchors: {
      side: {
        slot: 'body',
        position: [1, 0.5, 0.5],
        size: [0.5, 0.5, 0.1],
        rotation: [0, Math.PI / 2, 0],
      },
    },
  });
  expect(visual.warnings).toEqual([]);
  const decal = mesh.children[0] as THREE.Mesh;
  const p = decal.geometry.getAttribute('position');
  expect(p.count).toBeGreaterThan(0);
  // Every vertex of the marking lies on the +x face, lifted 2 mm off it.
  for (let i = 0; i < p.count; i++) expect(p.getX(i)).toBeCloseTo(1.002, 3);
  expect(mesh.geometry).toBe(quantized);
  visual.dispose();
  expect(mesh.children).toHaveLength(0);
});

it('paints zones over a slot with exact plane splits and restores the authored geometry', () => {
  const { root, mesh, material } = fixture();
  const original = mesh.geometry;
  const zoned: LiveryData = {
    ...data,
    selected: 'two-tone',
    variants: [
      {
        id: 'two-tone',
        label: 'Two tone',
        // The lower 40% of the box gray, a 10% stripe above it blue.
        paints: {
          body: {
            color: '#eeeeee',
            zones: [
              { color: '#777777', planes: [{ normal: [0, -1, 0], offset: -0.4 }] },
              {
                color: '#2244aa',
                planes: [
                  { normal: [0, 1, 0], offset: 0.4 },
                  { normal: [0, -1, 0], offset: -0.5 },
                ],
              },
            ],
          },
        },
        provenance: { kind: 'original', note: 'Test', references: [] },
      },
    ],
  };
  const visual = applyLivery(root, zoned);
  expect(visual.warnings).toEqual([]);
  const materials = mesh.material as THREE.MeshStandardMaterial[];
  expect(materials.map((m) => m.color.getHexString()).sort()).toEqual([
    '2244aa',
    '777777',
    'eeeeee',
  ]);
  const p = mesh.geometry.getAttribute('position');
  for (const group of mesh.geometry.groups) {
    const ys: number[] = [];
    for (let i = group.start; i < group.start + group.count; i++) ys.push(p.getY(i));
    // Box spans y -1..1: gray below -0.2, blue in -0.2..0, white above 0.
    const [lo, hi] = [Math.min(...ys), Math.max(...ys)];
    const color = materials[group.materialIndex ?? 0]?.color.getHexString();
    if (color === '777777') expect(hi).toBeLessThanOrEqual(-0.2 + 1e-6);
    if (color === '2244aa')
      expect([lo, hi]).toEqual([expect.closeTo(-0.2, 5), expect.closeTo(0, 5)]);
    if (color === 'eeeeee') expect(lo).toBeGreaterThanOrEqual(-1e-6);
  }
  visual.dispose();
  expect(mesh.geometry).toBe(original);
  expect(mesh.material).toBe(material);
});

/** Each material's triangle area in a non-indexed geometry, by the material's color. */
function areaByColor(mesh: THREE.Mesh): Map<string, number> {
  const p = mesh.geometry.getAttribute('position'),
    materials = mesh.material as THREE.MeshStandardMaterial[];
  const a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    c = new THREE.Vector3();
  const areas = new Map<string, number>();
  for (const group of mesh.geometry.groups) {
    const color = materials[group.materialIndex ?? 0]?.color.getHexString() ?? '';
    for (let i = group.start; i < group.start + group.count; i += 3) {
      a.fromBufferAttribute(p, i);
      b.fromBufferAttribute(p, i + 1);
      c.fromBufferAttribute(p, i + 2);
      const area = b.sub(a).cross(c.sub(a)).length() / 2;
      areas.set(color, (areas.get(color) ?? 0) + area);
    }
  }
  return areas;
}

it('splits a triangle by the zone planes that cross it, whichever others leave it whole', () => {
  // A unit square in nine cells: x >= 0.3 is dark gray, and x <= 0.7 with y >= 0.45 is lighter
  // gray over it. Some cells no plane crosses, some one plane, some several.
  const paint = new THREE.MeshStandardMaterial({ color: '#909090' });
  paint.name = 'paint';
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 3, 3).translate(0.5, 0.5, 0), paint);
  const root = new THREE.Group().add(mesh);
  const visual = applyLivery(root, {
    ...data,
    selected: 'zones',
    variants: [
      {
        id: 'zones',
        label: 'Zones',
        paints: {
          body: {
            color: '#eeeeee',
            zones: [
              { color: '#111111', planes: [{ normal: [1, 0, 0], offset: 0.3 }] },
              {
                color: '#222222',
                planes: [
                  { normal: [-1, 0, 0], offset: -0.7 },
                  { normal: [0, 1, 0], offset: 0.45 },
                ],
              },
            ],
          },
        },
        provenance: { kind: 'original', note: 'Test', references: [] },
      },
    ],
  });
  expect(visual.warnings).toEqual([]);
  const areas = areaByColor(mesh);
  // Positions are stored at 32 bits.
  expect(areas.get('eeeeee')).toBeCloseTo(0.3 * 0.45, 6);
  expect(areas.get('111111')).toBeCloseTo(0.7 - 0.4 * 0.55, 6);
  expect(areas.get('222222')).toBeCloseTo(0.7 * 0.55, 6);
  visual.dispose();
});

it('projects a marking from just the triangles its box reaches, cutting those across its edge', () => {
  // Two finely divided panels facing +x: one partly under the projector, one 30 m aft of it.
  const paint = new THREE.MeshStandardMaterial({ color: '#909090' });
  paint.name = 'paint';
  const panel = (): THREE.BufferGeometry =>
    new THREE.PlaneGeometry(4, 2, 40, 20).rotateY(Math.PI / 2).toNonIndexed();
  const near = new THREE.Mesh(panel(), paint),
    far = new THREE.Mesh(panel().translate(0, 0, -30), paint);
  const root = new THREE.Group().add(near, far);
  // The slot spans z -32..2 (34 m) and y -1..1, so the projector is 3.4 m square around
  // z 0.98: its edge crosses the near panel at z -0.72.
  const visual = applyLivery(root, {
    ...data,
    anchors: {
      side: {
        slot: 'body',
        position: [0.5, 0.5, 0.97],
        size: [0.1, 0.1, 0.1],
        rotation: [0, Math.PI / 2, 0],
      },
    },
  });
  expect(visual.warnings).toEqual([]);
  expect(far.children).toHaveLength(0);
  const decal = near.children[0] as THREE.Mesh;
  const p = decal.geometry.getAttribute('position');
  const a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    c = new THREE.Vector3();
  let area = 0,
    lowest = Infinity;
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i);
    b.fromBufferAttribute(p, i + 1);
    c.fromBufferAttribute(p, i + 2);
    lowest = Math.min(lowest, a.z, b.z, c.z);
    area += b.sub(a).cross(c.sub(a)).length() / 2;
  }
  // The panel's whole height from the projector's edge to the panel's own: 2.72 m by 2 m.
  expect(lowest).toBeCloseTo(-0.72, 4);
  expect(area).toBeCloseTo(2.72 * 2, 4);
  visual.dispose();
});

it('shares one marking atlas among instances, flips shared art and frees it with the last user', () => {
  const shared: LiveryData = {
    ...data,
    graphics: { bar: graphic },
    variants: [
      {
        ...(data.variants[0] as LiveryData['variants'][number]),
        markings: [
          { anchor: 'side', graphic: 'bar' },
          { anchor: 'side', graphic: 'bar', flip: true },
        ],
      },
    ],
  };
  const a = fixture(),
    b = fixture();
  const first = applyLivery(a.root, shared),
    second = applyLivery(b.root, shared);
  expect(first.warnings).toEqual([]);
  // Both markings on one mesh merge into one decal draw.
  expect(a.mesh.children).toHaveLength(1);
  const material = (a.mesh.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
  expect((b.mesh.children[0] as THREE.Mesh).material).toBe(material);
  const uv = (a.mesh.children[0] as THREE.Mesh).geometry.getAttribute('uv');
  const half = uv.count / 2;
  // The flipped copy mirrors u within the same atlas rectangle: u + u' is the same everywhere.
  const sum = uv.getX(0) + uv.getX(half);
  for (let i = 0; i < half; i++) expect(uv.getX(i) + uv.getX(i + half)).toBeCloseTo(sum, 6);
  for (let i = 0; i < half; i++) expect(uv.getY(i)).toBeCloseTo(uv.getY(i + half), 6);
  const dispose = vi.spyOn(material.map as THREE.Texture, 'dispose');
  first.dispose();
  expect(dispose).not.toHaveBeenCalled();
  second.dispose();
  expect(dispose).toHaveBeenCalledTimes(1);
});

it('draws every camouflage style deterministically with each color represented', () => {
  for (const style of ['blotch', 'splinter', 'digital'] as const) {
    const { root, mesh } = fixture();
    const recipe: LiveryData = {
      ...data,
      selected: 'camo',
      variants: [
        {
          id: 'camo',
          label: 'Camo',
          paints: {
            body: {
              color: '#ffffff',
              camouflage: { colors: ['#556644', '#aa9977', '#332211'], scale: 1, seed: 7, style },
            },
          },
          provenance: { kind: 'original', note: 'Test', references: [] },
        },
      ],
    };
    const visual = applyLivery(root, recipe);
    const bytes = ((mesh.material as THREE.MeshStandardMaterial).map as THREE.DataTexture).image
      .data as Uint8Array;
    const seen = new Set<string>();
    for (let i = 0; i < bytes.length; i += 4)
      seen.add(`${bytes[i]},${bytes[i + 1]},${bytes[i + 2]}`);
    expect(seen.size, style).toBe(3);
    visual.dispose();
  }
});

it("projects a host's role markings over the selected variant, on its own anchors' places", () => {
  const { root, mesh } = fixture();
  const withRoles: LiveryData = {
    ...data,
    selected: 'authored',
    anchors: {
      ...data.anchors,
      other: {
        slot: 'body',
        position: [0, 0.5, 0.5],
        size: [0.5, 0.25, 0.1],
        rotation: [0, -Math.PI / 2, 0],
      },
    },
    roles: { title: [{ anchors: ['side', 'other'] }] },
    markings: [{ role: 'title', graphic: { ...graphic, aspect: 2 } }],
  };
  const appearance = applyLivery(root, withRoles);
  expect(appearance.warnings).toEqual([]);
  // The authored variant has no markings of its own: the two decals are the host's.
  const decal = mesh.children[0] as THREE.Mesh;
  expect(decal).toBeDefined();
  const positions = decal.geometry.getAttribute('position');
  let minX = Infinity,
    maxX = -Infinity;
  for (let i = 0; i < positions.count; i++) {
    minX = Math.min(minX, positions.getX(i));
    maxX = Math.max(maxX, positions.getX(i));
  }
  // On both sides of the box.
  expect(minX).toBeLessThan(-0.9);
  expect(maxX).toBeGreaterThan(0.9);
  appearance.dispose();
  expect(mesh.children).toHaveLength(0);
  // Without markings the same variant draws no decal.
  const plain = applyLivery(root, { ...withRoles, markings: [] });
  expect(mesh.children).toHaveLength(0);
  plain.dispose();
});

it('lays a clear lacquer over a paint as a physical clearcoat, and takes it off with the livery', () => {
  const { root, mesh, material } = fixture();
  const lacquered: LiveryData = {
    ...data,
    selected: 'gloss',
    variants: [
      {
        id: 'gloss',
        label: 'Gloss',
        paints: {
          body: { color: '#b81d18', roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.06 },
        },
        provenance: { kind: 'original', note: 'Test', references: [] },
      },
    ],
  };
  const visual = applyLivery(root, lacquered);
  expect(visual.warnings).toEqual([]);
  const painted = mesh.material as THREE.MeshPhysicalMaterial;
  expect(painted.isMeshPhysicalMaterial).toBe(true);
  expect(painted.name).toBe('paint');
  expect(painted.clearcoat).toBe(0.8);
  expect(painted.clearcoatRoughness).toBe(0.06);
  expect(painted.roughness).toBe(0.38);
  expect(painted.color.getHexString()).toBe('b81d18');
  expect(painted.defines).toMatchObject({ STANDARD: '', PHYSICAL: '' });
  visual.dispose();
  expect(mesh.material).toBe(material);
});

it('keeps a paint without a lacquer standard', () => {
  const { root, mesh } = fixture();
  const visual = applyLivery(root, data);
  expect((mesh.material as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial).toBeUndefined();
  expect((mesh.material as THREE.MeshStandardMaterial).isMeshStandardMaterial).toBe(true);
  visual.dispose();
});
