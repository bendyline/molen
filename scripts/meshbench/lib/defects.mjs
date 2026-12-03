/**
 * Planted defects for the judge-validity study: a good model damaged in a known way must score
 * lower, and a negative control (the same model slightly rescaled, moved or re-triangulated) must
 * not.
 * The defects are the failures seen in model-authored buildings and objects: a feature group
 * detached, posts floating above the ground, windows buried in a wall, a slab turned on its side,
 * a part at the wrong scale, one of a pair or half of a row missing, near-black colors.
 *
 * A reference model may name the part each defect should hit (`defects: { detach: "chimney" }`);
 * otherwise a heuristic picks one. Names match exactly or as a prefix before a copy suffix.
 */
import { THREE } from './deps.mjs';

export const DEFECTS = {
  detach: { expects: ['construction'], label: 'feature group pulled away from the body' },
  'float-part': { expects: ['construction'], label: 'a support raised off the ground' },
  float: { expects: ['construction'], label: 'the whole model raised off the ground' },
  bury: { expects: ['checklist', 'construction'], label: 'a feature pushed inside the body' },
  'rotate-slab': { expects: ['construction', 'proportions'], label: 'a slab turned on its side' },
  'scale-part': { expects: ['proportions'], label: 'one part 1.6 times too large' },
  'remove-symmetric': {
    expects: ['checklist', 'construction'],
    label: 'one of a mirrored pair removed',
  },
  'remove-part': { expects: ['checklist'], label: 'a key feature removed' },
  'wrong-count': { expects: ['checklist'], label: 'half of a repeated row removed' },
  dark: { expects: ['appearance'], label: 'every color made near-black' },
};
/**
 * Changes a judge must not notice. Each leaves the sheet the same but for the grid: the renderer
 * frames every view on the model, so a larger or moved model draws the same. (A turn of a few
 * degrees was tried and dropped: the orthographic views are tied to the world axes, so a turned
 * model stops facing front, which a careful judge may fairly count against it.)
 */
export const CONTROLS = {
  // Small enough to stay a plausible real-world size: the grid shows scale, so 1.3 times larger
  // made a 12 m house and a 1.7 m mailbox, which a judge rightly marked down (2026-11-29).
  rescale: { label: 'uniformly 5% larger' },
  shift: { label: 'moved sideways by a third of its size' },
  retriangulate: { label: 'the same surfaces, re-triangulated' },
};

const boxOf = (part) => {
  part.geometry.computeBoundingBox();
  return part.geometry.boundingBox.clone();
};
const clone = (parts) => parts.map((p) => ({ ...p, geometry: p.geometry.clone() }));

function modelBox(parts) {
  const box = new THREE.Box3();
  for (const part of parts) box.union(boxOf(part));
  return box;
}

const matches = (name, hint) => name === hint || name.startsWith(`${hint}-`);

function areaOf(part) {
  const s = boxOf(part).getSize(new THREE.Vector3());
  return 2 * (s.x * s.y + s.y * s.z + s.x * s.z);
}

/**
 * The parts a hint names (one name or several, such as a feature and the parts mounted on it),
 * else a heuristic's pick, else none.
 */
function pick(parts, hint, fallback) {
  if (hint) {
    const names = [hint].flat();
    const named = parts.filter((p) => names.some((name) => matches(p.name, name)));
    if (named.length) return named;
  }
  const chosen = fallback(parts);
  return chosen ? [chosen] : [];
}

/** A mid-sized part: not the body (the largest), big enough to see. */
function featurePart(parts) {
  if (parts.length < 2) return null;
  const sorted = [...parts].sort((a, b) => areaOf(b) - areaOf(a));
  return sorted[Math.min(sorted.length - 1, Math.max(1, Math.floor(sorted.length * 0.2)))];
}

function groundedPart(parts) {
  const box = modelBox(parts);
  const tolerance = Math.max(0.01, box.getSize(new THREE.Vector3()).y * 0.02);
  const grounded = parts.filter((p) => boxOf(p).min.y <= box.min.y + tolerance);
  if (grounded.length < 2) return null;
  return [...grounded].sort((a, b) => areaOf(a) - areaOf(b))[0];
}

function flatPart(parts) {
  const sorted = [...parts]
    .sort((a, b) => areaOf(b) - areaOf(a))
    .slice(0, Math.max(3, Math.ceil(parts.length / 2)));
  return sorted.find((p) => {
    const s = boxOf(p).getSize(new THREE.Vector3());
    const thin = Math.min(s.x, s.y, s.z);
    const wide = Math.max(s.x, s.y, s.z);
    return thin < wide * 0.25;
  });
}

const translate = (part, x, y, z) => part.geometry.translate(x, y, z);

function aboutPoint(part, matrix, point) {
  part.geometry.translate(-point.x, -point.y, -point.z);
  part.geometry.applyMatrix4(matrix);
  part.geometry.translate(point.x, point.y, point.z);
}

/**
 * Applies one defect or control. Returns the damaged parts and what was changed, or null when it
 * does not apply to this model.
 * @param {{name: string, color: string, geometry: any}[]} parts
 * @param {string} kind a key of DEFECTS or CONTROLS
 * @param {Record<string, string>} [hints] the reference's `defects` block
 */
export function plantDefect(parts, kind, hints = {}) {
  const hintKey = {
    detach: 'detach',
    'float-part': 'floatPart',
    bury: 'bury',
    'rotate-slab': 'rotateSlab',
    'scale-part': 'scalePart',
    'remove-symmetric': 'removeSymmetric',
    'remove-part': 'removePart',
    'wrong-count': 'wrongCount',
  }[kind];
  // A reference marks a defect that makes no sense for it with false.
  if (hintKey && hints[hintKey] === false) return null;
  const out = clone(parts);
  const box = modelBox(out);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const reach = Math.max(size.x, size.y, size.z);
  const names = (list) => list.map((p) => p.name).join(', ');
  switch (kind) {
    case 'detach': {
      const targets = pick(out, hints.detach, featurePart);
      if (!targets.length) return null;
      const t = modelBox(targets).getCenter(new THREE.Vector3());
      const direction = new THREE.Vector3(t.x - center.x, 0, t.z - center.z);
      if (direction.lengthSq() < 1e-8) direction.set(0, 0, 1);
      direction.normalize().multiplyScalar(reach * 0.1);
      for (const p of targets) translate(p, direction.x, reach * 0.04, direction.z);
      return {
        parts: out,
        changed: `moved ${names(targets)} ${(reach * 0.1).toFixed(2)} m away from the body`,
      };
    }
    case 'float-part': {
      const targets = pick(out, hints.floatPart, groundedPart);
      if (!targets.length) return null;
      for (const p of targets) translate(p, 0, size.y * 0.12, 0);
      return { parts: out, changed: `raised ${names(targets)} by ${(size.y * 0.12).toFixed(2)} m` };
    }
    case 'float': {
      for (const p of out) translate(p, 0, size.y * 0.12, 0);
      return { parts: out, changed: `raised the whole model by ${(size.y * 0.12).toFixed(2)} m` };
    }
    case 'bury': {
      const targets = pick(out, hints.bury, featurePart);
      if (!targets.length) return null;
      const t = modelBox(targets);
      const tc = t.getCenter(new THREE.Vector3());
      const ts = t.getSize(new THREE.Vector3());
      const direction = new THREE.Vector3(center.x - tc.x, 0, center.z - tc.z);
      if (direction.lengthSq() < 1e-8) return null;
      direction.normalize().multiplyScalar(Math.max(ts.x, ts.z) * 1.2 + reach * 0.02);
      for (const p of targets) translate(p, direction.x, 0, direction.z);
      return { parts: out, changed: `pushed ${names(targets)} into the body` };
    }
    case 'rotate-slab': {
      const targets = pick(out, hints.rotateSlab, flatPart);
      if (!targets.length) return null;
      for (const p of targets) {
        const pc = boxOf(p).getCenter(new THREE.Vector3());
        aboutPoint(p, new THREE.Matrix4().makeRotationX(Math.PI / 2), pc);
      }
      return { parts: out, changed: `turned ${names(targets)} 90 degrees` };
    }
    case 'scale-part': {
      const targets = pick(out, hints.scalePart, featurePart);
      if (!targets.length) return null;
      for (const p of targets) {
        const b = boxOf(p);
        const anchor = new THREE.Vector3((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2);
        aboutPoint(p, new THREE.Matrix4().makeScale(1.6, 1.6, 1.6), anchor);
      }
      return { parts: out, changed: `scaled ${names(targets)} by 1.6` };
    }
    case 'remove-symmetric': {
      // An exact name: removing "leg-mx" must not also remove "leg-mx-mz".
      const wanted = hints.removeSymmetric ? [hints.removeSymmetric].flat() : [];
      const hinted = out.filter((p) => wanted.includes(p.name));
      const victims = hinted.length
        ? hinted
        : out.filter((p) => /-mx(?:-|$)/.test(p.name)).slice(0, 1);
      if (!victims.length) return null;
      return {
        parts: out.filter((p) => !victims.includes(p)),
        changed: `removed ${names(victims)}`,
      };
    }
    case 'remove-part': {
      const victims = pick(out, hints.removePart, featurePart);
      if (!victims.length || victims.length === out.length) return null;
      return {
        parts: out.filter((p) => !victims.includes(p)),
        changed: `removed ${names(victims)}`,
      };
    }
    case 'wrong-count': {
      let groups = hints.wrongCount ? [hints.wrongCount].flat() : [];
      if (groups.length === 0) {
        const counts = new Map();
        for (const p of out) {
          const m = /^(.*)-(\d+)$/.exec(p.name);
          if (m) counts.set(m[1], (counts.get(m[1]) ?? 0) + 1);
        }
        const found = [...counts.entries()]
          .filter(([, n]) => n >= 4)
          .sort((a, b) => b[1] - a[1])[0]?.[0];
        groups = found ? [found] : [];
      }
      if (groups.length === 0) return null;
      // Copies of each group drop the same indices, so a picket and its point go together.
      const victims = [];
      let total = 0;
      for (const group of groups) {
        const members = out.filter((p) => matches(p.name, group));
        if (members.length < 3) return null;
        total = Math.max(total, members.length);
        victims.push(...members.filter((_, i) => i % 2 === 1));
      }
      return {
        parts: out.filter((p) => !victims.includes(p)),
        changed: `removed every other copy of ${groups.join(' and ')} (${total} → ${total - Math.floor(total / 2)})`,
      };
    }
    case 'dark': {
      const shades = ['#121212', '#181818', '#1e1e1e', '#151515'];
      let i = 0;
      const map = new Map();
      for (const p of out) {
        if (!map.has(p.color)) map.set(p.color, shades[i++ % shades.length]);
        p.color = map.get(p.color);
        p.colorName = p.color;
      }
      return { parts: out, changed: 'replaced every color with near-black' };
    }
    case 'rescale': {
      const anchor = new THREE.Vector3(center.x, 0, center.z);
      for (const p of out) aboutPoint(p, new THREE.Matrix4().makeScale(1.05, 1.05, 1.05), anchor);
      return { parts: out, changed: 'scaled the whole model by 1.05' };
    }
    case 'shift': {
      for (const p of out) translate(p, reach / 3, 0, -reach / 3);
      return { parts: out, changed: `moved the model ${(reach / 3).toFixed(2)} m along x and z` };
    }
    case 'retriangulate': {
      for (const p of out) {
        const flat = p.geometry.toNonIndexed();
        flat.setIndex(Array.from({ length: flat.getAttribute('position').count }, (_, i) => i));
        p.geometry = flat;
      }
      return { parts: out, changed: 're-triangulated every part' };
    }
    default:
      throw new Error(`unknown defect ${kind}`);
  }
}
