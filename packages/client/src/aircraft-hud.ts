/**
 * The head-up display a flown aircraft declares in `spec.visual.hud`: flight symbology drawn
 * collimated, as if at optical infinity. Each symbol sits on the line of sight from the pilot's eye
 * toward a direction (the horizon, a pitch angle, the flight path) or toward a fixed angle from the
 * boresight (the readouts), so it holds still against the world while the head moves. It shows only
 * where that line of sight passes through the combiner glass the model carries and lies within the
 * display's total field of view: leaning one way brings the symbols on the other side into view, as
 * on a real HUD, whose instantaneous field is smaller than its total one. A helmet display (the
 * F-35's) has no combiner: its field is a window fixed to the head, which turns with the view, and
 * the readouts ride in it while the horizon and ladder stay on the world.
 *
 * The symbology is original and diagrammatic, in four shared profiles (`AircraftHudProfile`): US
 * fourth generation (F-14, F-15, F-16, F/A-18, AV-8B), US fifth generation (F-22, F-35), European
 * canards and Soviet. It draws only what the simulation knows: no weapons, targets or navigation.
 *
 * How: every frame (only while the camera is at the pilot's eye) the symbols are built as 2-D
 * strokes in display coordinates, the tangent plane of the display's frame (x right, y up), with a
 * stroke font for the digits as calligraphic HUDs write them. Each stroke's quad is clipped on the
 * CPU to the combiner's outline as seen from the eye, intersected with the field, then placed on the
 * combiner's plane along those lines of sight (a helmet's at a fixed distance in front of the eye).
 * No shader, texture or render pass of its own: one dynamic mesh under the model, drawn after the
 * glass, depth-tested against the cockpit so a canopy bow in front still hides it.
 *
 * Hosts pass the camera through `AircraftVisual.updateView` before `update`. For older hosts
 * supplying position alone, the helmet falls back to the last camera that drew the mesh.
 */
import type {
  AircraftHudProfile,
  AircraftHudSpec,
  AircraftSpec,
  AircraftStateData,
} from '@bendyline/molen-schema';
import * as THREE from 'three';

const DEG = Math.PI / 180;
/** Stroke width, radians: about two pixels on a 1080-line, 60° view. */
const STROKE = 0.0019;
/** Height of readout digits, radians (0.95°). */
const DIGITS = 0.95 * DEG;
/** The camera counts as the pilot's eye within this distance of `spec.pilotEye`, m. */
const EYE_REACH = 0.4;
/** A helmet's symbols are drawn this far in front of the eye, m. */
const VISOR = 0.3;
/** Below this ground-referenced speed the flight path marker sits on the horizon ahead, m/s. */
const PATH_SPEED = 12;

interface HudProfile {
  color: number;
  metric: boolean;
  ladderStep: number;
  /** How rungs below the horizon are drawn: dashed, or bent toward the horizon. */
  below: 'dashed' | 'bent';
  /** Pitch numbers at both rung ends, or only the right. */
  numbers: 'both' | 'right';
  /** The boresight mark: a W (waterline), or a fixed aircraft symbol. */
  boresight: 'waterline' | 'aircraft';
  bankScale: boolean;
  boxes: boolean;
  alpha: boolean;
  verticalSpeed: boolean;
}

const PROFILES: Record<AircraftHudProfile, HudProfile> = {
  'us-gen4': {
    color: 0x4dff7c,
    metric: false,
    ladderStep: 5,
    below: 'dashed',
    numbers: 'both',
    boresight: 'waterline',
    bankScale: true,
    boxes: true,
    alpha: true,
    verticalSpeed: true,
  },
  'us-gen5': {
    color: 0x52ff86,
    metric: false,
    ladderStep: 5,
    below: 'dashed',
    numbers: 'both',
    boresight: 'waterline',
    bankScale: false,
    boxes: true,
    alpha: true,
    verticalSpeed: false,
  },
  euro: {
    color: 0x5cff74,
    metric: false,
    ladderStep: 5,
    below: 'bent',
    numbers: 'both',
    boresight: 'waterline',
    bankScale: false,
    boxes: false,
    alpha: true,
    verticalSpeed: false,
  },
  soviet: {
    color: 0x66ff5c,
    metric: true,
    ladderStep: 10,
    below: 'dashed',
    numbers: 'right',
    boresight: 'aircraft',
    bankScale: true,
    boxes: false,
    alpha: false,
    verticalSpeed: false,
  },
};

/**
 * Stroke font on a 4 by 6 grid (baseline 0, cap height 6): polylines separated by `|`, points by
 * spaces. Uppercase, digits and the few signs readouts use.
 */
const GLYPH_SOURCE: Record<string, string> = {
  '0': '1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,1 1,0',
  '1': '1,5 2,6 2,0|1,0 3,0',
  '2': '0,5 1,6 3,6 4,5 4,4 0,0 4,0',
  '3': '0,5 1,6 3,6 4,5 4,4 3,3 1,3|3,3 4,2 4,1 3,0 1,0 0,1',
  '4': '3,0 3,6 0,2 4,2',
  '5': '4,6 0,6 0,3 3,3 4,2 4,1 3,0 0,0',
  '6': '4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,2 3,3 0,3',
  '7': '0,6 4,6 1,0',
  '8': '1,3 0,4 0,5 1,6 3,6 4,5 4,4 3,3 1,3 0,2 0,1 1,0 3,0 4,1 4,2 3,3',
  '9': '0,1 1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,4 1,3 4,3',
  A: '0,0 0,4 2,6 4,4 4,0|0,3 4,3',
  B: '0,0 0,6 3,6 4,5 4,4 3,3 0,3|3,3 4,2 4,1 3,0 0,0',
  C: '4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1',
  D: '0,0 0,6 3,6 4,5 4,1 3,0 0,0',
  E: '4,6 0,6 0,0 4,0|0,3 3,3',
  F: '4,6 0,6 0,0|0,3 3,3',
  G: '4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,3 2,3',
  H: '0,0 0,6|4,0 4,6|0,3 4,3',
  I: '1,6 3,6|2,6 2,0|1,0 3,0',
  K: '0,0 0,6|4,6 0,2|1,3 4,0',
  L: '0,6 0,0 4,0',
  M: '0,0 0,6 2,3 4,6 4,0',
  N: '0,0 0,6 4,0 4,6',
  O: '1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,1 1,0',
  P: '0,0 0,6 3,6 4,5 4,4 3,3 0,3',
  R: '0,0 0,6 3,6 4,5 4,4 3,3 0,3|2,3 4,0',
  S: '4,5 3,6 1,6 0,5 0,4 1,3 3,3 4,2 4,1 3,0 1,0 0,1',
  T: '0,6 4,6|2,6 2,0',
  U: '0,6 0,1 1,0 3,0 4,1 4,6',
  V: '0,6 2,0 4,6',
  W: '0,6 1,0 2,3 3,0 4,6',
  X: '0,0 4,6|0,6 4,0',
  Y: '0,6 2,3 4,6|2,3 2,0',
  '.': '1.6,0 2.4,0',
  ',': '2,0.6 1.4,-0.9',
  '-': '1,3 3,3',
  '+': '1,3 3,3|2,2 2,4',
  ':': '2,1 2,1.6|2,4.4 2,5',
  α: '4,4 2.6,0.8 1.8,0 0.8,0 0,1 0,3 0.8,4 1.8,4 2.6,3.2 4,0',
};
const GLYPHS = new Map(
  Object.entries(GLYPH_SOURCE).map(([char, source]) => [
    char,
    source
      .split('|')
      .map((line) => line.split(' ').flatMap((point) => point.split(',').map(Number))),
  ]),
);

/** Readings the HUD shows, gathered by the aircraft visual each frame. */
export interface AircraftHudFrame {
  state: AircraftStateData;
  /** The camera in model coordinates; undefined hides the display. */
  eye: THREE.Vector3 | undefined;
  /** Camera quaternion in the same frame as the aircraft's orientation (camera looks down −Z). */
  rotation?: readonly [number, number, number, number] | undefined;
  /** Altitude above sea level, m. */
  altitude: number;
  /** True heading, radians clockwise from north. */
  heading: number;
  /** 0 by day to 1 at night, which dims the symbology. */
  night: number;
}

export interface AircraftHud {
  /** The symbology, a child of the model; hidden unless the camera is at the pilot's eye. */
  readonly mesh: THREE.Mesh;
  update(frame: AircraftHudFrame): void;
}

type Point = [number, number];

/** Andrew's monotone chain: the convex hull, counterclockwise. */
function hull(points: Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Point, a: Point, b: Point): number =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Point[] = [],
    upper: Point[] = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower.at(-2) as Point, lower.at(-1) as Point, p) <= 0)
      lower.pop();
    lower.push(p);
  }
  for (const p of sorted.reverse()) {
    while (upper.length >= 2 && cross(upper.at(-2) as Point, upper.at(-1) as Point, p) <= 0)
      upper.pop();
    upper.push(p);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/** Sutherland–Hodgman: `subject` clipped to the convex, counterclockwise `clip`. */
export function clipPolygon(subject: Point[], clip: Point[]): Point[] {
  let output = subject;
  for (let i = 0; i < clip.length && output.length > 0; i++) {
    const a = clip[i] as Point,
      b = clip[(i + 1) % clip.length] as Point;
    const side = (p: Point): number =>
      (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    const input = output;
    output = [];
    for (let j = 0; j < input.length; j++) {
      const p = input[j] as Point,
        q = input[(j + 1) % input.length] as Point;
      const sp = side(p),
        sq = side(q);
      if (sp >= 0) output.push(p);
      if (sp >= 0 !== sq >= 0) {
        const t = sp / (sp - sq);
        output.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
      }
    }
  }
  return output;
}

/** Built from `spec.visual.hud`; undefined when the type has none. */
export function createAircraftHud(
  model: THREE.Object3D,
  spec: AircraftSpec,
): AircraftHud | undefined {
  const hud: AircraftHudSpec | undefined = spec.visual.hud;
  if (hud === undefined) return undefined;
  const helmet = hud.display === 'helmet';
  const combiner = (hud.combiner ?? []).map((p) => new THREE.Vector3(...p));
  if (!helmet && combiner.length < 3) return undefined;
  const profile = PROFILES[hud.profile];
  // The combiner's plane by Newell's method; robust for any convex outline.
  const normal = new THREE.Vector3();
  combiner.forEach((a, i) => {
    const b = combiner[(i + 1) % combiner.length] as THREE.Vector3;
    normal.x += (a.y - b.y) * (a.z + b.z);
    normal.y += (a.z - b.z) * (a.x + b.x);
    normal.z += (a.x - b.x) * (a.y + b.y);
  });
  normal.normalize();
  const anchor = combiner[0] ?? new THREE.Vector3();
  const pilotEye = new THREE.Vector3(...spec.pilotEye);

  // The total field in display coordinates: a rectangle, or a circle as a 40-gon.
  const [fieldWide, fieldHigh] = hud.field;
  const center = helmet ? 0 : (hud.center ?? 6 - fieldHigh / 2);
  const top = Math.tan((center + fieldHigh / 2) * DEG),
    bottom = Math.tan((center - fieldHigh / 2) * DEG),
    side = Math.tan((fieldWide / 2) * DEG),
    middle = Math.tan(center * DEG);
  const field: Point[] = hud.round
    ? Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * 2 * Math.PI;
        return [Math.cos(a) * side, middle + Math.sin(a) * side];
      })
    : [
        [-side, bottom],
        [side, bottom],
        [side, top],
        [-side, top],
      ];
  const fieldTop = hud.round ? middle + side : top,
    fieldBottom = hud.round ? middle - side : bottom;
  // The layout fits what the design eye (spec.pilotEye) sees: the combiner within the field, so
  // readouts, heading scale and bank scale stay on the glass of a narrow combiner too.
  const seen = combiner.map((c): Point | undefined => {
    const d = c.clone().sub(pilotEye);
    return d.z > 0.05 ? [-d.x / d.z, d.y / d.z] : undefined;
  });
  const aperture =
    seen.every((p) => p !== undefined) && !helmet
      ? clipPolygon(field, hull(seen as Point[]))
      : field;
  const design = aperture.length >= 3 ? aperture : field;
  /** A convex polygon's extent along the line y = at (horizontal) or x = at (vertical). */
  const extent = (polygon: Point[], at: number, vertical: boolean): [number, number] => {
    const [u, w] = vertical ? [1, 0] : [0, 1];
    let low = Number.POSITIVE_INFINITY,
      high = Number.NEGATIVE_INFINITY;
    polygon.forEach((a, i) => {
      const b = polygon[(i + 1) % polygon.length] as Point;
      const da = (a[w] as number) - at,
        db = (b[w] as number) - at;
      if (da * db > 0 || da === db) return;
      const crossing = (a[u] as number) + ((b[u] as number) - (a[u] as number)) * (da / (da - db));
      low = Math.min(low, crossing);
      high = Math.max(high, crossing);
    });
    return low <= high ? [low, high] : [0, 0];
  };
  // Fit the full height of each row, including the top corners of the heading digits on a
  // round field. Keep this layout fixed in angle as the eye moves and the aperture changes.
  const halfWidth = (y: number): number => {
    const [low, high] = extent(design, y, false);
    return Math.min(-low, high);
  };
  const dataY = -1.6 * DEG,
    upperY = 0.85 * DEG,
    lowerY = -3.65 * DEG,
    // Keep the load reading above the high brow on the F-22.
    loadY = (!helmet && hud.profile === 'us-gen5' ? -5.25 : -6.25) * DEG;
  const reach = Math.min(halfWidth(dataY + DEG), halfWidth(dataY - DEG));
  // Leave room for a five-digit altitude with its thousands separator and box.
  const wide = Math.max(
    3.5 * DEG,
    Math.min(side * 0.6, reach - 3.9 * DEG, helmet ? side : 8.3 * DEG),
  );
  const upperWide = Math.max(0, Math.min(wide, halfWidth(upperY + 0.45 * DEG) - 2.5 * DEG));
  const [visibleBottom, visibleTop] = extent(design, 0, true);
  const tapeY = visibleTop - 1.8 * DEG,
    tapeHalf = Math.max(0, Math.min(side * 0.42, halfWidth(tapeY + 1.2 * DEG) - 0.9 * DEG)),
    bankY = visibleBottom + 5.1 * DEG;
  // Keep the ladder and its end labels between the readouts. Pitch spacing stays conformal.
  const rung = Math.min((helmet ? 3.6 : 2.75) * DEG, wide * 0.43);

  let capacity = 6144;
  let positions = new Float32Array(capacity * 3);
  const geometry = new THREE.BufferGeometry();
  const attach = (): void => {
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage),
    );
  };
  attach();
  geometry.setDrawRange(0, 0);
  // Drawn as light on the glass: unlit, saturated, over the transparent canopy and combiner.
  const material = new THREE.MeshBasicMaterial({
    name: 'aircraft-hud',
    color: profile.color,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    depthTest: !helmet,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'aircraft-hud';
  mesh.frustumCulled = false;
  mesh.renderOrder = 20;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.visible = false;
  mesh.userData.walkIgnore = true;
  // Position-only hosts can still turn the helmet. Compare in render space, including any
  // floating-origin translation on the model's ancestors.
  const head = new THREE.Quaternion();
  let headKnown = false;
  const worldEye = new THREE.Vector3();
  const cameraAt = new THREE.Vector3();
  if (helmet)
    mesh.onBeforeRender = (_renderer, _scene, camera) => {
      if (!(camera as THREE.PerspectiveCamera).isPerspectiveCamera) return;
      worldEye.copy(eye).applyMatrix4(mesh.matrixWorld);
      if (camera.getWorldPosition(cameraAt).distanceTo(worldEye) > 1) return;
      camera.getWorldQuaternion(head);
      headKnown = true;
    };
  model.add(mesh);

  const right = new THREE.Vector3(),
    up = new THREE.Vector3(),
    ahead = new THREE.Vector3();
  const turn = new THREE.Quaternion(),
    inverse = new THREE.Quaternion();
  const worldUp = new THREE.Vector3(),
    path = new THREE.Vector3(),
    level = new THREE.Vector3(),
    across = new THREE.Vector3(),
    direction = new THREE.Vector3(),
    offset = new THREE.Vector3();
  /** A model direction in display coordinates; undefined behind the display. */
  const project = (d: THREE.Vector3): Point | undefined => {
    const f = d.dot(ahead);
    return f < 0.05 ? undefined : [d.dot(right) / f, d.dot(up) / f];
  };

  // Strokes for this frame, display coordinates: x1, y1, x2, y2.
  const strokes: number[] = [];
  const line = (ax: number, ay: number, bx: number, by: number): void => {
    strokes.push(ax, ay, bx, by);
  };
  const polyline = (points: Point[], closed = false): void => {
    for (let i = 0; i + 1 < points.length; i++) {
      const a = points[i] as Point,
        b = points[i + 1] as Point;
      line(a[0], a[1], b[0], b[1]);
    }
    const first = points[0],
      last = points.at(-1);
    if (closed && first && last) line(last[0], last[1], first[0], first[1]);
  };
  const circle = (x: number, y: number, r: number, segments = 16): void =>
    polyline(
      Array.from({ length: segments }, (_, i): Point => {
        const a = (i / segments) * 2 * Math.PI;
        return [x + Math.cos(a) * r, y + Math.sin(a) * r];
      }),
      true,
    );
  const textWidth = (value: string, height: number): number =>
    ((value.length * 6 - 2) * height) / 6;
  /** Stroke text, vertically centered on y; `angle` turns it about (x, y). */
  const text = (
    value: string,
    x: number,
    y: number,
    height = DIGITS,
    align: 'left' | 'center' | 'right' = 'center',
    angle = 0,
  ): void => {
    const scale = height / 6,
      width = textWidth(value, height);
    const start = align === 'left' ? 0 : align === 'right' ? -width : -width / 2;
    const c = Math.cos(angle),
      s = Math.sin(angle);
    [...value].forEach((char, i) => {
      for (const stroke of GLYPHS.get(char) ?? []) {
        const points: Point[] = [];
        for (let k = 0; k + 1 < stroke.length; k += 2) {
          const lx = start + (i * 6 + (stroke[k] as number)) * scale,
            ly = ((stroke[k + 1] as number) - 3) * scale;
          points.push([x + lx * c - ly * s, y + lx * s + ly * c]);
        }
        polyline(points);
      }
    });
  };
  const box = (x: number, y: number, width: number, height: number): void =>
    polyline(
      [
        [x - width / 2, y - height / 2],
        [x + width / 2, y - height / 2],
        [x + width / 2, y + height / 2],
        [x - width / 2, y + height / 2],
      ],
      true,
    );

  // Tessellate: each stroke a quad, clipped to `clip`, placed on the glass along the eye's rays.
  let vertices = 0;
  // The eye and the glass's distance from it along the glass's normal, set each frame.
  const eye = new THREE.Vector3();
  let depth = 0;
  const place = (x: number, y: number): void => {
    direction.copy(ahead).addScaledVector(right, x).addScaledVector(up, y);
    let reach = VISOR;
    if (!helmet) {
      const along = direction.dot(normal);
      if (Math.abs(along) < 1e-6) return;
      // Just in front of the glass, so the combiner never hides its own symbols.
      reach = (depth / along) * 0.996;
    }
    if (vertices >= capacity) {
      const grown = new Float32Array(capacity * 2 * 3);
      grown.set(positions);
      positions = grown;
      capacity *= 2;
      attach();
    }
    positions[vertices * 3] = eye.x + direction.x * reach;
    positions[vertices * 3 + 1] = eye.y + direction.y * reach;
    positions[vertices * 3 + 2] = eye.z + direction.z * reach;
    vertices++;
  };
  const tessellate = (clip: Point[]): void => {
    const half = STROKE / 2;
    for (let i = 0; i + 3 < strokes.length; i += 4) {
      const ax = strokes[i] as number,
        ay = strokes[i + 1] as number,
        bx = strokes[i + 2] as number,
        by = strokes[i + 3] as number;
      let dx = bx - ax,
        dy = by - ay;
      const length = Math.hypot(dx, dy);
      if (length < 1e-9) {
        dx = 1;
        dy = 0;
      } else {
        dx /= length;
        dy /= length;
      }
      // Extended by half a stroke past each end, so corners close.
      const sx = ax - dx * half,
        sy = ay - dy * half,
        ex = bx + dx * half,
        ey = by + dy * half,
        nx = -dy * half,
        ny = dx * half;
      const quad: Point[] = [
        [sx - nx, sy - ny],
        [ex - nx, ey - ny],
        [ex + nx, ey + ny],
        [sx + nx, sy + ny],
      ];
      const shape = clipPolygon(quad, clip);
      for (let k = 1; k + 1 < shape.length; k++) {
        const p0 = shape[0] as Point,
          p1 = shape[k] as Point,
          p2 = shape[k + 1] as Point;
        place(p0[0], p0[1]);
        place(p1[0], p1[1]);
        place(p2[0], p2[1]);
      }
    }
  };

  const hide = (): void => {
    mesh.visible = false;
  };
  return {
    mesh,
    update({ state, eye: camera, rotation, altitude, heading, night }) {
      if (camera === undefined || camera.distanceTo(pilotEye) > EYE_REACH) return hide();
      eye.copy(camera);
      depth = offset.subVectors(anchor, eye).dot(normal);
      inverse.copy(model.quaternion).invert();
      // The display's frame: the boresight's, or the head's on a helmet.
      if (helmet && rotation) {
        head.fromArray(rotation);
        headKnown = true;
      }
      if (helmet && headKnown) {
        turn.copy(inverse).multiply(head);
        right.set(1, 0, 0).applyQuaternion(turn);
        up.set(0, 1, 0).applyQuaternion(turn);
        ahead.set(0, 0, -1).applyQuaternion(turn);
      } else {
        right.set(-1, 0, 0);
        up.set(0, 1, 0);
        ahead.set(0, 0, 1);
      }
      // Where the eye sees through the glass, within the field.
      let clip = field;
      if (!helmet) {
        const seen: Point[] = [];
        for (const corner of combiner) {
          const point = project(offset.subVectors(corner, eye));
          if (point === undefined) return hide();
          seen.push(point);
        }
        clip = clipPolygon(field, hull(seen));
        if (clip.length < 3) return hide();
      }
      strokes.length = 0;

      // Conformal references, model coordinates: up, the flight path and its level heading.
      worldUp.set(0, 1, 0).applyQuaternion(inverse);
      const v = state.velocity;
      path.set(v[0], v[1], v[2]).applyQuaternion(inverse);
      const moving = path.length() > PATH_SPEED;
      if (moving) path.normalize();
      // A helmet needs the horizon in the direction of gaze even looking over a wing. Keep
      // the actual velocity vector independent so the flight path never follows the head.
      level.copy(!helmet && moving ? path : ahead);
      level.addScaledVector(worldUp, -level.dot(worldUp));
      if (level.lengthSq() < 1e-6) level.set(0, 0, 1).addScaledVector(worldUp, -worldUp.z);
      if (level.lengthSq() < 1e-6) level.set(0, -1, 0);
      level.normalize();
      across.crossVectors(level, worldUp).normalize();
      if (!moving) path.set(0, 0, 1).addScaledVector(worldUp, -worldUp.z).normalize();

      // Pitch ladder and horizon, centered on the flight path's azimuth or the helmet's gaze.
      const step = profile.ladderStep;
      for (let pitch = -90 + step; pitch < 90; pitch += step) {
        const p = pitch * DEG;
        direction.copy(level).multiplyScalar(Math.cos(p)).addScaledVector(worldUp, Math.sin(p));
        const c = project(direction);
        if (c === undefined) continue;
        if (Math.abs(c[0]) > side * 1.6 + 0.2 || c[1] > fieldTop + 0.3 || c[1] < fieldBottom - 0.3)
          continue;
        const c2 = project(direction.addScaledVector(across, 0.01));
        if (c2 === undefined) continue;
        let ux = c2[0] - c[0],
          uy = c2[1] - c[1];
        const length = Math.hypot(ux, uy) || 1;
        ux /= length;
        uy /= length;
        const nx = -uy,
          ny = ux;
        const along = (s: number, d: number, n = 0): Point => [
          c[0] + ux * s * d + nx * n,
          c[1] + uy * s * d + ny * n,
        ];
        if (pitch === 0) {
          for (const s of [-1, 1]) {
            const a = along(s, 2.5 * DEG),
              b = along(s, 16 * DEG);
            line(a[0], a[1], b[0], b[1]);
          }
          continue;
        }
        // Suppress partial rungs at the top and bottom of the field and keep the two scales
        // legible. Use fixed display angles here: leaning still clips individual strokes.
        if (
          c[1] > tapeY - 1.3 * DEG ||
          c[1] < (profile.bankScale ? bankY - 1.5 * DEG : fieldBottom + 0.5 * DEG)
        )
          continue;
        const gap = 1.45 * DEG,
          tick = 0.7 * DEG,
          toward = pitch > 0 ? -1 : 1;
        for (const s of [-1, 1]) {
          const inner = along(s, gap);
          let outer = along(s, gap + rung);
          if (pitch < 0 && profile.below === 'bent') {
            // Bent toward the horizon by half the pitch angle.
            const bend = Math.min(Math.abs(pitch) / 2, 35) * DEG;
            const c0 = Math.cos(bend),
              s0 = Math.sin(bend) * toward;
            outer = [
              inner[0] + (ux * s * c0 + nx * s0) * rung,
              inner[1] + (uy * s * c0 + ny * s0) * rung,
            ];
            line(inner[0], inner[1], outer[0], outer[1]);
          } else if (pitch < 0) {
            for (let k = 0; k < 3; k++) {
              const a = along(s, gap + rung * (k / 3)),
                b = along(s, gap + rung * (k / 3 + 0.2));
              line(a[0], a[1], b[0], b[1]);
            }
            const end = along(s, gap + rung, toward * tick);
            line(outer[0], outer[1], end[0], end[1]);
          } else {
            line(inner[0], inner[1], outer[0], outer[1]);
            const end = along(s, gap + rung, toward * tick);
            line(outer[0], outer[1], end[0], end[1]);
          }
          if (s === -1 && profile.numbers === 'right') continue;
          const label = String(Math.abs(pitch)),
            at = along(s, gap + rung + 1.2 * DEG);
          text(label, at[0], at[1], 0.75 * DEG, 'center', Math.atan2(uy, ux));
        }
      }

      // Flight path marker: held at the field's edge and crossed out when the path is beyond it.
      const marker = project(path);
      if (marker !== undefined) {
        const r = 0.7 * DEG,
          inset = 1.6 * DEG;
        const x = Math.max(-side + inset, Math.min(side - inset, marker[0])),
          y = Math.max(fieldBottom + inset, Math.min(fieldTop - inset, marker[1]));
        circle(x, y, r, 14);
        line(x - r, y, x - r - 1.5 * DEG, y);
        line(x + r, y, x + r + 1.5 * DEG, y);
        line(x, y + r, x, y + r + 0.9 * DEG);
        if (x !== marker[0] || y !== marker[1]) {
          line(x - r, y - r, x + r, y + r);
          line(x - r, y + r, x + r, y - r);
        }
      }

      // Boresight: the aircraft's nose, ahead along model +Z.
      const nose = project(direction.set(0, 0, 1));
      if (nose !== undefined) {
        const [x, y] = nose,
          w = DEG;
        if (profile.boresight === 'waterline')
          polyline([
            [x - 2.2 * w, y],
            [x - 1.3 * w, y],
            [x - 0.65 * w, y - 0.75 * w],
            [x, y],
            [x + 0.65 * w, y - 0.75 * w],
            [x + 1.3 * w, y],
            [x + 2.2 * w, y],
          ]);
        else {
          line(x - 2.4 * w, y, x - 0.6 * w, y);
          line(x + 0.6 * w, y, x + 2.4 * w, y);
          line(x, y + 0.6 * w, x, y + 1.6 * w);
          circle(x, y, 0.25 * w, 8);
        }
      }

      // Readouts, fixed in the display: speed left, altitude right, heading tape.
      const knots = 3600 / 1852,
        feet = 1 / 0.3048;
      const speedValue =
        (state.equivalentAirspeed ?? state.airspeed) * (profile.metric ? 3.6 : knots);
      const height = profile.metric ? altitude : altitude * feet;
      const speed = String(Math.max(0, Math.round(speedValue)));
      const rounded = Math.round(height / (profile.metric ? 5 : 10)) * (profile.metric ? 5 : 10);
      const altitudeText =
        profile.metric || Math.abs(rounded) < 1000
          ? String(rounded)
          : `${rounded < 0 ? '-' : ''}${Math.floor(Math.abs(rounded) / 1000)},${String(Math.abs(rounded) % 1000).padStart(3, '0')}`;
      const boxHigh = DIGITS + 0.8 * DEG;
      text(speed, -wide, dataY);
      text(altitudeText, wide, dataY);
      if (profile.boxes) {
        box(
          -wide,
          dataY,
          Math.max(textWidth('000', DIGITS), textWidth(speed, DIGITS)) + DEG,
          boxHigh,
        );
        box(wide, dataY, textWidth(altitudeText, DIGITS) + DEG, boxHigh);
      }
      const small = 0.72 * DEG;
      if (profile.alpha && state.angleOfAttack !== undefined && !state.grounded)
        text(`α${(state.angleOfAttack / DEG).toFixed(1)}`, -upperWide, upperY, small);
      if (state.mach !== undefined) text(`M ${state.mach.toFixed(2)}`, -wide, lowerY, small);
      if (state.loadFactor !== undefined)
        text(`G ${state.loadFactor.toFixed(1)}`, -wide, loadY, small);
      if (profile.verticalSpeed) {
        const vv = Math.round((state.verticalSpeed * feet * 60) / 10) * 10;
        text(String(vv), upperWide, upperY, small);
      }
      const radar = state.altitudeAGL * (profile.metric ? 1 : feet);
      if (radar < (profile.metric ? 500 : 1500))
        text(`R ${Math.round(radar)}`, wide, lowerY, small);

      // Show fewer ticks under a narrow crown instead of squeezing the numbers together.
      const perDegree = Math.max(tapeHalf / 15, 0.25 * DEG),
        span = tapeHalf / perDegree,
        current = (((heading / DEG) % 360) + 360) % 360;
      for (let mark = Math.ceil((current - span) / 5) * 5; mark <= current + span; mark += 5) {
        const x = (mark - current) * perDegree,
          major = mark % 10 === 0;
        line(x, tapeY, x, tapeY - (major ? 0.55 : 0.3) * DEG);
        if (major) {
          const tens = (((mark / 10) % 36) + 36) % 36 || 36;
          text(String(tens).padStart(2, '0'), x, tapeY + 0.75 * DEG, 0.7 * DEG);
        }
      }
      line(-tapeHalf, tapeY, tapeHalf, tapeY);
      // The caret under the scale's center.
      const caretY = tapeY - 0.75 * DEG;
      polyline([
        [-0.35 * DEG, caretY - 0.42 * DEG],
        [0, caretY],
        [0.35 * DEG, caretY - 0.42 * DEG],
      ]);

      // Bank scale at the field's foot: fixed ticks and a pointer toward the ground.
      if (profile.bankScale) {
        const r = 3.2 * DEG,
          cx = 0,
          cy = bankY;
        for (const bank of [-45, -30, -20, -10, 0, 10, 20, 30, 45]) {
          const a = bank * DEG,
            outer = r + (Math.abs(bank) % 30 === 0 ? 1 : 0.6) * DEG;
          line(
            cx + Math.sin(a) * r,
            cy - Math.cos(a) * r,
            cx + Math.sin(a) * outer,
            cy - Math.cos(a) * outer,
          );
        }
        const horizon = project(level),
          beside = project(direction.copy(level).addScaledVector(across, 0.01));
        if (horizon !== undefined && beside !== undefined) {
          const a = Math.atan2(beside[1] - horizon[1], beside[0] - horizon[0]);
          // The ground lies perpendicular to the horizon line, below it.
          const gx = Math.sin(a),
            gy = -Math.cos(a);
          line(cx + gx * r * 0.45, cy + gy * r * 0.45, cx + gx * r * 0.92, cy + gy * r * 0.92);
        }
      }

      vertices = 0;
      tessellate(clip);
      const attribute = geometry.getAttribute('position') as THREE.BufferAttribute;
      attribute.needsUpdate = true;
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(0, vertices * 3);
      geometry.setDrawRange(0, vertices);
      material.opacity = 0.95 - 0.35 * Math.max(0, Math.min(1, night));
      mesh.visible = vertices > 0 || (helmet && !headKnown);
    },
  };
}
