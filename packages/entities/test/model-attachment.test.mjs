import { BoxGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { describe, expect, it } from 'vitest';
import { contactScan } from '../scripts/model-contact.mjs';
import { daylightScan } from '../scripts/model-daylight.mjs';

const material = new MeshStandardMaterial({ name: 'paint' });
/** A scene of boxes: [name, size, centre, rotation about z in radians]. */
function scene(parts) {
  const root = new Group();
  for (const [name, size, at, turn = 0] of parts) {
    const mesh = new Mesh(new BoxGeometry(...size), material);
    mesh.name = name;
    mesh.position.set(...at);
    mesh.rotation.z = turn;
    root.add(mesh);
  }
  return root;
}
const body = ['body', [1, 1, 3], [0, 0.5, 0]];

describe('contact scan', () => {
  it('joins parts that overlap, pierce or come within the touch distance', () => {
    const found = contactScan(
      scene([
        body,
        ['sunk', [0.2, 0.2, 0.2], [0, 1.05, 1]],
        ['near', [0.2, 0.2, 0.2], [0, 1.11, 0]],
        // A thin plate through the body, with no vertex of either inside the other's faces.
        ['through', [1.6, 0.02, 0.4], [0, 0.5, -1]],
        // Carried by a part that is itself attached.
        ['carried', [0.2, 0.2, 0.2], [0, 1.24, 1]],
      ]),
    );
    expect(found.floating).toEqual([]);
  });
  it('reports a part that stands clear, with its exact gap and its nearest neighbour', () => {
    const { floating } = contactScan(
      scene([
        body,
        ['antenna', [0.02, 0.3, 0.2], [0, 1.2, -1]],
        ['speck', [0.02, 0.02, 0.02], [0, 1.2, 1]],
      ]),
    );
    // The speck is under the size limit; the antenna hangs 5 cm over the top face.
    expect(floating).toHaveLength(1);
    expect(floating[0]).toMatchObject({ part: 'antenna [paint]', gap: 0.05, body: 0.05 });
    expect(floating[0].near).toBe('body [paint]');
    expect(floating[0].at).toEqual([0, 1.2, -1]);
  });
  it('reports an assembly that hangs together but meets the body nowhere', () => {
    const { floating } = contactScan(
      scene([body, ['wing', [3, 0.1, 1], [2.2, 0.8, 0]], ['pod', [0.3, 0.3, 0.6], [3, 0.6, 0]]]),
    );
    // The wing's root rib stops 0.2 m out from the body's side; the pod hangs from the wing.
    expect(floating).toHaveLength(1);
    expect(floating[0].part).toBe('wing [paint]');
    expect(floating[0].body).toBeCloseTo(0.2, 3);
    expect(floating[0].parts).toContain('pod [paint]');
  });
});

describe('daylight scan', () => {
  const sites = (parts) => daylightScan(scene(parts), { length: 0.4 }).sites;
  it('finds the slit under a panel that stands clear of the body', () => {
    // As wide as the body and 0.1 m above it: daylight from either side, level with the gap.
    // (A view across a corner of the panel may add a shorter sighting of the same gap.)
    const found = sites([body, ['panel', [1, 0.04, 1.6], [0, 1.12, 0]]]).filter(
      (slit) => Math.abs(slit.at[2]) < 0.1,
    );
    expect(found).toHaveLength(2);
    for (const slit of found) {
      expect(Math.abs(slit.at[0])).toBeCloseTo(0.5, 1);
      expect(slit.at[1]).toBeGreaterThan(1);
      expect(slit.at[1]).toBeLessThan(1.1);
      expect(slit.length).toBeCloseTo(1.6, 1);
      expect(slit.gap[0]).toBeCloseTo(0.1, 1);
    }
  });
  it('finds nothing where the panel lies on the body', () => {
    expect(sites([body, ['panel', [1, 0.04, 1.6], [0, 1.02, 0]]])).toEqual([]);
  });
  it('ignores the notch where a fin meets the body at an open angle', () => {
    // A plate rooted in the top face and leaning 30 degrees off it: the daylight under it is
    // 0.43 m long before it is wider than a slit, and it closes at the root.
    expect(sites([body, ['fin', [0.9, 0.04, 3], [0.36, 1.21, 0], 0.5236]])).toEqual([]);
  });
  it('finds the long sliver under a panel that touches along one edge only', () => {
    // Hinged at one side of the body and lifted 5 degrees: 0.95 m of slit, 8 cm at its widest.
    const found = sites([body, ['lid', [1.2, 0.02, 3], [0.148, 1.062, 0], 0.0873]]);
    expect(found).toHaveLength(2);
    for (const slit of found) expect(slit.length).toBeGreaterThan(0.7);
  });
});
