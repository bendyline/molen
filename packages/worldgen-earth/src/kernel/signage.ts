/**
 * Regional signage at run time: which profile a place takes (an area's, else its architectural
 * region's, else the default), and the fictional telephone numbers a profile's boards may carry.
 */
import { hashJson } from '@bendyline/molen-kernel/determinism';
import type { JsonValue } from '@bendyline/molen-schema';
import { hashString } from '@bendyline/molen-worldgen/kernel';
import { createRegionResolver, type RegionResolver } from './region';
import type { RegionAtlasDoc } from './region-atlas-types';
import {
  type Advertiser,
  type SignageDoc,
  type SignagePhone,
  type SignageProfile,
  validateAdvertisers,
  validateSignage,
} from './signage-schema';

export interface SignageProfileAt {
  id: string;
  profile: SignageProfile;
}

export interface Signage {
  /** Hash of both documents: part of a tile's cache key. */
  readonly hash: string;
  readonly doc: SignageDoc;
  /** Invented advertisers; empty without their document. */
  readonly advertisers: readonly Advertiser[];
  /**
   * The profile at a world point (x, z), given the architectural region there: the
   * highest-priority area holding the point, else the region's binding, else the default.
   */
  at(regionId: string | undefined, x: number, z: number, metersPerUnit: number): SignageProfileAt;
}

/** Build the run-time signage from its documents (validated here). */
export function createSignage(signageDoc: unknown, advertisersDoc?: unknown): Signage {
  const doc = validateSignage(signageDoc);
  const advertisers =
    advertisersDoc !== undefined ? validateAdvertisers(advertisersDoc) : undefined;
  const areas: RegionAtlasDoc | undefined =
    (doc.areas ?? []).length > 0
      ? {
          format: 'molen/region-atlas@1',
          id: 'molen.signage.areas',
          title: 'Signage areas',
          version: 1,
          regions: (doc.areas ?? []).map((area) => ({
            id: area.id,
            priority: area.priority,
            ...(area.bbox !== undefined ? { bbox: area.bbox } : {}),
            ...(area.polygons !== undefined ? { polygons: area.polygons } : {}),
            bindings: { buildings: [] },
          })),
          default: { buildings: [] },
        }
      : undefined;
  const resolvers = new Map<number, RegionResolver>();
  const profileOf = new Map((doc.areas ?? []).map((area) => [area.id, area.profile]));
  const named = (id: string): SignageProfileAt => ({
    id,
    profile: doc.profiles[id] as SignageProfile,
  });
  return {
    hash: hashJson({
      signage: doc as unknown as JsonValue,
      advertisers: (advertisers ?? null) as unknown as JsonValue,
    }),
    doc,
    advertisers: advertisers?.advertisers ?? [],
    at(regionId, x, z, metersPerUnit) {
      if (areas !== undefined) {
        let resolver = resolvers.get(metersPerUnit);
        if (resolver === undefined) {
          resolver = createRegionResolver(areas, { metersPerUnit });
          resolvers.set(metersPerUnit, resolver);
        }
        const area = resolver.resolve(x, z);
        const profile = area !== undefined ? profileOf.get(area.id) : undefined;
        if (profile !== undefined) return named(profile);
      }
      const bound = regionId !== undefined ? doc.bindings[regionId] : undefined;
      return named(
        bound !== undefined && Object.hasOwn(doc.bindings, regionId as string)
          ? bound
          : doc.default,
      );
    },
  };
}

/** A number from a fictional range: each `#` of the pattern a digit drawn from `seed`. */
export function fictionalNumber(phone: SignagePhone, seed: string): string {
  let i = 0;
  return phone.pattern.replace(/#/g, () => String((hashString(`${seed}|${i++}`) >>> 0) % 10));
}
