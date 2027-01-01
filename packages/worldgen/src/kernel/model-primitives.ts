/** Small hard-surface primitives shared by reusable models and procedural facades. */
import { dmath } from '@bendyline/molen-kernel/determinism';
import type { MeshBufferBuilder } from './mesh-buffers';
import { parseColor } from './schema-common';
import type { Vec2, Vec3 } from './types';

/** Cuboid with hard normals, metric UVs, and a rotation about +Y. */
export function modelBox(
  out: MeshBufferBuilder,
  center: Vec3,
  size: Vec3,
  color: string,
  yaw = 0,
  materialRef = 'palette:#ffffff',
): void {
  const c = dmath.cos(yaw),
    s = dmath.sin(yaw);
  const transform = (p: Vec3): Vec3 => [
    center[0] + p[0] * c + p[2] * s,
    center[1] + p[1],
    center[2] - p[0] * s + p[2] * c,
  ];
  const x = size[0] / 2,
    y = size[1] / 2,
    z = size[2] / 2;
  const faces: Array<[Vec3[], Vec3]> = [
    [
      [
        [-x, -y, z],
        [x, -y, z],
        [x, y, z],
        [-x, y, z],
      ],
      [0, 0, 1],
    ],
    [
      [
        [x, -y, -z],
        [-x, -y, -z],
        [-x, y, -z],
        [x, y, -z],
      ],
      [0, 0, -1],
    ],
    [
      [
        [x, -y, z],
        [x, -y, -z],
        [x, y, -z],
        [x, y, z],
      ],
      [1, 0, 0],
    ],
    [
      [
        [-x, -y, -z],
        [-x, -y, z],
        [-x, y, z],
        [-x, y, -z],
      ],
      [-1, 0, 0],
    ],
    [
      [
        [-x, y, z],
        [x, y, z],
        [x, y, -z],
        [-x, y, -z],
      ],
      [0, 1, 0],
    ],
    [
      [
        [-x, -y, -z],
        [x, -y, -z],
        [x, -y, z],
        [-x, -y, z],
      ],
      [0, -1, 0],
    ],
  ];
  for (const [p, n] of faces)
    out.addQuad(
      'trim',
      materialRef,
      p.map(transform) as [Vec3, Vec3, Vec3, Vec3],
      [n[0] * c + n[2] * s, n[1], -n[0] * s + n[2] * c],
      [
        [0, 0],
        [materialRef === 'palette:#ffffff' || n[0] === 0 ? size[0] : size[2], 0],
        [
          materialRef === 'palette:#ffffff' || n[0] === 0 ? size[0] : size[2],
          materialRef !== 'palette:#ffffff' && n[1] !== 0 ? size[2] : size[1],
        ],
        [0, materialRef !== 'palette:#ffffff' && n[1] !== 0 ? size[2] : size[1]],
      ],
      parseColor(color),
    );
}

/** Raised ribbon in the XY plane, facing +Z. */
export function modelStroke(
  out: MeshBufferBuilder,
  points: readonly Vec2[],
  width: number,
  z: number,
  color: string,
): void {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1] as Vec2,
      b = points[i] as Vec2;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 1e-6) continue;
    const nx = ((-(b[1] - a[1]) / len) * width) / 2,
      ny = (((b[0] - a[0]) / len) * width) / 2;
    out.addQuad(
      'trim',
      'palette:#ffffff',
      [
        [a[0] + nx, a[1] + ny, z],
        [b[0] + nx, b[1] + ny, z],
        [b[0] - nx, b[1] - ny, z],
        [a[0] - nx, a[1] - ny, z],
      ],
      [0, 0, 1],
      [
        [0, 0],
        [len, 0],
        [len, width],
        [0, width],
      ],
      parseColor(color),
    );
  }
}

/** What a prism part adds to a box: see `LandmarkBoxPart`. */
export interface PrismShape {
  sides?: number;
  axis?: 'x' | 'y' | 'z';
  top?: number;
  pitch?: number;
  yaw?: number;
}

/**
 * A prism inside a box of `size`: a column, a wheel, a tank or a cone frustum. `sides` faces round
 * its axis (4, the box's own, when absent), its far end `top` times as wide as its near one, tipped
 * by `pitch` (the +Z end up) and then turned by `yaw` about +Y. Hard normals; every flat of a prism
 * of 4 or 8 sides lies on the box.
 */
export function modelPrism(
  out: MeshBufferBuilder,
  center: Vec3,
  size: Vec3,
  color: string,
  { sides = 4, axis = 'y', top = 1, pitch = 0, yaw = 0 }: PrismShape,
  materialRef = 'palette:#ffffff',
): void {
  const cy = dmath.cos(yaw),
    sy = dmath.sin(yaw),
    cp = dmath.cos(pitch),
    sp = dmath.sin(pitch);
  // Across the axis (u, v) and along it (w), in halves of the box.
  const [u, v, w] =
    axis === 'y'
      ? [size[0], size[2], size[1]]
      : axis === 'z'
        ? [size[0], size[1], size[2]]
        : [size[2], size[1], size[0]];
  const reach = 0.5 / dmath.cos(dmath.PI / sides);
  const place = (a: number, b: number, along: number, scale: number): Vec3 => {
    const pu = a * u * scale,
      pv = b * v * scale,
      pw = along * w;
    const p: Vec3 = axis === 'y' ? [pu, pw, pv] : axis === 'z' ? [pu, pv, pw] : [pw, pv, pu];
    const y = p[1] * cp + p[2] * sp,
      z = -p[1] * sp + p[2] * cp;
    return [center[0] + p[0] * cy + z * sy, center[1] + y, center[2] - p[0] * sy + z * cy];
  };
  const ring: Vec2[] = [];
  for (let i = 0; i < sides; i++) {
    const angle = ((i + 0.5) * dmath.TAU) / sides;
    ring.push([dmath.cos(angle) * reach, dmath.sin(angle) * reach]);
  }
  const middle = place(0, 0, 0, 1);
  const rgb = parseColor(color);
  /** The unit normal of a face, turned away from the prism's middle. */
  const outward = (a: Vec3, b: Vec3, c: Vec3): Vec3 => {
    const e: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const f: Vec3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n: Vec3 = [
      e[1] * f[2] - e[2] * f[1],
      e[2] * f[0] - e[0] * f[2],
      e[0] * f[1] - e[1] * f[0],
    ];
    const length = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]);
    if (length < 1e-12) return [0, 1, 0];
    const facing =
      n[0] * (a[0] - middle[0]) + n[1] * (a[1] - middle[1]) + n[2] * (a[2] - middle[2]);
    const sign = (facing < 0 ? -1 : 1) / length;
    return [n[0] * sign, n[1] * sign, n[2] * sign];
  };
  for (let i = 0; i < sides; i++) {
    const [a0, b0] = ring[i] as Vec2;
    const [a1, b1] = ring[(i + 1) % sides] as Vec2;
    const near0 = place(a0, b0, -0.5, 1),
      near1 = place(a1, b1, -0.5, 1);
    if (top > 0) {
      const far1 = place(a1, b1, 0.5, top),
        far0 = place(a0, b0, 0.5, top);
      out.addQuad(
        'trim',
        materialRef,
        [near0, near1, far1, far0],
        outward(near0, near1, far1),
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
        rgb,
      );
    } else {
      const tip = place(0, 0, 0.5, 1);
      out.addTriangle(
        'trim',
        materialRef,
        [near0, near1, tip],
        outward(near0, near1, tip),
        [
          [0, 0],
          [1, 0],
          [0.5, 1],
        ],
        rgb,
      );
    }
  }
  for (const [end, scale] of [
    [-0.5, 1],
    [0.5, top],
  ] as const) {
    if (scale <= 0) continue;
    const rim = ring.map(([a, b]) => place(a, b, end, scale));
    const normal = outward(rim[0] as Vec3, rim[1] as Vec3, rim[2] as Vec3);
    for (let i = 2; i < sides; i++)
      out.addTriangle(
        'trim',
        materialRef,
        [rim[0] as Vec3, rim[i - 1] as Vec3, rim[i] as Vec3],
        normal,
        [
          [0, 0],
          [1, 0],
          [1, 1],
        ],
        rgb,
      );
  }
}
