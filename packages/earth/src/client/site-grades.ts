import type {
  TerrainPyramidStreamOptions,
  TerrainRoadGroundCorrection,
} from '@bendyline/molen-terrain/client';
import {
  Heightfield,
  renderedGroundSampler,
  type TerrainPackageDescriptor,
  terrainPyramidTileOrigin,
  terrainPyramidTileSize,
  wgs84ToWorld,
} from '@bendyline/molen-terrain/kernel';
import {
  isStructureViewingDateInRange,
  readSiteGrade,
  type SiteGrade,
} from '@bendyline/molen-worldgen-earth/kernel';

type Grading = NonNullable<TerrainPyramidStreamOptions['transformHeightfield']>;
type Bounds = readonly [number, number, number, number];

export type EarthSiteGrades = readonly SiteGrade[];

/** A grade with its elevation grid resampled into a field, which is how the ground reads it. */
export interface PreparedSiteGrade {
  site: Omit<SiteGrade, 'elevationGrid'>;
  field?: Heightfield;
}

/** Site grades read by region as the ground near them loads (see `createEarthSiteGradeRegions`). */
export interface EarthSiteGradeRegions {
  /**
   * The grades that can change ground in `bounds` ([left, top, right, bottom] in Web Mercator
   * metres) drawn or sampled every `spacing` metres. Undefined where there are none, which most
   * ground can tell without waiting; a promise while a region is read, rejecting if it cannot be.
   */
  near(
    bounds: Bounds,
    spacing: number,
  ): readonly PreparedSiteGrade[] | Promise<readonly PreparedSiteGrade[]> | undefined;
}

/** Read a list of grades kept whole in one document: a small pack's, or a host's own. */
export function readEarthSiteGrades(value: unknown): EarthSiteGrades {
  const document = value as { format?: unknown; sites?: unknown } | null;
  if (document?.format !== 'molen/earth-site-grades@1' || !Array.isArray(document.sites))
    throw new Error('Invalid Earth site grades document');
  return document.sites.map(readSiteGrade);
}

/** The grades as the ground reads them, in the order they stand over one another. */
export function prepareSiteGrades(grades: EarthSiteGrades): PreparedSiteGrade[] {
  return byPriority(
    grades.map(({ elevationGrid, ...site }) => {
      if (!elevationGrid) return { site };
      const [west, north, east, south] = site.bounds;
      const heights = elevationGrid.flat();
      const min = Math.min(...heights);
      const max = Math.max(Math.max(...heights), min + 1);
      const field = new Heightfield(
        Float32Array.from(heights, (y) => (y - min) / (max - min)),
        heights.length / elevationGrid.length,
        elevationGrid.length,
        { origin: [west, north], worldSize: [east - west, south - north], height: { min, max } },
      );
      return { site, field };
    }),
  );
}

/** Of grades with equal influence the sampler keeps the first: the highest priority goes there. */
export function byPriority(grades: PreparedSiteGrade[]): PreparedSiteGrade[] {
  return grades.sort((a, b) => (b.site.priority ?? 0) - (a.site.priority ?? 0));
}

function profileElevation(
  profile: readonly [number, number][],
  station: number,
  fallback: number,
): number {
  const upper = profile.findIndex(([z]) => station < z);
  const next = profile[upper];
  if (!next) return profile.at(-1)?.[1] ?? fallback;
  const previous = profile[upper - 1];
  if (!previous) return next[1];
  const [start, low] = previous;
  const [end, high] = next;
  return low + ((station - start) / (end - start)) * (high - low);
}

/** One stage's grades on the viewing date: a list at hand, or regions read as they are needed. */
type SiteSource = EarthSiteGradeRegions['near'];

function siteSource(
  grades: EarthSiteGrades | EarthSiteGradeRegions | undefined,
  terrain: TerrainPackageDescriptor,
  viewingDate: string | undefined,
  stage: (site: PreparedSiteGrade['site']) => boolean,
): SiteSource | undefined {
  if (
    !grades ||
    terrain.coordinateSpace.kind !== 'geospatial' ||
    terrain.features?.profile !== 'protomaps-basemap@1'
  )
    return undefined;
  const active = ({ site }: PreparedSiteGrade): boolean =>
    stage(site) &&
    ((site.validFrom === undefined && site.validUntil === undefined) ||
      isStructureViewingDateInRange(viewingDate, site.validFrom, site.validUntil));
  if (!('near' in grades)) {
    const sites = prepareSiteGrades(grades).filter(active);
    return sites.length ? () => sites : undefined;
  }
  return (bounds, spacing) => {
    const found = grades.near(bounds, spacing);
    return found instanceof Promise
      ? found.then((sites) => sites.filter(active))
      : found?.filter(active);
  };
}

/** `use` the grades near an area, at once when they are at hand. */
function withSites<T>(
  found: ReturnType<SiteSource>,
  use: (sites: readonly PreparedSiteGrade[]) => T,
): T | Promise<T> | undefined {
  return found instanceof Promise ? found.then(use) : found && use(found);
}

/** Preserve narrow summit grades on the drawn mesh. Only tiles crossing the grade's core
 * need extra vertices. Retain the ordinary budget on distant levels with insufficient data. */
function siteSurfaceResolution(
  source: SiteSource | undefined,
): TerrainPyramidStreamOptions['minimumSurfaceResolution'] {
  if (!source) return undefined;
  return (pyramid, address) => {
    const [left, top] = terrainPyramidTileOrigin(pyramid, address);
    const size = terrainPyramidTileSize(pyramid, address.level);
    const scale = pyramid.metersPerUnit ?? 1;
    const near = source(
      [left / scale, top / scale, (left + size) / scale, (top + size) / scale],
      size / scale / (pyramid.tileResolution - 1),
    );
    return withSites(near, (sites) => {
      let minimum = 0;
      for (const {
        site: { anchor, bounds, surfaceSpacing },
      } of sites) {
        if (surfaceSpacing === undefined) continue;
        const [west, north, east, south] = bounds;
        const factor = scale / Math.cos((anchor[1] * Math.PI) / 180);
        const r = Math.hypot(Math.max(-west, east), Math.max(-north, south)) * factor;
        const [ax, az] = wgs84ToWorld(scale, ...anchor);
        const x = ax - left;
        const z = az - top;
        if (x < -r || z < -r || x > size + r || z > size + r) continue;
        // Power-of-two subdivisions line up across levels and keep the source's sample locations.
        const cells = Math.max(1, 2 ** Math.ceil(Math.log2(size / (surfaceSpacing * factor))));
        if (cells < pyramid.tileResolution) minimum = Math.max(minimum, cells + 1);
      }
      return minimum || undefined;
    });
  };
}

type SiteCorrection = (x: number, z: number, original: number) => number;

function createSiteSampler(source: SiteSource | undefined) {
  if (!source) return undefined;
  return (
    pyramid: Parameters<TerrainRoadGroundCorrection>[0],
    [left, top, right, bottom]: Parameters<TerrainRoadGroundCorrection>[1],
    spacing = 0,
  ): SiteCorrection | undefined | Promise<SiteCorrection | undefined> => {
    const scale = pyramid.metersPerUnit ?? 1;
    const near = source(
      [left / scale, top / scale, right / scale, bottom / scale],
      spacing / scale,
    );
    return withSites(near, (found) => {
      const sites = found.flatMap(({ site, field }) => {
        const factor = scale / Math.cos((site.anchor[1] * Math.PI) / 180);
        const blend = site.blend * factor;
        // A coarse grid can spread one corrected sample beyond the site's shoulder.
        if (spacing > blend / 2) return [];
        const [ax, az] = wgs84ToWorld(scale, ...site.anchor);
        const [west, north, east, south] = site.bounds.map((v) => v * factor) as [
          number,
          number,
          number,
          number,
        ];
        const radius =
          Math.hypot(
            Math.max(Math.abs(west), Math.abs(east)),
            Math.max(Math.abs(north), Math.abs(south)),
          ) + blend;
        if (ax + radius < left || ax - radius > right || az + radius < top || az - radius > bottom)
          return [];
        return [
          {
            ax,
            az,
            co: Math.cos(site.heading),
            si: Math.sin(site.heading),
            west,
            north,
            east,
            south,
            blend,
            field,
            factor,
            elevation: site.elevation,
            elevationProfile: site.elevationProfile?.map(([z, y]): [number, number] => [
              z * factor,
              y,
            ]),
            repairBelow: site.repairBelow,
          },
        ];
      });
      if (!sites.length) return undefined;
      return (x: number, z: number, original: number) => {
        let weight = 0;
        let elevation = original;
        for (const site of sites) {
          const dx = x - site.ax;
          const dz = z - site.az;
          const u = site.co * dx - site.si * dz;
          const v = site.si * dx + site.co * dz;
          const distance = Math.hypot(
            Math.max(0, site.west - u, u - site.east),
            Math.max(0, site.north - v, v - site.south),
          );
          const t = Math.min(1, distance / site.blend);
          const influence = 1 - t * t * (3 - 2 * t);
          // Repairs target void pixels in a retained field and preserve neighboring slopes.
          if (
            influence <= weight ||
            (site.repairBelow !== undefined && original >= site.repairBelow)
          )
            continue;
          weight = influence;
          elevation = site.field
            ? site.field.sampleHeight(u / site.factor, v / site.factor)
            : site.elevationProfile
              ? profileElevation(site.elevationProfile, v, site.elevation)
              : site.elevation;
        }
        return original + (elevation - original) * weight;
      };
    });
  };
}

type GradedTile = Parameters<Grading>[0];

function gradeHeightfield(
  sampler: ReturnType<typeof createSiteSampler>,
  refine = false,
): Grading | undefined {
  if (!sampler) return undefined;
  const grade = (
    { heightfield, origin, tileSize, baseSurfaceResolution, surfaceResolution }: GradedTile,
    correct: SiteCorrection,
  ): Heightfield => {
    const [x0, z0] = origin;
    const { min, max } = heightfield.heightRange;
    const range = max - min;
    const grid = heightfield.copySamples();
    // Additional vertices must lie on the old triangles outside the site. Leave intervening
    // source samples alone so detailed height queries retain their original data.
    const base =
      refine && baseSurfaceResolution
        ? renderedGroundSampler(heightfield, origin, tileSize, baseSurfaceResolution)
        : undefined;
    const stride = (heightfield.cols - 1) / ((surfaceResolution ?? heightfield.cols) - 1);
    let changed = false;
    for (let row = 0; row < heightfield.rows; row++) {
      const z = z0 + row * heightfield.cellSize[1];
      for (let col = 0; col < heightfield.cols; col++) {
        const x = x0 + col * heightfield.cellSize[0];
        const i = row * heightfield.cols + col;
        const original = min + (grid[i] as number) * range;
        const ground = base && row % stride === 0 && col % stride === 0 ? base(x, z) : original;
        const elevation = correct(x, z, ground);
        if (elevation === original) continue;
        grid[i] = (elevation - min) / range;
        changed = true;
      }
    }
    return changed
      ? new Heightfield(grid, heightfield.cols, heightfield.rows, {
          origin: heightfield.origin,
          worldSize: heightfield.worldSize,
          height: heightfield.heightRange,
          validated: true,
        })
      : heightfield;
  };
  return (context) => {
    const { heightfield, pyramid, origin, tileSize, signal } = context;
    if (signal.aborted) return heightfield;
    const [x0, z0] = origin;
    const correct = sampler(
      pyramid,
      [x0, z0, x0 + tileSize, z0 + tileSize],
      Math.max(...heightfield.cellSize),
    );
    if (correct instanceof Promise)
      return correct.then((correct) =>
        correct && !signal.aborted ? grade(context, correct) : heightfield,
      );
    return correct ? grade(context, correct) : heightfield;
  };
}

/** Grade a small, mapped site with a smooth tie to its provider's terrain. */
export function createEarthSiteGrading(
  grades: EarthSiteGrades | EarthSiteGradeRegions | undefined,
  terrain: TerrainPackageDescriptor,
  viewingDate?: string,
): Grading | undefined {
  return gradeHeightfield(createSiteSampler(siteSource(grades, terrain, viewingDate, () => true)));
}

/** Apply provider surface corrections before roads and preserve finished site grades afterward. */
export function createEarthSiteGradingStages(
  grades: EarthSiteGrades | EarthSiteGradeRegions | undefined,
  terrain: TerrainPackageDescriptor,
  viewingDate?: string,
): {
  beforeRoads: Grading | undefined;
  afterRoads: Grading | undefined;
  correctReferenceGround: TerrainRoadGroundCorrection | undefined;
  minimumSurfaceResolution: TerrainPyramidStreamOptions['minimumSurfaceResolution'];
} {
  const source = (stage: (site: PreparedSiteGrade['site']) => boolean) =>
    siteSource(grades, terrain, viewingDate, stage);
  const correction = createSiteSampler(source((site) => site.beforeRoads === true));
  const ordinary = gradeHeightfield(
    createSiteSampler(source((site) => !site.beforeRoads && site.surfaceSpacing === undefined)),
  );
  const detailed = source((site) => site.surfaceSpacing !== undefined);
  const refine = gradeHeightfield(createSiteSampler(detailed), true);
  return {
    minimumSurfaceResolution: siteSurfaceResolution(detailed),
    beforeRoads: gradeHeightfield(correction),
    afterRoads:
      ordinary && refine
        ? async (context, source) =>
            refine({ ...context, heightfield: await ordinary(context, source) }, source)
        : (ordinary ?? refine),
    // Asked with the area alone: the sampler's own third argument is a grid's spacing, and road
    // grading's (`read`) is not that.
    correctReferenceGround: correction && ((pyramid, bounds) => correction(pyramid, bounds)),
  };
}
