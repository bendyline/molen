/**
 * How built up the country round a road is, and where along it that changes the road's width.
 *
 * A road's class does not say how wide it is: a primary road is a four-lane arterial in a city and
 * two lanes between fields. In the town its walls say more (street-fit.ts), but a country road has
 * none. What tells the two apart is how much is built for a kilometer or so round them. The houses
 * right beside a road do not: a village's main street is as wide as the country road that runs
 * into it, while a city's avenue between villas, no more closely built, is twice that. So
 * street-widths.ts gives each class the widest it is drawn at by its surroundings
 * (`TerrainStreetWidths.surroundings`), and this module reads them and cuts a road into the
 * stretches that are drawn alike.
 *
 * - **The surroundings** (`terrainBuiltShare`) are `TerrainBuiltUpCoverage.surroundings`
 *   (built-up-grid.ts): the same at every level and along the edge two tiles share, so a road is
 *   as wide in a far tile as in the near one that takes its place. A tile without them cannot tell,
 *   and its roads keep their class width.
 * - **Stretches** (`roadSettingRuns`): a stretch shorter than `SHORTEST_RUN` between two others
 *   takes its narrower neighbour's width.
 * - **Tapers** (`taperedSpans`): a road that widens into a city does so a meter at a time, in the
 *   wider road's stretch, as its lanes open out on the ground.
 *
 * Pure (no three.js). Related: street-widths.ts (the widths), street-fit.ts (applies them),
 * docs-src/guide/surface-rendering.md ("Street widths").
 */
import type { TerrainBuiltUpCoverage } from './semantic-types';
import type { TerrainRoadSettingRow } from './street-widths';

/** The share of the country round a point of a tile that is built, world units from its corner. */
export type TerrainBuiltShare = (x: number, z: number) => number;

/** World units between the points a road's surroundings are read at; coarser on a wide tile. */
const SETTING_STATION = 30;
const STATIONS_ACROSS_TILE = 100;
/** The shortest stretch between two others drawn at a width of its own, world units. */
const SHORTEST_RUN = 150;
/** World units a taper takes for each meter of width. */
const TAPER_LENGTH = 9;

/** How built up the country round a tile's points is, or undefined when its evidence cannot say. */
export function terrainBuiltShare(
  evidence: TerrainBuiltUpCoverage | undefined,
  tileSize: number,
): TerrainBuiltShare | undefined {
  const surroundings = evidence?.surroundings;
  if (surroundings === undefined) return undefined;
  const { size, values } = surroundings;
  const at = (row: number, column: number): number => values[row * (size + 1) + column] as number;
  return (x, z) => {
    const u = Math.max(0, Math.min(size, (x / tileSize) * size));
    const v = Math.max(0, Math.min(size, (z / tileSize) * size));
    const column = Math.min(size - 1, Math.floor(u));
    const row = Math.min(size - 1, Math.floor(v));
    const near = at(row, column) + (at(row, column + 1) - at(row, column)) * (u - column);
    const far =
      at(row + 1, column) + (at(row + 1, column + 1) - at(row + 1, column)) * (u - column);
    return near + (far - near) * (v - row);
  };
}

/** The widest a road is drawn where `share` of the country round it is built; `Infinity`: no limit. */
export function roadSettingWidth(rows: readonly TerrainRoadSettingRow[], share: number): number {
  for (const [below, width] of rows) if (share < below) return width;
  return Number.POSITIVE_INFINITY;
}

/** A stretch of a road from `from` to `to` world units along it, and a width. */
export interface RoadSpan {
  from: number;
  to: number;
  width: number;
}

/**
 * The stretches of a line `length` world units long by the widest its country lets it be drawn
 * (`roadSettingWidth`), `at` giving the tile point a distance along it.
 */
export function roadSettingRuns(
  length: number,
  at: (distance: number) => readonly [x: number, z: number],
  share: TerrainBuiltShare,
  rows: readonly TerrainRoadSettingRow[],
  tileSize: number,
): RoadSpan[] {
  const spacing = Math.max(SETTING_STATION, tileSize / STATIONS_ACROSS_TILE);
  const count = Math.max(1, Math.round(length / spacing));
  const runs: RoadSpan[] = [];
  for (let i = 0; i < count; i++) {
    const [x, z] = at((length * (i + 0.5)) / count);
    const width = roadSettingWidth(rows, share(x, z));
    const last = runs.at(-1);
    const to = (length * (i + 1)) / count;
    if (last !== undefined && last.width === width) last.to = to;
    else runs.push({ from: last?.to ?? 0, to, width });
  }
  // The shortest first, so a run that only its neighbours cut up is whole again in the end.
  for (;;) {
    let shortest = -1;
    for (let i = 1; i < runs.length - 1; i++) {
      const run = runs[i] as RoadSpan;
      const span = run.to - run.from;
      if (span >= SHORTEST_RUN) continue;
      const best = runs[shortest];
      if (best === undefined || span < best.to - best.from) shortest = i;
    }
    if (shortest < 0) return runs;
    const before = runs[shortest - 1] as RoadSpan;
    const after = runs[shortest + 1] as RoadSpan;
    const run = runs[shortest] as RoadSpan;
    if (before.width === after.width) {
      before.to = after.to;
      runs.splice(shortest, 2);
    } else if (before.width < after.width) {
      before.to = run.to;
      runs.splice(shortest, 1);
    } else {
      after.from = run.from;
      runs.splice(shortest, 1);
    }
  }
}

/**
 * Spans that meet end to end, with a taper where `opens` says the road widens into a town: whole
 * meters between the two widths, `TAPER_LENGTH` each, taken from the wider span and from no more
 * than half of it.
 */
export function taperedSpans(
  spans: readonly RoadSpan[],
  opens: (narrow: RoadSpan, wide: RoadSpan) => boolean,
): RoadSpan[] {
  const steps = (narrow: RoadSpan | undefined, wide: RoadSpan): number[] => {
    if (narrow === undefined || !(wide.width - narrow.width > 1) || !opens(narrow, wide)) return [];
    const room = Math.floor((wide.to - wide.from) / 2 / TAPER_LENGTH);
    const widths: number[] = [];
    for (let w = narrow.width + 1; w < wide.width; w++) widths.push(w);
    // Too short a span for them all: those it has room for, evenly through the widths.
    if (widths.length <= room) return widths;
    return Array.from(
      { length: room },
      (_, i) => widths[Math.floor(((i + 0.5) * widths.length) / room)] as number,
    );
  };
  const out: RoadSpan[] = [];
  spans.forEach((span, i) => {
    let { from, to } = span;
    const tail: RoadSpan[] = [];
    for (const width of steps(spans[i - 1], span)) {
      out.push({ from, to: from + TAPER_LENGTH, width });
      from += TAPER_LENGTH;
    }
    for (const width of steps(spans[i + 1], span)) {
      tail.unshift({ from: to - TAPER_LENGTH, to, width });
      to -= TAPER_LENGTH;
    }
    if (to > from) out.push({ from, to, width: span.width });
    out.push(...tail);
  });
  return out;
}
