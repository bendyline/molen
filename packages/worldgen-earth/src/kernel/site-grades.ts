import { isStructureViewingDateRange } from './structure-date';

/** A small place whose ground is set to surveyed or authored heights, tied into the terrain. */
export interface SiteGrade {
  /** WGS84 longitude and latitude of the site's local origin. */
  anchor: [number, number];
  /** Radians about +Y, as a placement's heading. */
  heading: number;
  /** [west, north, east, south] of the graded area in metres from the anchor, before heading. */
  bounds: [number, number, number, number];
  elevation: number;
  /** Optional station/elevation controls along the site's local +Z axis in metres. */
  elevationProfile?: [station: number, elevation: number][];
  /** Regular absolute elevation samples over bounds, ordered by increasing local Z then X. */
  elevationGrid?: number[][];
  /** Maximum rendered grid spacing in metres where the source grid supports it. */
  surfaceSpacing?: number;
  blend: number;
  /** Correct the provider surface before grading roads and sample the correction in road profiles. */
  beforeRoads?: boolean;
  repairBelow?: number;
  /** Which of two grades over the same ground stands: the higher (default 0), else the first. */
  priority?: number;
  validFrom?: string;
  validUntil?: string;
}

/** Most samples along one side of a grade's `elevationGrid`. */
export const SITE_GRADE_GRID_LIMIT = 129;

const finite = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

function validElevationGrid(value: unknown): value is number[][] {
  if (!Array.isArray(value) || value.length < 2 || value.length > SITE_GRADE_GRID_LIMIT)
    return false;
  const cols = Array.isArray(value[0]) ? value[0].length : 0;
  return (
    cols >= 2 &&
    cols <= SITE_GRADE_GRID_LIMIT &&
    value.every((row) => {
      if (!Array.isArray(row) || row.length !== cols) return false;
      for (const height of row) if (!finite(height)) return false;
      return true;
    })
  );
}

function validElevationProfile(value: unknown): value is [number, number][] {
  return (
    Array.isArray(value) &&
    value.length >= 2 &&
    value.length <= 32 &&
    value.every(
      (point, i) =>
        Array.isArray(point) &&
        point.length === 2 &&
        finite(point[0]) &&
        finite(point[1]) &&
        (i === 0 || point[0] > (value[i - 1]?.[0] ?? Infinity)),
    )
  );
}

/** Check one grade and keep the fields that shape the ground; evidence and notes are dropped. */
export function readSiteGrade(value: unknown): SiteGrade {
  if (!value || typeof value !== 'object') throw new Error('Invalid Earth site grade');
  const {
    anchor,
    bounds,
    heading,
    elevation,
    elevationProfile,
    elevationGrid,
    surfaceSpacing,
    blend,
    beforeRoads,
    repairBelow,
    priority,
    validFrom,
    validUntil,
  } = value as Record<string, unknown>;
  if (
    !Array.isArray(anchor) ||
    anchor.length !== 2 ||
    !anchor.every(finite) ||
    !Array.isArray(bounds) ||
    bounds.length !== 4 ||
    !bounds.every(finite) ||
    !finite(heading) ||
    !finite(elevation) ||
    (elevationProfile !== undefined && !validElevationProfile(elevationProfile)) ||
    (elevationGrid !== undefined &&
      (elevationProfile !== undefined || !validElevationGrid(elevationGrid))) ||
    !finite(blend) ||
    blend <= 0 ||
    (surfaceSpacing !== undefined &&
      (beforeRoads === true ||
        !finite(surfaceSpacing) ||
        surfaceSpacing <= 0 ||
        surfaceSpacing > blend / 2)) ||
    (beforeRoads !== undefined && typeof beforeRoads !== 'boolean') ||
    (priority !== undefined && !Number.isSafeInteger(priority)) ||
    ((validFrom !== undefined || validUntil !== undefined) &&
      !isStructureViewingDateRange(validFrom, validUntil)) ||
    (repairBelow !== undefined &&
      (!finite(repairBelow) ||
        repairBelow > elevation ||
        elevationProfile?.some(([, height]) => height < repairBelow) ||
        elevationGrid?.some((row) => row.some((height) => height < repairBelow))))
  )
    throw new Error('Invalid Earth site grade');
  const center = anchor as [number, number];
  const extent = bounds as [number, number, number, number];
  if (
    Math.abs(center[0]) > 180 ||
    Math.abs(center[1]) > 85 ||
    extent[0] >= extent[2] ||
    extent[1] >= extent[3]
  )
    throw new Error('Invalid Earth site bounds');
  return {
    anchor: center,
    bounds: extent,
    heading,
    elevation,
    ...(elevationProfile !== undefined ? { elevationProfile } : {}),
    ...(elevationGrid !== undefined ? { elevationGrid } : {}),
    ...(surfaceSpacing !== undefined ? { surfaceSpacing } : {}),
    blend,
    ...(beforeRoads === undefined ? {} : { beforeRoads }),
    ...(repairBelow === undefined ? {} : { repairBelow }),
    ...(priority ? { priority: priority as number } : {}),
    ...(typeof validFrom === 'string' && typeof validUntil === 'string'
      ? { validFrom, validUntil }
      : {}),
  };
}

/**
 * An `elevationGrid` packed for download: each height in whole parts of a metre (`scale` of them
 * to the metre), less what the plane through its three neighbours before it predicts. Ground is
 * mostly smooth, so most of what is left is one or two digits, which a ZIP member deflates to
 * about half of the heights written out.
 */
export interface PackedSiteGradeGrid {
  columns: number;
  scale: number;
  residuals: number[];
}

/** What the samples before (`row`, `col`) predict of it: the plane through the nearest three. */
function predicted(units: readonly number[], columns: number, index: number): number {
  const left = index % columns > 0 ? (units[index - 1] as number) : undefined;
  const above = index >= columns ? (units[index - columns] as number) : undefined;
  if (left === undefined) return above ?? 0;
  if (above === undefined) return left;
  return left + above - (units[index - columns - 1] as number);
}

/** Heights given to the centimetre stay exact; finer ones are kept to the millimetre. */
export function packSiteGradeGrid(grid: readonly (readonly number[])[]): PackedSiteGradeGrid {
  const columns = grid[0]?.length ?? 0;
  const heights = grid.flat();
  const scale = heights.every((y) => Math.abs(y * 100 - Math.round(y * 100)) < 1e-6) ? 100 : 1000;
  const units = heights.map((y) => Math.round(y * scale));
  return {
    columns,
    scale,
    residuals: units.map((unit, index) => unit - predicted(units, columns, index)),
  };
}

export function unpackSiteGradeGrid(packed: unknown): number[][] {
  const { columns, scale, residuals } = (packed ?? {}) as Partial<PackedSiteGradeGrid>;
  if (
    !Number.isSafeInteger(columns) ||
    !Number.isSafeInteger(scale) ||
    !Array.isArray(residuals) ||
    (columns as number) < 2 ||
    (columns as number) > SITE_GRADE_GRID_LIMIT ||
    (scale as number) < 1 ||
    residuals.length % (columns as number) !== 0 ||
    residuals.length > SITE_GRADE_GRID_LIMIT * SITE_GRADE_GRID_LIMIT
  )
    throw new Error('Invalid packed site grade grid');
  const width = columns as number;
  const units: number[] = [];
  const grid: number[][] = [];
  for (let index = 0; index < residuals.length; index++) {
    const unit = (residuals[index] as number) + predicted(units, width, index);
    units.push(unit);
    if (index % width === 0) grid.push([]);
    (grid[grid.length - 1] as number[]).push(unit / (scale as number));
  }
  return grid;
}

/** The grades of one region as the Earth pack carries them, in the order they apply. */
export interface SiteGradeRegionDocument {
  format: 'molen/earth-site-grade-region@1';
  sites: (Omit<SiteGrade, 'elevationGrid'> & { grid?: PackedSiteGradeGrid })[];
}

export function packSiteGradeRegion(sites: readonly SiteGrade[]): SiteGradeRegionDocument {
  return {
    format: 'molen/earth-site-grade-region@1',
    sites: sites.map(({ elevationGrid, ...site }) => ({
      ...site,
      ...(elevationGrid ? { grid: packSiteGradeGrid(elevationGrid) } : {}),
    })),
  };
}

export function readSiteGradeRegion(value: unknown): SiteGrade[] {
  const document = value as Partial<SiteGradeRegionDocument> | null;
  if (document?.format !== 'molen/earth-site-grade-region@1' || !Array.isArray(document.sites))
    throw new Error('Invalid Earth site grade region');
  return document.sites.map((site) =>
    readSiteGrade(
      site?.grid === undefined ? site : { ...site, elevationGrid: unpackSiteGradeGrid(site.grid) },
    ),
  );
}

/** Where one region's document is, and the ground it can change. */
export interface SiteGradeRegion {
  /** Pack-relative path, readable on its own. */
  path: string;
  /** Serialized size, for a reader's cache. */
  bytes: number;
  /** [west, south, east, north] in WGS84 around every grade with its blend. */
  bounds: [number, number, number, number];
  /** Coarsest grid spacing, in Web Mercator metres, any of its grades still shows at. */
  spacing: number;
}

/** The directory of site grades: read when a view opens, its regions as their ground is. */
export interface SiteGradeIndex {
  format: 'molen/earth-site-grade-index@1';
  /** By geohash, in the order overlapping grades of equal priority apply. */
  regions: Record<string, SiteGradeRegion>;
}

export function readSiteGradeIndex(value: unknown): SiteGradeIndex {
  const document = value as Partial<SiteGradeIndex> | null;
  if (
    document?.format !== 'molen/earth-site-grade-index@1' ||
    !document.regions ||
    typeof document.regions !== 'object' ||
    Array.isArray(document.regions)
  )
    throw new Error('Invalid Earth site grade index');
  const regions: Record<string, SiteGradeRegion> = {};
  for (const [key, region] of Object.entries(document.regions)) {
    const { path, bytes, bounds, spacing } = (region ?? {}) as Partial<SiteGradeRegion>;
    if (
      typeof path !== 'string' ||
      !finite(bytes) ||
      bytes <= 0 ||
      !Array.isArray(bounds) ||
      bounds.length !== 4 ||
      !bounds.every(finite) ||
      bounds[0] >= bounds[2] ||
      bounds[1] >= bounds[3] ||
      !finite(spacing) ||
      spacing <= 0
    )
      throw new Error(`Invalid Earth site grade region ${key}`);
    regions[key] = { path, bytes, bounds, spacing };
  }
  return { format: 'molen/earth-site-grade-index@1', regions };
}
