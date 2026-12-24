/**
 * One building from one request: analysis, recipe, ground fit, walls, roof, foundation. Emits
 * into a shared `MeshBufferBuilder`; degraded tiers emit a box placement instead of geometry.
 */

import { dmath } from '@bendyline/molen-kernel/determinism';
import type { ArchStyleDoc } from './archstyle-types';
import { buildBuildingAccess } from './building-access';
import { buildingSigns } from './building-signs';
import { type BuildingSolid, clearHeight } from './building-solids';
import { buildYardFence } from './building-yard';
import { buildCrowns } from './crowns';
import {
  DECK_ROOF_HEIGHT,
  MANSARD_DECK_HEIGHT,
  MAPPED_ROOF_SHARE,
  recipeDistantLook,
  roofStandIn,
  standInTint,
  withFlattenedMeans,
} from './distant-look';
import { buildFacade, buildOpeningFrames, type FacadeStats } from './facade';
import {
  analyzeFootprint,
  DEFAULT_FOOTPRINT_OPTIONS,
  directionToWorld,
  type FootprintAnalysis,
  type FootprintOptions,
  toWorld,
} from './footprint';
import { distancePointToSegment, ringBounds, ringSignedArea } from './geometry2d';
import { resolveInteriorProfile } from './interior-catalog';
import { createParkingSite, planParkingSite } from './interior-parking-site';
import { createInteriorSite } from './interior-site';
import type { BuildingOpening, InteriorCatalogDoc, InteriorStorey } from './interior-types';
import type { MeshBufferBuilder } from './mesh-buffers';
import { type PropPlacement, placeProps, type RidgeLine, yawForDirection } from './props';
import { type BuildingRecipe, resolveBuildingRecipe, visibleProps } from './recipe';
import type { Wing } from './rectangles';
import { buildCrossGable, buildRoofDormers } from './roof-details';
import {
  buildDeckRoof,
  buildFlatRoof,
  buildSkillionRoof,
  buildSpireRoof,
  buildWingRoof,
  type RoofSurfaces,
  ridgeInset,
  type WingRoofKind,
} from './roofs';
import { aspectSeed, type PackIdentity, sampleRange, unit01 } from './seed';
import type { SignPlacement } from './sign-mesh';
import { buildStoopBlocks, STOOP_STONE } from './stoops';
import { buildStorefronts, STOREFRONT_MIN_WIDTH, storefrontBays } from './storefronts';
import {
  buildTowerTop,
  planSetbacks,
  planTowerTop,
  type SetbackPlan,
  setbackHeights,
  type TowerTopPlan,
} from './tower-tops';
import type {
  BuildingRecord,
  BuildingRequest,
  HeightSampler,
  MaterialSlot,
  RGB,
  Vec2,
} from './types';
import { NIGHT_ROWS } from './types';
import { leastRoom, wallRooms } from './wall-room';
import { buildFoundationSkirt, buildWalls, groundFit, type WallUv } from './walls';

export interface BoxPlacement {
  x: number;
  y: number;
  z: number;
  /** three.js rotation about +y. */
  yaw: number;
  sx: number;
  /** Height of the box: of the walls alone where the stand-in has a `roof`. */
  sy: number;
  sz: number;
  /** The box's color: the walls'. */
  color: RGB;
  /**
   * `gable`: a pitched building's stand-in. The box is its walls, and a `builtin:roof.gable`
   * model `roofHeight` high stands on them, ridged along local x (the longer side), in
   * `roofColor` (`roofStandIn` in distant-look.ts sizes it from the style's slope).
   */
  roof?: 'gable';
  /** Height of the roof above the walls, meters (with `roof`). */
  roofHeight?: number;
  /** The roof's color (with `roof`). */
  roofColor?: RGB;
}

/**
 * Eave of the unit `builtin:box.gable` model, as a fraction of its height: a small gabled shape
 * for props. Building stand-ins no longer use it, since its roof is a fixed share of its height.
 */
export const GABLE_BOX_EAVE = 0.62;

export interface BuildingGenerateInput {
  request: BuildingRequest;
  style: ArchStyleDoc;
  pack: PackIdentity;
  ground: HeightSampler;
  /** 0 = full detail; higher tiers drop detail; beyond the style tiers a box is emitted. */
  tier: number;
  /** Precomputed analysis (the batch generator analyzes once for sorting). */
  analysis?: FootprintAnalysis;
  footprintOptions?: FootprintOptions;
  /** Render textured materials as vertex colors only (fewer mesh groups). */
  collapseMaterials?: boolean;
  /** Material groups that stay textured through `collapseMaterials` (see `RecipeOptions`). */
  keepMaterials?: ReadonlySet<string>;
  /** Budget fallback: retain roof shape and bounded facades; collapseMaterials defaults true. */
  simplified?: boolean;
  /** Generate real openings and storey metadata for lazy interiors laid out by this catalog. */
  interiors?: InteriorCatalogDoc;
  /**
   * Return storefronts that carry a `sign` name as `BuildingResult.signs`, for a batch with a
   * glyph atlas, instead of as sign model props.
   */
  namedSigns?: boolean;
  /**
   * Another part stands on this building part's roof, so it gets no finished top (parapet
   * plant, crown). The batch generator sets it from the parts it holds (`coveredParts`).
   */
  roofCovered?: boolean;
  /**
   * Ground outside this building's outline that its ground props may not take: the other
   * footprints round it (see `PropContext.blocked`). The batch generator sets it from the
   * footprints it holds.
   */
  groundBlocked?: (x: number, z: number, clearance: number) => boolean;
}

export interface BuildingResult {
  analysis: FootprintAnalysis;
  recipe?: BuildingRecipe;
  record?: BuildingRecord;
  box?: BoxPlacement;
  skipped?: 'degenerate' | 'roof';
  /** Prop instances attached to the building (roof props); empty for boxes. */
  props?: PropPlacement[];
  /** Named storefront signs, with `namedSigns`. */
  signs?: SignPlacement[];
  facade?: FacadeStats;
  /** What of it nothing can be seen through (building-solids.ts); empty for boxes. */
  solids?: BuildingSolid[];
}

const SKIRT_SPACING = 8;
/** Tallest roof over a plot in a row whose ridge was turned across its depth, meters. */
const MAX_ROW_ROOF_HEIGHT = 5.2;
/** Shorter party walls than this in total do not make a building part of a row, meters. */
const MIN_PARTY_LENGTH = 3;
/** Structural depth of a car park deck, between one ceiling and the deck above it. */
const DECK_DEPTH = 0.3;
/** Far more than any lift bank serves; a rough footprint can resolve to absurd heights. */
const MAX_STOREYS = 120;
/**
 * Meters a floating building's float reaches below the water it rides on: enough to stay under a
 * water surface the terrain samples a little differently from the level the request gives.
 */
const FLOAT_DRAFT = 0.8;
/** A float's deck above the water (the style's foundation height), kept within these meters. */
const FLOAT_FREEBOARD = { min: 0.2, max: 1.2 };
/** How far a float reaches past the walls it carries, a walkway round the house, meters. */
const FLOAT_APRON = { min: 0.45, max: 1.15 };

/** Level ground at `height`: what a floating building and everything it carries stand on. */
function deckGround(height: number): HeightSampler {
  return {
    sampleHeight: () => height,
    slopeAt: () => 0,
    normalAt: () => [0, 1, 0],
  };
}

/**
 * A floating building's float: a rectangular slab round its footprint's frame, `apron` wider on
 * every side, from below the water up to the deck the building stands on. Floats are barges and
 * log rafts, rectangular whatever the house on them, and a rectangle never folds on itself where
 * an offset outline would at a notch.
 */
function buildFloat(
  analysis: FootprintAnalysis,
  waterline: number,
  deck: number,
  apron: number,
  surface: { slot: MaterialSlot; ref: string; color: RGB },
  out: MeshBufferBuilder,
): void {
  const [u0, v0, u1, v1] = ringBounds(analysis.localOutline);
  const corners = (
    [
      [u0 - apron, v0 - apron],
      [u1 + apron, v0 - apron],
      [u1 + apron, v1 + apron],
      [u0 - apron, v1 + apron],
    ] as Vec2[]
  ).map((point) => toWorld(analysis.frame, point));
  const centre = toWorld(analysis.frame, [(u0 + u1) / 2, (v0 + v1) / 2]);
  const bottom = waterline - FLOAT_DRAFT;
  for (let index = 0; index < corners.length; index++) {
    const a = corners[index] as Vec2;
    const b = corners[(index + 1) % corners.length] as Vec2;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < 1e-6) continue;
    let nx = (b[1] - a[1]) / length;
    let nz = -(b[0] - a[0]) / length;
    // Outward, away from the middle of the float, whichever way the frame turns.
    if (nx * ((a[0] + b[0]) / 2 - centre[0]) + nz * ((a[1] + b[1]) / 2 - centre[1]) < 0) {
      nx = -nx;
      nz = -nz;
    }
    out.addQuad(
      surface.slot,
      surface.ref,
      [
        [a[0], bottom, a[1]],
        [b[0], bottom, b[1]],
        [b[0], deck, b[1]],
        [a[0], deck, a[1]],
      ],
      [nx, 0, nz],
      [
        [0, bottom - deck],
        [length, bottom - deck],
        [length, 0],
        [0, 0],
      ],
      surface.color,
    );
  }
  out.addConvexPolygon(
    surface.slot,
    surface.ref,
    corners.map((point): [number, number, number] => [point[0], deck, point[1]]),
    [0, 1, 0],
    (point) => [point[0], point[2]],
    surface.color,
  );
}

/**
 * Map edges of the request outline (seams, party walls) onto the cleaned, possibly snapped build
 * outline.
 */
function outlineEdgesFor(
  edges: readonly number[] | undefined,
  request: BuildingRequest,
  outline: readonly Vec2[],
): ReadonlySet<number> | undefined {
  if (edges === undefined || edges.length === 0) return undefined;
  const seams = new Set<number>();
  for (let index = 0; index < outline.length; index++) {
    const a = outline[index] as Vec2;
    const b = outline[(index + 1) % outline.length] as Vec2;
    for (const edge of edges) {
      const sa = request.outline[edge];
      const sb = request.outline[(edge + 1) % request.outline.length];
      if (sa === undefined || sb === undefined) continue;
      if (distancePointToSegment(a, sa, sb) < 0.05 && distancePointToSegment(b, sa, sb) < 0.05) {
        seams.add(index);
        break;
      }
    }
  }
  return seams.size > 0 ? seams : undefined;
}

/**
 * The footprint axis a building's party walls run along, or undefined when it shares too little
 * wall to belong to a row.
 */
function partyWallAxis(
  analysis: FootprintAnalysis,
  outline: readonly Vec2[],
  party: ReadonlySet<number>,
): 'u' | 'v' | undefined {
  let alongU = 0;
  let alongV = 0;
  for (const edge of party) {
    const a = outline[edge];
    const b = outline[(edge + 1) % outline.length];
    if (a === undefined || b === undefined) continue;
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    alongU += Math.abs(analysis.frame.c * dx + analysis.frame.s * dz);
    alongV += Math.abs(-analysis.frame.s * dx + analysis.frame.c * dz);
  }
  if (alongU + alongV < MIN_PARTY_LENGTH) return undefined;
  return alongU >= alongV ? 'u' : 'v';
}

/** The walls under a gabled roof's ends: those across its ridge, with the gable's height. */
function gabledEdges(outline: readonly Vec2[], ridge: Vec2, height: number): Map<number, number> {
  const edges = new Map<number, number>();
  for (let index = 0; index < outline.length; index++) {
    const a = outline[index] as Vec2;
    const b = outline[(index + 1) % outline.length] as Vec2;
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const length = Math.hypot(dx, dz);
    if (length > 1 && Math.abs(dx * ridge[0] + dz * ridge[1]) < 0.1 * length)
      edges.set(index, height);
  }
  return edges;
}

function wingRoofKind(recipe: BuildingRecipe): WingRoofKind | undefined {
  switch (recipe.roof.type) {
    case 'gable':
    case 'hip':
    case 'half-hip':
    case 'gablet':
    case 'pyramid':
    case 'shed':
    case 'mansard':
    case 'gambrel':
      return recipe.roof.type;
    default:
      return undefined;
  }
}

function boxPlacement(
  analysis: FootprintAnalysis,
  base: number,
  height: number,
  color: RGB,
  ground: HeightSampler,
  foundationDepth: number | undefined,
): BoxPlacement {
  const localBounds = ringBounds(analysis.localOutline);
  const centre = toWorld(analysis.frame, [
    (localBounds[0] + localBounds[2]) / 2,
    (localBounds[1] + localBounds[3]) / 2,
  ]);
  let bottom = base;
  if (foundationDepth !== undefined) {
    // A box can cover ground outside a concave footprint. Fit its actual perimeter too.
    const [u0, v0, u1, v1] = localBounds;
    const corners: Vec2[] = [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v1],
    ];
    const fit = groundFit(
      corners.map((p) => toWorld(analysis.frame, p)),
      ground,
    );
    if (fit.minGround < base) bottom = fit.minGround - foundationDepth;
  }
  return {
    x: centre[0],
    y: bottom,
    z: centre[1],
    yaw: -dmath.atan2(analysis.frame.s, analysis.frame.c),
    sx: Math.max(0.5, localBounds[2] - localBounds[0]),
    sy: Math.max(0.5, height + base - bottom),
    sz: Math.max(0.5, localBounds[3] - localBounds[1]),
    color,
  };
}

export function generateBuilding(
  input: BuildingGenerateInput,
  out: MeshBufferBuilder,
): BuildingResult {
  // Every vertex of the building carries who lives behind its windows (`BuildingRequest.night`).
  out.setNightRow(NIGHT_ROWS.indexOf(input.request.night?.row ?? 'home'));
  try {
    return generateBuildingGeometry(input, out);
  } finally {
    out.setNightRow(0);
  }
}

function generateBuildingGeometry(
  input: BuildingGenerateInput,
  out: MeshBufferBuilder,
): BuildingResult {
  const analysis =
    input.analysis ??
    analyzeFootprint(
      input.request.outline,
      input.request.holes ?? [],
      input.footprintOptions ?? DEFAULT_FOOTPRINT_OPTIONS,
    );
  if (analysis.kind === 'degenerate') return { analysis, skipped: 'degenerate' };
  const collapse = input.collapseMaterials ?? input.simplified === true;
  // Parts drawn flat keep their textures' mean brightness.
  const recipe = withFlattenedMeans(
    resolveBuildingRecipe(input.style, input.pack, input.request, analysis, input.tier, {
      collapseMaterials: collapse,
      ...(input.keepMaterials !== undefined ? { keepMaterials: input.keepMaterials } : {}),
    }),
  );
  const outline = analysis.rectilinear
    ? analysis.localOutline.map((point) => toWorld(analysis.frame, point))
    : analysis.outline;
  const holes = analysis.rectilinear
    ? analysis.localHoles.map((hole) => hole.map((point) => toWorld(analysis.frame, point)))
    : analysis.holes;
  // Where a road passes close, how far what stands out from each wall may reach (wall-room.ts),
  // measured on the outline as built. A roof has one overhang all round: its eaves keep within
  // the least room of any wall.
  const rooms = wallRooms(outline, input.request.keepClear);
  const overhang = Math.min(recipe.roof.overhang, leastRoom(rooms));
  // A floating building's ground is its float's deck, wherever the map's ground under it lies (a
  // lake bed, or a bank its outline reaches over): it and all it carries stand level on that.
  const waterline = input.request.waterline;
  const ground =
    waterline === undefined
      ? input.ground
      : deckGround(
          waterline +
            Math.min(FLOAT_FREEBOARD.max, Math.max(FLOAT_FREEBOARD.min, recipe.foundationHeight)),
        );
  const fit = groundFit(input.request.groundOutline ?? outline, ground);
  const base =
    recipe.groundFit === 'platform-max' || input.interiors !== undefined
      ? fit.maxGround
      : recipe.groundFit === 'platform-min'
        ? fit.minGround
        : fit.base;
  const wallBase = base + recipe.minHeight;
  if (input.request.access && recipe.minHeight === 0)
    buildBuildingAccess(input.request.access, ground, out);
  if (input.request.yard?.driveway && recipe.minHeight === 0)
    buildBuildingAccess(input.request.yard.driveway, ground, out);
  let eave = wallBase + recipe.totalHeight;
  const foundationDepth = Math.max(0.05, recipe.foundationHeight);
  const bounds = ringBounds(outline);
  const record: BuildingRecord = {
    identity: input.request.identity,
    styleId: recipe.styleId,
    footprintKind: analysis.kind,
    roof: recipe.roof.type,
    base,
    height: recipe.minHeight + recipe.totalHeight,
    area: analysis.area,
    centroid: analysis.centroid,
    bounds,
    tier: input.tier,
  };
  if (input.request.interiorLabels?.length)
    record.interiorLabels = [...input.request.interiorLabels];
  if (input.request.context) record.context = input.request.context;
  if (recipe.box) {
    record.roof = 'box';
    // A stand-in shows the building's mean colors, glass and textures included: the wall tint
    // alone drew a glass office tower as a pale box. A collapsed recipe has lost its textures.
    const look = recipeDistantLook(
      collapse
        ? resolveBuildingRecipe(input.style, input.pack, input.request, analysis, input.tier)
        : recipe,
    );
    const box = boxPlacement(
      analysis,
      wallBase,
      recipe.totalHeight,
      standInTint(look.wall),
      // A floating stand-in reaches down into its water, where its float would be.
      waterline === undefined ? ground : deckGround(waterline),
      recipe.minHeight === 0 ? foundationDepth : undefined,
    );
    // A pitched building keeps a roof even as a stand-in: from above, roofs are what a
    // neighbourhood is made of. The ridge runs along the longer side, the roof stands as high
    // as the recipe's slope makes it on a plan this deep, and it has the roof's color while the
    // walls keep theirs. A mapped height is ground to top, roof included; otherwise the walls
    // end at the eave, as the full building's would, and the roof rises above it.
    if (input.request.clipped !== true && recipe.minHeight === 0)
      roofStandIn(box, look, recipe.totalHeight, input.request.height !== undefined);
    return { analysis, recipe, record, box };
  }

  const geometryTier = input.simplified === true ? Math.max(2, input.tier) : input.tier;
  if (input.request.yard?.fence && recipe.minHeight === 0)
    buildYardFence(
      input.request.yard.fence,
      input.request.identity,
      recipe.parts.wall.color,
      ground,
      input.simplified === true ? Math.max(1, input.tier) : input.tier,
      out,
    );
  const foundationSkirt = recipe.exposeFoundation && geometryTier <= 1 && recipe.minHeight === 0;
  let wallBottom = wallBase;
  if (recipe.minHeight === 0 && !foundationSkirt) {
    // Ground contact is structural: cheap tiers extend the existing walls without spending
    // extra vertices or material groups. Keep the platform, roof, and facade heights fixed.
    let minGround = fit.minGround;
    for (const hole of holes) minGround = Math.min(minGround, groundFit(hole, ground).minGround);
    if (minGround < base) wallBottom = minGround - foundationDepth;
  }
  const partSlots: ReadonlyArray<[MaterialSlot, keyof BuildingRecipe['parts']]> = [
    ['wall', 'wall'],
    ['roof', 'roof'],
    ['trim', 'trim'],
    ['foundation', 'foundation'],
    ['window', 'window'],
  ];
  for (const [slot, name] of partSlots) {
    const part = recipe.parts[name];
    out.setUvScale(slot, part.ref, part.uv === 'meters' ? part.uvScale : undefined);
  }
  const wallPart = recipe.parts.wall;
  const wallUv: WallUv = {
    mode: wallPart.uv,
    bayWidth: recipe.bayWidth,
    floorHeight: recipe.floorHeight,
    offsetU: wallPart.offsetU,
    offsetV: wallPart.offsetV,
    mirror: wallPart.mirror,
  };
  const wallSurface = { slot: 'wall' as const, ref: wallPart.ref, color: wallPart.color };
  const surfaces: RoofSurfaces = {
    roof: { slot: 'roof', ref: recipe.parts.roof.ref, color: recipe.parts.roof.color },
    trim: { slot: 'trim', ref: recipe.parts.trim.ref, color: recipe.parts.trim.color },
    wall: wallSurface,
  };
  const seams = outlineEdgesFor(input.request.seamEdges, input.request, outline);
  // Party walls: built like any wall, but nothing opens in them or is hung on them.
  const party = outlineEdgesFor(input.request.partyEdges, input.request, outline);
  const closed: ReadonlySet<number> | undefined =
    party === undefined ? seams : new Set([...(seams ?? []), ...party]);
  // The walls that face a street, where the caller says which do.
  const streetward = outlineEdgesFor(input.request.streetEdges, input.request, outline);
  // A wall that carries a large sign takes no windows, at every detail tier, so none appear or
  // vanish behind the sign as the building is drawn nearer or farther.
  const signage = input.request.signage;
  const signWall =
    signage?.wallEdge !== undefined
      ? outlineEdgesFor([signage.wallEdge], input.request, outline)
      : undefined;
  const blind: ReadonlySet<number> | undefined =
    signWall === undefined ? party : new Set([...(party ?? []), ...signWall]);
  const partyAxis = party !== undefined ? partyWallAxis(analysis, outline, party) : undefined;
  let kind = wingRoofKind(recipe);
  // Between party walls a roof is gabled: a hip would slope down onto the neighbours.
  if (
    partyAxis !== undefined &&
    (kind === 'hip' || kind === 'half-hip' || kind === 'gablet') &&
    recipe.roof.partyRidge !== undefined
  )
    kind = 'gable';
  const keepRoofShape = recipe.lodKeep.includes('roof-shape');
  const wings = analysis.wings.filter(
    (wing) => (wing.u1 - wing.u0) * (wing.v1 - wing.v0) >= recipe.minWingArea,
  );
  const usableWings = wings.length > 0 ? wings : analysis.wings.slice(0, 1);
  const hipped = recipe.roof.fallback === 'hipped';
  // A tower's top stage ends in a spire over its whole outline, square or octagonal alike.
  const spireShare = input.request.stack?.spire;
  const spired =
    spireShare !== undefined &&
    recipe.roof.type === 'pyramid' &&
    keepRoofShape &&
    input.request.clipped !== true;
  const pitched =
    !spired &&
    kind !== undefined &&
    keepRoofShape &&
    input.request.clipped !== true &&
    analysis.rectilinear &&
    usableWings.length > 0 &&
    !recipe.roof.wide &&
    // Wings ignore a courtyard; slopes up to a deck run round it.
    !(hipped && holes.length > 0) &&
    (recipe.roof.perWing || analysis.kind === 'box' || recipe.roof.complexFootprint === 'wings');
  // Slopes up to a deck where no ridge fits: tried first, and a plan too thin for it falls
  // through to the skillion or flat roof it would have had.
  const decked =
    !spired &&
    !pitched &&
    kind !== undefined &&
    keepRoofShape &&
    input.request.clipped !== true &&
    hipped;
  const skillion =
    !spired &&
    !pitched &&
    kind !== undefined &&
    keepRoofShape &&
    input.request.clipped !== true &&
    !analysis.rectilinear &&
    analysis.area < 400;

  // The top ramp comes up through the roof, so a car park's layout precedes the roof it cuts.
  const garage =
    input.interiors !== undefined &&
    input.request.parking !== undefined &&
    recipe.roof.type === 'flat'
      ? planParkingSite(
          input.request,
          input.interiors,
          outline,
          holes,
          wallBase,
          (recipe.totalHeight -
            (input.request.height !== undefined ? (recipe.roof.parapet?.height ?? 0) : 0)) /
            recipe.floors,
          ground,
          seams,
        )
      : undefined;
  const roofMark = out.mark();
  const ridges: RidgeLine[] = [];
  let dormerBudget = 16;
  let topAt: number | ((p: Vec2) => number) = eave;
  let deck: number | undefined;
  // What the facade's ornament stands against: a mansard's steep slope, and the gables a roof
  // turns to the walls under its ends, by outline edge (heights above the eave).
  let attic: { height: number; slope: number } | undefined;
  let gableEnds: Map<number, number> | undefined;
  // A stepped building's stages and the roof its top stands on (tower-tops.ts).
  let stages: SetbackPlan | undefined;
  let roofRing: readonly Vec2[] = outline;
  let top: TowerTopPlan | undefined;
  if (decked) {
    // A mansard keeps its steep lower slope and low height; any other form rises at its pitch.
    const mansard = kind === 'mansard';
    const measured = { slope: 0 };
    deck = buildDeckRoof(
      outline,
      holes,
      {
        eave,
        rise: mansard ? Math.max(recipe.roof.lowerRise, 1) : recipe.roof.rise,
        maxHeight: mansard ? MANSARD_DECK_HEIGHT : DECK_ROOF_HEIGHT,
        overhang: Math.min(overhang, 0.45),
        span: Math.min(analysis.width, analysis.depth),
        tier: geometryTier,
      },
      surfaces,
      out,
      measured,
    );
    if (mansard && deck !== undefined) attic = { height: deck - eave, slope: measured.slope };
  }
  const spireTip = spired
    ? buildSpireRoof(
        outline,
        {
          eave,
          height: recipe.roof.rise * Math.max(0.5, Math.min(analysis.width, analysis.depth) / 2),
          overhang,
          tier: geometryTier,
        },
        surfaces,
        out,
      )
    : undefined;
  if (spireTip !== undefined) {
    record.roof = 'spire';
  } else if (deck !== undefined) {
    record.roof = 'deck';
  } else if (skillion) {
    const plane = buildSkillionRoof(
      outline,
      holes,
      analysis.frame,
      { eave, rise: Math.min(recipe.roof.rise, 0.35), direction: recipe.roof.shedDirection },
      surfaces,
      out,
    );
    if (plane === undefined) return { analysis, recipe, record, skipped: 'roof' };
    record.roof = 'skillion';
    topAt = plane;
  } else if (pitched && kind !== undefined) {
    for (const wing of usableWings) {
      let oriented: Wing =
        recipe.roof.ridge === 'short-axis'
          ? { ...wing, longAxis: wing.longAxis === 'u' ? 'v' : 'u' }
          : wing;
      // In a row the ridge follows the row, not the plot: from party wall to party wall with the
      // eaves to the street, or along the party walls with a gable to it.
      const inRow =
        partyAxis !== undefined && recipe.roof.partyRidge !== undefined && analysis.kind === 'box';
      if (inRow) {
        const across = partyAxis === 'u' ? 'v' : 'u';
        oriented = { ...wing, longAxis: recipe.roof.partyRidge === 'along' ? partyAxis : across };
      }
      // A ridge across a deep plot spans its depth: hold the roof to a storey and a half.
      const span =
        (oriented.longAxis === 'u' ? oriented.v1 - oriented.v0 : oriented.u1 - oriented.u0) / 2;
      const rise =
        inRow && span > 0
          ? Math.min(recipe.roof.rise, MAX_ROW_ROOF_HEIGHT / span)
          : recipe.roof.rise;
      let shedDirection = recipe.roof.shedDirection;
      if (kind === 'shed' && recipe.roof.shedDownhill) {
        const along = oriented.longAxis === 'u';
        const nearMid: Vec2 = along
          ? [(oriented.u0 + oriented.u1) / 2, oriented.v0]
          : [oriented.u0, (oriented.v0 + oriented.v1) / 2];
        const farMid: Vec2 = along
          ? [(oriented.u0 + oriented.u1) / 2, oriented.v1]
          : [oriented.u1, (oriented.v0 + oriented.v1) / 2];
        const near = toWorld(analysis.frame, nearMid);
        const far = toWorld(analysis.frame, farMid);
        shedDirection =
          ground.sampleHeight(far[0], far[1]) >= ground.sampleHeight(near[0], near[1]) ? 1 : -1;
      }
      buildWingRoof(
        kind,
        {
          wing: oriented,
          frame: analysis.frame,
          eave,
          rise,
          lowerRise: recipe.roof.lowerRise,
          overhang,
          tier: geometryTier,
          surfaces,
          shedDirection,
          ...(kind === 'mansard' && inRow && partyAxis !== undefined
            ? { partyAxis: partyAxis === 'u' ? ('v' as const) : ('u' as const) }
            : {}),
        },
        out,
      );
      if (kind === 'mansard' && usableWings.length === 1) {
        // The steep slope as `buildMansard` raises it.
        const slope = Math.max(recipe.roof.lowerRise, 1);
        const halfMin = Math.min(wing.u1 - wing.u0, wing.v1 - wing.v0) / 2;
        attic = { height: Math.min(2.2, 0.6 * halfMin * slope), slope };
      }
      if (
        recipe.roof.dormers &&
        input.simplified !== true &&
        recipe.lodKeep.includes('roof-features')
      ) {
        dormerBudget -= buildRoofDormers(
          kind,
          {
            wing: oriented,
            frame: analysis.frame,
            eave,
            rise,
            lowerRise: recipe.roof.lowerRise,
            overhang,
            tier: geometryTier,
            surfaces,
            shedDirection,
          },
          recipe.roof.dormers,
          { slot: 'window', ref: recipe.parts.window.ref, color: recipe.parts.window.color },
          out,
          dormerBudget,
        );
      }
      // One cross gable to a building, and only to one of a single wing. An L or a T has its
      // cross wing already, and on its main wing's long wall the gable could stand where the
      // other wing joins, inside that wing's roof.
      if (
        recipe.roof.crossGable !== undefined &&
        usableWings.length === 1 &&
        recipe.minHeight === 0 &&
        !inRow
      )
        buildCrossGable(
          kind,
          {
            wing: oriented,
            frame: analysis.frame,
            eave,
            rise,
            lowerRise: recipe.roof.lowerRise,
            overhang,
            tier: geometryTier,
            surfaces,
            shedDirection,
          },
          recipe.roof.crossGable,
          out,
          // The pane comes with the facade's windows: a tier that draws none has a bare gable.
          recipe.lodKeep.includes('facade-texture')
            ? { slot: 'window', ref: recipe.parts.window.ref, color: recipe.parts.window.color }
            : undefined,
        );
      {
        const along = oriented.longAxis === 'u';
        const a0 = along ? oriented.u0 : oriented.v0;
        const a1 = along ? oriented.u1 : oriented.v1;
        const b0 = along ? oriented.v0 : oriented.u0;
        const b1 = along ? oriented.v1 : oriented.u1;
        const hd = (b1 - b0) / 2;
        const bc = (b0 + b1) / 2;
        const inset = ridgeInset(kind, a1 - a0, hd);
        if (inset !== undefined) {
          const r0 = a0 + inset;
          const r1 = a1 - inset;
          const yR = eave + hd * rise;
          if (kind === 'gable' && usableWings.length === 1 && hd * rise > 0.5)
            gableEnds = gabledEdges(
              outline,
              directionToWorld(analysis.frame, along ? [1, 0] : [0, 1]),
              hd * rise,
            );
          const pa = toWorld(analysis.frame, along ? [r0, bc] : [bc, r0]);
          const pb = toWorld(analysis.frame, along ? [r1, bc] : [bc, r1]);
          const dir = directionToWorld(analysis.frame, along ? [1, 0] : [0, 1]);
          ridges.push({
            a: [pa[0], yR, pa[1]],
            b: [pb[0], yR, pb[1]],
            yaw: yawForDirection(dir[0], dir[1]),
            priority: oriented.priority,
          });
        }
      }
    }
  } else {
    const parapet = recipe.roof.type === 'flat' ? recipe.roof.parapet : undefined;
    // A flat roof of a whole building ends in a finished top: a terrace row's, and a mapped
    // part's unless another part stands on it. A cut piece, a courtyard block, a car park or a
    // building with a mapped crown keeps its plain roof. Only a freestanding building of one
    // piece steps back where its style says: a part's outline is already its stage.
    const whole =
      input.request.clipped !== true &&
      seams === undefined &&
      holes.length === 0 &&
      garage === undefined &&
      waterline === undefined &&
      !(input.request.crown !== undefined && input.request.crown.length > 0);
    const finishable = whole && input.roofCovered !== true && input.request.stack?.capped !== true;
    const steppable =
      whole &&
      party === undefined &&
      recipe.minHeight === 0 &&
      input.request.groundOutline === undefined;
    if (steppable)
      stages = planSetbacks(
        outline,
        holes,
        recipe.setbacks,
        analysis.frame,
        recipe.totalHeight,
        recipe.floorHeight,
      );
    roofRing = stages?.rings[stages.rings.length - 1] ?? outline;
    const ok = buildFlatRoof(
      roofRing,
      garage?.roofOpening ? [...holes, garage.roofOpening] : holes,
      eave,
      parapet,
      surfaces,
      geometryTier,
      out,
    );
    if (!ok) return { analysis, recipe, record, skipped: 'roof' };
    record.roof = 'flat';
    if (finishable)
      top = planTowerTop({
        roof: roofRing,
        frame: analysis.frame,
        height: recipe.minHeight + recipe.totalHeight,
        floorHeight: recipe.floorHeight,
        parapet: parapet?.thickness ?? 0,
        salt: aspectSeed(recipe.seed, 'top'),
        // A raised part keeps most of its own wall: its top takes at most a third of it.
        ...(recipe.minHeight > 0 ? { bodyLimit: recipe.totalHeight * 0.35 } : {}),
      });
  }

  if (input.request.height !== undefined) {
    // Known height is ground-to-top, including the roof and any raised minimum height.
    // Reserve roof space within that envelope, limiting it so shallow parts retain walls.
    const oldEave = eave;
    const roofRise = Math.max(0, out.maxYSince(roofMark) - oldEave);
    // A spire is most of its stage's height by design; any other roof keeps the walls their share.
    const roofShare =
      spireTip !== undefined && spireShare !== undefined
        ? Math.max(MAPPED_ROOF_SHARE, Math.min(0.9, spireShare) + 0.01)
        : MAPPED_ROOF_SHARE;
    const roofReserve = Math.min(roofRise, recipe.totalHeight * roofShare);
    // A finished top's body stands inside the envelope too, at every tier: the top of its plant
    // room is the mapped top (a spire may rise past it, as an antenna would).
    const lift = top !== undefined ? Math.min(top.body, recipe.totalHeight * MAPPED_ROOF_SHARE) : 0;
    const reserve = Math.max(roofReserve, lift);
    // Even when a budget tier omits the parapet, windows keep the full-detail floor grid.
    const facadeHeight =
      recipe.totalHeight -
      (record.roof === 'flat'
        ? Math.max(Math.min(recipe.roof.parapet?.height ?? 0, recipe.totalHeight * 0.4), lift)
        : reserve);
    const scale = roofRise > 0 ? roofReserve / roofRise : 1;
    eave -= reserve;
    out.transformYSince(roofMark, oldEave, eave, scale);
    const oldTop = topAt;
    topAt = typeof oldTop === 'number' ? eave : (p) => eave + (oldTop(p) - oldEave) * scale;
    for (const ridge of ridges) {
      ridge.a[1] = eave + (ridge.a[1] - oldEave) * scale;
      ridge.b[1] = eave + (ridge.b[1] - oldEave) * scale;
    }
    recipe.totalHeight = eave - wallBase;
    if (recipe.roof.parapet !== undefined) recipe.roof.parapet.height *= scale;
    if (attic !== undefined) attic = { height: attic.height * scale, slope: attic.slope * scale };
    if (gableEnds !== undefined)
      gableEnds = new Map([...gableEnds].map(([edge, height]) => [edge, height * scale]));
    // Fit storeys into the actual wall envelope after reserving roof space. Explicit levels
    // describe the facade even when a tall single storey would fit several nominal floors.
    if (input.request.levels === undefined)
      recipe.floors = Math.max(
        1,
        1 + Math.round((facadeHeight - recipe.groundFloorHeight) / recipe.floorHeight),
      );
    const nominalHeight = recipe.groundFloorHeight + (recipe.floors - 1) * recipe.floorHeight;
    const floorScale = facadeHeight / nominalHeight;
    recipe.floorHeight *= floorScale;
    recipe.groundFloorHeight *= floorScale;
    wallUv.floorHeight = recipe.floorHeight;
  }

  if (input.request.crown !== undefined && input.request.crown.length > 0)
    buildCrowns(
      input.request.crown,
      {
        analysis,
        outline,
        base: wallBase,
        eave,
        roofTop: Math.max(eave, out.maxYSince(roofMark)),
        wall: wallSurface,
        roof: surfaces.roof,
        window: { slot: 'window', ref: recipe.parts.window.ref, color: recipe.parts.window.color },
        salt: aspectSeed(recipe.seed, 'crown'),
      },
      out,
    );
  // Each step lands on a floor line of the final storey grid.
  const stageHeights =
    stages !== undefined
      ? setbackHeights(stages, wallBase, eave, recipe.groundFloorHeight, recipe.floorHeight)
      : [];
  const podiumTop: number | undefined = stageHeights[0];
  const interiorStoreys: InteriorStorey[] = [];
  const stacked =
    input.interiors !== undefined &&
    !garage &&
    ['tower', 'atrium'].includes(
      resolveInteriorProfile(
        [...(input.request.interiorLabels ?? []), ...input.request.labels],
        input.interiors,
      ).algorithm,
    );
  if (stacked) {
    // Every storey the facade shows, though a lazy plan only builds the ones near a viewer.
    const top = wallBase + recipe.groundFloorHeight + (recipe.floors - 1) * recipe.floorHeight;
    for (let i = 0; i < Math.min(MAX_STOREYS, recipe.floors); i++) {
      const floor =
        i === 0 ? wallBase : wallBase + recipe.groundFloorHeight + (i - 1) * recipe.floorHeight;
      const next =
        i + 1 === recipe.floors
          ? Math.min(top, eave)
          : floor + (i === 0 ? recipe.groundFloorHeight : recipe.floorHeight);
      if (next - floor - DECK_DEPTH < 2.35) break;
      // Rooms stop at the first setback: the stages above stand on a smaller plan.
      if (podiumTop !== undefined && next > podiumTop + 0.01) break;
      interiorStoreys.push({ floor: floor + 0.04, ceiling: next - DECK_DEPTH });
    }
  }
  if (garage) {
    const deck = (eave - wallBase) / recipe.floors;
    recipe.floorHeight = deck;
    recipe.groundFloorHeight = deck;
    wallUv.floorHeight = deck;
    for (let i = 0; i < recipe.floors; i++)
      interiorStoreys.push({
        floor: wallBase + i * deck + 0.04,
        ceiling: wallBase + (i + 1) * deck - DECK_DEPTH,
      });
    interiorStoreys.push({ floor: eave + 0.02, ceiling: eave + deck, open: true });
  }
  const ordinary = garage || stacked ? 0 : Math.min(2, recipe.floors);
  for (let i = 0; i < ordinary; i++) {
    const floor = wallBase + (i === 0 ? 0 : recipe.groundFloorHeight) + 0.04;
    const ceiling =
      wallBase +
      Math.min(
        i === 0 ? recipe.groundFloorHeight : recipe.groundFloorHeight + recipe.floorHeight,
        eave - wallBase,
      ) -
      0.12;
    if (ceiling - floor < 2.35) break;
    interiorStoreys.push({ floor, ceiling });
  }
  // Roof estimates can leave insufficient headroom for the mapped floor count. Keep a
  // human-scale ground floor when possible instead of inventing cramped, inaccessible levels.
  if (!interiorStoreys.length)
    interiorStoreys.push({
      floor: wallBase + 0.04,
      ceiling: wallBase + Math.min(3, eave - wallBase) - 0.12,
    });
  const parkingSite = garage
    ? createParkingSite(input.request, garage, wallBase, interiorStoreys, ground, seams)
    : undefined;
  const site =
    input.interiors !== undefined
      ? (parkingSite ??
        createInteriorSite(
          {
            ...input.request,
            interiorLabels: [
              ...(input.request.interiorLabels ?? []),
              ...input.request.labels,
              ...(input.request.context ? [input.request.context] : []),
              ...input.style.applicability.classes,
            ],
          },
          input.interiors,
          outline,
          holes,
          wallBase,
          interiorStoreys[0]?.ceiling ?? wallBase,
          ground,
          closed,
          interiorStoreys,
          streetward,
        ))
      : undefined;
  if (site) record.interior = site;
  // The steps down from a raised doorway stand with the building, at every distance its door is
  // drawn; the interior's collision carries the smooth slope a walker climbs them by. Cast stone
  // on the trim's material, as a porch's step is, so they add no material group to the batch.
  if (site?.stoop) buildStoopBlocks(site.stoop, { ...surfaces.trim, color: STOOP_STONE }, out);
  buildWalls(
    [outline, ...holes],
    wallBase,
    podiumTop ?? topAt,
    wallUv,
    wallSurface,
    seams,
    out,
    wallBottom,
    site?.openings,
  );
  if (stages !== undefined) {
    // Each stage's walls rise from the ledge it stands on; the ledge is a flat roof, parapet and
    // all, between the stage below's outline and this one's. Wall textures keep the base's anchor.
    for (let stage = 1; stage < stages.rings.length; stage++) {
      const ring = stages.rings[stage] as Vec2[];
      const below = stages.rings[stage - 1] as Vec2[];
      const y0 = stageHeights[stage - 1] as number;
      const y1 = stageHeights[stage] ?? eave;
      buildWalls([ring], wallBase, y1, wallUv, wallSurface, undefined, out, y0);
      const ledge = buildFlatRoof(
        below,
        [ring],
        y0,
        recipe.roof.parapet,
        surfaces,
        geometryTier,
        out,
      );
      if (!ledge)
        out.addCap(
          surfaces.roof.slot,
          surfaces.roof.ref,
          below,
          [],
          () => y0,
          [0, 1, 0],
          (p) => [p[0], p[1]],
          surfaces.roof.color,
        );
    }
  }
  if (top !== undefined)
    buildTowerTop(
      top,
      {
        frame: analysis.frame,
        eave,
        uvBase: wallBase,
        uv: wallUv,
        surfaces: { wall: wallSurface, roof: surfaces.roof, trim: surfaces.trim },
        positive: ringSignedArea(outline) > 0,
        detail:
          geometryTier === 0 &&
          input.simplified !== true &&
          recipe.lodKeep.includes('facade-bands'),
        thin: geometryTier <= 1 && input.simplified !== true,
      },
      out,
    );
  if (waterline !== undefined && recipe.minHeight === 0)
    buildFloat(
      analysis,
      waterline,
      base,
      Math.min(
        sampleRange(FLOAT_APRON, unit01(aspectSeed(recipe.seed, 'float'), 0)),
        // A narrow house keeps a narrow float: a walkway, not a raft twice its width.
        Math.max(0.3, 0.15 * Math.min(analysis.width, analysis.depth)),
      ),
      {
        slot: 'foundation',
        ref: recipe.parts.foundation.ref,
        color: recipe.parts.foundation.color,
      },
      out,
    );
  // Reserve inexpensive open frames so distant interiors cannot exhaust the whole batch's
  // architecture budget before nearby buildings receive their materials and ornamentation.
  buildOpeningFrames(
    outline,
    site?.openings ?? [],
    { slot: 'trim', ref: 'palette:#ffffff', color: [0.66, 0.64, 0.59] },
    input.simplified !== true && recipe.lodKeep.includes('facade-bands'),
    out,
  );
  // A stepped building's outer walls, storefronts and signs end at its first setback.
  const topFn: (p: Vec2) => number =
    podiumTop !== undefined ? () => podiumTop : typeof topAt === 'number' ? () => eave : topAt;
  const keepWindows = recipe.lodKeep.includes('facade-texture');
  const keepBands = input.simplified !== true && recipe.lodKeep.includes('facade-bands');
  // On a front whose ornament starts over the ground floor, a shop's fascia ends under that line,
  // the same at every tier; on any other it is a board of its own height.
  const shopTop =
    recipe.facade.details?.ornament !== undefined && recipe.groundFloorHeight >= 3.4
      ? recipe.groundFloorHeight - 0.16
      : undefined;
  const shopfronts =
    keepBands && shopTop !== undefined && input.request.storefronts !== undefined
      ? storefrontBays(input.request.storefronts, outline, closed, signage?.baysPerEdge).flatMap(
          ({ edge, bays }) =>
            bays
              .filter(({ width }) => width >= STOREFRONT_MIN_WIDTH)
              .map(({ center, width }) => ({
                edge,
                start: center - width / 2,
                end: center + width / 2,
              })),
        )
      : undefined;
  let facade: FacadeStats | undefined;
  if (keepWindows || keepBands || input.request.access) {
    facade = buildFacade(
      {
        rings: [outline, ...holes],
        base: wallBase,
        topAt: topFn,
        floorHeight: recipe.floorHeight,
        groundFloorHeight: recipe.groundFloorHeight,
        floorCount: recipe.floors,
        bayWidth: recipe.bayWidth,
        cornerMargin: recipe.cornerMargin,
        salt: aspectSeed(recipe.seed, 'facade'),
        relief: keepBands,
        ...(site
          ? {
              openGroundEdges: new Set(site.openings.map((o) => o.edge)),
              structuralOpenings: site.openings,
            }
          : {}),
        ...(input.simplified === true
          ? { maxWindowColumns: 3, maxWindowRows: 3, windowStrips: true }
          : {}),
        ...(keepWindows && recipe.facade.windows !== undefined
          ? { windows: recipe.facade.windows }
          : {}),
        ...(keepBands && recipe.facade.bands !== undefined ? { bands: recipe.facade.bands } : {}),
        window: {
          slot: 'window',
          ref: recipe.parts.window.ref,
          color: recipe.parts.window.color,
        },
        trim: surfaces.trim,
        ...(keepBands && recipe.facade.details
          ? {
              details: recipe.facade.details,
              roof: surfaces.roof,
              wall: wallSurface,
              raised: recipe.minHeight > 0,
              ...(podiumTop === undefined && record.roof === 'flat' && recipe.roof.parapet
                ? { parapet: recipe.roof.parapet.height }
                : {}),
              ...(attic !== undefined ? { attic } : {}),
              ...(gableEnds !== undefined ? { gableEnds } : {}),
            }
          : {}),
        // A simplified facade still shows where its building is entered: the style's entrance as
        // a bare door leaf, on the wall the detailed building would put it on.
        ...(!keepBands &&
        keepWindows &&
        input.request.access === undefined &&
        recipe.facade.details?.entrance !== undefined
          ? {
              details: { entrance: recipe.facade.details.entrance },
              raised: recipe.minHeight > 0,
              plainEntrance: true,
            }
          : {}),
        ...(input.request.access
          ? {
              entranceAt: input.request.access.to,
              details: {
                ...(keepBands ? recipe.facade.details : {}),
                entrance: {
                  width: input.request.access.garage
                    ? Math.min(2.8, input.request.access.width * 0.9)
                    : 1.05,
                  height: input.request.access.garage ? 2.3 : 2.15,
                  style: input.request.access.garage ? 'service' : 'single',
                },
              },
            }
          : {}),
        ...(seams !== undefined ? { seamEdges: seams } : {}),
        ...(blind !== undefined ? { blindEdges: blind } : {}),
        ...(streetward !== undefined ? { streetEdges: streetward } : {}),
        ...(shopfronts !== undefined ? { shopfronts } : {}),
        ...(rooms !== undefined ? { wallRoom: rooms } : {}),
        ...(recipe.facade.paint !== undefined ? { paint: recipe.facade.paint } : {}),
        // Walls on falling ground show the storeys the slope exposes, down toward the pavement.
        ...(recipe.minHeight === 0
          ? { groundAt: (x: number, z: number) => ground.sampleHeight(x, z) }
          : {}),
        ...(site?.stoop ? { stoops: [site.stoop] } : {}),
      },
      out,
    );
  }
  if (stages !== undefined && (keepWindows || keepBands)) {
    // Upper stages carry on the storey grid from the wall base: windows and floor lines only.
    for (let stage = 1; stage < stages.rings.length; stage++) {
      const y1 = stageHeights[stage] ?? eave;
      const more = buildFacade(
        {
          rings: [stages.rings[stage] as Vec2[]],
          base: wallBase,
          from: stageHeights[stage - 1] as number,
          topAt: () => y1,
          floorHeight: recipe.floorHeight,
          groundFloorHeight: recipe.groundFloorHeight,
          floorCount: recipe.floors,
          bayWidth: recipe.bayWidth,
          cornerMargin: recipe.cornerMargin,
          salt: aspectSeed(recipe.seed, 'facade'),
          relief: keepBands,
          ...(input.simplified === true
            ? { maxWindowColumns: 3, maxWindowRows: 3, windowStrips: true }
            : {}),
          ...(keepWindows && recipe.facade.windows !== undefined
            ? { windows: recipe.facade.windows }
            : {}),
          ...(keepBands && recipe.facade.bands !== undefined ? { bands: recipe.facade.bands } : {}),
          window: {
            slot: 'window',
            ref: recipe.parts.window.ref,
            color: recipe.parts.window.color,
          },
          trim: surfaces.trim,
          // The stages above a setback carry on the style's ornament, but not its other details:
          // those belong to the street.
          ...(keepBands && recipe.facade.details?.ornament !== undefined
            ? {
                details: { ornament: recipe.facade.details.ornament },
                roof: surfaces.roof,
                wall: wallSurface,
                ...(recipe.facade.paint !== undefined ? { paint: recipe.facade.paint } : {}),
                ...(recipe.roof.parapet ? { parapet: recipe.roof.parapet.height } : {}),
              }
            : {}),
        },
        out,
      );
      facade = facade ?? { windows: 0, storefronts: 0, bands: 0 };
      facade.windows += more.windows;
      facade.bands += more.bands;
    }
  }
  const signs: SignPlacement[] | undefined = input.namedSigns === true ? [] : undefined;
  const props: PropPlacement[] =
    input.tier <= 1 && input.request.storefronts !== undefined
      ? buildStorefronts(
          input.request.storefronts,
          outline,
          wallBase,
          topFn,
          closed,
          input.simplified === true,
          out,
          site !== undefined,
          signs,
          signage !== undefined
            ? {
                signage,
                groundFloorHeight: recipe.groundFloorHeight,
                floorHeight: recipe.floorHeight,
                floors: recipe.floors,
              }
            : undefined,
          shopTop,
        )
      : [];
  // A deck is too small and too high for what stands on a flat roof or lines its edge.
  const visible = (input.simplified === true ? [] : visibleProps(recipe, input.tier)).filter(
    (prop) => deck === undefined || (prop.anchor !== 'roof-flat' && prop.anchor !== 'roof-edge'),
  );
  if (signs !== undefined && signage !== undefined && input.tier <= 1)
    signs.push(
      ...buildingSigns(input.request, outline, signs, signWall, {
        base: wallBase,
        topAt: topFn,
        groundFloorHeight: recipe.groundFloorHeight,
        // A flat roof bare of anything along its edge carries a sign over the frontage.
        roof:
          signage.roof === true &&
          record.roof === 'flat' &&
          deck === undefined &&
          !visible.some((prop) => prop.anchor === 'roof-edge')
            ? { parapet: recipe.roof.parapet?.height ?? 0 }
            : undefined,
      }),
    );
  if (visible.length > 0) {
    placeProps(
      visible,
      {
        outline,
        holes,
        ...(roofRing !== outline ? { roof: roofRing } : {}),
        ...(top !== undefined ? { keepOut: top.keepOut } : {}),
        eave,
        parapetHeight:
          record.roof === 'flat' && recipe.roof.parapet !== undefined && input.tier < 2
            ? recipe.roof.parapet.height
            : 0,
        ridges,
        frameYaw: -dmath.atan2(analysis.frame.s, analysis.frame.c),
        salt: aspectSeed(recipe.seed, 'props'),
        ground: (x, z) => ground.sampleHeight(x, z),
        clear: [
          ...entranceClearance(
            outline,
            site?.openings,
            recipe.facade.details?.entrance?.width,
            closed,
            wallBase + recipe.groundFloorHeight,
          ),
          ...(site?.stoop
            ? [{ edge: site.stoop.edge, start: site.stoop.start, end: site.stoop.end }]
            : []),
          // A party wall's far side is the neighbour's floor, a seam's the rest of this building.
          ...[...(closed ?? [])].map((edge) => ({
            edge,
            start: Number.NEGATIVE_INFINITY,
            end: Number.POSITIVE_INFINITY,
          })),
        ],
        ...(input.groundBlocked !== undefined ? { blocked: input.groundBlocked } : {}),
      },
      props,
    );
  }
  if (recipe.minHeight > 0) {
    out.addCap(
      'wall',
      wallPart.ref,
      outline,
      holes,
      () => wallBase,
      [0, -1, 0],
      (p) => [p[0], p[1]],
      wallPart.color,
    );
  }
  if (foundationSkirt) {
    for (const ring of [outline, ...holes]) {
      buildFoundationSkirt(
        ring,
        ground,
        base,
        foundationDepth,
        SKIRT_SPACING,
        {
          slot: 'foundation',
          ref: recipe.parts.foundation.ref,
          color: recipe.parts.foundation.color,
        },
        out,
      );
    }
  }
  return {
    analysis,
    recipe,
    record,
    props,
    ...(garage
      ? {}
      : {
          solids: buildingSolids(
            outline,
            foundationSkirt ? Math.min(base, groundFit(outline, ground).minGround) : wallBottom,
            podiumTop ?? (typeof topAt === 'number' ? topAt : Math.min(...outline.map(topAt))),
            site?.openings ?? [],
            holes.length > 0,
            stages === undefined
              ? []
              : stages.rings.slice(1).map((ring, stage) => ({
                  ring,
                  bottom: stageHeights[stage] as number,
                  top: stageHeights[stage + 1] ?? eave,
                })),
          ),
        }),
    ...(signs !== undefined && signs.length > 0 ? { signs } : {}),
    ...(facade !== undefined ? { facade } : {}),
  };
}

/** The outline from the foot of its walls to its eaves or first setback, then each stage above. */
function buildingSolids(
  ring: readonly Vec2[],
  bottom: number,
  top: number,
  openings: readonly BuildingOpening[],
  courtyard: boolean,
  stages: readonly { ring: readonly Vec2[]; bottom: number; top: number }[],
): BuildingSolid[] {
  return [
    { ring, bottom, top, clear: clearHeight(openings, bottom), courtyard },
    ...stages.map((stage) => ({ ...stage, clear: stage.bottom })),
  ];
}

/**
 * Outer-ring stretches that ground props keep clear: the interior's ground-floor doors, or else
 * the facade's fallback entrance, centred on the longest wall that is not a cut seam.
 */
function entranceClearance(
  outline: readonly Vec2[],
  openings: readonly BuildingOpening[] | undefined,
  entranceWidth: number | undefined,
  seams: ReadonlySet<number> | undefined,
  groundTop: number,
): { edge: number; start: number; end: number }[] {
  const doors = (openings ?? []).filter(
    (opening) => opening.kind === 'door' && opening.bottom < groundTop,
  );
  if (doors.length > 0) return doors.map(({ edge, start, end }) => ({ edge, start, end }));
  if (entranceWidth === undefined) return [];
  let longest: { edge: number; length: number } | undefined;
  for (let edge = 0; edge < outline.length; edge++) {
    if (seams?.has(edge)) continue;
    const a = outline[edge] as Vec2;
    const b = outline[(edge + 1) % outline.length] as Vec2;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (longest === undefined || length > longest.length) longest = { edge, length };
  }
  return longest === undefined
    ? []
    : [
        {
          edge: longest.edge,
          start: (longest.length - entranceWidth) / 2,
          end: (longest.length + entranceWidth) / 2,
        },
      ];
}
