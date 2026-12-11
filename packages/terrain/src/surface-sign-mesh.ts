/** Small, batched sign faces with deterministic lettering; works in Node and workers. */
import { buildTextMesh, type FontLibrary } from '@bendyline/molen-materials/text';
import * as THREE from 'three';
import type { TerrainBoxPlacement, TerrainSurfaceMeshBuilder } from './linear-features';
import type { TerrainRoadSignPatternId } from './road-sign-patterns';
import { DEFAULT_ROAD_SIGN_PROFILE, type TerrainRoadSignProfile } from './road-sign-styles';
import type { TerrainRouteMarker, TerrainRouteShieldLibrary } from './route-shields';

export interface SurfaceSign {
  kind: 'stop' | 'yield' | 'speed' | 'guide' | 'exit' | 'attraction' | 'route' | 'street-name';
  routeShield?: TerrainRouteMarker;
  pattern: TerrainRoadSignPatternId;
  /** Shared resolved country convention; source text and pattern identity remain separate. */
  appearance: Readonly<TerrainRoadSignProfile>;
  /** Uniform mapped destination colour, when provided. */
  panelColor?: string;
  /** Cues actually used; mapped describes the legend/control, not surveyed hardware placement. */
  evidence: string[];
  /** Source road identity when supplied by the semantic provider. */
  roadId?: string | number;
  /** Only attached when the connected road topology establishes a direction. */
  arrow?: 'down' | 'left' | 'right';
  x: number;
  z: number;
  /** Bottom of the support, in absolute world Y. */
  ground: number;
  /** Face normal toward approaching traffic. */
  dx: number;
  dz: number;
  lines: string[];
  source: 'mapped' | 'inferred';
  allWay?: boolean;
  /** Overhead gantry span; absent for roadside signs. */
  span?: number;
  /**
   * How a street name stands: hung from a signal `mast` arm (`hang`), two panels on a corner
   * `post` (`bladeTurn`), a plate fixed to a building `wall` (facing `dx, dz` from the wall), or a
   * plate on a low two-legged `frame`. Absent: `mast` with `hang`, else `post`.
   */
  mount?: 'mast' | 'post' | 'wall' | 'frame';
  /** A street name hung from a signal mast arm: panel center height above `ground`; no support. */
  hang?: number;
  /**
   * A pair of street-name panels on one post: the upper one (`lines[1]`) turns this far (radians,
   * as `atan2(dz, dx)` turns) from the lower one, which faces `dx, dz` and names `lines[0]`.
   */
  bladeTurn?: number;
}

/** Street-name panel proportions, in meters: lettering em size, panel height, side padding, width. */
export interface StreetNamePanel {
  em: number;
  height: number;
  padding: number;
  minWidth: number;
  maxWidth: number;
}

/** Overhead panel on a signal mast arm: capitals about 23 cm, a little over the MUTCD's 8 inches. */
export const STREET_NAME_MAST: Readonly<StreetNamePanel> = {
  em: 0.32,
  height: 0.5,
  padding: 0.18,
  minWidth: 1.4,
  maxWidth: 4,
};

/** Corner blade: capitals about 12 cm, as on a local street's 6-inch blade. */
export const STREET_NAME_BLADE: Readonly<StreetNamePanel> = {
  em: 0.17,
  height: 0.22,
  padding: 0.08,
  minWidth: 0.6,
  maxWidth: 1.5,
};

/** A European corner-post plate (German Zeichen 437 proportions): capitals about 14 cm. */
export const STREET_NAME_PLATE: Readonly<StreetNamePanel> = {
  em: 0.2,
  height: 0.34,
  padding: 0.12,
  minWidth: 0.8,
  maxWidth: 1.8,
};

/** A nameplate on a wall or low frame, as in Britain, France and Italy: capitals about 16 cm. */
export const STREET_NAME_WALL: Readonly<StreetNamePanel> = {
  em: 0.23,
  height: 0.4,
  padding: 0.14,
  minWidth: 0.9,
  maxWidth: 2.4,
};

/** Panel centers above a corner post's footing; the post stops under the lower panel. */
const POST_HEIGHTS = { blade: [2.9, 3.14], plate: [2.35, 2.73] } as const;
/** A wall plate's center above the ground: above heads and shop doors, below most fascias. */
export const STREET_NAME_WALL_HEIGHT = 2.7;
/** A low frame plate's center: its bottom edge about 0.9 m above the footway. */
const FRAME_HEIGHT = 1.1;

/** The panel a street-name style puts on its corner posts. */
export function streetNamePostPanel(
  appearance: Readonly<TerrainRoadSignProfile>,
): Readonly<StreetNamePanel> {
  return appearance.streetNames?.panel === 'plate' ? STREET_NAME_PLATE : STREET_NAME_BLADE;
}

/**
 * A panel's width for its legend, from Overpass-like advances so the planner needs no font (within a
 * few percent for street names). Longer legends shrink to fit the widest panel.
 */
export function streetNamePanelWidth(legend: string, panel: Readonly<StreetNamePanel>): number {
  let advance = 0;
  for (const c of legend)
    advance +=
      c === ' '
        ? 0.25
        : /[iljtfrI.,'1]/.test(c)
          ? 0.33
          : /[mwMW]/.test(c)
            ? 0.85
            : /[A-Z]/.test(c)
              ? 0.66
              : /\d/.test(c)
                ? 0.6
                : 0.56;
  return Math.min(panel.maxWidth, Math.max(panel.minWidth, advance * panel.em + panel.padding * 2));
}

/** The library font a sign letters with: the requested role or face, else the highway role. */
function signFontId(
  fonts: FontLibrary,
  appearance: Readonly<TerrainRoadSignProfile>,
  font?: string,
): string {
  const requested = font ?? appearance.font;
  const resolved = requested ? (fonts.roles?.[requested] ?? requested) : undefined;
  return resolved && fonts.fonts[resolved] ? resolved : (fonts.roles?.highway ?? fonts.defaultFont);
}

/**
 * Whether the font a profile's signs letter with has every character of a legend, so a name in a
 * script it lacks (Japanese in a Latin face) is left unposted rather than drawn as question marks.
 */
export function signFontLetters(
  fonts: FontLibrary,
  appearance: Readonly<TerrainRoadSignProfile>,
  font?: string,
): (legend: string) => boolean {
  const face = fonts.fonts[signFontId(fonts, appearance, font)];
  return (legend) =>
    face !== undefined &&
    Array.from(legend.normalize('NFC')).every(
      (char) => /\s/.test(char) || Object.hasOwn(face.glyphs, char),
    );
}

/** Lettering as 2D triangles centered on the origin, Y up. */
/**
 * Lettered legends already set, per font library: a street's name is on every corner it crosses,
 * in this tile and the next, and setting it again for each made the same triangles, as arrays of
 * arrays, every time. Bounded; the oldest set goes first.
 */
const lettered = new WeakMap<FontLibrary, Map<string, Float64Array>>();
const LETTERED_LEGENDS = 512;
const NO_LETTERS = new Float64Array(0);

/** A legend's triangles, (u, v) for each of their three corners in turn, six numbers a triangle. */
function letterTriangles(
  value: string,
  fonts: FontLibrary,
  font: string,
  options: { size: number; maxWidth: number; maxHeight: number },
): Float64Array {
  let legends = lettered.get(fonts);
  if (legends === undefined) {
    legends = new Map();
    lettered.set(fonts, legends);
  }
  const key = `${font}\u0000${options.size}\u0000${options.maxWidth}\u0000${options.maxHeight}\u0000${value}`;
  const known = legends.get(key);
  if (known !== undefined) {
    // Most recently used last.
    legends.delete(key);
    legends.set(key, known);
    return known;
  }
  const mesh = buildTextMesh(value, fonts, {
    font,
    ...options,
    align: 'center',
    verticalAlign: 'center',
    maxCharacters: 80,
  });
  const triangles = new Float64Array(Math.floor(mesh.indices.length / 3) * 6);
  for (let i = 0; i + 2 < mesh.indices.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      const index = (mesh.indices[i + j] as number) * 3;
      triangles[(i + j) * 2] = mesh.positions[index] as number;
      triangles[(i + j) * 2 + 1] = mesh.positions[index + 1] as number;
    }
  }
  legends.set(key, triangles);
  if (legends.size > LETTERED_LEGENDS) legends.delete(legends.keys().next().value as string);
  return triangles;
}

/**
 * Street names, by `mount`: a single-faced panel hung from a mast arm, a post carrying two
 * double-faced panels, a single-faced plate on a wall, or a double-faced plate on a low frame.
 * Lettered faces go to `builder`, blank backs and edges to `backs` (only the lettered faces glow
 * at night); posts, legs and straps are fixtures.
 */
function appendStreetNameSign(
  builder: TerrainSurfaceMeshBuilder,
  backs: TerrainSurfaceMeshBuilder,
  fixtures: TerrainBoxPlacement[],
  sign: SurfaceSign,
  fonts?: FontLibrary,
  font?: string,
): void {
  const appearance = sign.appearance ?? DEFAULT_ROAD_SIGN_PROFILE;
  const style = appearance.streetNames;
  const panelColor = new THREE.Color(style?.panelColor ?? appearance.exitColor);
  const ink = new THREE.Color(style?.inkColor ?? '#eeeadd');
  const edge = new THREE.Color(style?.borderColor ?? style?.inkColor ?? '#eeeadd');
  const back = new THREE.Color('#a2aaa7');
  const fontId = fonts ? signFontId(fonts, appearance, font) : undefined;
  const { x, z, ground } = sign;
  const panel = (
    legend: string,
    nx: number,
    nz: number,
    y: number,
    size: Readonly<StreetNamePanel>,
    twoFaced: boolean,
  ): number => {
    const width = streetNamePanelWidth(legend, size),
      height = size.height,
      half = 0.015,
      border = Math.min(0.03, height * 0.08);
    // `mirror` draws the far face: u and depth negate, so it reads (and winds) from behind.
    const quad = (
      target: TerrainSurfaceMeshBuilder,
      w: number,
      h: number,
      depth: number,
      color: THREE.Color,
      mirror: number,
    ): void => {
      // Corners (-w/2, -h/2), (w/2, -h/2), (w/2, h/2), (-w/2, h/2), placed without arrays.
      const u0 = -w / 2,
        u1 = w / 2;
      const v0 = -h / 2,
        v1 = h / 2;
      target.quad(
        x + nz * u0 * mirror + nx * depth * mirror,
        y + v0,
        z - nx * u0 * mirror + nz * depth * mirror,
        x + nz * u1 * mirror + nx * depth * mirror,
        y + v0,
        z - nx * u1 * mirror + nz * depth * mirror,
        x + nz * u1 * mirror + nx * depth * mirror,
        y + v1,
        z - nx * u1 * mirror + nz * depth * mirror,
        x + nz * u0 * mirror + nx * depth * mirror,
        y + v1,
        z - nx * u0 * mirror + nz * depth * mirror,
        color,
      );
    };
    const letters =
      fonts && fontId && legend
        ? letterTriangles(legend, fonts, fontId, {
            size: size.em,
            maxWidth: width - size.padding * 2,
            maxHeight: height - border * 4,
          })
        : NO_LETTERS;
    for (const mirror of twoFaced ? [1, -1] : [1]) {
      quad(builder, width, height, half, edge, mirror);
      quad(builder, width - border * 2, height - border * 2, half + 0.003, panelColor, mirror);
      for (let t = 0; t + 5 < letters.length; t += 6) {
        const u0 = letters[t] as number,
          v0 = letters[t + 1] as number;
        const u1 = letters[t + 2] as number,
          v1 = letters[t + 3] as number;
        const u2 = letters[t + 4] as number,
          v2 = letters[t + 5] as number;
        builder.triangle(
          x + nz * u0 * mirror + nx * (half + 0.007) * mirror,
          y + v0,
          z - nx * u0 * mirror + nz * (half + 0.007) * mirror,
          x + nz * u1 * mirror + nx * (half + 0.007) * mirror,
          y + v1,
          z - nx * u1 * mirror + nz * (half + 0.007) * mirror,
          x + nz * u2 * mirror + nx * (half + 0.007) * mirror,
          y + v2,
          z - nx * u2 * mirror + nz * (half + 0.007) * mirror,
          ink,
        );
      }
    }
    if (!twoFaced) {
      quad(backs, width, height, half, back, -1);
      // Edges close the gap between the two faces when seen side-on.
      for (const [w, h, cu, cv] of [
        [width, 0, 0, height / 2],
        [width, 0, 0, -height / 2],
        [0, height, width / 2, 0],
        [0, height, -width / 2, 0],
      ] as const) {
        const a: [number, number] = [cu - w / 2, cv - h / 2],
          b: [number, number] = [cu + w / 2, cv + h / 2];
        backs.face(
          [
            [x + nz * a[0] - nx * half, y + a[1], z - nx * a[0] - nz * half],
            [x + nz * b[0] - nx * half, y + b[1], z - nx * b[0] - nz * half],
            [x + nz * b[0] + nx * half, y + b[1], z - nx * b[0] + nz * half],
            [x + nz * a[0] + nx * half, y + a[1], z - nx * a[0] + nz * half],
          ],
          back,
        );
      }
    }
    return width;
  };
  const yaw = Math.atan2(sign.dx, sign.dz);
  const mount = sign.mount ?? (sign.hang !== undefined ? 'mast' : 'post');
  if (mount === 'mast') {
    const y = ground + (sign.hang ?? 7);
    const width = panel(sign.lines[0] ?? '', sign.dx, sign.dz, y, STREET_NAME_MAST, false);
    // Two straps up into the mast arm above.
    for (const u of [-1, 1])
      fixtures.push({
        x: x + sign.dz * u * (width / 2 - 0.25),
        z: z - sign.dx * u * (width / 2 - 0.25),
        y: y + STREET_NAME_MAST.height / 2 + 0.07,
        yaw,
        size: [0.05, 0.16, 0.04],
        color: '#626d73',
      });
    return;
  }
  if (mount === 'wall') {
    panel(
      sign.lines[0] ?? '',
      sign.dx,
      sign.dz,
      ground + STREET_NAME_WALL_HEIGHT,
      STREET_NAME_WALL,
      false,
    );
    return;
  }
  if (mount === 'frame') {
    const y = ground + FRAME_HEIGHT;
    const width = panel(sign.lines[0] ?? '', sign.dx, sign.dz, y, STREET_NAME_WALL, true);
    const top = y + STREET_NAME_WALL.height / 2;
    for (const u of [-1, 1])
      fixtures.push({
        x: x + sign.dz * u * (width / 2 - 0.1),
        z: z - sign.dx * u * (width / 2 - 0.1),
        y: (ground + top) / 2,
        yaw,
        size: [0.06, top - ground, 0.06],
        color: '#3a4044',
      });
    return;
  }
  const size = streetNamePostPanel(appearance);
  const heights = POST_HEIGHTS[size === STREET_NAME_PLATE ? 'plate' : 'blade'];
  const turn = sign.bladeTurn ?? Math.PI / 2;
  const upper: [number, number] = [
    sign.dx * Math.cos(turn) - sign.dz * Math.sin(turn),
    sign.dx * Math.sin(turn) + sign.dz * Math.cos(turn),
  ];
  // The panels sit on the post, not around it: a post through them would hide the middle
  // letter. A saddle under the lower panel, and a bracket in the gap between the two.
  const half = size.height / 2;
  const post = ground + heights[0] - half;
  fixtures.push(
    { x, z, y: (ground + post) / 2, yaw, size: [0.075, post - ground, 0.075], color: '#9ca5a4' },
    { x, z, y: post - 0.02, yaw, size: [0.1, 0.05, 0.1], color: '#9ca5a4' },
    {
      x,
      z,
      y: ground + (heights[0] + heights[1]) / 2,
      yaw,
      size: [0.07, heights[1] - heights[0] - half * 2 + 0.04, 0.07],
      color: '#9ca5a4',
    },
  );
  panel(sign.lines[0] ?? '', sign.dx, sign.dz, ground + heights[0], size, true);
  panel(sign.lines[1] ?? '', upper[0], upper[1], ground + heights[1], size, true);
}

export function appendSurfaceSign(
  builder: TerrainSurfaceMeshBuilder,
  fixtures: TerrainBoxPlacement[],
  sign: SurfaceSign,
  fonts?: FontLibrary,
  font?: string,
  routeShields?: TerrainRouteShieldLibrary,
  /** Blank backs and edges; with the lettered faces when omitted. Only faces glow at night. */
  backs: TerrainSurfaceMeshBuilder = builder,
): void {
  if (sign.kind === 'street-name') {
    appendStreetNameSign(builder, backs, fixtures, sign, fonts, font);
    return;
  }
  const { x, z, dx, dz, ground } = sign;
  const appearance = sign.appearance ?? DEFAULT_ROAD_SIGN_PROFILE;
  const designs = sign.routeShield
    ? routeShields?.shields[sign.routeShield.network]?.variants
    : undefined;
  const route =
    designs?.[Math.min((sign.routeShield?.ref.length ?? 0) > 2 ? 1 : 0, designs.length - 1)];
  if (sign.kind === 'route' && !route) return;
  const circularSpeed = sign.kind === 'speed' && appearance.speedSign === 'circle';
  const panelColor =
    sign.panelColor ??
    (sign.kind === 'attraction'
      ? appearance.attractionColor
      : sign.span
        ? appearance.motorwayColor
        : appearance.exitColor);
  const panelLight = new THREE.Color(panelColor);
  const guideInk =
    panelLight.r * 0.2126 + panelLight.g * 0.7152 + panelLight.b * 0.0722 > 0.45
      ? '#303735'
      : '#eeeadd';
  const guide = sign.kind === 'guide' || sign.kind === 'exit' || sign.kind === 'attraction';
  const speedScale = sign.pattern === 'freeway-speed' ? 1.4 : 1;
  const width = route
    ? 1.1 * route.aspect
    : sign.span
      ? Math.min(8, sign.span - 1)
      : guide
        ? 3.4
        : sign.kind === 'speed'
          ? 0.85 * speedScale
          : 0.9;
  const height = route
    ? 1.1
    : circularSpeed
      ? width
      : sign.span
        ? 2.6
        : guide
          ? 1.8
          : sign.kind === 'speed'
            ? 1.15 * speedScale
            : 0.9;
  const y = ground + (sign.span ? 7.5 : guide ? 3.1 : sign.pattern === 'freeway-speed' ? 3 : 2.6);
  const yaw = Math.atan2(dx, dz);
  const box = (u: number, cy: number, w: number, h: number, depth: number): void => {
    fixtures.push({
      x: x + dz * u - (sign.span ? dx * 0.4 : 0),
      z: z - dx * u - (sign.span ? dz * 0.4 : 0),
      y: cy,
      yaw,
      size: [w, h, depth],
      color: '#9ca5a4',
    });
  };
  if (sign.span) {
    for (const side of [-1, 1]) {
      box((side * sign.span) / 2, (ground + y + 1.15) / 2, 0.28, y + 1.15 - ground, 0.28);
      box((side * sign.span) / 2, ground + 0.18, 0.8, 0.36, 0.8);
    }
    for (const rise of [-0.85, 0.85]) box(0, y + rise, sign.span, 0.16, 0.3);
    for (let u = -sign.span / 2; u <= sign.span / 2; u += 2) box(u, y, 0.12, 1.7, 0.3);
  } else {
    for (const u of guide ? [-width * 0.32, width * 0.32] : [0])
      box(u, (ground + y) / 2, 0.075, y - ground, 0.075);
  }
  const face = (
    points: readonly (readonly [number, number])[],
    depth: number,
    color: string,
    target: TerrainSurfaceMeshBuilder = builder,
  ): void => {
    target.face(
      points.map(([u, v]) => [x + dz * u + dx * depth, y + v, z - dx * u + dz * depth] as const),
      new THREE.Color(color),
    );
  };
  const rect = (u: number, v: number, w: number, h: number, depth: number, color: string): void =>
    face(
      [
        [u - w / 2, v - h / 2],
        [u + w / 2, v - h / 2],
        [u + w / 2, v + h / 2],
        [u - w / 2, v + h / 2],
      ],
      depth,
      color,
    );
  const text = (value: string, cy: number, w: number, h: number, color: string, cx = 0): void => {
    if (!fonts || !value) return;
    const mesh = buildTextMesh(value, fonts, {
      font: signFontId(fonts, appearance, font),
      maxWidth: w,
      maxHeight: h,
      size: h * 2,
      align: 'center',
      verticalAlign: 'center',
      maxCharacters: 80,
    });
    for (let i = 0; i < mesh.indices.length; i += 3) {
      const points: [number, number][] = [];
      for (let j = 0; j < 3; j++) {
        const index = (mesh.indices[i + j] as number) * 3;
        points.push([
          cx + (mesh.positions[index] as number),
          cy + (mesh.positions[index + 1] as number),
        ]);
      }
      face(points, 0.065, color);
    }
  };
  if (route) {
    route.layers.forEach((layer, n) => {
      for (let i = 0; i < layer.indices.length; i += 3) {
        const points = layer.indices
          .slice(i, i + 3)
          .map(
            (index) =>
              [
                (layer.positions[index * 2] as number) * width,
                (layer.positions[index * 2 + 1] as number) * height,
              ] as [number, number],
          );
        face(points, 0.055 + n * 0.00005, layer.color);
        if (n === 0) face([...points].reverse(), -0.055, '#a2aaa7', backs);
      }
    });
    const label = (value: string, box: readonly number[], color: string): void =>
      text(
        value,
        (box[1] as number) * height,
        (box[2] as number) * width,
        (box[3] as number) * height,
        color,
        (box[0] as number) * width,
      );
    label(sign.routeShield?.ref ?? '', route.textBox, route.textColor);
    for (const legend of route.legends) label(legend.text, legend.box, legend.color);
    return;
  }
  const polygon = (scale: number): [number, number][] => {
    if (circularSpeed)
      return Array.from({ length: 32 }, (_, i) => {
        const angle = (i * Math.PI) / 16;
        return [Math.cos(angle) * width * 0.5 * scale, Math.sin(angle) * height * 0.5 * scale];
      });
    if (sign.kind === 'stop')
      return Array.from({ length: 8 }, (_, i) => {
        const angle = Math.PI / 8 + (i * Math.PI) / 4;
        return [Math.cos(angle) * width * 0.54 * scale, Math.sin(angle) * height * 0.54 * scale];
      });
    if (sign.kind === 'yield')
      return [
        [(-width / 2) * scale, (height / 2) * scale],
        [(width / 2) * scale, (height / 2) * scale],
        [0, (-height / 2) * scale],
      ];
    return [
      [(-width / 2) * scale, (-height / 2) * scale],
      [(width / 2) * scale, (-height / 2) * scale],
      [(width / 2) * scale, (height / 2) * scale],
      [(-width / 2) * scale, (height / 2) * scale],
    ];
  };
  const edge = polygon(1);
  face([...edge].reverse(), -0.055, '#a2aaa7', backs);
  for (let i = 0; i < edge.length; i++) {
    const a = edge[i] as [number, number],
      b = edge[(i + 1) % edge.length] as [number, number];
    backs.face(
      [
        [x + dz * a[0] - dx * 0.055, y + a[1], z - dx * a[0] - dz * 0.055],
        [x + dz * b[0] - dx * 0.055, y + b[1], z - dx * b[0] - dz * 0.055],
        [x + dz * b[0] + dx * 0.055, y + b[1], z - dx * b[0] + dz * 0.055],
        [x + dz * a[0] + dx * 0.055, y + a[1], z - dx * a[0] + dz * 0.055],
      ],
      new THREE.Color('#a2aaa7'),
    );
  }
  face(
    edge,
    0.055,
    sign.kind === 'yield' || circularSpeed ? '#bd3027' : guide ? guideInk : '#eeeadd',
  );
  face(
    polygon(sign.kind === 'yield' ? 0.76 : circularSpeed ? 0.78 : 0.93),
    0.058,
    sign.kind === 'stop'
      ? '#bd3027'
      : guide
        ? panelColor
        : sign.kind === 'speed' && !circularSpeed
          ? '#303735'
          : '#eeeadd',
  );
  if (sign.kind === 'speed' && !circularSpeed)
    rect(0, 0, width * 0.87, height * 0.91, 0.061, '#eeeadd');
  if (sign.kind === 'stop') {
    text(appearance.stopLabel, 0, width * 0.77, height * 0.3, '#eeeadd');
    if (sign.allWay && appearance.allWayLabel) {
      rect(0, -0.7, 0.85, 0.27, 0.055, '#eeeadd');
      rect(0, -0.7, 0.8, 0.22, 0.058, '#bd3027');
      text(appearance.allWayLabel, -0.7, 0.72, 0.12, '#eeeadd');
    }
  } else if (sign.kind === 'yield') {
    const words = appearance.yieldLabel.split('\n').filter(Boolean);
    words.forEach((word, i) => {
      text(word, words.length > 1 ? 0.23 - i * 0.17 : 0.14, 0.5, 0.13, '#bd3027');
    });
  } else if (circularSpeed) {
    const unit = sign.lines[1] ?? '';
    const showUnit = appearance.showSpeedUnit || unit !== appearance.speedUnit;
    text(sign.lines[0] ?? '', showUnit ? height * 0.07 : 0, width * 0.62, height * 0.38, '#303735');
    if (showUnit) text(unit, -height * 0.24, width * 0.5, height * 0.1, '#303735');
  } else if (sign.kind === 'speed') {
    text('SPEED', 0.37 * speedScale, 0.67 * speedScale, 0.13 * speedScale, '#303735');
    text('LIMIT', 0.18 * speedScale, 0.67 * speedScale, 0.13 * speedScale, '#303735');
    text(sign.lines[0] ?? '', -0.1 * speedScale, 0.66 * speedScale, 0.32 * speedScale, '#303735');
    text(sign.lines[1] ?? '', -0.4 * speedScale, 0.61 * speedScale, 0.11 * speedScale, '#303735');
  } else {
    const lines = sign.lines.slice(0, 3);
    lines.forEach((line, i) => {
      text(
        line,
        height * (0.3 - i * (sign.arrow ? 0.21 : 0.29)),
        width * 0.88,
        height * 0.17,
        guideInk,
      );
    });
    if (sign.arrow) {
      // A separate lower row prevents arrows from colliding with a third destination line.
      const v = -height * 0.34,
        scale = height * 0.1;
      const angle =
        sign.arrow === 'down' ? 0 : sign.arrow === 'right' ? Math.PI * 0.75 : -Math.PI * 0.75;
      const arrow: [number, number][] = [
        [-0.2, 1],
        [0.2, 1],
        [0.2, 0],
        [0.8, 0],
        [0, -1],
        [-0.8, 0],
        [-0.2, 0],
      ];
      // Concave silhouette: use two convex faces so batching keeps correct triangulation.
      const transformed = arrow.map(([u, w]): [number, number] => [
        (u * Math.cos(angle) - w * Math.sin(angle)) * scale,
        v + (u * Math.sin(angle) + w * Math.cos(angle)) * scale,
      ]);
      face(
        [
          transformed[0] as [number, number],
          transformed[1] as [number, number],
          transformed[2] as [number, number],
          transformed[6] as [number, number],
        ],
        0.065,
        guideInk,
      );
      face(
        [
          transformed[3] as [number, number],
          transformed[4] as [number, number],
          transformed[5] as [number, number],
        ],
        0.065,
        guideInk,
      );
    }
  }
}
