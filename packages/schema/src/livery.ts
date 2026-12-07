import { z } from 'zod';
import type { JsonObject } from './json';

/** Model-owned binding. Names, never mesh indices or texture UV coordinates. */
export interface LiverySlot extends JsonObject {
  materials: string[];
  /** Optional named subtree restriction. */
  node?: string;
}

/** A projector in the rest-pose bounds of a paint slot (or its named subtree). */
export interface LiveryAnchor extends JsonObject {
  slot: string;
  /** Fractions of the bound's extent, from its minimum corner. */
  position: [number, number, number];
  /** Projector width, height and depth as fractions of the longest bound dimension. */
  size: [number, number, number];
  /** XYZ Euler radians; the projector's +Z points out of the painted surface. */
  rotation: [number, number, number];
}

/** One flat-colored region of artwork: an outer ring and optional holes (even-odd fill). */
export interface LiveryShape extends JsonObject {
  color: string;
  points: [number, number][];
  /** Rings cut out of the shape, such as the counters of lettering. */
  holes?: [number, number][][];
}

/** Original flat artwork, including font outlines; coordinates are 0..1, Y up. */
export interface LiveryGraphic extends JsonObject {
  label?: string;
  /**
   * Width over height of the box the points fill. Where artwork is fitted to a place (a role
   * marking) it keeps this aspect, never stretched; a variant's own markings fill their anchor.
   */
  aspect?: number;
  shapes: LiveryShape[];
}

/**
 * Where a role's artwork may go on a model: anchors that each take a copy (one per side, say),
 * and the variants whose own artwork already stands there (the role then tries its next place).
 */
export interface LiveryPlace extends JsonObject {
  anchors: string[];
  avoid?: string[];
}

/**
 * A host's artwork for one role of the model (`emblem` on the fin, `title` along the side):
 * placed by the model's `roles`, over whichever variant is selected, fitted to keep its aspect.
 */
export interface LiveryRoleMarking extends JsonObject {
  role: string;
  graphic: LiveryGraphic;
}

/** A half-space in a paint region's normalized bounds: points with normal·p >= offset. */
export interface LiveryPlane extends JsonObject {
  normal: [number, number, number];
  offset: number;
}

/** A color painted over part of a region: where every plane holds. */
export interface LiveryZone extends JsonObject {
  color: string;
  roughness?: number;
  metalness?: number;
  /** A clear lacquer over the zone's paint, 0..1; see LiveryPaint.clearcoat. */
  clearcoat?: number;
  clearcoatRoughness?: number;
  planes: LiveryPlane[];
}

export interface LiveryPaint extends JsonObject {
  color: string;
  roughness?: number;
  metalness?: number;
  /**
   * A clear lacquer over the paint, 0..1: a second, glossy layer that reflects the sky, the sun
   * and (for the subject of `Renderer.setReflectionSubject`) the surroundings over the paint's
   * own color. Polished car paint and enamel take 0.6–1; leave it out for matt paint.
   */
  clearcoat?: number;
  /** Roughness of that lacquer, 0..1 (default 0.1). */
  clearcoatRoughness?: number;
  /** Deterministic, model-space camouflage, independent of authored UVs. */
  camouflage?: {
    colors: string[];
    scale: number;
    seed: number;
    /** Organic patches (default), angular splinters, or square digital pixels. */
    style?: 'blotch' | 'splinter' | 'digital';
  };
  /** Colors painted over parts of the region, in order: two-tone splits, cheatlines, bands. */
  zones?: LiveryZone[];
}

export interface LiveryVariant extends JsonObject {
  id: string;
  label: string;
  /** Be explicit about approximation; a reference URL alone is not verification. */
  provenance: {
    kind: 'photo' | 'inspired' | 'original';
    note: string;
    references: { title: string; url: string }[];
  };
  paints: Record<string, LiveryPaint>;
  /** Artwork projected through anchors: inline, or the id of a shared `graphics` entry. */
  markings?: { anchor: string; graphic: LiveryGraphic | string; flip?: boolean }[];
}

/** Shared by vehicles, aircraft, boats and ordinary glTF props. No simulation behavior. */
export interface LiveryData extends JsonObject {
  selected: string;
  slots: Record<string, LiverySlot>;
  anchors?: Record<string, LiveryAnchor>;
  /** Artwork shared by several variants' markings, referenced by id. */
  graphics?: Record<string, LiveryGraphic>;
  variants: LiveryVariant[];
  /**
   * Named places a host's own artwork may go, best first: `emblem` (a compact mark, the fin of an
   * aircraft), `title` (a wide lockup, a fuselage side or a car's doors). Open vocabulary.
   */
  roles?: Record<string, LiveryPlace[]>;
  /** This instance's host artwork by role (like `selected`, it belongs to the instance). */
  markings?: LiveryRoleMarking[];
}

/** Most host role markings one instance carries. */
export const LIVERY_ROLE_MARKINGS_MAX = 16;
/** Most markings a variant projects, its own and a host's together. */
const MARKINGS_MAX = 64;

/**
 * The roles the selected variant leaves room for: each role's name, the aspect of the place it
 * takes and how many copies it gets. A role whose every place the variant's own art fills is left
 * out, as `withLiveryMarkings` leaves its artwork out.
 */
export function liveryRoles(data: LiveryData): { role: string; aspect: number; copies: number }[] {
  const out: { role: string; aspect: number; copies: number }[] = [];
  for (const [role, places] of Object.entries(data.roles ?? {})) {
    const place = places.find((p) => !(p.avoid ?? []).includes(data.selected));
    const anchor = place && data.anchors?.[place.anchors[0] ?? ''];
    if (!place || !anchor) continue;
    out.push({ role, aspect: anchor.size[0] / anchor.size[1], copies: place.anchors.length });
  }
  return out;
}

/** An anchor shrunk on one axis so artwork of `aspect` fills it without stretching. */
function fitAnchor(anchor: LiveryAnchor, aspect: number | undefined): LiveryAnchor {
  const [w, h, d] = anchor.size;
  if (!(aspect !== undefined && aspect > 0) || !(w > 0) || !(h > 0)) return anchor;
  const size: [number, number, number] = w / h > aspect ? [h * aspect, h, d] : [w, w / aspect, d];
  return { ...anchor, size };
}

/**
 * The livery as it is drawn: the selected variant with the instance's role markings added to its
 * own, each through a copy of its place's anchors fitted to the artwork's aspect (anchors named
 * `role:<role>:<anchor>`). A role the model lacks, or whose places the selected variant's own art
 * all fills, is skipped. Returns `data` itself when there are no role markings.
 */
export function withLiveryMarkings(data: LiveryData): LiveryData {
  const markings = data.markings ?? [];
  if (markings.length === 0 || !data.roles) return data;
  const variant = data.variants.find((v) => v.id === data.selected);
  if (!variant) return data;
  const anchors: Record<string, LiveryAnchor> = { ...(data.anchors ?? {}) };
  const added: NonNullable<LiveryVariant['markings']> = [];
  const room = MARKINGS_MAX - (variant.markings?.length ?? 0);
  for (const marking of markings.slice(0, LIVERY_ROLE_MARKINGS_MAX)) {
    const place: LiveryPlace | undefined = (data.roles[marking.role] ?? []).find(
      (p: LiveryPlace) =>
        !(p.avoid ?? []).includes(data.selected) && p.anchors.every((a) => data.anchors?.[a]),
    );
    if (!place) continue;
    for (const anchorName of place.anchors) {
      if (added.length >= room) break;
      const anchor = data.anchors?.[anchorName] as LiveryAnchor;
      const key = `role:${marking.role}:${anchorName}`;
      anchors[key] = fitAnchor(anchor, marking.graphic.aspect);
      added.push({ anchor: key, graphic: marking.graphic });
    }
  }
  if (added.length === 0) return data;
  return {
    ...data,
    anchors,
    variants: data.variants.map((v) =>
      v === variant ? { ...v, markings: [...(v.markings ?? []), ...added] } : v,
    ),
  };
}

const name = z.string().min(1).max(128);
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const vec3 = z.tuple([z.number(), z.number(), z.number()]);
const fraction = z.number().min(0).max(1);
const positive = z.number().positive().max(4);
const point = z.tuple([fraction, fraction]);
const graphicSchema = z
  .strictObject({
    label: z
      .string()
      .max(256)
      .optional()
      .describe('Optional descriptive label; rendered lettering belongs in the polygon artwork.'),
    aspect: z
      .number()
      .min(0.05)
      .max(20)
      .optional()
      .describe('Width over height of the artwork box; fitted artwork keeps it.'),
    shapes: z
      .array(
        z.strictObject({
          color: color.describe('Flat polygon color as an sRGB hex triplet.'),
          points: z
            .array(point)
            .min(3)
            .max(2048)
            .describe('Polygon vertices in normalized 0–1 coordinates with positive Y upward.'),
          holes: z
            .array(z.array(point).min(3).max(2048))
            .max(64)
            .optional()
            .describe('Rings cut out of the polygon (even-odd), such as lettering counters.'),
        }),
      )
      .min(1)
      .max(4096)
      .describe('Original flat artwork polygons, painted in order.'),
  })
  .describe('Resolution-independent artwork rasterized for the surface projector.');
export const liverySchema: z.ZodType<LiveryData> = z
  .strictObject({
    selected: name.describe('Selected variant id; patch only this field to change the livery.'),
    slots: z
      .record(
        name,
        z.strictObject({
          materials: z
            .array(name)
            .min(1)
            .describe('Exact glTF material names belonging to this paint region.'),
          node: name.optional().describe('Optional named glTF subtree restricting this region.'),
        }),
      )
      .describe('Stable paint regions bound to named model materials.'),
    anchors: z
      .record(
        name,
        z.strictObject({
          slot: name.describe('Paint region receiving the projected marking.'),
          position: vec3.describe(
            'Projector center as fractions of the region bounds, measured from their minimum corner.',
          ),
          size: z
            .tuple([positive, positive, positive])
            .describe(
              'Projector width, height and depth as fractions of the longest region dimension.',
            ),
          rotation: vec3.describe(
            'XYZ Euler rotation in radians; local positive Z points out of the surface.',
          ),
        }),
      )
      .optional()
      .describe('Reusable marking projectors attached to model paint regions.'),
    graphics: z
      .record(name, graphicSchema)
      .optional()
      .describe('Artwork shared by several variants, referenced by id from their markings.'),
    variants: z
      .array(
        z.strictObject({
          id: name.describe('Stable identifier used by selected.'),
          label: z.string().min(1).max(256).describe('Display name for this livery.'),
          provenance: z
            .strictObject({
              kind: z
                .enum(['photo', 'inspired', 'original'])
                .describe(
                  'Whether the appearance is photograph verified, reference inspired or an original design.',
                ),
              note: z
                .string()
                .min(1)
                .describe('Attribution, verification scope and any deliberate approximations.'),
              references: z
                .array(
                  z.strictObject({
                    title: z.string().min(1).describe('Human-readable reference title.'),
                    url: z
                      .string()
                      .regex(/^https?:\/\/[^\s]+$/)
                      .describe('HTTP or HTTPS source URL.'),
                  }),
                )
                .describe(
                  'Public references supporting the appearance; required for photo and inspired designs.',
                ),
            })
            .describe('Evidence and authorship for the appearance.'),
          paints: z
            .record(
              name,
              z.strictObject({
                color: color.describe('Base paint color as an sRGB hex triplet.'),
                roughness: fraction.optional().describe('Optional material roughness override.'),
                metalness: fraction.optional().describe('Optional material metalness override.'),
                clearcoat: fraction
                  .optional()
                  .describe(
                    'Optional clear lacquer over the paint, 0–1: a glossy layer that reflects the sky and sun over its color.',
                  ),
                clearcoatRoughness: fraction
                  .optional()
                  .describe('Roughness of that clear lacquer, 0–1 (default 0.1).'),
                camouflage: z
                  .strictObject({
                    colors: z
                      .array(color)
                      .min(2)
                      .max(4)
                      .describe('Two to four colors for deterministic camouflage patches.'),
                    scale: z
                      .number()
                      .positive()
                      .max(100)
                      .describe('Pattern repetitions across the longest paint-region dimension.'),
                    seed: z
                      .number()
                      .int()
                      .min(0)
                      .max(4294967295)
                      .describe('Unsigned deterministic pattern seed.'),
                    style: z
                      .enum(['blotch', 'splinter', 'digital'])
                      .optional()
                      .describe('Organic patches (default), angular splinters or square pixels.'),
                  })
                  .optional()
                  .describe(
                    'Optional camouflage projected in model space without changing authored UVs.',
                  ),
                zones: z
                  .array(
                    z.strictObject({
                      color: color.describe('Zone paint color as an sRGB hex triplet.'),
                      roughness: fraction.optional().describe('Optional zone roughness.'),
                      metalness: fraction.optional().describe('Optional zone metalness.'),
                      clearcoat: fraction
                        .optional()
                        .describe('Optional clear lacquer over the zone paint, 0–1.'),
                      clearcoatRoughness: fraction
                        .optional()
                        .describe('Roughness of that clear lacquer, 0–1 (default 0.1).'),
                      planes: z
                        .array(
                          z.strictObject({
                            normal: vec3.describe(
                              'Plane normal in the region bounds normalized to 0–1 on each axis.',
                            ),
                            offset: z
                              .number()
                              .describe('The zone holds where normal·p is at least this value.'),
                          }),
                        )
                        .min(1)
                        .max(8)
                        .describe('Half-spaces that all hold inside the zone.'),
                    }),
                  )
                  .max(12)
                  .optional()
                  .describe(
                    'Colors painted over parts of the region in order: two-tone splits, cheatlines, bands.',
                  ),
              }),
            )
            .describe(
              'Paint overrides keyed by stable paint-region name; omitted regions retain their authored appearance.',
            ),
          markings: z
            .array(
              z.strictObject({
                anchor: name.describe('Reusable model marking anchor.'),
                graphic: z
                  .union([graphicSchema, name])
                  .describe('Inline artwork, or the id of an entry in the shared graphics.'),
                flip: z
                  .boolean()
                  .optional()
                  .describe(
                    'Mirror the artwork left to right, for art that faces forward on both sides.',
                  ),
              }),
            )
            .max(64)
            .optional()
            .describe('Surface markings to project for this variant.'),
        }),
      )
      .min(1)
      .max(64)
      .describe('Available livery recipes for this model.'),
    roles: z
      .record(
        name,
        z
          .array(
            z.strictObject({
              anchors: z
                .array(name)
                .min(1)
                .max(4)
                .describe('Anchors that each take a copy of the artwork (one per side, say).'),
              avoid: z
                .array(name)
                .max(64)
                .optional()
                .describe("Variants whose own artwork already stands here: the role's next place."),
            }),
          )
          .min(1)
          .max(8),
      )
      .optional()
      .describe(
        "Places a host's own artwork may go, by role (emblem, title), best first; see markings.",
      ),
    markings: z
      .array(
        z.strictObject({
          role: name.describe('A role of this model; one it lacks is skipped.'),
          graphic: graphicSchema,
        }),
      )
      .max(LIVERY_ROLE_MARKINGS_MAX)
      .optional()
      .describe("This instance's host artwork by role, drawn over the selected variant."),
  })
  .superRefine((data, ctx) => {
    const issue = (path: (string | number)[], message: string): void =>
      ctx.addIssue({ code: 'custom', path, message });
    const ids = new Set<string>();
    for (const [index, variant] of data.variants.entries()) {
      if (ids.has(variant.id)) issue(['variants', index, 'id'], 'Duplicate livery id');
      ids.add(variant.id);
      for (const slot of Object.keys(variant.paints))
        if (!Object.hasOwn(data.slots, slot))
          issue(['variants', index, 'paints', slot], 'Unknown paint slot');
      for (const [i, marking] of (variant.markings ?? []).entries()) {
        if (!Object.hasOwn(data.anchors ?? {}, marking.anchor))
          issue(['variants', index, 'markings', i, 'anchor'], 'Unknown marking anchor');
        if (
          typeof marking.graphic === 'string' &&
          !Object.hasOwn(data.graphics ?? {}, marking.graphic)
        )
          issue(['variants', index, 'markings', i, 'graphic'], 'Unknown shared graphic');
      }
      if (variant.provenance.kind !== 'original' && variant.provenance.references.length === 0)
        issue(
          ['variants', index, 'provenance', 'references'],
          'Photo and inspired liveries need references',
        );
    }
    if (!ids.has(data.selected)) issue(['selected'], 'Unknown livery id');
    for (const [key, anchor] of Object.entries(data.anchors ?? {}))
      if (!Object.hasOwn(data.slots, anchor.slot))
        issue(['anchors', key, 'slot'], 'Unknown paint slot');
    for (const [role, places] of Object.entries(data.roles ?? {}))
      for (const [p, place] of places.entries())
        for (const [a, anchor] of place.anchors.entries())
          if (!Object.hasOwn(data.anchors ?? {}, anchor))
            issue(['roles', role, p, 'anchors', a], 'Unknown marking anchor');
  });
