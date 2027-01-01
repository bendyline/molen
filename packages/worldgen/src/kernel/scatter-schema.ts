import {
  getSchema,
  type JsonValue,
  nearestWithDistance,
  registerSchema,
  type ValidationIssue,
} from '@bendyline/molen-schema';
import { z } from 'zod';
import { normalizeClass } from './classes';
import { type ScatterDoc, type ScatterRule, SPACING_PER_CELL } from './scatter-types';
import { BUILTIN_MODELS, COLOR_RE, DOTTED_ID_RE, MODEL_REF_RE } from './schema-common';

const unit = z.number().min(0).max(1);
const weight = z
  .number()
  .finite()
  .nonnegative()
  .max(1000)
  .describe('Relative weight among sibling entries; 0 disables the entry.');

const range = (what: string): z.ZodObject<{ min: z.ZodNumber; max: z.ZodNumber }> =>
  z.object({
    min: z.number().finite().describe(`Minimum ${what}.`),
    max: z.number().finite().describe(`Maximum ${what} (>= min).`),
  });

const altitude = z.strictObject({
  min: z.number().finite().describe('Lowest ground height in meters.').optional(),
  max: z.number().finite().describe('Highest ground height in meters.').optional(),
  fade: z
    .number()
    .positive()
    .describe('Meters of height, centered on each limit, over which plants thin to none.')
    .optional(),
});

const avoid = z.strictObject({
  roads: z
    .number()
    .nonnegative()
    .describe('Clearance from road edges, meters; from footpaths at most 1.5 of it.'),
  buildings: z.number().nonnegative().describe('Clearance from building outlines, meters.'),
  water: z.number().nonnegative().describe('Clearance from water, meters.'),
});

const lod = z.strictObject({
  keepByTier: z
    .array(unit)
    .min(1)
    .max(8)
    .describe('Keep fraction per detail tier (index 0 = full detail); must be non-increasing.'),
  maxInstancesPerBatch: z.int().positive().describe('Hard cap per batch for this rule.'),
  coverGrowth: z
    .number()
    .min(1)
    .max(4)
    .optional()
    .describe(
      'Largest crown widening that holds canopy and understory cover while a coarser tier or an instance budget thins them: kept instances widen by 1/sqrt(kept share) up to this factor and grow by its square root in height. Default 1 (none).',
    ),
});

const population = z.strictObject({
  model: z
    .string()
    .regex(MODEL_REF_RE, "must be 'builtin:<name>' or a namespaced asset id")
    .describe("Model: an asset id (e.g. 'molen.entities.tree.conifer.fir') or 'builtin:<name>'."),
  weight,
  variants: z
    .array(
      z.strictObject({
        model: z.string().regex(MODEL_REF_RE),
        weight: z.number().finite().positive().max(1000),
      }),
    )
    .min(1)
    .max(16)
    .describe(
      'Interchangeable model forms sampled independently of species. Unretained forms fall back to model under the model budget; all must share habitat and scale bounds.',
    )
    .optional(),
  scale: range('uniform scale'),
  widthScale: z
    .strictObject({
      min: z.number().positive(),
      max: z.number().positive(),
    })
    .describe('Independent X/Z scale multiplier for crown width/bushiness; omitted means 1.')
    .optional(),
  width: z
    .number()
    .positive()
    .max(50)
    .describe(
      "Crown width in meters of the model at scale 1. A crowns rule fits the plant to its painted crown's width with it; scale then varies its height alone.",
    )
    .optional(),
  yaw: z
    .enum(['random', 'none', 'rows'])
    .describe('Random, fixed, or aligned with cultivation rows.')
    .default('random'),
  align: z
    .enum(['up', 'normal'])
    .describe('Upright, or tilted to the ground normal.')
    .default('up'),
  tint: z
    .strictObject({
      hue: z.number().min(0).max(0.5).describe('Hue jitter ± (0..0.5).').default(0),
      saturation: z.number().min(0).max(1).describe('Saturation jitter ± (0..1).').default(0),
      lightness: z.number().min(0).max(1).describe('Lightness jitter ± (0..1).').default(0),
    })
    .describe('Per-instance HSL jitter applied as instance color.')
    .optional(),
  slopeMax: unit.describe('Species-specific slope limit (0 = flat, 1 = vertical).').optional(),
  altitude: altitude.describe('Species-specific ground height limits.').optional(),
});

/** One planting rule of a scatter, for documents that change a scatter's rules by id. */
export const scatterRuleSchema: z.ZodType<ScatterRule> = z.strictObject({
  id: z
    .string()
    .regex(/^[a-z][a-z0-9_-]*$/, 'must be a lowercase identifier')
    .describe('Rule id; part of every placement seed.'),
  classes: z.array(z.string().min(1)).min(1).describe('Labels this rule applies to (word match).'),
  notClasses: z.array(z.string().min(1)).describe('Labels that exclude the rule.').optional(),
  densityPerHectare: z
    .number()
    .nonnegative()
    .max(20000)
    .describe('Target instances per hectare before clustering and polygon density.'),
  minSpacing: z
    .number()
    .nonnegative()
    .describe(
      'Minimum spacing hint in meters. Plants stand one to a jittered cell 1/0.3 of it across, so it also caps the stand: at most 900 / minSpacing² plants a hectare.',
    )
    .default(2),
  rows: z
    .strictObject({
      headland: z.number().min(0).max(30).optional(),
      spacing: z.number().min(0.5).max(100).describe('Distance between cultivation rows, meters.'),
      interval: z
        .number()
        .min(0.5)
        .max(100)
        .describe('Distance between plants along a row, meters.'),
      angle: z
        .number()
        .min(0)
        .max(180)
        .describe('Grid rotation in degrees from world X.')
        .default(0),
      jitter: z
        .number()
        .min(0)
        .max(0.2)
        .describe('Fractional cell jitter; 0 gives exact rows.')
        .default(0.04),
    })
    .describe(
      'Optional world-anchored cultivation grid. Density may thin it, but cannot overfill it.',
    )
    .optional(),
  nearWater: z
    .strictObject({
      maxDistance: z
        .number()
        .positive()
        .max(500)
        .describe('Maximum horizontal distance from mapped water edges, meters.'),
      classes: z
        .array(z.string().min(1))
        .min(1)
        .describe('Optional water labels; omitted accepts any mapped water.')
        .optional(),
    })
    .describe(
      'Require mapped water nearby, at the exclusion raster resolution. Water itself remains excluded.',
    )
    .optional(),
  awayFromWater: z
    .strictObject({
      minDistance: z
        .number()
        .positive()
        .max(500)
        .describe('Minimum horizontal distance from mapped water edges, meters.'),
      classes: z
        .array(z.string().min(1))
        .min(1)
        .describe('Optional water labels; omitted counts any mapped water.')
        .optional(),
    })
    .describe(
      'Require no mapped water within this distance, at the exclusion raster resolution: the complement of nearWater.',
    )
    .optional(),
  clustering: z
    .strictObject({
      scale: z.number().positive().describe('Noise wavelength in meters.'),
      threshold: unit.describe('Noise value below which density is zero.').default(0.35),
      contrast: z.number().positive().describe('Steepness of the density ramp.').default(1.4),
      seedOffset: z.int().describe('Decorrelates rules sharing a class.').default(0),
      sharedSeed: z
        .int()
        .describe('Shared density field across layers; does not change placement seeds.')
        .optional(),
      detailScale: z
        .number()
        .positive()
        .describe('Wavelength of smaller clumps inside density patches, meters.')
        .optional(),
    })
    .describe('Noise-modulated density for natural clumps and clearings.')
    .optional(),
  canopy: z
    .strictObject({
      full: z
        .number()
        .positive()
        .max(0.95)
        .describe('Observed share of the ground under trees at which densityPerHectare stands.'),
      unknown: unit
        .describe('Share of densityPerHectare planted where the host observes no canopy data.')
        .default(1),
    })
    .describe(
      'Plant to the tree cover observed from above, where the host has it (ScatterSampleInput.canopyAt): none on ground seen treeless, densityPerHectare on ground with `full` of it under trees, and between them the density whose crowns cover the observed share.',
    )
    .optional(),
  standHeight: z
    .number()
    .positive()
    .max(100)
    .describe(
      "Height in meters of the rule's taller plants as authored. Where the host observes how tall the trees stand (ScatterSampleInput.canopyHeightAt) plants scale by the ratio, 0.3 to 1.35 of their size, low ones with relatively wide crowns and closer together. Omitted: plants keep their size.",
    )
    .optional(),
  stand: z
    .strictObject({
      spacing: z.number().min(3).max(20).describe('Meters from one crown to the next, about.'),
      gaps: unit.describe('Share of the crowns missing, where a tree has fallen.').optional(),
      crowns: z
        .array(
          z.strictObject({
            model: z
              .string()
              .regex(MODEL_REF_RE, "must be 'builtin:<name>' or a namespaced asset id")
              .describe('Asset id or builtin:<name> of the tree.'),
            weight: z.number().positive().default(1),
            width: z
              .tuple([z.number().positive().max(60), z.number().positive().max(60)])
              .describe('Least and greatest crown width, meters.'),
            height: z
              .tuple([z.number().positive().max(3), z.number().positive().max(3)])
              .describe("Least and greatest height, as shares of the rule's standHeight."),
          }),
        )
        .min(1)
        .max(6)
        .describe('The kinds of crown, weighted.'),
    })
    .describe(
      'Draw this ground as a closed canopy: patches of crowns that meet, the same crowns at every detail tier and distance, in place of densityPerHectare single trees. Needs standHeight, and a host with a lattice (ScatterFrame.cell) and room for patches (maxStands); elsewhere the rule plants its populations. Clustering, rows and edges do not apply to it.',
    )
    .optional(),
  edges: z
    .strictObject({
      within: z
        .number()
        .positive()
        .max(60)
        .describe('Distance from the mapped edge of the ground that counts as its edge, meters.'),
      gain: z.number().min(1).max(20).describe('Cover planted at the edge, times the rule.'),
      inside: unit.describe('Cover planted away from the edge, times the rule.').default(0),
      classes: z
        .array(z.string().min(1))
        .min(1)
        .describe(
          'Labels this holds for; elsewhere the rule plants evenly. Omitted, all of its own.',
        )
        .optional(),
    })
    .describe(
      'Gather the rule along the mapped edge of its own ground, as hedgerow trees stand round a field and not in it. Multiplies the observed cover of a rule with canopy, else its density.',
    )
    .optional(),
  layer: z
    .enum(['canopy', 'understory', 'groundcover', 'agriculture', 'garden'])
    .describe(
      'Budget pool: canopy uses the batch instance and model caps; understory (shrubs and thickets), groundcover (low patches) and garden (planted ornamental shrubs, hedges and small trees in yards, parks and verges) have independent caps and never thin canopy trees or each other.',
    )
    .default('canopy'),
  slopeMax: unit.describe('Slope limit for this rule (0 = flat, 1 = vertical).').optional(),
  altitude: altitude.optional(),
  avoid: z
    .strictObject({
      roads: z.number().nonnegative().optional(),
      buildings: z.number().nonnegative().optional(),
      water: z.number().nonnegative().optional(),
    })
    .describe('Overrides of the default clearances, meters.')
    .optional(),
  populations: z.array(population).min(1).describe('Weighted species.'),
  crowns: z
    .record(z.string().min(1), unit)
    .describe(
      "Stand one plant on each shrub crown the ground paints (see surface.detail), at its center and fitted to its width, in place of densityPerHectare. Maps a ground appearance class to the brush (0..1) the ground paints it with, normally that class's surface.detail brush. Up close the painted crown gives way to the plant. Crowns are kept whole: keepByTier only switches the rule off, and the plants come out apart from the rule's layer, for a host to draw near its camera (WorldgenBatchOutput.near), bounded only by the batch's maxNearInstances. Needs a host that supplies the ground's crowns; populations should give their width.",
    )
    .optional(),
  lod: z
    .strictObject({
      keepByTier: z.array(unit).min(1).max(8).optional(),
      maxInstancesPerBatch: z.int().positive().optional(),
      coverGrowth: z.number().min(1).max(4).optional(),
    })
    .describe('Overrides of the default detail policy.')
    .optional(),
});

/** A scatter's ground (`ScatterDoc.surface`), also a regional profile's repaint of it. */
export const scatterSurfaceSchema: z.ZodType<ScatterDoc['surface']> = z.strictObject({
  default: z
    .string()
    .regex(COLOR_RE, "must be '#rrggbb'")
    .describe('Surface color for unlisted labels.'),
  colors: z
    .record(z.string(), z.string().regex(COLOR_RE, "must be '#rrggbb'"))
    .describe("Label pattern to '#rrggbb' surface color (exact, then word match).")
    .default({}),
  detail: z
    .record(z.string(), z.tuple([unit, unit]))
    .optional()
    .describe(
      'Exact label to [brush, bare] ground detail, each 0..1: the share of dark shrub speckle the ground shows where single shrubs are too small or too many to place (from the air, scrubland is its sum), and how often lighter bare-soil patches (vacant lots, worn ground) break it up.',
    ),
  water: z
    .string()
    .regex(COLOR_RE, "must be '#rrggbb'")
    .optional()
    .describe(
      "Open water's color seen from above where this rule set applies, from matched orthophotos: deep, cold or turbid water reads far darker than the sky it reflects. A host tints its water with the color of the region under its camera; absent, its own or the default.",
    ),
  river: z
    .string()
    .regex(COLOR_RE, "must be '#rrggbb'")
    .optional()
    .describe(
      "Still water's color where this rule set applies (rivers, canals, docks and basins), where it is not `water`'s: a river carries its silt and its algae past clear lakes and a blue sea. Absent, `water`'s.",
    ),
  pond: z
    .string()
    .regex(COLOR_RE, "must be '#rrggbb'")
    .optional()
    .describe(
      "A pond's color where this rule set applies (standing water a few hundred meters across at most), where it is neither `water`'s nor `river`'s: a village tank is dark green beside a brown river. Absent, `water`'s.",
    ),
  fixed: z
    .array(z.string().min(1))
    .optional()
    .describe(
      "Labels of `colors` that a host's land palette does not repaint here: what the ground is made of in this region, not a shade of the usual material (school grounds of bare soil, stone cemeteries, paved yards where the usual ones are lawn). A host palette restyles every other label.",
    ),
  seasons: z
    .array(
      z.strictObject({
        title: z.string().min(1).describe("What the season is, for people: 'dry summer'."),
        months: z
          .array(z.int().min(1).max(12))
          .min(1)
          .max(11)
          .describe(
            'Calendar months 1..12 north of the equator; south of it the same season falls six months later.',
          ),
        colors: z
          .record(z.string().min(1), z.string().regex(COLOR_RE, "must be '#rrggbb'"))
          .describe(
            "Label to '#rrggbb' while the season lasts; open_ground is also the surface's default.",
          ),
      }),
    )
    .optional()
    .describe(
      "Colors some labels take for part of the year here, such as the straw of unwatered grass in a dry summer (the Pacific Northwest's lowlands, the Mediterranean). Drawn only when the host names a month (the real-world view's vegetationMonth); without one the ground keeps `colors`. A season is what the ground is made of in those months, so like `fixed` a host's land palette does not repaint its labels while it lasts. Seasons may not share a month.",
    ),
});

export const scatterSchema: z.ZodType<ScatterDoc> = z.strictObject({
  format: z.literal('molen/scatter@1').describe("Format envelope; always 'molen/scatter@1'."),
  id: z
    .string()
    .regex(DOTTED_ID_RE, 'must be a namespaced dotted id')
    .describe("Rule set id under the pack namespace, e.g. 'molen.worldgen.scatter.pnw'."),
  title: z.string().min(1).describe('Human title.'),
  doc: z.string().optional(),
  version: z.int().min(1).describe('Bump to re-roll every placement.').default(1),
  surface: scatterSurfaceSchema,
  defaults: z.strictObject({
    avoid,
    slopeMax: unit.describe('Default slope limit.').default(0.75),
    lod,
  }),
  rules: z
    .array(scatterRuleSchema)
    .describe('Placement rules, all matching rules apply.')
    .default([]),
  streetTrees: z
    .strictObject({
      rowTrees: unit
        .describe(
          "Share of the plan's planted-row trees kept, by whole 80 m patches of frontage (and the pits that stand in a row's place). Default 1.",
        )
        .optional(),
      yardTrees: unit
        .describe(
          "Share of the plan's front-yard trees by the street kept (and the pits that stand in a yard's place). Default 1.",
        )
        .optional(),
    })
    .optional()
    .describe(
      "How sparsely this region's towns plant their streets: shares of the street tree plan's trees kept where this rule set applies (a desert town waters fewer than a leafy one). A share only drops trees of the default plan, never moves one, so the surface, which keeps its furniture clear of that plan, still clears every tree. Absent, all of them.",
    ),
});

export function validateScatter(data: unknown): ValidationIssue[] {
  const doc = data as ScatterDoc;
  const issues: ValidationIssue[] = [];
  const checkKeep = (keep: readonly number[] | undefined, path: string): void => {
    if (keep === undefined) return;
    for (let index = 1; index < keep.length; index++) {
      if ((keep[index] as number) > (keep[index - 1] as number)) {
        issues.push({
          path: `${path}/${index}`,
          code: 'keep_not_monotonic',
          message: 'keepByTier must be non-increasing so coarser tiers show subsets of finer ones',
        });
        return;
      }
    }
  };
  checkKeep(doc.defaults.lod.keepByTier, '/defaults/lod/keepByTier');
  const ids = new Set<string>();
  doc.rules.forEach((rule, index) => {
    const path = `/rules/${index}`;
    if (
      rule.rows !== undefined &&
      Math.min(rule.rows.spacing, rule.rows.interval) * (1 - rule.rows.jitter) < rule.minSpacing
    ) {
      issues.push({
        path: `${path}/rows`,
        code: 'row_spacing',
        message: 'Row spacing after jitter must respect minSpacing',
      });
    }
    if (rule.stand !== undefined && rule.standHeight === undefined) {
      issues.push({
        path: `${path}/stand`,
        code: 'stand_height',
        message: "a stand's crowns are as tall as shares of standHeight, which the rule lacks",
      });
    }
    if (ids.has(rule.id)) {
      issues.push({
        path: `${path}/id`,
        code: 'duplicate_rule_id',
        message: `duplicate rule id "${rule.id}"`,
      });
    }
    ids.add(rule.id);
    const total = rule.populations.reduce((sum, entry) => sum + Math.max(0, entry.weight), 0);
    if (total <= 0) {
      issues.push({
        path: `${path}/populations`,
        code: 'weight_sum',
        message: 'population weights must sum to more than 0',
      });
    }
    if ((rule.densityPerHectare === 0 && rule.crowns === undefined) || total <= 0) {
      issues.push({
        path,
        code: 'rule_without_effect',
        message: `rule "${rule.id}" never places anything`,
        severity: 'notice',
      });
    }
    // The sampler jitters one plant a cell and keeps `minSpacing` by the cell's size (scatter.ts).
    const most =
      rule.rows !== undefined || rule.minSpacing <= 0
        ? Number.POSITIVE_INFINITY
        : 10_000 / (rule.minSpacing / SPACING_PER_CELL) ** 2;
    if (rule.densityPerHectare > most * 1.01) {
      issues.push({
        path: `${path}/minSpacing`,
        code: 'spacing_infeasible',
        message: `density ${rule.densityPerHectare}/ha cannot keep ${rule.minSpacing} m spacing: ${Math.floor(most)}/ha at most`,
        hint: 'lower densityPerHectare or minSpacing',
        severity: 'notice',
      });
    }
    checkKeep(rule.lod?.keepByTier, `${path}/lod/keepByTier`);
    rule.populations.forEach((entry, populationIndex) => {
      const entryPath = `${path}/populations/${populationIndex}`;
      if (entry.scale.min > entry.scale.max) {
        issues.push({
          path: `${entryPath}/scale`,
          code: 'range_order',
          message: 'scale min exceeds max',
        });
      }
      if (rule.crowns !== undefined && entry.width === undefined) {
        issues.push({
          path: `${entryPath}/width`,
          code: 'crown_width_missing',
          message: 'a crowns rule fits each plant to its crown by the population width',
          hint: "give the model's crown width in meters at scale 1",
          severity: 'notice',
        });
      }
      if (entry.widthScale !== undefined && entry.widthScale.min > entry.widthScale.max) {
        issues.push({
          path: `${entryPath}/widthScale`,
          code: 'range_order',
          message: 'widthScale min exceeds max',
        });
      }
      // Any other builtin may be a landmark from the loaded library; only a near miss of a
      // procedural builtin is certainly a typo.
      const near =
        entry.model.startsWith('builtin:') && !BUILTIN_MODELS.includes(entry.model)
          ? nearestWithDistance(entry.model, [...BUILTIN_MODELS])
          : undefined;
      if (near !== undefined && near.distance <= 2) {
        issues.push({
          path: `${entryPath}/model`,
          code: 'unknown_builtin_model',
          message: `unknown builtin model "${entry.model}"`,
          expected: `a landmark id or one of: ${BUILTIN_MODELS.join(' ')}`,
          hint: `did you mean "${near.candidate}"?`,
        });
      }
      const altitude = entry.altitude ?? rule.altitude;
      if (
        altitude?.min !== undefined &&
        altitude.max !== undefined &&
        altitude.min > altitude.max
      ) {
        issues.push({
          path: `${entryPath}/altitude`,
          code: 'range_order',
          message: 'altitude min exceeds max',
        });
      }
    });
  });
  const seen = new Map<string, string>();
  for (const key of Object.keys(doc.surface.colors)) {
    const normalized = normalizeClass(key);
    const previous = seen.get(normalized);
    if (previous !== undefined) {
      issues.push({
        path: `/surface/colors/${key}`,
        code: 'duplicate_surface_class',
        message: `"${key}" and "${previous}" name the same class`,
        severity: 'notice',
      });
    }
    seen.set(normalized, key);
  }
  const monthOwner = new Map<number, number>();
  doc.surface.seasons?.forEach((season, index) => {
    for (const month of season.months) {
      const other = monthOwner.get(month);
      if (other !== undefined && other !== index) {
        issues.push({
          path: `/surface/seasons/${index}/months`,
          code: 'season_overlap',
          message: `month ${month} is already in season ${other} ("${doc.surface.seasons?.[other]?.title}")`,
        });
      }
      monthOwner.set(month, index);
    }
  });
  return issues;
}

export const SCATTER_EXAMPLE: JsonValue = {
  format: 'molen/scatter@1',
  id: 'molen.worldgen.scatter.pnw',
  title: 'Pacific Northwest vegetation',
  version: 1,
  surface: {
    default: '#6f7d64',
    colors: {
      forest: '#3f6347',
      wood: '#3a5f43',
      grassland: '#7d9562',
      grass: '#79915e',
      farmland: '#999866',
      scrub: '#6e8060',
      park: '#64845c',
      residential: '#8a8b7f',
      commercial: '#8d8a84',
      industrial: '#827c72',
      urban_area: '#85857d',
      beach: '#c0ae7d',
      sand: '#b6a777',
      glacier: '#d7e3e5',
      barren: '#8a806c',
      wetland: '#6e8a72',
    },
  },
  defaults: {
    avoid: { roads: 5, buildings: 3, water: 1.5 },
    slopeMax: 0.75,
    lod: { keepByTier: [1, 0.45, 0.18, 0.06], maxInstancesPerBatch: 6000 },
  },
  rules: [
    {
      id: 'conifer-forest',
      classes: ['forest', 'wood'],
      densityPerHectare: 140,
      minSpacing: 3.2,
      clustering: { scale: 160, threshold: 0.35, contrast: 1.4, seedOffset: 0 },
      slopeMax: 0.8,
      altitude: { max: 1700 },
      populations: [
        {
          model: 'molen.entities.tree.conifer.fir',
          weight: 6,
          scale: { min: 0.85, max: 1.4 },
          yaw: 'random',
          align: 'up',
          tint: { hue: 0.02, saturation: 0.08, lightness: 0.08 },
        },
        {
          model: 'molen.entities.tree.conifer.pine',
          weight: 3,
          scale: { min: 0.8, max: 1.3 },
          yaw: 'random',
          align: 'up',
        },
      ],
    },
    {
      id: 'park-trees',
      classes: ['park', 'garden', 'cemetery', 'grass', 'meadow'],
      densityPerHectare: 18,
      minSpacing: 6,
      populations: [
        {
          model: 'molen.entities.tree.deciduous.oak',
          weight: 3,
          scale: { min: 0.8, max: 1.2 },
          yaw: 'random',
          align: 'up',
        },
      ],
    },
  ],
};

export function registerScatterSchema(): void {
  if (getSchema('scatter') !== undefined) return;
  registerSchema('scatter', scatterSchema, {
    id: 'molen/scatter@1',
    title: 'Scatter rules',
    description:
      'Label-keyed deterministic prop placement (density, clustering, slope and clearance limits, weighted species with jitter, detail tiers) plus per-label surface colors.',
    examples: [SCATTER_EXAMPLE],
    docsRef: 'guide/worldgen.md',
    validate: validateScatter,
  });
}
