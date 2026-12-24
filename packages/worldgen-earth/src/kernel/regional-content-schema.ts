import { wildlifeSpeciesSchema } from '@bendyline/molen-ambient/kernel';
import { getSchema, type JsonValue, registerSchema } from '@bendyline/molen-schema';
import {
  plantPresetSchema,
  scatterRuleSchema,
  scatterSchema,
  scatterSurfaceSchema,
  styleRuleSchema,
  whenSchema,
} from '@bendyline/molen-worldgen/kernel';
import { z } from 'zod';
import { agricultureCropSchema, agricultureProfileSchema } from './agriculture-types';
import type { RegionalCatalogDoc } from './regional-content';

const id = z.string().regex(/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/);
const color = z.string().regex(/^#[0-9a-f]{6}$/i, "must be '#rrggbb'");
const strings = z.array(z.string().min(1)).min(1);
const styleShares = z.record(z.string().min(1), z.number().finite().positive());
const regionalMatchSchema = z.strictObject({
  biomes: z.array(z.int().min(0).max(14)).min(1).optional(),
  realms: strings.optional(),
  ecoregions: z.array(z.int().nonnegative()).min(1).optional(),
  regions: strings.optional(),
});
export const regionalCatalogSchema: z.ZodType<RegionalCatalogDoc> = z.strictObject({
  format: z.literal('molen/regional-catalog@1'),
  id,
  version: z.int().positive(),
  title: z.string().min(1),
  requires: z.array(z.strictObject({ id, version: z.int().positive() })),
  overrides: z.array(id),
  profiles: z.array(
    z.strictObject({
      id,
      title: z.string().min(1),
      priority: z.int(),
      match: regionalMatchSchema,
      scatter: id.optional(),
      surface: scatterSurfaceSchema.optional(),
      rules: z.array(scatterRuleSchema).min(1).optional(),
      omitRules: strings.optional(),
      shore: id.optional(),
      buildings: z.array(styleRuleSchema).optional(),
      wildlife: id.optional(),
      agriculture: agricultureProfileSchema.optional(),
    }),
  ),
  scatters: z.array(scatterSchema),
  plants: z.array(plantPresetSchema).optional(),
  crops: z.array(agricultureCropSchema).optional(),
  waters: z
    .array(
      z.strictObject({
        id,
        title: z.string().min(1),
        path: z
          .array(z.tuple([z.number().min(-180).max(180), z.number().min(-85).max(85)]))
          .min(1)
          .describe("The water's course as coarse [longitude, latitude] points."),
        reach: z
          .number()
          .positive()
          .max(200000)
          .describe('Metres to either side of the path within which water is this one.'),
        water: color
          .optional()
          .describe("Open water's color there, over the habitat's `surface.water`."),
        river: color
          .optional()
          .describe("Still water's color there, over the habitat's `surface.river`."),
      }),
    )
    .optional()
    .describe(
      "Named waters whose color is not their habitat's: a silty river, a clear lake. The nearest path within its own reach answers.",
    ),
  styleMixes: z
    .array(
      z.strictObject({
        id,
        title: z.string().min(1),
        regions: strings.optional().describe('Architectural atlas region IDs it answers for.'),
        places: z
          .array(
            z.strictObject({
              title: z.string().min(1),
              at: z
                .tuple([z.number().min(-180).max(180), z.number().min(-85).max(85)])
                .describe('Its middle, [longitude, latitude].'),
              reach: z.number().positive().max(100000).describe('Meters around it.'),
              centre: z
                .number()
                .positive()
                .max(20000)
                .optional()
                .describe(
                  "Meters around it that are downtown (a style rule's `setting` of `downtown`) however few of their buildings the map has. Omitted, only built-up ground makes a centre.",
                ),
            }),
          )
          .optional()
          .describe('Cities it answers for, ahead of any region. The nearest for its reach wins.'),
        plan: id.describe('The `stylePlans` entry that says which buildings read which table.'),
        tables: z
          .record(z.string().min(1), styleShares)
          .describe("Weights by archstyle id, per table; `local` is the region's own family."),
        local: z
          .record(z.string().min(1), strings)
          .describe("The region's own archstyles by building type, drawn evenly."),
      }),
    )
    .optional()
    .describe(
      "Architectural styles and their shares in a region or a city, read ahead of the profile's own `buildings`.",
    ),
  stylePlans: z
    .array(
      z.strictObject({
        id,
        title: z.string().min(1),
        rules: z
          .array(
            z.strictObject({
              when: whenSchema.optional(),
              shares: styleShares.describe(
                "How much a building draws from each of a mix's tables; `local` is its region's own family. A rule none of whose tables a mix has is not read.",
              ),
              storeys: z
                .number()
                .int()
                .min(1)
                .max(200)
                .optional()
                .describe(
                  'Draw only on styles built at least this many storeys high, by `styleStoreys`. A rule this leaves nothing of is not read.',
                ),
              local: z
                .string()
                .min(1)
                .describe("The entry of the mix's `local` that stands for the family here."),
            }),
          )
          .min(1)
          .describe('The first match wins.'),
      }),
    )
    .optional()
    .describe('Which buildings read which table of a style mix: conditions that mixes share.'),
  styleStoreys: z
    .record(z.string().min(1), z.number().int().min(1).max(200))
    .optional()
    .describe(
      "The most storeys a style was built to, by archstyle id, for a plan rule's `storeys`. A style with no entry is built to any height.",
    ),
  animals: z.array(wildlifeSpeciesSchema).optional(),
  populations: z
    .array(
      z.strictObject({
        id,
        title: z.string().min(1),
        rules: z.array(
          z.strictObject({
            animal: id,
            density: z.number().min(0).max(100),
            habitats: strings,
            match: regionalMatchSchema,
            nearWater: z.number().min(0).max(500).optional(),
            protectedOnly: z.boolean().optional(),
          }),
        ),
      }),
    )
    .optional(),
  stylePack: z.string().min(1).optional(),
});

export function registerRegionalCatalogSchema(): void {
  if (getSchema('regional-catalog') !== undefined) return;
  registerSchema('regional-catalog', regionalCatalogSchema, {
    id: 'molen/regional-catalog@1',
    title: 'Regional content catalog',
    docsRef: 'guide/regional-world.md',
    description:
      'Composable ecological and architectural channels with explicit dependency versions and replacements. Resolve catalogs together to check cross-document references and selector ambiguity.',
    examples: [
      {
        format: 'molen/regional-catalog@1',
        id: 'example.regional',
        version: 1,
        title: 'Regional content',
        requires: [],
        overrides: [],
        profiles: [],
        scatters: [],
      } as JsonValue,
    ],
  });
}
