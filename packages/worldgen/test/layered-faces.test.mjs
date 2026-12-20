import assert from 'node:assert/strict';
import { test } from 'vitest';
import { layered } from '../scripts/layered-faces.mjs';

const flat = (x0, x1, z0, z1, y) => [
  [x0, y, z1],
  [x1, y, z1],
  [x1, y, z0],
  [x0, y, z0],
];
const white = [1, 1, 1];
const gray = [0.5, 0.5, 0.5];
function drawn(build, options) {
  const faces = [];
  const add = (slot, _ref, points, normal, uv, color) =>
    faces.push({ slot, points, normal, uv, color });
  layered(build, options)({ addQuad: add, addTriangle: add, addConvexPolygon: add });
  return faces;
}
const top = (out, slot, points, color = white) =>
  out.addQuad(slot, 'palette:#ffffff', points, [0, 1, 0], [], color);
const heightOf = ({ points }) => Number(points[0][1].toFixed(4));

test('lifts the roof off the wall block it lies on, whichever is drawn first', () => {
  for (const order of [
    ['wall', 'roof'],
    ['roof', 'wall'],
  ]) {
    const faces = drawn(
      (out) => {
        for (const slot of order) top(out, slot, flat(0, 10, 0, 10, 8));
      },
      { over: ['roof'] },
    );
    assert.deepEqual(Object.fromEntries(faces.map((face) => [face.slot, heightOf(face)])), {
      wall: 8,
      roof: 8.03,
    });
  }
});

test('moves every strip of a roof when one of them covers a wall', () => {
  const faces = drawn(
    (out) => {
      top(out, 'wall', flat(0, 1, 0, 1, 5));
      for (let x = 0; x < 5; x++) top(out, 'roof', flat(x, x + 1, 0, 1, 5));
    },
    { over: ['roof'] },
  );
  const roof = faces.filter(({ slot }) => slot === 'roof').map(heightOf);
  assert.deepEqual(
    roof.filter((y) => y > 5),
    [5.03, 5.03, 5.03, 5.03, 5.03],
  );
  // Over the four that have no wall under them, a copy keeps the old height closed.
  assert.equal(roof.filter((y) => y === 5).length, 4);
});

test('lays the smaller of two looks of one slot on top', () => {
  const faces = drawn((out) => {
    top(out, 'paving', flat(1, 2, 1, 2, 0), gray);
    top(out, 'paving', flat(0, 9, 0, 9, 0), white);
  });
  assert.deepEqual(faces.map(heightOf), [0.03, 0]);
});

test('keeps what stood just over a lifted surface clear of it', () => {
  const faces = drawn(
    (out) => {
      top(out, 'base', flat(0, 9, 0, 9, 0));
      top(out, 'paving', flat(0, 9, 0, 9, 0));
      top(out, 'line', flat(1, 2, 1, 8, 0.01));
    },
    { over: ['paving'] },
  );
  assert.deepEqual(faces.map(heightOf), [0, 0.03, 0.04]);
});

test('leaves neighbors, opposite sides and one look alone', () => {
  const faces = drawn((out) => {
    top(out, 'wall', flat(0, 5, 0, 5, 3));
    top(out, 'roof', flat(5, 9, 0, 5, 3));
    top(out, 'wall', flat(1, 2, 1, 2, 3));
    out.addQuad('soffit', '', [...flat(0, 5, 0, 5, 3)].reverse(), [0, -1, 0], [], gray);
  });
  assert.deepEqual(faces.map(heightOf), [3, 3, 3, 3]);
});

test('works on walls and hands polygons the corners they gave', () => {
  const pane = [
    [1, 1, 0],
    [2, 1, 0],
    [2, 2, 0],
    [1, 2, 0],
  ];
  const seen = [];
  const faces = [];
  const add = (slot, _ref, points, _normal, uv) => {
    if (typeof uv === 'function') points.map(uv);
    faces.push({ slot, z: Number(points[0][2].toFixed(4)) });
  };
  layered(
    (out) => {
      out.addQuad(
        'wall',
        '',
        [
          [0, 0, 0],
          [9, 0, 0],
          [9, 9, 0],
          [0, 9, 0],
        ],
        [0, 0, 1],
        [],
        white,
      );
      out.addConvexPolygon('glass', '', pane, [0, 0, 1], (p) => seen.push(p), white);
    },
    { over: ['glass'] },
  )({ addQuad: add, addTriangle: add, addConvexPolygon: add });
  assert.deepEqual(faces, [
    { slot: 'wall', z: 0 },
    { slot: 'glass', z: 0.03 },
  ]);
  assert.deepEqual(seen, pane);
});

test('finds a twisted face by the triangles it is drawn with', () => {
  const ridge = [
    [0, 0, 9],
    [9, 0, 9],
    [9, 0, 0],
    [0, 1, 0],
  ];
  const faces = drawn(
    (out) => {
      top(out, 'ground', flat(0, 9, 0, 9, 0));
      top(out, 'bank', ridge);
    },
    { over: ['bank'] },
  );
  assert.equal(heightOf(faces[0]), 0);
  assert.equal(heightOf(faces[1]), 0.03);
});

test('takes a flat with holes as the triangles it is drawn with', () => {
  const faces = drawn((out) => {
    const ring = [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
    ];
    const hole = [
      [4, 4],
      [4, 6],
      [6, 6],
      [6, 4],
    ];
    const capped = out.addCap(
      'lawn',
      'palette:#ffffff',
      ring,
      [hole],
      () => 2,
      [0, 1, 0],
      (p) => p,
    );
    assert.equal(capped, true);
    top(out, 'path', flat(1, 2, 1, 2, 2), gray);
  });
  const lawn = faces.filter(({ slot }) => slot === 'lawn');
  assert.equal(lawn.length, 8);
  assert.ok(lawn.every((face) => heightOf(face) === 2 && face.uv.length === 3));
  assert.deepEqual(faces.filter(({ slot }) => slot === 'path').map(heightOf), [2.03]);
});

test('leaves undersides on the ground where they are, when told its height', () => {
  const under = (out, slot, y, size) =>
    out.addQuad(slot, 'palette:#ffffff', flat(0, size, 0, size, y), [0, -1, 0], [], white);
  const build = (out) => {
    under(out, 'base', 0, 10);
    under(out, 'steps', 0, 2);
    under(out, 'roof', 8, 10);
    under(out, 'beam', 8, 2);
  };
  assert.deepEqual(drawn(build).map(heightOf), [0, -0.03, 8, 7.97]);
  assert.deepEqual(drawn(build, { grade: 0 }).map(heightOf), [0, 0, 8, 7.97]);
});

test('leaves a copy of a wall panel in its corner, and none of a window on its wall', () => {
  const panel = (x0, x1, y0, y1) => [
    [x0, y0, 0],
    [x1, y0, 0],
    [x1, y1, 0],
    [x0, y1, 0],
  ];
  const side = (out, slot, points, color) =>
    out.addQuad(slot, 'palette:#ffffff', points, [0, 0, 1], [], color);
  const faces = drawn((out) => {
    side(out, 'plinth', panel(0, 40, 0, 1), gray);
    side(out, 'wall', panel(0, 4, 0.5, 4), white);
    side(out, 'base', panel(100, 110, 0, 5), gray);
    side(out, 'window', panel(102, 103, 1, 2), white);
  });
  const depths = (slot) =>
    faces.filter((face) => face.slot === slot).map(({ points }) => Number(points[0][2].toFixed(3)));
  assert.deepEqual(depths('wall'), [0, 0.03]);
  assert.deepEqual(depths('window'), [0.03]);
});

test('adds no copy that would take a level over its triangle ceiling', () => {
  const build = (count) => (out) => {
    for (let i = 0; i < count; i++) top(out, 'ground', flat(i * 3, i * 3 + 1, 500, 501, 0));
    top(out, 'plinth', flat(0, 40, 0, 1, 5), gray);
    top(out, 'wall', flat(0, 4, 0.5, 4, 5));
  };
  const walls = (count) => drawn(build(count)).filter(({ slot }) => slot === 'wall').length;
  assert.equal(walls(400), 2);
  // 998 triangles of ground, two of plinth and wall each: the skyline level is full.
  assert.equal(walls(498), 1);
});
