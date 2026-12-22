import { describe, expect, it } from 'vitest';
import { MeshBufferBuilder } from '../dist/kernel.mjs';
import { loft } from '../scripts/authored-structure-mesh.mjs';
import { area, outward } from '../scripts/outward-faces.mjs';
import { box, quad } from '../scripts/structure-mesh.mjs';

const white = [1, 1, 1];
const ring = (y, half) => [
  [-half, y, half],
  [half, y, half],
  [half, y, -half],
  [-half, y, -half],
];
/** What a build draws, as plain records. */
function drawn(build, ...rest) {
  const faces = [];
  const record = (slot, _ref, points, normal) => faces.push({ slot, points, normal });
  build({ addQuad: record, addTriangle: record, addConvexPolygon: record }, ...rest);
  return faces;
}
const middle = (points) =>
  [0, 1, 2].map((axis) => points.reduce((sum, p) => sum + p[axis], 0) / points.length);
/** Whether a face of a solid round [0, height, 0] looks away from its middle. */
const looksOut = ({ points, normal }, height) =>
  middle(points).reduce((sum, v, axis) => sum + (v - (axis === 1 ? height : 0)) * normal[axis], 0) >
  0;

describe('outward', () => {
  const solid = (out) => box(out, 'wall', [-5, 0, -5], [5, 8, 5], white);

  it('draws a model without holes exactly as authored', () => {
    expect(drawn(outward(solid))).toEqual(drawn(solid));
  });

  it('turns a loft whose rings run the wrong way round, adding nothing', () => {
    const tower = (out) =>
      loft(
        out,
        'wall',
        [ring(0, 4), ring(20, 2)].map((r) => r.slice().reverse()),
        white,
      );
    expect(drawn(tower).filter((face) => looksOut(face, 10))).toHaveLength(0);
    const faces = drawn(outward(tower));
    expect(faces).toHaveLength(6);
    // The base lies on the ground, where nobody sees it.
    const seen = faces.filter(({ points }) => middle(points)[1] > 0.1);
    expect(seen.every((face) => looksOut(face, 10))).toBe(true);
  });

  it('hands on normals at unit length, as glTF asks', () => {
    const floor = (out) => out.addQuad('paving', 'ref', ring(1, 3), [0, 4.2, 0], undefined, white);
    for (const { normal } of drawn(outward(floor)))
      expect(Math.hypot(...normal)).toBeCloseTo(1, 12);
  });

  it('gives a sheet seen from both sides a back, once', () => {
    const screen = (out) =>
      quad(
        out,
        'wall',
        [
          [-3, 0, 0],
          [3, 0, 0],
          [3, 4, 0],
          [-3, 4, 0],
        ],
        [0, 0, 1],
        white,
      );
    const faces = drawn(outward(screen));
    expect(faces.map(({ normal }) => Math.sign(normal[2]))).toEqual([1, -1]);
    const both = outward((out) => {
      screen(out);
      quad(
        out,
        'wall',
        [
          [-3, 0, 0],
          [3, 0, 0],
          [3, 4, 0],
          [-3, 4, 0],
        ],
        [0, 0, -1],
        white,
      );
    });
    expect(drawn(both)).toHaveLength(2);
  });

  it('leaves the inside of a closed building alone and finds the underside of an eave', () => {
    const house = (out) => {
      for (const [a, b, n] of [
        [
          [-5, 5],
          [5, 5],
          [0, 0, 1],
        ],
        [
          [5, 5],
          [5, -5],
          [1, 0, 0],
        ],
        [
          [5, -5],
          [-5, -5],
          [0, 0, -1],
        ],
        [
          [-5, -5],
          [-5, 5],
          [-1, 0, 0],
        ],
      ])
        quad(
          out,
          'wall',
          [
            [a[0], 0, a[1]],
            [b[0], 0, b[1]],
            [b[0], 6, b[1]],
            [a[0], 6, a[1]],
          ],
          n,
          white,
        );
      quad(
        out,
        'roof',
        [
          [-7, 6, 7],
          [7, 6, 7],
          [7, 6, -7],
          [-7, 6, -7],
        ],
        [0, 1, 0],
        white,
      );
    };
    const faces = drawn(outward(house));
    expect(faces).toHaveLength(6);
    expect(faces.at(-1)).toMatchObject({ slot: 'roof', normal: [-0, -1, -0] });
  });

  it('keeps to a triangle budget, the largest backs first, and reads one by level', () => {
    const screens = (out) => {
      for (const [x, size] of [
        [-20, 1],
        [0, 6],
        [20, 3],
      ])
        quad(
          out,
          'wall',
          [
            [x, 0, 0],
            [x + size, 0, 0],
            [x + size, size, 0],
            [x, size, 0],
          ],
          [0, 0, 1],
          white,
        );
    };
    const added = drawn(outward(screens, { maxTriangles: 8 })).slice(3);
    expect(added.map(({ points }) => points[0][0])).toEqual([0]);
    const byLevel = outward(screens, { maxTriangles: [6, 8, 100] });
    expect([0, 1, 2].map((level) => drawn(byLevel, level).length)).toEqual([3, 4, 6]);
  });

  it('makes room at a far level by leaving out what nothing can see, and never up close', () => {
    const stacked = (out) => {
      box(out, 'wall', [-5, 0, -5], [5, 8, 5], white);
      box(out, 'wall', [-5, 8, -5], [5, 12, 5], white);
      quad(
        out,
        'trim',
        [
          [-5, 12, 0],
          [5, 12, 0],
          [5, 14, 0],
          [-5, 14, 0],
        ],
        [0, 0, 1],
        white,
      );
    };
    const signs = (faces) => faces.filter(({ slot }) => slot === 'trim').length;
    const far = drawn(outward(stacked, { maxTriangles: 26 }));
    expect([far.length, signs(far)]).toEqual([13, 2]);
    // The base's underside went; both boxes still have their four walls.
    expect(far.filter(({ slot, normal }) => slot === 'wall' && normal[1] === 0)).toHaveLength(8);
    const near = drawn(outward(stacked));
    expect([near.length, signs(near)]).toEqual([14, 2]);
  });

  it('passes see-through surfaces by: never turned, never hiding what is behind', () => {
    const shed = (out) => {
      solid(out);
      quad(
        out,
        'glass',
        [
          [-3, 0, 9],
          [3, 0, 9],
          [3, 4, 9],
          [-3, 4, 9],
        ],
        [0, 0, 1],
        white,
      );
    };
    expect(drawn(outward(shed, { open: ['glass'] }))).toEqual(drawn(shed));
  });

  it('keeps what showed through a mended face in front of it', () => {
    const tower = (out) => {
      loft(
        out,
        'wall',
        [ring(0, 4), ring(20, 4)].map((r) => r.slice().reverse()),
        white,
      );
      // A pane set 12 cm into the wall that was not drawn.
      quad(
        out,
        'glass',
        [
          [-1, 8, 3.88],
          [1, 8, 3.88],
          [1, 11, 3.88],
          [-1, 11, 3.88],
        ],
        [0, 0, 1],
        white,
      );
    };
    const faces = drawn(outward(tower));
    const front = faces.find(({ slot, normal }) => slot === 'wall' && normal[2] > 0.9);
    const side = faces.find(({ slot, normal }) => slot === 'wall' && normal[0] > 0.9);
    expect(front.points.every((p) => p[2] < 3.88 && p[2] > 3.8)).toBe(true);
    expect(side.points.every((p) => Math.abs(p[0] - 4) < 1e-9)).toBe(true);
    // Never past the model's own extent: generators pin its height.
    expect(Math.max(...faces.flatMap(({ points }) => points.map((p) => p[1])))).toBe(20);
  });

  it('gives no back to a soffit with the tiles close under it, and does not move walls for trim', () => {
    const level = (slot, y, up) => (out) =>
      quad(
        out,
        slot,
        [
          [-4, y, 4],
          [4, y, 4],
          [4, y, -4],
          [-4, y, -4],
        ],
        [0, up, 0],
        white,
      );
    const eave = outward((out) => {
      level('tile', 5, 1)(out);
      level('soffit', 5.1, -1)(out);
    });
    expect(drawn(eave).filter(({ slot }) => slot === 'soffit')).toHaveLength(1);
    const screen = outward((out) => {
      quad(
        out,
        'wall',
        [
          [-4, 0, 0],
          [4, 0, 0],
          [4, 6, 0],
          [-4, 6, 0],
        ],
        [0, 0, 1],
        white,
      );
      box(out, 'trim', [-1, 2, 0.03], [1, 2.2, 0.2], white);
    });
    const walls = drawn(screen).filter(({ slot }) => slot === 'wall');
    expect(walls).toHaveLength(2);
    expect(walls.flatMap(({ points }) => points).every((p) => p[2] === 0)).toBe(true);
  });

  it('leaves a ceiling drawn over its roof alone, and mends both sides of a thin wall', () => {
    const hall = outward((out) => {
      box(out, 'roof', [-9, 0, -9], [9, 1, 9], white);
      quad(
        out,
        'ceiling',
        [
          [-8, 1.1, 8],
          [8, 1.1, 8],
          [8, 1.1, -8],
          [-8, 1.1, -8],
        ],
        [0, -1, 0],
        white,
      );
    });
    const ceiling = drawn(hall).filter(({ slot }) => slot === 'ceiling');
    expect(ceiling.map(({ normal }) => normal[1])).toEqual([-1]);
    const side = (x, way) => (out) =>
      quad(
        out,
        'parapet',
        [
          [x, 0, 5],
          [x, 0, -5],
          [x, 1, -5],
          [x, 1, 5],
        ],
        [way, 0, 0],
        white,
      );
    const parapet = outward((out) => {
      side(0, 1)(out);
      side(0.2, -1)(out);
    });
    const ways = drawn(parapet).map(({ points, normal }) => `${points[0][0]}:${normal[0]}`);
    expect(ways).toContain('0:-1');
    expect(ways).toContain('0.2:1');
  });

  it('does not bring a turned face out through the surface that hides it', () => {
    const flat = (slot, y, up, half) => (out) =>
      quad(
        out,
        slot,
        [
          [-half, y, half],
          [half, y, half],
          [half, y, -half],
          [-half, y, -half],
        ],
        [0, up, 0],
        white,
      );
    // A deck over a river: its stone faces up, hidden by the road, and is open below.
    const bridge = outward(
      (out) => {
        flat('road', 5.2, 1, 8)(out);
        flat('rail', 5.25, -1, 1)(out);
        flat('stone', 5, 1, 7)(out);
      },
      { grade: -6 },
    );
    const stone = drawn(bridge).filter(({ slot }) => slot === 'stone');
    expect(stone.every(({ points }) => points.every((p) => p[1] === 5))).toBe(true);
  });

  it('records a flat with a hole as its triangles', () => {
    const hall = (out) =>
      out.addCap(
        'roof',
        'palette:#ffffff',
        [
          [-5, 5],
          [5, 5],
          [5, -5],
          [-5, -5],
        ],
        [
          [
            [-1, 1],
            [-1, -1],
            [1, -1],
            [1, 1],
          ],
        ],
        () => 6,
        [0, -1, 0],
        (p) => p,
        white,
      );
    const faces = drawn(outward(hall));
    const across = faces.filter(({ normal }) => normal[1] > 0);
    const size = across.reduce((sum, { points }) => sum + area(points), 0);
    expect(size).toBeCloseTo(96, 6);
  });

  it('keeps the back of a ceiling under the tiles it pokes through', () => {
    const slope = (slot, low, high, up) => (out) =>
      quad(
        out,
        slot,
        [
          [-9, low, 5],
          [9, low, 5],
          [9, high, -5],
          [-9, high, -5],
        ],
        [0, up, up * 0.1],
        white,
      );
    const roof = outward((out) => {
      box(out, 'wall', [-9, 0, -5], [9, 3, 5], white);
      slope('tile', 5, 8, 1)(out);
      // Below the tiles at the ridge, above them at the eave.
      slope('timber', 5.1, 7.8, -1)(out);
    });
    const faces = drawn(roof);
    const back = faces.find(({ slot, normal }) => slot === 'timber' && normal[1] > 0);
    const eave = back.points.filter((p) => p[2] > 4).map((p) => p[1]);
    expect(Math.max(...eave)).toBeLessThan(5);
  });

  it('turns a roof whose rim rests on a cornice of another material', () => {
    const hall = outward((out) => {
      for (const [x0, z0, x1, z1] of [
        [-10, 9, 10, 10],
        [-10, -10, 10, -9],
        [-10, -9, -9, 9],
        [9, -9, 10, 9],
      ])
        box(out, 'trim', [x0, 0, z0], [x1, 5.8, z1], white);
      quad(
        out,
        'roof',
        [
          [-10, 6, 10],
          [10, 6, 10],
          [10, 6, -10],
          [-10, 6, -10],
        ],
        [0, -1, 0],
        white,
      );
    });
    const ways = drawn(hall)
      .filter(({ slot }) => slot === 'roof')
      .map(({ normal }) => normal[1]);
    expect(ways).toContain(1);
  });

  it('never moves the back of a roof out over it', () => {
    const slab = (slot, y, up, half) => (out) =>
      quad(
        out,
        slot,
        [
          [-half, y, half],
          [half, y, half],
          [half, y, -half],
          [-half, y, -half],
        ],
        [0, up, 0],
        white,
      );
    const canopy = outward((out) => {
      slab('roof', 5, 1, 6)(out);
      // The underside of a wide gutter board over part of it.
      slab('trim', 5.2, -1, 3)(out);
    });
    const roof = drawn(canopy).filter(({ slot }) => slot === 'roof');
    expect(roof.length).toBeGreaterThan(1);
    expect(roof.every(({ points }) => points.every((p) => p[1] === 5))).toBe(true);
  });

  it('leaves natural ground alone, and lets it hide what is behind it', () => {
    const bank = (out) =>
      quad(
        out,
        'rock',
        [
          [-9, 0, 4],
          [9, 0, 4],
          [9, 6, 0],
          [-9, 6, 0],
        ],
        [0, 0.55, 0.83],
        white,
      );
    expect(drawn(outward(bank))).toHaveLength(2);
    expect(drawn(outward(bank, { ground: ['rock'] }))).toEqual(drawn(bank));
  });

  it('repairs once when wrapped builders call each other, and draws into a real mesh', () => {
    const part = outward((out) =>
      quad(
        out,
        'wall',
        [
          [-3, 0, 0],
          [3, 0, 0],
          [3, 4, 0],
          [-3, 4, 0],
        ],
        [0, 0, 1],
        white,
      ),
    );
    const whole = outward((out) => {
      part(out);
      // Stands against the part's back, so it needs none.
      box(out, 'wall', [-4, 0, -2], [4, 5, 0], white);
    });
    expect(drawn(whole)).toHaveLength(7);
    const mesh = new MeshBufferBuilder();
    whole(mesh);
    expect(mesh.finalize().triangleCount).toBe(14);
  });

  it('judges a twisted roof on the two triangles it is drawn as, not on their average', () => {
    const roof = (out) => {
      solid(out);
      // Ridge and eave out of parallel: the quad folds along its diagonal.
      quad(
        out,
        'roof',
        [
          [-5, 8, 5],
          [5, 8, 5.6],
          [5, 12, 0.6],
          [-5, 12, -0.6],
        ],
        [0, 0.8, 0.6],
        white,
      );
      quad(
        out,
        'roof',
        [
          [5, 8, -5.6],
          [-5, 8, -5],
          [-5, 12, -0.6],
          [5, 12, 0.6],
        ],
        [0, 0.8, -0.6],
        white,
      );
    };
    const slopes = drawn(outward(roof)).filter(({ slot }) => slot === 'roof');
    expect(slopes.slice(0, 2).map(({ normal }) => Math.sign(normal[1]))).toEqual([1, 1]);
  });

  it('finds the strip of a wall that stands over the roof behind it', () => {
    const parapet = (out) => {
      box(out, 'wall', [-20, 0, -10], [20, 19.6, 9.99], white);
      quad(
        out,
        'wall',
        [
          [-20, 0, 10],
          [20, 0, 10],
          [20, 20, 10],
          [-20, 20, 10],
        ],
        [0, 0, 1],
        white,
      );
    };
    expect(drawn(outward(parapet))).toHaveLength(8);
  });

  describe('where a face already looks that way on the same plane', () => {
    const sheet = (slot, x0, x1, y0, y1, facing, z = 0) => ({
      slot,
      points: [
        [x0, y0, z],
        [x1, y0, z],
        [x1, y1, z],
        [x0, y1, z],
      ],
      normal: [0, 0, facing],
    });
    const uvOf = ([x, y]) => [x / 2, y / 2];
    const build =
      (...sheets) =>
      (out) => {
        for (const { slot, points, normal } of sheets)
          out.addQuad(slot, 'ref', points, normal, points.map(uvOf), white);
      };
    const added = (faces, count) => faces.slice(count);
    const size = (faces) => faces.reduce((sum, { points }) => sum + area(points), 0);

    it('adds no back to a sheet whose other side the recipe drew in several parts', () => {
      const wall = build(
        sheet('wall', -4, 4, 0, 4, 1),
        sheet('lining', -4, 0, 0, 4, -1),
        sheet('lining', 0, 4, 0, 4, -1),
      );
      expect(drawn(outward(wall))).toEqual(drawn(wall));
    });

    it('cuts a back round a panel of another material, keeping its texture', () => {
      const wall = build(sheet('wall', -4, 4, 0, 4, 1), sheet('panel', -1, 1, 1, 3, -1));
      const faces = [];
      const record = (slot, _ref, points, normal, uv) => faces.push({ slot, points, normal, uv });
      outward(wall)({ addQuad: record, addTriangle: record });
      const backs = added(faces, 2);
      // The panel's own other side is under the wall.
      expect(backs.every(({ slot, normal }) => slot === 'wall' && normal[2] === -1)).toBe(true);
      expect(size(backs)).toBeCloseTo(32 - 4, 6);
      for (const { points, uv } of backs) {
        const [x, y] = middle(points);
        expect(Math.abs(x) < 1 && Math.abs(y - 2) < 1).toBe(false);
        points.forEach((p, i) => {
          for (const axis of [0, 1]) expect(uv[i][axis]).toBeCloseTo(uvOf(p)[axis], 6);
        });
      }
    });

    it('cuts a back for a recipe that gives no texture coordinates', () => {
      const sheets = [sheet('wall', -4, 4, 0, 4, 1), sheet('panel', -1, 1, 1, 3, -1)];
      const wall = (out) => {
        for (const { slot, points, normal } of sheets)
          out.addQuad(slot, 'ref', points, normal, undefined, white);
      };
      const given = [];
      const record = (_slot, _ref, _points, _normal, uv) => given.push(uv);
      outward(wall)({ addQuad: record, addTriangle: record });
      expect(given.length).toBeGreaterThan(2);
      expect(given.every((uv) => uv === undefined)).toBe(true);
    });

    it('keeps the front of a base that shingles are laid on', () => {
      const base = sheet('roof', -4, 4, 0, 4, 1);
      const shingles = [-4, -2, 0, 2].map((x) => sheet('shingle', x, x + 1.99, 0, 4, 1, 0.02));
      const faces = drawn(outward(build(base, ...shingles)));
      const fronts = faces.filter(({ slot, normal }) => slot === 'roof' && normal[2] === 1);
      expect(fronts).toHaveLength(1);
    });

    it('keeps the tiles under a ceiling that comes out over them, and puts its back below', () => {
      const flat = (slot, y, up) => ({
        slot,
        points: [
          [-4, y, -4],
          [4, y, -4],
          [4, y, 4],
          [-4, y, 4],
        ],
        normal: [0, up, 0],
      });
      const tiles = flat('tile', 5, 1);
      // Twisted: 10 cm over the tiles at two corners, 60 cm under them at the others.
      const ceiling = flat('wood', 5, -1);
      ceiling.points = ceiling.points.map(([x, y, z]) => [x, y + (x * z > 0 ? 0.1 : -0.6), z]);
      const faces = drawn(outward(build(tiles, ceiling), { grade: 0 }));
      const looking = (slot, up) =>
        faces.filter((face) => face.slot === slot && face.normal[1] * up > 0);
      expect(looking('tile', 1)).toHaveLength(1);
      for (const { points } of looking('wood', 1))
        for (const [, y] of points) expect(y).toBeLessThan(5);
    });

    it('leaves a ceiling that rests on beams where it is', () => {
      const flat = (slot, y, up, half) => ({
        slot,
        points: [
          [-4, y, -half],
          [4, y, -half],
          [4, y, half],
          [-4, y, half],
        ],
        normal: [0, up, 0],
      });
      // Too short a roof: the ceiling shows beyond it. A broad beam's top lies just under the ceiling.
      const pavilion = build(
        flat('tile', 5, 1, 4),
        flat('wood', 4.8, -1, 4.6),
        flat('beam', 4.7, 1, 1.5),
      );
      const backs = drawn(outward(pavilion)).filter(
        ({ slot, normal }) => slot === 'wood' && normal[1] > 0,
      );
      for (const { points } of backs) for (const [, y] of points) expect(y).toBeCloseTo(4.8, 6);
    });

    it('gives two sheets on one plane one back between them', () => {
      const wall = build(sheet('wall', -4, 4, 0, 4, 1), sheet('panel', -1, 1, 1, 3, 1));
      const backs = added(drawn(outward(wall)), 2);
      expect(backs.map(({ slot }) => slot)).toEqual(['wall']);
      expect(size(backs)).toBeCloseTo(32, 6);
    });

    it('turns a wall to just behind the panel on it', () => {
      const front = sheet('wall', -5, 5, 0, 8, -1, 5);
      const house = (out) => {
        box(out, 'wall', [-5, 0, -5], [5, 8, 4.5], white);
        build(front, sheet('panel', -1, 1, 1, 3, 1, 5))(out);
        // The sides, up to the front.
        box(out, 'wall', [-5, 0, 4.5], [-4.9, 8, 4.999], white);
        box(out, 'wall', [4.9, 0, 4.5], [5, 8, 4.999], white);
        box(out, 'wall', [-4.9, 7.9, 4.5], [4.9, 8, 4.999], white);
      };
      const faces = drawn(outward(house));
      const turned = faces.find(({ slot, points, normal }) => {
        return slot === 'wall' && area(points) === 80 && normal[2] === 1 && points[0][2] > 4.6;
      });
      expect(turned.points[0][2]).toBeCloseTo(4.98, 6);
    });

    describe('under a roof one can stand beneath', () => {
      const flat = (slot, y, up, [x0, x1, z0, z1]) => ({
        slot,
        points: [
          [x0, y, z0],
          [x1, y, z0],
          [x1, y, z1],
          [x0, y, z1],
        ],
        normal: [0, up, 0],
      });
      const facing = (faces, slot, up) =>
        faces.filter((face) => face.slot === slot && face.normal[1] * up > 0);
      // Paving wider than the roof, so every way down from the ceiling ends on it.
      const paving = flat('paving', 0.2, 1, [-30, 30, -30, 30]);

      it('keeps a ceiling over the paving looking down, though its back is open', () => {
        const portico = build(paving, flat('ceiling', 5, -1, [-4, 4, -2, 2]));
        const faces = drawn(outward(portico));
        expect(facing(faces, 'ceiling', -1)).toHaveLength(1);
        expect(facing(faces, 'ceiling', 1)).toHaveLength(1);
      });

      it('gives a porch roof over the paving an underside, but not in a level seen from afar', () => {
        const porch = build(paving, flat('roof', 5, 1, [-4, 4, -2, 2]));
        expect(facing(drawn(outward(porch)), 'roof', -1)).toHaveLength(1);
        expect(facing(drawn(outward(porch, { maxTriangles: 4000 })), 'roof', -1)).toHaveLength(0);
      });

      it('does not take a bank that crosses a kerb for a ceiling over its roof', () => {
        // Grass drawn from beneath, over paving seen through the bank's open ends; a kerb runs under it.
        const bank = build(
          paving,
          flat('grass', 3, -1, [-6, 6, -6, 6]),
          flat('kerb', 2.9, 1, [-6, 6, -0.8, 0.8]),
        );
        const tops = facing(drawn(outward(bank)), 'grass', 1);
        expect(tops).toHaveLength(1);
        for (const [, y] of tops[0].points) expect(y).toBeCloseTo(3, 6);
      });

      it('does not turn a wide roof that shows only in a gap between those over it', () => {
        const over = (bounds) => flat('high', 5.3, 1, bounds);
        const faces = drawn(
          outward(
            build(
              flat('low', 5, 1, [-20, 20, -20, 20]),
              over([-22, 22, -22, -17]),
              over([-22, 22, -14, 22]),
              over([-22, 1, -17, -14]),
              over([4, 22, -17, -14]),
            ),
          ),
        );
        expect(facing(faces, 'low', 1)).toHaveLength(1);
      });
    });
  });
});

it('keeps the seats of a bowl, which see the sky only low under the roof', () => {
  const flat = (y, [x0, x1], [z0, z1]) => [
    [x0, y, z1],
    [x1, y, z1],
    [x1, y, z0],
    [x0, y, z0],
  ];
  const build = (out) => {
    const quad = (slot, points, normal) =>
      out.addQuad(slot, 'palette:#ffffff', points, normal, [], [1, 1, 1]);
    quad('seat', flat(10, [-1, 1], [-2, 2]), [0, 1, 0]);
    quad('roof', flat(13, [-60, 20], [-60, 60]), [0, 1, 0]);
    // The far stand, which leaves a strip of sky between five and eight degrees.
    const far = [
      [100, 0, -90],
      [100, 0, 90],
      [100, 18.8, 90],
      [100, 18.8, -90],
    ];
    quad('stand', far, [-1, 0, 0]);
  };
  const seatsUp = (options) => {
    let up = 0;
    const add = (slot, _ref, _points, normal) => {
      if (slot === 'seat' && normal[1] > 0.9) up++;
    };
    outward(build, options)({ addQuad: add, addTriangle: add, addConvexPolygon: add });
    return up;
  };
  expect(seatsUp({})).toBe(0);
  expect(seatsUp({ bowl: true })).toBe(1);
});
