import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { castStructure, RENDER_PARTS, type RenderParts } from '../src/three/render-parts';

/** What three's shadow pass draws of `mesh` in a map `texel` meters to the texel. */
function drawnInto(mesh: THREE.Mesh, texel: number, webgl = true) {
  const size = 1024;
  const half = (texel * size) / 2;
  const lens = new THREE.OrthographicCamera(-half, half, half, -half);
  const renderer = {
    ...(webgl ? { isWebGLRenderer: true } : {}),
    getRenderTarget: () => ({ width: size }),
  } as unknown as THREE.WebGLRenderer;
  const depth = new THREE.MeshDepthMaterial();
  const { geometry } = mesh;
  const each = [renderer, mesh, lens, lens, geometry, depth, null] as unknown as Parameters<
    THREE.Mesh['onBeforeShadow']
  >;
  mesh.onBeforeShadow(...each);
  const drawn = {
    ...geometry.drawRange,
    slope: depth.polygonOffset ? depth.polygonOffsetFactor : 0,
  };
  mesh.onAfterShadow(...each);
  // The depth material is every caster's, and the view draws the mesh as it was.
  expect(depth.polygonOffset).toBe(false);
  expect([depth.polygonOffsetFactor, depth.polygonOffsetUnits]).toEqual([0, 0]);
  expect(geometry.drawRange).toEqual({ start: 0, count: 90 });
  return drawn;
}

describe('castStructure', () => {
  const structure = (versions?: Pick<RenderParts, 'levels' | 'shadow'>): THREE.Mesh => {
    const geometry = new THREE.BufferGeometry();
    geometry.setDrawRange(0, 90);
    if (versions !== undefined)
      geometry.userData[RENDER_PARTS] = {
        boxes: new Float32Array(12),
        starts: new Uint32Array([0, 45, 90]),
        ...versions,
      } satisfies RenderParts;
    const mesh = new THREE.Mesh(geometry);
    castStructure(mesh);
    return mesh;
  };

  const levels: RenderParts['levels'] = [
    { error: 0.05, starts: new Uint32Array([90, 105, 120]) },
    { error: 0.4, starts: new Uint32Array([120, 126, 132]) },
  ];

  it('draws the fewest triangles a texel cannot tell from the mesh, offset by their slope', () => {
    const mesh = structure({ levels });
    expect(drawnInto(mesh, 0.02)).toEqual({ start: 0, count: 90, slope: 3 });
    expect(drawnInto(mesh, 0.1)).toEqual({ start: 90, count: 30, slope: 3 });
    expect(drawnInto(mesh, 0.5)).toEqual({ start: 120, count: 12, slope: 3 });
  });

  it('draws a version made for shadow maps where it has fewer', () => {
    const shadow = [
      { error: 0.25, start: 132, count: 18 },
      { error: 1.5, start: 150, count: 6 },
    ];
    const mesh = structure({ levels, shadow });
    expect(drawnInto(mesh, 0.1)).toMatchObject({ start: 90, count: 30 });
    expect(drawnInto(mesh, 0.3)).toMatchObject({ start: 132, count: 18 });
    // Fewer to look at than the finer of the two: that one serves here too.
    expect(drawnInto(mesh, 0.5)).toMatchObject({ start: 120, count: 12 });
    expect(drawnInto(mesh, 4)).toMatchObject({ start: 150, count: 6 });
  });

  it('draws only the run of parts that can cast into the map', () => {
    const shadow = [{ error: 0.25, start: 132, count: 18 }];
    const mesh = structure({ levels, shadow });
    // The first part around the middle of the map, the second 100 m east.
    const parts = mesh.geometry.userData[RENDER_PARTS] as RenderParts;
    parts.boxes.set([-5, 0, -5, 5, 8, 5, 95, 0, -5, 105, 8, 5]);
    // 20 m wide, then 100 m, then 250 m.
    expect(drawnInto(mesh, 0.02)).toMatchObject({ start: 0, count: 45 });
    expect(drawnInto(mesh, 0.1)).toMatchObject({ start: 90, count: 15 });
    expect(drawnInto(mesh, 0.24)).toMatchObject({ start: 90, count: 30 });
    // One part as it is has more than the whole made for shadow maps.
    expect(drawnInto(structure({ shadow }), 0.3)).toMatchObject({ start: 132, count: 18 });
    // As the mesh stands before the lens: moved, the other part alone, then neither.
    mesh.modelViewMatrix.makeTranslation(-100, 0, 0);
    expect(drawnInto(mesh, 0.02)).toMatchObject({ start: 45, count: 45 });
    mesh.modelViewMatrix.makeTranslation(0, 40, 0);
    expect(drawnInto(mesh, 0.02)).toMatchObject({ count: 0 });
  });

  it('draws a mesh without parts as built, and leaves WebGPU to its own pass', () => {
    expect(drawnInto(structure(), 0.5)).toEqual({ start: 0, count: 90, slope: 3 });
    expect(drawnInto(structure({ levels }), 0.5, false)).toEqual({ start: 0, count: 90, slope: 0 });
  });
});
