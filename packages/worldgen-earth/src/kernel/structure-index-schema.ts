import { getSchema, registerSchema } from '@bendyline/molen-schema';
import { z } from 'zod';
import {
  MAX_STRUCTURE_GROUND_OUTLINES,
  MAX_STRUCTURE_NEIGHBOR_AREAS,
  validGroundOutline,
} from './ground-cutout';
import {
  isHistoricalStructureAppearance,
  isStructureViewingDate,
  isStructureViewingDateRange,
} from './structure-date';
import { STRUCTURE_GUIDEWAY_LIMITS, structureGuidewayProblems } from './structure-guideways';
import { structureNightSchema } from './structure-night-schema';
import {
  STRUCTURE_PORTAL_LIMITS,
  STRUCTURE_PORTAL_REACH,
  structurePortalProblems,
} from './structure-portals';

const finite = z.number().finite();
const featureIds = z
  .array(z.union([z.number().int(), z.string().trim().min(1)]))
  .min(1)
  .max(64);
const roadReplacement = z
  .strictObject({
    length: finite.positive(),
    width: finite.positive(),
    outline: z
      .array(z.tuple([finite, finite]))
      .min(3)
      .max(512)
      .refine(validGroundOutline, 'road outline must be a simple polygon with positive area')
      .optional(),
    deckHeight: finite.optional(),
    deckHeights: z.tuple([finite, finite]).optional(),
    deckProfile: z
      .array(z.tuple([finite, finite, finite]))
      .min(2)
      .max(512)
      .refine(
        (points) => points.every((p, i) => i === 0 || p[0] > (points[i - 1]?.[0] ?? -Infinity)),
        'deck profile must be ordered by X',
      )
      .optional(),
    includeTransverseBridges: z.boolean().optional(),
    deckEndpoints: z
      .tuple([z.tuple([finite, finite]), z.tuple([finite, finite])])
      .refine((ends) => ends[0][0] < ends[1][0], 'road endpoints must be ordered by X')
      .optional(),
    includeConnectedApproaches: z.boolean().optional(),
    bridgeFeatureIds: featureIds.optional(),
    approachFeatureIds: featureIds.optional(),
    pavingAreaIds: featureIds.optional(),
  })
  .refine(
    (road) => road.deckHeight === undefined || road.deckHeights === undefined,
    'choose a uniform deck height or separate endpoint heights',
  )
  .refine(
    (road) =>
      !road.deckEndpoints || road.deckHeight !== undefined || road.deckHeights !== undefined,
    'explicit road endpoints require deck heights',
  )
  .refine(
    (road) => !road.deckProfile || road.deckHeight !== undefined || road.deckHeights !== undefined,
    'deck profile requires endpoint deck heights',
  )
  .refine(
    (road) => !road.includeTransverseBridges || !!road.outline,
    'transverse bridge replacement requires an exact outline',
  )
  .refine(
    (road) => !road.approachFeatureIds || !!road.outline,
    'explicit road approach IDs require an outline',
  );
const mapIdentityFields = {
  wikidata: z
    .string()
    .regex(/^Q[1-9][0-9]*$/)
    .optional(),
  names: z.array(z.string().min(1)).min(1).optional(),
  maxDistance: finite.positive().max(10000).optional(),
};
const hasRuntimeIdentity = (identity?: { wikidata?: string; names?: string[] }) =>
  !!identity?.wikidata || !!identity?.names?.length;
const portalId = z.string().regex(/^[a-z0-9][a-z0-9-]*$/);
const portalPoint = z.tuple([finite, finite]);
const portalArea = z
  .strictObject({
    circle: z
      .strictObject({
        center: portalPoint
          .optional()
          .describe('Centre in native model X/Z metres; defaults to the model origin.'),
        radius: finite.positive().describe('Radius in metres.'),
      })
      .optional()
      .describe('A round floor.'),
    outline: z
      .array(portalPoint)
      .min(3)
      .max(512)
      .optional()
      .describe('A simple polygon floor in native model X/Z metres.'),
    rail: finite
      .positive()
      .max(STRUCTURE_PORTAL_LIMITS.rail)
      .optional()
      .describe('Height in metres of an invisible wall round the edge; omitted, the edge is open.'),
  })
  .describe(
    'The floor round an elevated stop, at its height. While the walker is on it, a collision ' +
      'floor holds them up even if the model is not drawn in full detail.',
  );
const portalStop = z
  .strictObject({
    id: portalId.describe('Unique within its portal, e.g. `base` or `deck`.'),
    title: z
      .string()
      .trim()
      .min(1)
      .describe('What a prompt calls this stop, e.g. "Observation deck".'),
    position: z
      .tuple([finite, finite, finite])
      .describe('Where the walker stands: native model X, floor Y and Z metres.'),
    facing: portalPoint
      .optional()
      .describe('The direction the walker looks on arrival, a native model X/Z vector.'),
    reach: finite
      .positive()
      .max(STRUCTURE_PORTAL_LIMITS.reach)
      .optional()
      .describe(
        `How near in metres the walker must be to use the portal here (default ${STRUCTURE_PORTAL_REACH}).`,
      ),
    snap: z
      .literal('ground')
      .optional()
      .describe('`ground`: stand on the drawn ground at this X/Z; Y is ignored.'),
    area: portalArea.optional(),
  })
  .describe('One end or level of a portal.');
const portalTriple = z.tuple([finite, finite, finite]);
const portalCar = z
  .strictObject({
    path: z
      .array(portalTriple)
      .min(2)
      .max(STRUCTURE_PORTAL_LIMITS.stops)
      .describe("Where the cab's floor stands (its centre) at each stop, in stop order."),
    facing: portalPoint
      .optional()
      .describe('The way the cab looks out (its front), a native model X/Z direction.'),
    size: portalTriple.optional().describe("The cab's width, height and depth in metres."),
    eye: portalTriple
      .optional()
      .describe("The rider's eyes in the cab's own metres (+Z its front)."),
    seconds: finite
      .min(2)
      .max(STRUCTURE_PORTAL_LIMITS.carSeconds)
      .optional()
      .describe('Seconds from one stop to the next (default 16).'),
    vantage: portalTriple
      .optional()
      .describe(
        "The outside shot's camera, native model metres (default: out in front of the line).",
      ),
    finish: z.enum(['gold', 'glass']).optional().describe("The cab's finish (default gold)."),
  })
  .describe("An elevator's cab, ridden between stops in view: seen climbing, then from inside.");
const portal = z
  .strictObject({
    id: portalId.describe('Unique within its placement, e.g. `elevator`.'),
    kind: z.enum(['elevator', 'stairs', 'door']).describe('What kind of passage this is.'),
    title: z.string().trim().min(1).optional().describe('What a prompt calls it, e.g. "Elevator".'),
    stops: z
      .array(portalStop)
      .min(2)
      .max(STRUCTURE_PORTAL_LIMITS.stops)
      .describe('Lowest first. With two the interact key toggles; with more it goes up and wraps.'),
    car: portalCar.optional(),
  })
  .describe('A door or lift that moves a walker between stops on this structure.');
const portals = z
  .array(portal)
  .min(1)
  .max(STRUCTURE_PORTAL_LIMITS.portals)
  .superRefine((value, context) => {
    for (const problem of structurePortalProblems(value))
      context.addIssue({ code: 'custom', path: problem.path, message: problem.message });
  })
  .describe('Doors and lifts a walker can use to reach other parts of the structure.');
const guideway = z
  .strictObject({
    top: finite.describe("The beams' running surface (their top), native model Y metres."),
    outline: z
      .array(z.tuple([finite, finite]))
      .min(3)
      .max(STRUCTURE_GUIDEWAY_LIMITS.points)
      .describe('Where mapped monorail track runs level at `top`: native model X/Z metres.'),
  })
  .describe('A stretch of monorail guideway this structure carries at a fixed height.');
const guideways = z
  .array(guideway)
  .min(1)
  .max(STRUCTURE_GUIDEWAY_LIMITS.guideways)
  .superRefine((value, context) => {
    for (const problem of structureGuidewayProblems(value))
      context.addIssue({ code: 'custom', path: problem.path, message: problem.message });
  })
  .describe(
    'Monorail guideways the structure carries (a station): the host holds mapped monorail track level inside each outline.',
  );
const placementSchema = (runtime: boolean) =>
  z
    .strictObject({
      id: z.string().regex(/^[a-z0-9][a-z0-9.-]*$/),
      title: z.string().min(1),
      asset: z.string().regex(/^[a-z][a-z0-9_.-]*$/),
      anchor: z.tuple([finite.min(-180).max(180), finite.min(-90).max(90)]),
      heading: finite.optional(),
      scale: z.tuple([finite.positive(), finite.positive(), finite.positive()]).optional(),
      datum: z.enum(['terrain', 'sea-level']).optional(),
      elevation: finite.optional(),
      terrainReference: z
        .strictObject({
          anchor: z.tuple([finite.min(-180).max(180), finite.min(-90).max(90)]),
          modelHeight: finite,
          basis: runtime ? z.never().optional() : z.string().trim().min(1),
        })
        .optional(),
      bounds: z
        .tuple([
          finite.min(-180).max(180),
          finite.min(-90).max(90),
          finite.min(-180).max(180),
          finite.min(-90).max(90),
        ])
        .refine((b) => b[0] < b[2] && b[1] < b[3], 'extent must be ordered west/south/east/north')
        .optional(),
      replaceRoads: roadReplacement
        .safeExtend({ additionalDecks: z.array(roadReplacement).min(1).max(8).optional() })
        .optional(),
      replaceFootprint: z.boolean().optional(),
      surfacePassageIds: z
        .array(finite.int().positive())
        .min(1)
        .max(32)
        .refine((ids) => new Set(ids).size === ids.length, 'duplicate surface passage ID')
        .optional(),
      buildingCutout: z
        .strictObject({
          minimumCoverage: finite.gt(0).max(1).optional(),
          outline: z
            .array(z.tuple([finite, finite]))
            .min(3)
            .max(512)
            .refine(
              validGroundOutline,
              'building cutout must be a simple polygon with positive area',
            ),
          outlines: z
            .array(
              z
                .array(z.tuple([finite, finite]))
                .min(3)
                .max(512)
                .refine(
                  validGroundOutline,
                  'building cutout must be a simple polygon with positive area',
                ),
            )
            .min(1)
            .max(MAX_STRUCTURE_GROUND_OUTLINES)
            .optional(),
          holes: z
            .array(
              z
                .array(z.tuple([finite, finite]))
                .min(3)
                .max(512)
                .refine(
                  validGroundOutline,
                  'building cutout hole must be a simple polygon with positive area',
                ),
            )
            .min(1)
            .max(MAX_STRUCTURE_GROUND_OUTLINES)
            .optional(),
          basis: runtime ? z.never().optional() : z.string().trim().min(1),
        })
        .optional(),
      neighborBuildings: z
        .array(
          z
            .strictObject({
              outline: z
                .array(z.tuple([finite, finite]))
                .min(3)
                .max(512)
                .refine(
                  validGroundOutline,
                  'neighbor building area must be a simple polygon with positive area',
                ),
              levels: finite
                .int()
                .min(1)
                .max(200)
                .optional()
                .describe('Storeys of a building the map gives no height or storeys.'),
              use: z
                .string()
                .regex(/^[a-z][a-z0-9_]{0,39}$/)
                .optional()
                .describe(
                  "Its use, in the map's own terms (`house`, `temple`), where the map gives none.",
                ),
              basis: runtime ? z.never().optional() : z.string().trim().min(1),
            })
            .refine(
              (area) => area.levels !== undefined || area.use !== undefined,
              'a neighbor building area gives levels, a use or both',
            ),
        )
        .min(1)
        .max(MAX_STRUCTURE_NEIGHBOR_AREAS)
        .optional()
        .describe(
          'Storeys and use of mapped buildings near the landmark that the map leaves unmeasured, by area in native model X/Z metres.',
        ),
      groundCutout: z
        .strictObject({
          preservePaving: z.boolean().optional(),
          minHeight: finite.optional(),
          pavingOutlines: z
            .array(
              z
                .array(z.tuple([finite, finite]))
                .min(3)
                .max(512)
                .refine(
                  validGroundOutline,
                  'paving opening must be a simple polygon with positive area',
                ),
            )
            .min(1)
            .max(64)
            .optional(),
          outline: z
            .array(z.tuple([finite, finite]))
            .min(3)
            .max(512)
            .refine(
              validGroundOutline,
              'ground cutout must be a simple polygon with positive area',
            ),
          outlines: z
            .array(
              z
                .array(z.tuple([finite, finite]))
                .min(3)
                .max(512)
                .refine(
                  validGroundOutline,
                  'ground cutout must be a simple polygon with positive area',
                ),
            )
            .min(1)
            .max(MAX_STRUCTURE_GROUND_OUTLINES)
            .optional(),
          additionalOutlines: z
            .array(
              z
                .array(z.tuple([finite, finite]))
                .min(3)
                .max(512)
                .refine(
                  validGroundOutline,
                  'ground cutout must be a simple polygon with positive area',
                ),
            )
            .max(MAX_STRUCTURE_GROUND_OUTLINES - 1)
            .optional(),
          basis: runtime ? z.never().optional() : z.string().trim().min(1),
        })
        .optional(),
      waterCutout: z
        .strictObject({
          outlines: z
            .array(
              z
                .array(z.tuple([finite, finite]))
                .min(3)
                .max(512)
                .refine(
                  validGroundOutline,
                  'water cutout must be a simple polygon with positive area',
                ),
            )
            .min(1)
            .max(16),
          basis: runtime ? z.never().optional() : z.string().trim().min(1),
        })
        .optional(),
      // A source record keeps whatever map evidence it was matched from; only these three fields
      // reach runtime, and an identity without an id or names is dropped there.
      mapIdentity: runtime
        ? z
            .strictObject(mapIdentityFields)
            .refine(hasRuntimeIdentity, 'map identity needs an id or exact names')
            .optional()
        : z.looseObject(mapIdentityFields).optional(),
      orientation: z.enum(['fixed', 'mapped']).optional(),
      lengthAxis: z.enum(['x', 'z']).optional(),
      minLevel: z.int().min(0).max(26).optional(),
      status: z.enum(['preview', 'draft', 'historical', 'proposal']),
      appearance: z
        .strictObject({
          kind: z.literal('historical'),
          currentWorldEligible: z.literal(false),
          representedDate: z.string().trim().min(1).optional(),
          validFrom: z.string().refine(isStructureViewingDate),
          validUntil: z.string().refine(isStructureViewingDate),
          basis: runtime ? z.never().optional() : z.string().trim().min(1).optional(),
        })
        .refine(
          isHistoricalStructureAppearance,
          'historical appearance needs an ordered date range',
        )
        .optional(),
      hiddenDuring: z
        .strictObject({ validFrom: z.string(), validUntil: z.string() })
        .refine(
          ({ validFrom, validUntil }) => isStructureViewingDateRange(validFrom, validUntil),
          'date exclusion needs an ordered date range',
        )
        .optional(),
      hiddenByProposal: z
        .string()
        .regex(/^[a-z0-9][a-z0-9.-]*$/)
        .optional(),
      portals: portals.optional(),
      guideways: guideways.optional(),
      scene: z
        .strictObject({
          ref: z
            .string()
            .regex(/^[a-z0-9][a-z0-9./-]*$/)
            .describe('The scene by ref (a data-only diorama of the content packs).'),
          enterDistance: finite
            .positive()
            .max(5000)
            .optional()
            .describe('Metres from the anchor within which it plays (default 350).'),
          exitDistance: finite
            .positive()
            .max(6000)
            .optional()
            .describe('Metres out to which it keeps playing once it plays (default 1.2 × enter).'),
          config: z
            .record(z.string(), z.union([z.string(), finite, z.boolean()]))
            .optional()
            .describe("Handed to the scene (its `config` entity's vars)."),
        })
        .refine((scene) => (scene.exitDistance ?? Infinity) >= (scene.enterDistance ?? 0), {
          message: 'exitDistance must be at least enterDistance',
        })
        .optional()
        .describe(
          "A scene that plays in the model's place near the viewer, in the model's frame; the model is not drawn meanwhile.",
        ),
      // Runtime only: joined from the placement's night sheet (`molen/landmark-night@1`), so a
      // night look never moves the placement's own review.
      night: runtime ? structureNightSchema.optional() : z.never().optional(),
      source: z.string().url(),
      note: runtime ? z.never().optional() : z.string().optional(),
    })
    .refine(
      (entry) => !entry.buildingCutout || !!entry.bounds,
      'building cutouts require bounds so every overlapping tile receives the placement',
    )
    .refine(
      (entry) => !entry.neighborBuildings || !!entry.bounds,
      'neighbor buildings require bounds so every overlapping tile receives the placement',
    )
    .refine(
      (entry) => !entry.waterCutout || !!entry.bounds,
      'water cutouts require bounds so every overlapping tile receives the placement',
    )
    .refine(
      (entry) => !entry.guideways || entry.datum === 'sea-level',
      'guideways need the sea-level datum so their height is known before the ground streams in',
    )
    .refine(
      (entry) => !entry.terrainReference || entry.datum !== 'sea-level',
      'terrain reference cannot be combined with an absolute sea-level datum',
    )
    .refine(
      (entry) => !entry.bounds || entry.datum === 'sea-level' || !!entry.terrainReference,
      'extended structures require an absolute datum or an explicit terrain reference',
    )
    .refine(
      (entry) =>
        (entry.status !== 'historical' || !!entry.appearance) &&
        ((entry.status !== 'preview' && entry.status !== 'proposal') || !entry.appearance),
      'historical placements need dates and current or proposal placements exclude archival dates',
    )
    .refine(
      (entry) =>
        entry.hiddenByProposal === undefined ||
        (entry.status !== 'proposal' && entry.id !== entry.hiddenByProposal),
      'proposal exclusions must refer to a different proposal placement',
    )
    .refine(
      (entry) => (!entry.replaceRoads && !entry.surfacePassageIds) || !!entry.bounds,
      'road replacement and surface passages require an indexed extent',
    )
    .refine(
      (entry) => entry.orientation !== 'mapped' || hasRuntimeIdentity(entry.mapIdentity),
      'mapped orientation requires a confirmed source identity',
    );

const mapRule = z
  .strictObject({
    id: z.string().regex(/^[a-z0-9][a-z0-9.-]*$/),
    title: z.string().min(1),
    asset: z.string().regex(/^[a-z][a-z0-9_.-]*$/),
    match: z
      .strictObject({
        classes: z.array(z.string().min(1)).min(1).optional(),
        subclasses: z.array(z.string().min(1)).min(1).optional(),
        names: z.array(z.string().trim().min(1)).min(1).optional(),
        tags: z.record(z.string().min(1), z.array(z.string().min(1)).min(1)).optional(),
      })
      .refine(
        (match) =>
          !!match.classes?.length ||
          !!match.subclasses?.length ||
          !!Object.keys(match.tags ?? {}).length,
        'map rule needs a classification',
      ),
    dimensions: z.tuple([finite.positive(), finite.positive(), finite.positive()]),
    bounds: z
      .tuple([
        finite.min(-180).max(180),
        finite.min(-90).max(90),
        finite.min(-180).max(180),
        finite.min(-90).max(90),
      ])
      .refine(
        ([west, south, east, north]) => west < east && south < north,
        'ordered regional bounds',
      )
      .optional(),
    orientation: z.enum(['direction', 'longest-edge', 'north']).optional(),
    lengthAxis: z.enum(['x', 'z']).optional(),
    fit: z.enum(['native', 'footprint']).optional(),
    replaceFootprint: z.boolean().optional(),
    minLevel: z.int().min(0).max(26).optional(),
    maxPerTile: z.int().min(1).max(64).optional(),
    source: z.string().url(),
  })
  .refine(
    (rule) => !rule.match.names || !!rule.bounds,
    'exact category names require regional bounds',
  );

const catalogSchema = (runtime: boolean) =>
  z
    .strictObject({
      format: z.literal(
        runtime ? 'molen/structure-placement-data@1' : 'molen/structure-placements@1',
      ),
      title: z.string().min(1),
      entries: z.array(placementSchema(runtime)),
      rules: z.array(mapRule).optional(),
    })
    .superRefine((doc, context) => {
      const ids = new Set<string>();
      doc.entries.forEach((entry, index) => {
        if (ids.has(entry.id))
          context.addIssue({
            code: 'custom',
            path: ['entries', index, 'id'],
            message: `duplicate placement ${entry.id}`,
          });
        ids.add(entry.id);
      });
      doc.rules?.forEach((rule, index) => {
        if (ids.has(rule.id))
          context.addIssue({
            code: 'custom',
            path: ['rules', index, 'id'],
            message: `duplicate rule ${rule.id}`,
          });
        ids.add(rule.id);
      });
    });

export function registerStructurePlacementsSchema(): void {
  if (getSchema('structure-placements') !== undefined) return;
  registerSchema('structure-placement-data', catalogSchema(true), {
    id: 'molen/structure-placement-data@1',
    title: 'Runtime structure placements',
    description: 'Geographic placement data with authoring explanations omitted.',
    docsRef: 'guide/earth-view.md',
    examples: [
      { format: 'molen/structure-placement-data@1', title: 'Example region', entries: [] },
    ],
  });
  registerSchema('structure-placements', catalogSchema(false), {
    id: 'molen/structure-placements@1',
    title: 'Geographic structure placements',
    description: 'WGS84 anchors for authored models; draft entries are indexed but not rendered.',
    docsRef: 'guide/earth-view.md',
    examples: [
      {
        format: 'molen/structure-placements@1',
        title: 'Example structures',
        entries: [
          {
            id: 'sample.tower',
            title: 'Sample tower',
            asset: 'sample.structure.tower',
            anchor: [-122.3493, 47.62051],
            status: 'draft',
            source: 'https://example.com/tower',
          },
        ],
      },
    ],
  });
}
