/**
 * Raw mesh text (Wavefront OBJ) as the floor format: the model writes every vertex itself.
 * `o name` starts a part, `usemtl #rrggbb` colors the faces after it, `v x y z` and `f a b c ...`
 * as usual (1-based or negative indices, `a/b/c` forms accepted). Polygons are fanned into
 * triangles.
 */
import { THREE } from '../deps.mjs';

export class ObjError extends Error {}

export function parseObj(text) {
  const vertices = [];
  const parts = [];
  let current = null;
  let color = '#9a9a9a';
  let named = 'part';
  const warnings = [];
  const begin = () => {
    current = { name: named, color, positions: [], faces: 0 };
    parts.push(current);
  };
  const lines = text.split(/\r?\n/);
  lines.forEach((raw, lineIndex) => {
    const line = raw.replace(/#(?![0-9a-f]{3,6}\b).*$/i, '').trim();
    if (!line) return;
    const [keyword, ...rest] = line.split(/\s+/);
    if (keyword === 'v') {
      const v = rest.slice(0, 3).map(Number);
      if (v.length !== 3 || !v.every(Number.isFinite))
        throw new ObjError(`line ${lineIndex + 1}: a vertex needs three numbers`);
      vertices.push(v);
    } else if (keyword === 'o' || keyword === 'g') {
      named = rest.join('-').toLowerCase() || 'part';
      begin();
    } else if (keyword === 'usemtl') {
      const name = rest.join(' ');
      if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(name)) color = name.toLowerCase();
      else
        warnings.push(
          `line ${lineIndex + 1}: usemtl "${name}" is not "#rrggbb"; kept the previous color`,
        );
      if (current && current.faces > 0) begin();
      else if (current) current.color = color;
    } else if (keyword === 'f') {
      if (!current) begin();
      const ids = rest.map((token) => {
        const n = Number.parseInt(token.split('/')[0], 10);
        const index = n < 0 ? vertices.length + n : n - 1;
        if (!Number.isInteger(n) || index < 0 || index >= vertices.length) {
          throw new ObjError(
            `line ${lineIndex + 1}: face index ${token} names no vertex defined before it`,
          );
        }
        return index;
      });
      if (ids.length < 3)
        throw new ObjError(`line ${lineIndex + 1}: a face needs at least three vertices`);
      for (let k = 1; k < ids.length - 1; k++) {
        for (const id of [ids[0], ids[k], ids[k + 1]]) current.positions.push(...vertices[id]);
      }
      current.faces += 1;
    }
  });
  const built = parts
    .filter((p) => p.positions.length > 0)
    .map((p, i, all) => {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(p.positions, 3));
      geometry.setIndex(Array.from({ length: p.positions.length / 3 }, (_, k) => k));
      geometry.computeVertexNormals();
      const duplicate = all.slice(0, i).some((q) => q.name === p.name);
      return {
        name: duplicate ? `${p.name}-${i + 1}` : p.name,
        color: p.color,
        colorName: p.color,
        geometry,
      };
    });
  if (built.length === 0)
    throw new ObjError('No faces: an OBJ model needs "v" lines and "f" lines.');
  return { parts: built, warnings };
}
