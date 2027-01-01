import { wgs84ToWorld } from '@bendyline/molen-terrain/kernel';
import { readSiteGradeRegion, type SiteGradeIndex } from '@bendyline/molen-worldgen-earth/kernel';
import {
  byPriority,
  type EarthSiteGradeRegions,
  type PreparedSiteGrade,
  prepareSiteGrades,
} from './site-grades';

export interface EarthSiteGradeRegionOptions {
  /** Told of a region whose document this version cannot read, which is then left out. */
  onWarning?: (message: string) => void;
  /** Serialized bytes of the regions kept, least recently used dropped first. Default 4 MiB. */
  maxCacheBytes?: number;
}

/**
 * The Earth pack's site grades, read by region as their ground loads. The directory says where
 * each region's grades reach and how coarse a grid still shows one, so open ground and distant
 * tiles ask for nothing. A region that cannot be read fails the tile that waits for it, which the
 * stream retries as it does elevation: ungraded ground would bury or strand the landmark on it.
 */
export function createEarthSiteGradeRegions(
  index: SiteGradeIndex,
  read: (path: string) => Promise<unknown>,
  { onWarning, maxCacheBytes = 4 * 1024 * 1024 }: EarthSiteGradeRegionOptions = {},
): EarthSiteGradeRegions {
  const regions = Object.entries(index.regions).map(([key, { path, bytes, bounds, spacing }]) => {
    const [west, south, east, north] = bounds;
    const [left, top] = wgs84ToWorld(1, west, north);
    const [right, bottom] = wgs84ToWorld(1, east, south);
    return { key, path, bytes, spacing, left, top, right, bottom };
  });
  type Region = (typeof regions)[number];
  const resident = new Map<Region, readonly PreparedSiteGrade[]>();
  const pending = new Map<Region, Promise<readonly PreparedSiteGrade[]>>();
  let residentBytes = 0;

  const keep = (region: Region, grades: readonly PreparedSiteGrade[]): void => {
    resident.set(region, grades);
    residentBytes += region.bytes;
    for (const oldest of resident.keys()) {
      if (residentBytes <= maxCacheBytes || oldest === region) break;
      resident.delete(oldest);
      residentBytes -= oldest.bytes;
    }
  };
  const load = (region: Region): Promise<readonly PreparedSiteGrade[]> => {
    const known = pending.get(region);
    if (known) return known;
    const request = (async () => {
      try {
        const document = await read(region.path);
        let grades: readonly PreparedSiteGrade[] = [];
        try {
          grades = prepareSiteGrades(readSiteGradeRegion(document));
        } catch (error) {
          onWarning?.(`site grades ${region.key} left out: ${(error as Error).message}`);
        }
        keep(region, grades);
        return grades;
      } finally {
        pending.delete(region);
      }
    })();
    pending.set(region, request);
    return request;
  };
  /** Regions come in the directory's order, which settles grades of equal priority. */
  const joined = (parts: readonly (readonly PreparedSiteGrade[])[]) =>
    parts.length === 1 ? (parts[0] as readonly PreparedSiteGrade[]) : byPriority(parts.flat());

  return {
    near([left, top, right, bottom], spacing) {
      const wanted = regions.filter(
        (region) =>
          spacing <= region.spacing &&
          region.left <= right &&
          region.right >= left &&
          region.top <= bottom &&
          region.bottom >= top,
      );
      if (!wanted.length) return undefined;
      const parts = wanted.flatMap((region) => {
        const grades = resident.get(region);
        if (!grades) return [];
        // Most recently used last.
        resident.delete(region);
        resident.set(region, grades);
        return [grades];
      });
      if (parts.length === wanted.length) return joined(parts);
      return Promise.all(wanted.map((region) => resident.get(region) ?? load(region))).then(joined);
    },
  };
}
