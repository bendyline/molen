import { z } from 'zod';
import { ARCH_ROOF_TYPES } from './archstyle-types';
import { COLOR_RE, MATERIAL_REF_RE, MODEL_REF_RE } from './schema-common';
import type {
  BoardFace,
  BoardGraphic,
  BoardRequest,
  BuildingAppearance,
  BuildingSignage,
  ModelPlacementRequest,
  StorefrontRequest,
  StorefrontSign,
} from './types';

const point = z.tuple([z.number().finite(), z.number().finite()]);
const knownSurface = z.strictObject({
  color: z
    .string()
    .regex(COLOR_RE)
    .optional()
    .describe('The color the surface shows; its texture is allowed for.'),
  material: z
    .string()
    .regex(MATERIAL_REF_RE)
    .optional()
    .describe("Material reference in place of the style's choices."),
  uvScale: z
    .tuple([z.number().positive(), z.number().positive()])
    .optional()
    .describe('Meters per repeat of `material`.'),
});
export const buildingAppearanceSchema: z.ZodType<BuildingAppearance> = z.strictObject({
  wall: z.string().regex(COLOR_RE).optional(),
  trim: z.string().regex(COLOR_RE).optional(),
  roofType: z
    .enum([...ARCH_ROOF_TYPES])
    .optional()
    .describe('The roof this building is known to have, whatever its style would choose.'),
  known: z
    .strictObject({ wall: knownSurface.optional(), roof: knownSurface.optional() })
    .optional()
    .describe('What its walls and roof are known to be made of, or their color.'),
});
const signFont = z.string().min(1).max(100).optional().describe('Glyph atlas role or face id.');
const signSpacing = z.number().min(-0.1).max(0.5).optional();
const signIcon = z
  .string()
  .regex(/^[a-z0-9][a-z0-9_-]*$/)
  .max(40);
/** Most points a board graphic carries, over all its rings: what one host picture may cost. */
export const BOARD_GRAPHIC_MAX_POINTS = 8192;
const unitPoint = z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]);
const unitRing = z.array(unitPoint).min(3).max(2048);
export const boardGraphicSchema: z.ZodType<BoardGraphic> = z
  .strictObject({
    aspect: z.number().min(0.05).max(20).describe('Width over height of the unit box.'),
    shapes: z
      .array(
        z.strictObject({
          color: z.string().regex(COLOR_RE),
          points: unitRing,
          holes: z.array(unitRing).max(64).optional(),
        }),
      )
      .min(1)
      .max(4096),
  })
  .superRefine((graphic, ctx) => {
    let points = 0;
    for (const shape of graphic.shapes)
      points += shape.points.length + (shape.holes ?? []).reduce((n, h) => n + h.length, 0);
    if (points > BOARD_GRAPHIC_MAX_POINTS)
      ctx.addIssue({
        code: 'custom',
        message: `a board graphic carries at most ${BOARD_GRAPHIC_MAX_POINTS} points`,
      });
  });
const signHours = z.enum([
  'dark',
  'retail',
  'restaurant',
  'nightlife',
  'cafe',
  'grocery',
  'pharmacy',
  'fastFood',
  'allHours',
  'office',
]);
const storefrontSignSchema: z.ZodType<StorefrontSign> = z.strictObject({
  text: z.string().min(1).max(64).describe('The name as shown; it may break over two lines.'),
  plate: z.string().regex(COLOR_RE),
  ink: z.string().regex(COLOR_RE),
  stripe: z.string().regex(COLOR_RE).optional(),
  font: signFont,
  letterSpacing: signSpacing,
  style: z
    .enum(['plate', 'framed', 'cabinet', 'pill', 'letters', 'marquee'])
    .optional()
    .describe(
      'A flat board (the default), a board with a painted line, a deeper box in a dark case, a board with round ends, letters mounted on the fascia with no board, or a marquee: a cabinet with a border of chasing bulbs.',
    ),
  trim: z
    .string()
    .regex(COLOR_RE)
    .optional()
    .describe('Frame line, cabinet case, letter shadow and projecting sign edges.'),
  second: z
    .strictObject({
      text: z.string().min(1).max(48),
      above: z.boolean().optional(),
      font: signFont,
      letterSpacing: signSpacing,
      ink: z.string().regex(COLOR_RE).optional(),
      rules: z.boolean().optional(),
    })
    .optional()
    .describe('A second, smaller line set apart from the name.'),
  icon: z
    .strictObject({
      name: signIcon,
      side: z.enum(['left', 'right', 'both']).optional(),
      color: z.string().regex(COLOR_RE).optional(),
    })
    .optional()
    .describe('A pictogram from the glyph atlas set beside the name.'),
  blade: z
    .strictObject({
      icon: signIcon.optional(),
      text: z.string().min(1).max(32).optional(),
      color: z.string().regex(COLOR_RE).optional(),
      form: z
        .enum(['square', 'vertical'])
        .optional()
        .describe('A small square board, or a tall one up the wall with the name set down it.'),
    })
    .optional()
    .describe('A projecting sign at the end of the bay: an icon, or text (default the name).'),
  light: z
    .enum(['none', 'wash', 'face', 'letters', 'neon'])
    .optional()
    .describe('How it lights at night; default by its style and mount.'),
  effect: z
    .enum(['none', 'neon', 'blink', 'pulse'])
    .optional()
    .describe("How a neon sign moves; default a share of neon signs by the identity's hash."),
  hours: signHours.optional().describe('When its business is open; default whenever it is dark.'),
});
const signLine = z.strictObject({
  text: z.string().min(1).max(48),
  above: z.boolean().optional(),
  font: signFont,
  letterSpacing: signSpacing,
  ink: z.string().regex(COLOR_RE).optional(),
  rules: z.boolean().optional(),
});
export const buildingSignageSchema: z.ZodType<BuildingSignage> = z.strictObject({
  baysPerEdge: z
    .int()
    .min(1)
    .max(12)
    .optional()
    .describe('Bays an edge holds; storefronts past them, by rank, take none of their own.'),
  stack: z
    .boolean()
    .optional()
    .describe('Storefronts past the bays hang their names in a column of boards up the wall.'),
  wallEdge: z
    .int()
    .min(0)
    .optional()
    .describe('Outline edge whose wall carries a large sign naming the first storefront.'),
  roof: z.boolean().optional().describe('A sign on posts on the flat roof over the frontage.'),
});
export const boardFaceSchema: z.ZodType<BoardFace> = z.strictObject({
  plate: z.string().regex(COLOR_RE),
  ink: z.string().regex(COLOR_RE),
  text: z.string().min(1).max(64).optional(),
  font: signFont,
  letterSpacing: signSpacing,
  second: signLine.optional(),
  icon: z
    .strictObject({
      name: signIcon,
      side: z.enum(['left', 'right', 'both']).optional(),
      color: z.string().regex(COLOR_RE).optional(),
    })
    .optional(),
  foot: z
    .strictObject({
      text: z.string().min(1).max(48),
      plate: z.string().regex(COLOR_RE),
      ink: z.string().regex(COLOR_RE),
      font: signFont,
    })
    .optional()
    .describe('A strip across the panel foot: directions or a telephone number.'),
  accent: z.string().regex(COLOR_RE).optional().describe('A band across the panel top.'),
  art: signIcon.optional().describe('A picture-only panel: one large pictogram.'),
  graphic: boardGraphicSchema
    .optional()
    .describe("A host's picture filling the panel in place of the headline."),
});
export const boardRequestSchema: z.ZodType<BoardRequest> = z.strictObject({
  identity: z.string().min(1),
  at: point.describe('Where the structure stands, local meters.'),
  yaw: z.number().finite().describe('The way the first face looks, radians (+Z at 0).'),
  mount: z.enum(['pole', 'posts', 'pylon', 'stand', 'wall']),
  width: z.number().positive().max(40),
  height: z.number().positive().max(20),
  clearance: z.number().nonnegative().max(40).describe("The panel's lower edge above the ground."),
  frame: z.string().regex(COLOR_RE).describe("The structure's color."),
  faces: z.union([z.tuple([boardFaceSchema]), z.tuple([boardFaceSchema, boardFaceSchema])]),
  rows: z.array(boardFaceSchema).max(8).optional().describe("A pylon's tenant panels."),
  light: z
    .enum(['none', 'front', 'back', 'screen'])
    .optional()
    .describe(
      'How the board is lit at night: by lamps on it (front), from inside (back), or a screen; default by mount.',
    ),
  slides: z
    .array(boardFaceSchema)
    .max(2)
    .optional()
    .describe("A screen's further faces, shown in turn with its first on both sides."),
}) as z.ZodType<BoardRequest>;
export const storefrontSchema: z.ZodType<StorefrontRequest> = z.strictObject({
  identity: z.string().min(1),
  at: point.describe(
    'Desired frontage anchor in local meters; projected to a non-seam exterior edge.',
  ),
  signModel: z.string().regex(MODEL_REF_RE),
  signSize: z.tuple([z.number().positive(), z.number().positive()]).optional(),
  accent: z.string().regex(COLOR_RE),
  width: z.number().positive().max(100).optional(),
  rank: z
    .number()
    .finite()
    .optional()
    .describe('Order for the bays of an edge with more storefronts than bays (lowest first).'),
  sign: storefrontSignSchema
    .optional()
    .describe(
      'A name set from the batch glyph atlas in place of the sign model text; without an atlas holding every character the sign model shows.',
    ),
  open: z
    .strictObject({
      text: z.string().min(1).max(12),
      hours: signHours,
      ink: z.string().regex(COLOR_RE).optional(),
    })
    .optional()
    .describe('A neon sign in the window beside the door, lit while the business is open.'),
});
export const modelPlacementSchema: z.ZodType<ModelPlacementRequest> = z.strictObject({
  identity: z.string().min(1),
  model: z.string().regex(MODEL_REF_RE),
  at: point,
  yaw: z.number().finite().optional(),
  scale: z.tuple([z.number().positive(), z.number().positive(), z.number().positive()]).optional(),
  color: z
    .tuple([z.number().min(0).max(1), z.number().min(0).max(1), z.number().min(0).max(1)])
    .optional()
    .describe('Instance tint, sRGB-encoded red, green and blue in 0..1; default white.'),
  lift: z
    .number()
    .finite()
    .optional()
    .describe('World units the base stands above the ground sampled at `at`; default 0.'),
});
