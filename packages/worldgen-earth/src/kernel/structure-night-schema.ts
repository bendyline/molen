/**
 * A landmark's night look. Authored as a sheet beside its placement
 * (`content/earth/source/night/<gh2>/<gh3>/<placement id>.json`, `molen/landmark-night@1`) with
 * the references it rests on; the placement compiler joins it, without them, into the runtime
 * placement as `night`. A sheet is not a placement source, so it moves no placement review,
 * asset or detail-level hash.
 */
import { getSchema, registerSchema } from '@bendyline/molen-schema';
import {
  MODEL_NIGHT_EFFECTS,
  MODEL_NIGHT_LIMITS,
  type ModelNight,
  NIGHT_ROWS,
} from '@bendyline/molen-worldgen/kernel';
import { z } from 'zod';

const finite = z.number().finite();
const point = z.tuple([finite, finite, finite]);
const color = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/)
  .describe('sRGB colour, `#rrggbb`.');
const unit = finite.min(0).max(1);
const axis = z.enum(['x', 'y', 'z']);
const span = z
  .tuple([finite, finite])
  .refine(([low, high]) => low <= high, 'the first value must not exceed the second');

const select = z
  .strictObject({
    box: z
      .tuple([point, point])
      .refine(
        ([min, max]) => min.every((value, i) => value <= (max[i] as number)),
        'box corners must be [min, max]',
      )
      .optional()
      .describe('Faces whose centre lies in this box, [[minX, minY, minZ], [maxX, maxY, maxZ]].'),
    around: z
      .strictObject({
        center: point,
        axis,
        radius: span,
      })
      .optional()
      .describe("Faces whose centre lies between `radius` metres of an axis line (a wheel's rim)."),
    facing: z
      .union([z.enum(['up', 'down', 'side']), z.tuple([finite, finite])])
      .optional()
      .describe('`up`, `down`, `side`, or a model X/Z direction the faces look within 60° of.'),
    materials: z
      .array(z.string().min(1))
      .min(1)
      .max(MODEL_NIGHT_LIMITS.materials)
      .optional()
      .describe('Source material names; coarse detail levels often carry only one.'),
  })
  .refine(
    (value) =>
      value.box !== undefined ||
      value.around !== undefined ||
      value.facing !== undefined ||
      value.materials !== undefined,
    'a selection needs at least one test',
  )
  .describe('Which faces a surface covers; a face must pass every given test.');

const surface = z
  .strictObject({
    select: z.union([select, z.array(select).min(1).max(MODEL_NIGHT_LIMITS.selections)]),
    color,
    strength: unit.optional().describe('Brightness at the top of `rise` (default 0.5).'),
    rise: span
      .optional()
      .describe('Model Y metres [bottom, top] over which the light rises, as a flood from below.'),
    base: unit.optional().describe('Share of `strength` at the bottom of `rise` (default 0.35).'),
    effect: z
      .enum(MODEL_NIGHT_EFFECTS as ['wash', 'cycle', 'chase', 'screen'])
      .optional()
      .describe('`wash` (default) steady; `cycle` turning hue; `chase` running bands; `screen`.'),
    cell: z
      .tuple([finite.positive().max(200), finite.positive().max(200)])
      .optional()
      .describe('Metres across and up of one cell of a chase or screen (default [8, 8]).'),
  })
  .describe("Light laid over the model's own faces.");

const glow = z
  .strictObject({
    kind: z.enum(['point', 'line', 'ring']),
    at: point.describe("A point's place, a line's start, a ring's centre."),
    to: point.optional().describe("A line's end."),
    radius: finite.positive().max(2000).optional().describe("A ring's radius, metres."),
    axis: axis.optional().describe('The axis a ring turns about (default y).'),
    count: z.int().min(1).max(MODEL_NIGHT_LIMITS.points).optional(),
    color,
    strength: finite.min(0).max(4).optional().describe('Brightness at the core (default 1).'),
    size: finite.positive().max(100).optional().describe("The glare's radius, metres (1.5)."),
    pixels: finite.min(0.5).max(16).optional().describe('Fewest pixels drawn (default 1.5).'),
  })
  .refine((value) => value.kind !== 'line' || value.to !== undefined, 'a line needs `to`')
  .refine((value) => value.kind !== 'ring' || value.radius !== undefined, 'a ring needs `radius`')
  .refine(
    (value) => value.kind === 'point' || value.count !== undefined,
    'lines and rings need `count`',
  )
  .describe('Points of glow: one, an evenly spaced line, or a ring.');

const beam = z
  .strictObject({
    from: point,
    length: finite.positive().max(MODEL_NIGHT_LIMITS.beamLength).optional(),
    radius: z.tuple([finite.positive().max(100), finite.positive().max(500)]).optional(),
    color,
    strength: unit.optional().describe('Brightness at the lamp (default 0.6), fading upward.'),
  })
  .describe('A searchlight beam from a point up into the sky.');

const nightFields = {
  windows: z
    .enum(NIGHT_ROWS as ['home', 'work', 'shop', 'late', 'always'])
    .optional()
    .describe("Whose windows the model's glass is, for how many are lit by the hour."),
  glass: z
    .array(z.string().min(1))
    .min(1)
    .max(MODEL_NIGHT_LIMITS.materials)
    .optional()
    .describe('Source material names drawn as windows too (glazing the model does not mark).'),
  glassTint: color
    .optional()
    .describe('Colour of the glass its lit windows shine through; default clear.'),
  surfaces: z.array(surface).min(1).max(MODEL_NIGHT_LIMITS.surfaces).optional(),
  glows: z.array(glow).min(1).max(MODEL_NIGHT_LIMITS.glows).optional(),
  beams: z.array(beam).min(1).max(MODEL_NIGHT_LIMITS.beams).optional(),
};

const pointsWithin = (night: { glows?: { kind: string; count?: number }[] }): boolean =>
  (night.glows ?? []).reduce((sum, g) => sum + (g.kind === 'point' ? 1 : (g.count ?? 1)), 0) <=
  MODEL_NIGHT_LIMITS.points;

/** A runtime placement's `night`: the sheet without its identity and references. */
export const structureNightSchema: z.ZodType<ModelNight> = z
  .strictObject(nightFields)
  .refine(pointsWithin, `at most ${MODEL_NIGHT_LIMITS.points} glow points`)
  .describe("The placement's night look, joined from its night sheet.") as z.ZodType<ModelNight>;

/** A night sheet as authored. */
export interface LandmarkNightDoc extends ModelNight {
  format: 'molen/landmark-night@1';
  /** The placement it lights. */
  id: string;
  /** What each choice rests on: the night look of a real landmark is a matter of record. */
  sources: { url: string; title: string; accessed: string; covers?: string }[];
}

const nightSheetSchema: z.ZodType<LandmarkNightDoc> = z
  .strictObject({
    format: z.literal('molen/landmark-night@1'),
    id: z.string().regex(/^[a-z0-9][a-z0-9.-]*$/),
    ...nightFields,
    sources: z
      .array(
        z.strictObject({
          url: z.string().url(),
          title: z.string().trim().min(1).max(200),
          accessed: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
          covers: z
            .string()
            .trim()
            .min(1)
            .max(400)
            .optional()
            .describe('What in the sheet this reference supports.'),
        }),
      )
      .min(1)
      .max(20),
  })
  .refine(
    pointsWithin,
    `at most ${MODEL_NIGHT_LIMITS.points} glow points`,
  ) as z.ZodType<LandmarkNightDoc>;

/** The runtime `night` a sheet joins into its placement. */
export function landmarkNightOf(sheet: LandmarkNightDoc): ModelNight {
  const { format: _format, id: _id, sources: _sources, ...night } = sheet;
  return night;
}

export function registerLandmarkNightSchema(): void {
  if (getSchema('landmark-night') !== undefined) return;
  registerSchema('landmark-night', nightSheetSchema, {
    id: 'molen/landmark-night@1',
    title: 'Landmark night sheet',
    description:
      "A placed landmark's night look (window row, lit surfaces, glows and beams) with its references.",
    docsRef: 'guide/night-lighting.md',
    examples: [
      {
        format: 'molen/landmark-night@1',
        id: 'sample.tower',
        windows: 'late',
        surfaces: [
          {
            select: {
              box: [
                [-20, 0, -20],
                [20, 120, 20],
              ],
              facing: 'side',
            },
            color: '#ffd9a0',
            strength: 0.4,
            rise: [0, 120],
          },
        ],
        glows: [{ kind: 'point', at: [0, 124, 0], color: '#ff2a1a', strength: 2, size: 1 }],
        sources: [
          { url: 'https://example.com/tower', title: 'Sample tower', accessed: '2026-12-09' },
        ],
      },
    ],
  });
}
