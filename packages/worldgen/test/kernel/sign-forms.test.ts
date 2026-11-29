import { readFileSync } from 'node:fs';
import { createGlyphAtlasSet } from '@bendyline/molen-materials/text';
import { validateByKind } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import { generateWorldgenBatch, hashWorldgenOutput } from '../../src/kernel/batch';
import { buildBoardMesh } from '../../src/kernel/boards';
import { buildingSigns } from '../../src/kernel/building-signs';
import { MeshBufferBuilder } from '../../src/kernel/mesh-buffers';
import { buildSignMesh, type SignPlacement, verticalText } from '../../src/kernel/sign-mesh';
import { buildStorefronts } from '../../src/kernel/storefronts';
import type { BoardRequest, StorefrontRequest, Vec2 } from '../../src/kernel/types';
import '../../src/kernel';

const glyphs = createGlyphAtlasSet([
  JSON.parse(
    readFileSync(
      new URL('../../../../content/earth/fonts/signs.glyphs.json', import.meta.url),
      'utf8',
    ),
  ),
]);

const sign = (text: string) => ({ text, plate: '#1f3f5b', ink: '#f4ead5', font: 'bold' });
const request = (identity: string, rank: number, at: Vec2 = [4, -1]): StorefrontRequest => ({
  identity,
  at,
  signModel: 'builtin:sign.restaurant',
  accent: '#1f3f5b',
  width: 9,
  rank,
  sign: sign(identity.toUpperCase()),
});
/** A box 8 m along x and 12 m deep, its frontage edge (0) along z = 0 facing -z. */
const narrow: Vec2[] = [
  [0, 0],
  [8, 0],
  [8, 12],
  [0, 12],
];
const layout = {
  signage: { baysPerEdge: 2, stack: true },
  groundFloorHeight: 4,
  floorHeight: 3,
  floors: 5,
};

describe('storefront sign forms', () => {
  it('gives a crowded frontage two bays by rank and stacks the rest up the wall', () => {
    const fronts = [request('d', 3), request('a', 0), request('c', 2), request('b', 1)];
    // Without a layout four 2 m bays are too narrow for a sign: none shows.
    const before: SignPlacement[] = [];
    buildStorefronts(
      fronts,
      narrow,
      0,
      () => 16,
      undefined,
      false,
      new MeshBufferBuilder(),
      false,
      before,
    );
    expect(before).toEqual([]);
    const named: SignPlacement[] = [];
    buildStorefronts(
      fronts,
      narrow,
      0,
      () => 16,
      undefined,
      false,
      new MeshBufferBuilder(),
      false,
      named,
      layout,
    );
    const bays = named.filter((placement) => placement.mount === undefined);
    const stack = named.filter((placement) => placement.mount === 'projecting');
    expect(bays.map((placement) => placement.identity).sort()).toEqual(['a', 'b']);
    expect(stack.map((placement) => placement.identity)).toEqual(['c:stack', 'd:stack']);
    // One floor apart, above the fascia, small boards that leave the mesh's thresholds alone.
    expect((stack[1]?.y as number) - (stack[0]?.y as number)).toBeCloseTo(3, 6);
    expect(stack.every((placement) => placement.minor === true)).toBe(true);
    expect(Math.min(...stack.map((placement) => placement.y))).toBeGreaterThan(5.2);
    // A storey building has no wall for a stack: its other tenants show nothing.
    const low: SignPlacement[] = [];
    buildStorefronts(
      fronts,
      narrow,
      0,
      () => 5.4,
      undefined,
      false,
      new MeshBufferBuilder(),
      false,
      low,
      layout,
    );
    expect(low.filter((placement) => placement.mount === 'projecting')).toEqual([]);
  });

  it('caps only an edge too short for every storefront to have a bay', () => {
    const wide: Vec2[] = [
      [0, 0],
      [30, 0],
      [30, 12],
      [0, 12],
    ];
    const fronts = ['a', 'b', 'c', 'd'].map((id, rank) => request(id, rank, [rank * 7 + 4, -1]));
    const named: SignPlacement[] = [];
    buildStorefronts(
      fronts,
      wide,
      0,
      () => 16,
      undefined,
      false,
      new MeshBufferBuilder(),
      false,
      named,
      layout,
    );
    expect(named.filter((placement) => placement.mount === undefined)).toHaveLength(4);
  });

  it('offers a tall slot up the wall only with the building’s floors known', () => {
    const one = [request('a', 0)];
    const plain: SignPlacement[] = [];
    buildStorefronts(
      one,
      narrow,
      0,
      () => 16,
      undefined,
      false,
      new MeshBufferBuilder(),
      false,
      plain,
    );
    expect(plain[0]?.tall).toBeUndefined();
    const tall: SignPlacement[] = [];
    buildStorefronts(
      one,
      narrow,
      0,
      () => 16,
      undefined,
      false,
      new MeshBufferBuilder(),
      false,
      tall,
      layout,
    );
    const slot = tall[0]?.tall;
    expect(slot).toBeDefined();
    // From just over the fascia to under the wall's top.
    expect((tall[0]?.y as number) + (slot?.top as number)).toBeCloseTo(16 - 0.4, 6);
  });
});

describe('vertical names', () => {
  it('stacks a short name letter under letter in capitals, turning its long marks', () => {
    const set = verticalText(glyphs, 'a-b', 'bold', 0.6, 3);
    expect(set?.glyphs).toHaveLength(3);
    const [first, mark] = set?.glyphs ?? [];
    // Top to bottom.
    expect((first?.box[1] as number) > (mark?.box[1] as number)).toBe(true);
    // The hyphen is turned a quarter round: its quad is taller than wide, its texture turned.
    const [x0, y0, x1, y1] = mark?.box ?? [0, 0, 0, 0];
    expect(y1 - y0).toBeGreaterThan(x1 - x0);
    expect(mark?.uv[0]).toBe(mark?.uv[2]);
    expect(first?.uv[0]).toBe(first?.uv[6]);
  });

  it('turns a long Latin name to read top to bottom', () => {
    const set = verticalText(glyphs, 'Mediterranean Grill', 'bold', 0.6, 4);
    const boxes = set?.glyphs.map((glyph) => glyph.box) ?? [];
    expect(boxes.length).toBeGreaterThan(10);
    // Each letter's quad is turned, and the name runs down the board.
    expect((boxes[0]?.[1] as number) > (boxes.at(-1)?.[1] as number)).toBe(true);
    expect(verticalText(glyphs, 'ผัดไทย', 'bold', 0.6, 3)).toBeUndefined();
  });
});

describe('sign mounts', () => {
  const base: SignPlacement = {
    identity: 'a',
    sign: sign('Fat Hen'),
    x: 0,
    y: 4.5,
    z: 0,
    yaw: 0,
    maxWidth: 7,
    height: 1.2,
  };
  it('builds a tall blade with the name down both faces', () => {
    const flat = buildSignMesh([base], glyphs, 10).mesh;
    const tall = buildSignMesh(
      [
        {
          ...base,
          sign: { ...base.sign, blade: { form: 'vertical' } },
          tall: { side: 3, bottom: 0.9, top: 8 },
        },
      ],
      glyphs,
      10,
    ).mesh;
    const letters = (mesh: typeof flat) =>
      ((mesh?.indices.length ?? 0) - (mesh?.plateIndexCount ?? 0)) / 6;
    // FAT HEN stacked (six letters) on each of two faces.
    expect(letters(tall) - letters(flat)).toBe(12);
    // Without its slot it falls back to nothing new: the square blade has no icon or short name.
    expect(
      letters(
        buildSignMesh(
          [{ ...base, sign: { ...base.sign, blade: { form: 'vertical' } } }],
          glyphs,
          10,
        ).mesh,
      ),
    ).toBe(letters(flat) + 0);
  });

  it('stands a roof sign on posts down to the roof, with a back', () => {
    const roof = buildSignMesh([{ ...base, mount: 'roof', posts: 1.2 }], glyphs, 10).mesh;
    const wall = buildSignMesh([base], glyphs, 10).mesh;
    expect(roof?.bounds[1]).toBeCloseTo(base.y, 6);
    expect((roof?.plateIndexCount ?? 0) > (wall?.plateIndexCount ?? 0)).toBe(true);
  });

  it('keeps small stacked boards out of the switch distance', () => {
    const main = buildSignMesh([base], glyphs, 10).mesh;
    const both = buildSignMesh(
      [
        base,
        {
          ...base,
          identity: 'b:stack',
          mount: 'projecting',
          maxWidth: 0.72,
          height: 2.7,
          minor: true,
        },
      ],
      glyphs,
      10,
    ).mesh;
    expect(both?.count).toBe(2);
    expect(both?.capHeight).toBe(main?.capHeight);
    expect(both?.plateHeight).toBe(main?.plateHeight);
  });

  it('puts a side wall and roof sign on a building that asks for them', () => {
    const outline: Vec2[] = [
      [0, 0],
      [12, 0],
      [12, 20],
      [0, 20],
    ];
    const storefront = { ...request('a', 0, [6, -1]) };
    const signs = buildingSigns(
      { identity: 'x', labels: ['retail'], outline, storefronts: [storefront] },
      outline,
      [{ ...base, identity: 'a', x: 6, z: 0 }],
      new Set([1]),
      { base: 0, topAt: () => 14, groundFloorHeight: 4, roof: { parapet: 0.8 } },
    );
    expect(signs.map((placement) => placement.identity)).toEqual(['a:wall', 'a:roof']);
    const [wall, roof] = signs;
    // The wall sign is high on the side wall (x = 12), the roof sign set back from the front.
    expect(wall?.x).toBeCloseTo(12, 6);
    expect((wall?.y as number) + (wall?.height as number) / 2).toBeCloseTo(14 - 0.6, 6);
    expect(roof?.mount).toBe('roof');
    expect(roof?.z).toBeGreaterThan(1);
    expect(roof?.posts).toBeCloseTo(1.15, 6);
  });
});

describe('free-standing boards', () => {
  const slope = { sampleHeight: (x: number, z: number) => 10 + 0.1 * x + 0.05 * z };
  const face = {
    plate: '#1f3f5b',
    ink: '#f4ead5',
    text: 'BENDY COLA',
    foot: { text: '555-0142', plate: '#f4ead5', ink: '#1f3f5b' },
  };
  const boards: BoardRequest[] = [
    {
      identity: 'b',
      at: [40, 10],
      yaw: 0.4,
      mount: 'pole',
      width: 14.6,
      height: 4.3,
      clearance: 7.5,
      frame: '#6f7378',
      faces: [face],
    },
    {
      identity: 'a',
      at: [0, 0],
      yaw: 1.2,
      mount: 'posts',
      width: 6.9,
      height: 3.2,
      clearance: 3,
      frame: '#5b6168',
      faces: [face, { ...face, text: 'AVAILABLE', foot: undefined } as never],
    },
    {
      identity: 'a',
      at: [5, 5],
      yaw: 0,
      mount: 'stand',
      width: 1.2,
      height: 1.8,
      clearance: 0.4,
      frame: '#2f3338',
      faces: [face],
    },
  ];
  it('stands each board on the ground, deterministically, whatever the input order', () => {
    const mesh = buildBoardMesh(boards, glyphs, slope, 10);
    expect(mesh?.count).toBe(2);
    // The lowest foot sinks a little into the slope.
    const lowest = Math.min(slope.sampleHeight(40 - 7, 10), slope.sampleHeight(-3, 0));
    expect(mesh?.bounds[1]).toBeLessThan(lowest);
    expect(mesh?.bounds[1]).toBeGreaterThan(lowest - 2);
    const reversed = buildBoardMesh([...boards].reverse(), glyphs, slope, 10);
    expect(Array.from(reversed?.positions ?? [])).toEqual(Array.from(mesh?.positions ?? []));
    expect(buildBoardMesh(boards, glyphs, slope, 1)?.count).toBe(1);
  });

  it('build into the batch output, hash and budget, and validate in a batch document', () => {
    const input = {
      buildings: [],
      pack: { root: { defaults: { rules: [] } } } as never,
      ground: slope,
      glyphs,
      boards: boards.slice(0, 2),
    };
    const output = generateWorldgenBatch(input);
    expect(output.boards?.count).toBe(2);
    expect(output.hash).not.toBe(generateWorldgenBatch({ ...input, boards: [] }).hash);
    expect(
      hashWorldgenOutput(undefined, [], undefined, undefined, undefined, output.boards),
    ).not.toBe(hashWorldgenOutput(undefined, []));
    expect(generateWorldgenBatch({ ...input, budgets: { maxInstances: 1 } }).boards?.count).toBe(1);
    // Without the atlas no board is built.
    expect(generateWorldgenBatch({ ...input, glyphs: undefined }).boards).toBeUndefined();
    const doc = {
      format: 'molen/worldgen-batch@1',
      name: 'boards',
      ground: { kind: 'flat' },
      buildings: [
        {
          identity: 'x',
          labels: ['retail'],
          outline: narrow,
          signage: { baysPerEdge: 2, stack: true, wallEdge: 1, roof: true },
          storefronts: [request('a', 0)],
        },
      ],
      boards: boards.slice(0, 2),
    };
    expect(validateByKind('worldgen-batch' as never, doc).ok).toBe(true);
    expect(
      validateByKind('worldgen-batch' as never, {
        ...doc,
        boards: [{ ...boards[0], mount: 'kiosk' }],
      }).ok,
    ).toBe(false);
  });
});
