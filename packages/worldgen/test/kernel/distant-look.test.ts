import { readdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bakeMatGraph, type MatGraphDoc } from '@bendyline/molen-materials';
import { validateByKind } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import { generateBuilding } from '../../src/kernel/building';
import { prepareBuildingCells } from '../../src/kernel/building-cells';
import {
  BUILDING_MATERIAL_MEANS,
  distantBuildingLook,
  GLASS_SHEEN,
  glazingFraction,
  SHARED_MATERIAL_MEANS,
  standInTint,
  TEXTURED_SURFACE_MEAN,
  withFlattenedMeans,
} from '../../src/kernel/distant-look';
import { analyzeFootprint } from '../../src/kernel/footprint';
import { MeshBufferBuilder } from '../../src/kernel/mesh-buffers';
import { resolveBuildingRecipe, WINDOW_GLASS } from '../../src/kernel/recipe';
import { SRGB_TO_LINEAR_BYTE } from '../../src/kernel/schema-common';
import { packIdentity, resolveStylePackDocuments } from '../../src/kernel/stylepack';
import {
  type BuildingRequest,
  FLAT_GROUND,
  type MeshBuffers,
  type RGB,
  type Vec2,
} from '../../src/kernel/types';
import '../../src/kernel';

const packDir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../content/worldgen');
const readJson = async (path: string): Promise<unknown> =>
  JSON.parse(await readFile(resolve(packDir, path), 'utf8'));
const pack = await resolveStylePackDocuments(await readJson('stylepack.json'), readJson);
const identity = packIdentity(pack);

function style(id: string) {
  const doc = pack.archstyles[id];
  if (doc === undefined) throw new Error(`default pack has no ${id}`);
  return doc;
}

const TOWER: BuildingRequest = {
  identity: 'f:distant-1',
  labels: ['office'],
  outline: [
    [0, 0],
    [40, 0],
    [40, 30],
    [0, 30],
  ] as Vec2[],
  levels: 20,
};

const linear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luminance = (c: RGB): number =>
  0.2126 * linear(c[0]) + 0.7152 * linear(c[1]) + 0.0722 * linear(c[2]);

describe('distant building looks', () => {
  it('holds a measured mean for every shared material graph, matching its bake', async () => {
    const files = (await readdir(resolve(packDir, 'materials'))).filter((name) =>
      name.endsWith('.matgraph.json'),
    );
    const ids = files.map((name) => name.replace('.matgraph.json', '')).sort();
    // Every graph has a row in one table: the shared one, or the building-only one, which the
    // landmark detail levels do not hash.
    const means = { ...SHARED_MATERIAL_MEANS, ...BUILDING_MATERIAL_MEANS };
    expect(Object.keys(means).sort()).toEqual(ids);
    expect(
      Object.keys(BUILDING_MATERIAL_MEANS).filter((id) => id in SHARED_MATERIAL_MEANS),
    ).toEqual([]);
    for (const id of ids) {
      const result = validateByKind(
        'matgraph' as never,
        await readJson(`materials/${id}.matgraph.json`),
      );
      if (!result.ok) throw new Error(result.formatted);
      // Rows are measured at the authored size; 32² keeps the suite fast. Fine joints (mortar,
      // tile grout) take a few more pixels at 32², which moved no graph by more than 0.08.
      const doc = { ...(result.value as MatGraphDoc), size: [32, 32] } as MatGraphDoc;
      const image = bakeMatGraph(doc).slots.baseColor;
      if (image === undefined) throw new Error(`${id} has no base color`);
      const sum = [0, 0, 0];
      for (let i = 0; i < image.data.length; i += 4)
        for (let c = 0; c < 3; c++) sum[c] += linear((image.data[i + c] as number) / 255);
      const pixels = image.data.length / 4;
      const row = means[id] as readonly number[];
      for (let c = 0; c < 3; c++)
        expect(Math.abs((sum[c] as number) / pixels - (row[c] as number)), id).toBeLessThan(0.1);
    }
  });

  it('weights glass by how much of each facade the windows cover', () => {
    const covered = (id: string): number =>
      glazingFraction(
        resolveBuildingRecipe(style(id), identity, TOWER, analyzeFootprint(TOWER.outline), 0),
      );
    // Grid curtain walls are mostly glass; a flat's wide windows and balcony doors are about half.
    expect(covered('molen.worldgen.use.office_block')).toBeGreaterThan(0.7);
    expect(covered('molen.worldgen.use.apartment_tower')).toBeGreaterThan(0.4);
    expect(covered('molen.worldgen.use.apartment_tower')).toBeLessThan(0.6);
  });

  it("carries the recipe's glass, bays and storeys for a shell's windows at night", () => {
    for (const id of ['molen.worldgen.use.office_block', 'molen.worldgen.use.apartment_tower']) {
      const recipe = resolveBuildingRecipe(
        style(id),
        identity,
        TOWER,
        analyzeFootprint(TOWER.outline),
        0,
      );
      expect(distantBuildingLook(style(id), identity, TOWER).windows).toEqual({
        glazing: glazingFraction(recipe),
        bay: recipe.bayWidth,
        floor: recipe.floorHeight,
      });
    }
  });

  it('draws a glass office block in its glass tint and darker than its pale concrete', () => {
    const office = style('molen.worldgen.use.office_block');
    const look = distantBuildingLook(office, identity, TOWER);
    const recipe = resolveBuildingRecipe(
      office,
      identity,
      TOWER,
      analyzeFootprint(TOWER.outline),
      0,
    );
    // The walls' palette is light concrete (#b5b8b8-#d0d0cb); at 0.65 of it that is still pale.
    expect(luminance(recipe.parts.wall.color) * TEXTURED_SURFACE_MEAN).toBeGreaterThan(0.3);
    expect(luminance(look.wall)).toBeLessThan(0.25);
    // Its roof is one of the decks its palette names, times the coated membrane's mean.
    expect(luminance(look.roof)).toBeCloseTo(
      luminance(recipe.parts.roof.color) *
        (BUILDING_MATERIAL_MEANS.membrane_coated as readonly number[])[1],
      2,
    );
    let blue = 0;
    let warm = 0;
    for (let index = 0; index < 24; index++) {
      const request = { ...TOWER, identity: `f:distant-${index}` };
      const look = distantBuildingLook(office, identity, request);
      const recipe = resolveBuildingRecipe(
        office,
        identity,
        request,
        analyzeFootprint(request.outline),
        0,
      );
      // Along a street every stand-in is darker than its own concrete, a middle value, whatever
      // its rhythm (broad piers and deep spandrels show a little more concrete than a curtain).
      const concrete = luminance(recipe.parts.wall.color) * TEXTURED_SURFACE_MEAN;
      expect(luminance(look.wall)).toBeLessThan(concrete - 0.03);
      expect(luminance(look.wall)).toBeLessThan(0.28);
      // The stand-in leans the way its glass does: blue-grey glass blue, bronze glass warm.
      const tone = recipe.parts.window.color;
      if (tone[2] > tone[0] + 0.15) {
        expect(look.wall[2]).toBeGreaterThan(look.wall[0] + 0.03);
        blue++;
      } else if (tone[0] > tone[2] + 0.05) {
        expect(look.wall[0]).toBeGreaterThan(look.wall[2]);
        warm++;
      }
    }
    // A street of office blocks shows more than one glass.
    expect(blue).toBeGreaterThan(0);
    expect(warm).toBeGreaterThan(0);
  });

  it('draws flat glass as bright as the textured pane, not at the black of its base color', () => {
    // The mid-distance batch multiplies the glass tone by the textured mean.
    const flat = luminance([...WINDOW_GLASS]) * TEXTURED_SURFACE_MEAN;
    const pane = SHARED_MATERIAL_MEANS.window_grid as readonly number[];
    const textured =
      0.2126 * (pane[0] as number) + 0.7152 * (pane[1] as number) + 0.0722 * (pane[2] as number);
    expect(flat).toBeGreaterThan(textured);
    expect(flat).toBeLessThan(textured + 2 * GLASS_SHEEN);
  });

  it('builds tall blocks light: no large wall or roof under a tower is near black', () => {
    // A city's towers are its skyline, and one near-black style turns the whole of it black.
    const lightness = (hex: string): number => {
      const c = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
      return (Math.max(...c) + Math.min(...c)) / 2;
    };
    for (const id of ['skyscraper', 'office_block', 'apartment_tower', 'hotel']) {
      const doc = style(`molen.worldgen.use.${id}`);
      const keys = new Set(
        doc.materials.wall.choices.map((choice) => choice.palette ?? doc.materials.wall.palette),
      );
      for (const key of keys)
        for (const entry of doc.palettes[key as string]?.entries ?? [])
          expect(lightness(entry.color), `${id} ${entry.color}`).toBeGreaterThan(0.55);
      const roof = doc.palettes[doc.materials.roof.palette as string]?.entries ?? [];
      const weight = roof.reduce((sum, entry) => sum + entry.weight, 0);
      // A coated membrane shows a tint nearly as it is written: 0.65 there is a pale grey deck.
      const pale = roof
        .filter((entry) => lightness(entry.color) > 0.65)
        .reduce((sum, entry) => sum + entry.weight, 0);
      expect(pale / weight, `${id} roofs`).toBeGreaterThan(0.6);
      for (let n = 0; n < 24; n++) {
        const look = distantBuildingLook(doc, identity, { ...TOWER, identity: `f:tall-${n}` });
        expect(luminance(look.wall), `${id} ${n}`).toBeGreaterThan(0.15);
      }
    }
  });

  it('paints a box stand-in in the look its full building shows', () => {
    const office = style('molen.worldgen.use.office_block');
    const result = generateBuilding(
      { request: TOWER, style: office, pack: identity, ground: FLAT_GROUND, tier: 99 },
      new MeshBufferBuilder(),
    );
    const look = distantBuildingLook(office, identity, TOWER);
    expect(result.box?.color).toEqual(standInTint(look.wall));
    // Drawn on the flat material at the textured-surface mean, the box shows the look itself.
    const shown = (result.box?.color as RGB).map((c) => linear(c) * TEXTURED_SURFACE_MEAN);
    look.wall.forEach((c, i) => {
      expect(shown[i]).toBeCloseTo(linear(c), 5);
    });
    // Simplified generation collapses materials; its stand-in keeps the textured look.
    const simplified = generateBuilding(
      {
        request: TOWER,
        style: office,
        pack: identity,
        ground: FLAT_GROUND,
        tier: 99,
        simplified: true,
      },
      new MeshBufferBuilder(),
    );
    expect(simplified.box?.color).toEqual(result.box?.color);
  });

  it("gives a building's plain levels the shade its textured level shows, in every style", () => {
    // What each group shows on average up close, worked out from its materials as the client
    // draws them: a texture times its tint, a flat color as is (glass at the textured mean), and
    // textured glass its texture times its tone over WINDOW_GLASS, with its sheen.
    const prefix = 'matgraph:molen.worldgen.material.';
    const upClose = (slot: string, ref: string, tint: number, channel: number): number => {
      if (ref.startsWith('palette:')) return tint * (slot === 'window' ? TEXTURED_SURFACE_MEAN : 1);
      const name = ref.slice(prefix.length);
      const mean = (SHARED_MATERIAL_MEANS[name] ?? BUILDING_MATERIAL_MEANS[name]) as number[];
      if (slot !== 'window') return tint * (mean[channel] as number);
      return (
        (tint * ((mean[channel] as number) + GLASS_SHEEN)) / linear(WINDOW_GLASS[channel] as number)
      );
    };
    // Mean luminance of walls and of roofs, weighting each triangle by its area.
    const shade = (
      positions: (vertex: number, axis: number) => number,
      triangles: Iterable<[number, number, number, (vertex: number, channel: number) => number]>,
    ): { walls: number; roofs: number } => {
      const sums = { walls: [0, 0], roofs: [0, 0] };
      for (const [a, b, c, color] of triangles) {
        const u = [0, 1, 2].map((axis) => positions(b, axis) - positions(a, axis));
        const v = [0, 1, 2].map((axis) => positions(c, axis) - positions(a, axis));
        const n = [
          (u[1] as number) * (v[2] as number) - (u[2] as number) * (v[1] as number),
          (u[2] as number) * (v[0] as number) - (u[0] as number) * (v[2] as number),
          (u[0] as number) * (v[1] as number) - (u[1] as number) * (v[0] as number),
        ];
        const area = Math.hypot(...n);
        if (area === 0 || (n[1] as number) / area < -0.5) continue;
        const sum = (n[1] as number) / area > 0.5 ? sums.roofs : sums.walls;
        const mean = (ch: number) => (color(a, ch) + color(b, ch) + color(c, ch)) / 3;
        sum[0] += area * (0.2126 * mean(0) + 0.7152 * mean(1) + 0.0722 * mean(2));
        sum[1] += area;
      }
      return { walls: sums.walls[0] / sums.walls[1], roofs: sums.roofs[0] / sums.roofs[1] };
    };
    const textured = (buffers: MeshBuffers) =>
      shade(
        (vertex, axis) => buffers.positions[vertex * 3 + axis] as number,
        (function* () {
          for (const group of buffers.groups) {
            const color = (vertex: number, channel: number) =>
              upClose(
                group.slot,
                group.materialRef,
                // As the GPU had it before cells carried means: a linear byte.
                (SRGB_TO_LINEAR_BYTE[buffers.colors[vertex * 3 + channel] as number] as number) /
                  255,
                channel,
              );
            for (let i = group.start; i < group.start + group.count; i += 3)
              yield [
                buffers.indices[i] as number,
                buffers.indices[i + 1] as number,
                buffers.indices[i + 2] as number,
                color,
              ] as [number, number, number, typeof color];
          }
        })(),
      );
    const plain = (buffers: MeshBuffers) => {
      // One cell, centered on the building, so its eaves on either side of the origin join in.
      const [cell, ...rest] = prepareBuildingCells(
        { ...buffers, positions: buffers.positions.map((value) => value + 500) },
        1000,
      );
      if (cell === undefined || rest.length > 0) throw new Error('expected one cell');
      const color = (vertex: number, channel: number) =>
        (cell.colors[vertex * 4 + channel] as number) / 255;
      return shade(
        (vertex, axis) =>
          ((cell.positions[vertex * 4 + axis] as number) / 32767) * cell.positionScale,
        (function* () {
          for (let i = 0; i < cell.indices.length; i += 3)
            yield [
              cell.indices[i] as number,
              cell.indices[i + 1] as number,
              cell.indices[i + 2] as number,
              color,
            ] as [number, number, number, typeof color];
        })(),
      );
    };
    const BLOCK: BuildingRequest = {
      identity: 'f:shade',
      labels: ['apartments'],
      outline: [
        [0, 0],
        [28, 0],
        [28, 18],
        [0, 18],
      ] as Vec2[],
      levels: 6,
    };
    let checked = 0;
    for (const [id, doc] of Object.entries(pack.archstyles)) {
      const request = { ...BLOCK, identity: `f:shade:${id}` };
      const out = new MeshBufferBuilder();
      const result = generateBuilding(
        { request, style: doc, pack: identity, ground: FLAT_GROUND, tier: 0 },
        out,
      );
      if (result.skipped !== undefined || result.box !== undefined) continue;
      const buffers = out.finalize();
      const near = textured(buffers);
      const far = plain(buffers);
      // The old plain levels drew walls about a sixth darker and roofs a quarter lighter.
      expect(Math.abs(far.walls / near.walls - 1), id).toBeLessThan(0.02);
      if (Number.isFinite(near.roofs))
        // A cell keeps its colors in 8 bits: on slate that is nearly black, half a step is 2-4%.
        expect(Math.abs(far.roofs / near.roofs - 1), id).toBeLessThan(
          Math.max(0.02, 0.5 / 255 / near.roofs),
        );
      checked++;
    }
    expect(checked).toBeGreaterThan(100);
  }, 60_000); // Builds a block in every style of the pack: about 2 s alone, longer in a full run.

  it("keeps a flattened part at its texture's mean, glass tone and all", () => {
    for (const id of [
      'molen.worldgen.use.office_block',
      'molen.worldgen.use.apartment_tower',
      'molen.worldgen.regional.mediterranean.tower.open',
    ]) {
      const analysis = analyzeFootprint(TOWER.outline);
      const near = resolveBuildingRecipe(style(id), identity, TOWER, analysis, 0);
      const flat = withFlattenedMeans(
        resolveBuildingRecipe(style(id), identity, TOWER, analysis, 0, { collapseMaterials: true }),
      );
      // The glass tone is the textured recipe's: it comes from the wall's tint, not its mean.
      for (const key of ['wall', 'roof', 'trim', 'window'] as const) {
        const part = flat.parts[key];
        const textured = near.parts[key];
        if (part.flattened === undefined) continue;
        expect(part.flattened).toBe(textured.ref);
        const name = textured.ref.slice('matgraph:molen.worldgen.material.'.length);
        const mean = (SHARED_MATERIAL_MEANS[name] ?? BUILDING_MATERIAL_MEANS[name]) as number[];
        for (let i = 0; i < 3; i++) {
          // A flat part draws as is; flat glass at the textured mean.
          const drawn =
            linear(part.color[i] as number) * (key === 'window' ? TEXTURED_SURFACE_MEAN : 1);
          const tint = linear(textured.color[i] as number);
          const expected =
            key === 'window'
              ? (tint * ((mean[i] as number) + GLASS_SHEEN)) / linear(WINDOW_GLASS[i] as number)
              : tint * (mean[i] as number);
          expect(drawn, `${id} ${key}`).toBeCloseTo(Math.min(expected, 1), 2);
        }
      }
    }
  });
});
