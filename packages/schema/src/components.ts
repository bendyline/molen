import { z } from 'zod';
import { actuatorInputsSchema, actuatorPositionsSchema, actuatorSpecsSchema } from './actuators';
import {
  AIRCRAFT_LIGHT_ACTUATORS,
  AIRCRAFT_LIGHT_DEFAULTS,
  aircraftCabinLightsSchema,
  aircraftLightsSchema,
} from './aircraft-lights';
import { audioEnvironmentSchema, audioSourceSchema, audioZoneSchema } from './audio';
import { boatInputSchema, boatSpecSchema, boatStateSchema, waterSettingsSchema } from './boats';
import { ENVIRONMENT_PRESET_NAMES, type EnvironmentPresetName } from './environment-presets';
import { glassSchema, glassStateSchema } from './glass';
import type { ValidationIssue } from './issues';
import type { JsonObject, JsonValue } from './json';
import { liverySchema } from './livery';
import { type ModelSignalSpec, modelSignalSpecSchema, modelSignalsSchema } from './model-signals';
import {
  controllerSchema,
  cuesSchema,
  moverSchema,
  pathSchema,
  rulesSchema,
  triggerSchema,
  varsSchema,
} from './play';
import { unsafePatterns } from './regex-safety';
import { skySchema } from './sky';
import { vehicleInteriorSchema } from './vehicle-interior';
import { weatherSchema } from './weather';
import { nearestWithDistance, zodErrorToIssues } from './zod-issues';

// Component registry (docs/01-architecture.md §2: "schema defines component schemas").
//
// validateByKind() runs this as a POST-PARSE pass over every component map in a scene/prefab/
// keyframe/delta — it is NOT a Zod refinement, so the emitted JSON Schema (and the Ajv side of
// the cross-validation tripwire) is unaffected. Two agent-facing wins come from it:
//   1. unknown component names that are near-typos of a known component → did-you-mean
//      (the marquee error from docs/07 §2.2). Genuinely novel names are allowed (docs/03 permits
//      invented components for your own systems/scripts).
//   2. known components with the wrong field shape → pinpoint errors with example hints
//      (e.g. transform.position → "did you mean pos?").
//
// CONVENTIONS encoded in the field descriptions below (and in every emitted JSON Schema):
//   - Coordinate system: Y-up, right-handed; distances in meters.
//   - Time: ticks at the scene tickRate (dt = 1/tickRate seconds); rates are per second.
//   - Quaternions are [x, y, z, w]; identity is [0, 0, 0, 1].
//   - Colors are "#rrggbb" strings.
//   - `collider.halfExtents` is [x, z] (2.5D kinematics act in the XZ plane).
//   - `moveIntent.dir` is [x, z]: +x east, +z south (screen-down in top-down views).
//   - `layer`/`mask` are bitmasks: a collides with b when (a.mask & b.layer) or (b.mask & a.layer).
//   - `renderable.primitive.size` is [x, y, z].
//   - `environment.sun.direction` points FROM the origin TOWARD the sun (the light sits at that
//     offset and shines back at the origin).

export interface ComponentMeta {
  /** One-line human/agent description. */
  description: string;
  /** At least one valid example of the component's data; feeds hints and docs. */
  examples: JsonValue[];
  /** Owning layer, for docs grouping. */
  owner?: string;
  docsRef?: string;
}

export interface ComponentEntry {
  name: string;
  zod: z.ZodType;
  meta: ComponentMeta;
}

export interface ComponentSummary {
  name: string;
  description: string;
  owner?: string;
}

export type ComponentRegistry = ReadonlyMap<string, ComponentEntry>;
const components = new Map<string, ComponentEntry>();

/** Create an isolated vocabulary. Validation never installs declarations in another context. */
export function createComponentRegistry(
  decls: Record<string, DeclaredComponent> = {},
  opts?: { base?: ComponentRegistry; owner?: string },
): { registry: ComponentRegistry; issues: ValidationIssue[] } {
  const registry = new Map(opts?.base ?? components);
  const issues = registerDeclaredComponents(decls, { registry, owner: opts?.owner });
  return { registry, issues };
}

export interface RegisterComponentOptions {
  /** Replace an existing registration instead of throwing on a duplicate name. */
  override?: boolean;
}

/**
 * Register a component schema. Capability packages and content may register their own component
 * names so validation knows about them; core components are registered below. Duplicate names
 * throw (two packages silently fighting over one name is a determinism hazard) unless
 * `{ override: true }` is passed.
 */
export function registerComponent(
  name: string,
  zod: z.ZodType,
  meta: ComponentMeta,
  opts?: RegisterComponentOptions,
): void {
  if (name.length === 0) throw new Error('component name must be non-empty');
  if (components.has(name) && opts?.override !== true) {
    throw new Error(
      `component "${name}" is already registered (pass { override: true } to replace)`,
    );
  }
  components.set(name, { name, zod, meta });
}

/**
 * Remove a registration (tests, and re-loading a project with a changed vocabulary). Core
 * components are not removable: `unregisterComponent('transform')` would leave every later
 * validation in a long-lived process (an MCP server, the dev server) unable to check the one
 * component every entity has, and nothing would report it.
 */
export function unregisterComponent(name: string): boolean {
  if (CORE_COMPONENTS.has(name)) {
    throw new Error(`component "${name}" is a core component and cannot be unregistered`);
  }
  return components.delete(name);
}

export function getComponent(
  name: string,
  registry: ComponentRegistry = components,
): ComponentEntry | undefined {
  return registry.get(name);
}

/** The shape of a project/scene-declared custom component (molen/project@1, molen/scene@3). */
export interface DeclaredComponent {
  description: string;
  examples: JsonValue[];
  /** JSON Schema for the data; omitted = any object. */
  schema?: JsonObject;
}

/**
 * Register a declared custom-component vocabulary so every consumer (validation, spawn checks,
 * `molen components`, docs) knows the names. A declaration WITH a schema is shape-checked like a
 * core component; without one it accepts any object. Re-declaring overrides (a project reload
 * is the normal case). Returns blocking issues for reserved names or unsupported schemas.
 *
 * `registry` is REQUIRED and is never the process-global vocabulary: one document's declarations
 * must not leak into every later validation in a long-lived process (an MCP server validates
 * documents from unrelated projects back to back). `createComponentRegistry` is the normal entry
 * point; call this directly only to add declarations to a registry you already own.
 */
export function registerDeclaredComponents(
  decls: Record<string, DeclaredComponent>,
  opts: { registry: Map<string, ComponentEntry>; owner?: string; pointer?: string },
): ValidationIssue[] {
  const notices: ValidationIssue[] = [];
  const registry = opts.registry;
  for (const [name, decl] of Object.entries(decls)) {
    const existing = registry.get(name);
    if (
      existing !== undefined &&
      !['scene', 'project', 'declared'].includes(existing.meta.owner ?? '')
    ) {
      notices.push({
        path: `${opts.pointer ?? '/components'}/${escapePointer(name)}`,
        code: 'reserved_component',
        message: `component "${name}" is owned by ${existing.meta.owner ?? 'a registered package'} and cannot be redeclared`,
      });
      continue;
    }
    // A declaration without a schema is "any object" by definition: loose is the contract here,
    // not an accident (with a schema, the declared JSON Schema decides).
    let zod: z.ZodType = z.looseObject({});
    if (decl.schema !== undefined) {
      // A declared schema's `pattern` becomes a RegExp run over authored data; the same
      // catastrophic-backtracking hazard as a command payload pattern (see regex-safety.ts).
      const unsafe = unsafePatterns(
        decl.schema as JsonValue,
        `${opts.pointer ?? '/components'}/${escapePointer(name)}/schema`,
      );
      const risky = unsafe[0];
      if (risky !== undefined) {
        notices.push({
          path: risky.pointer,
          code: 'component_schema_unsafe_pattern',
          message: `component "${name}" declares a pattern that ${risky.reason}`,
          received: JSON.stringify(risky.pattern),
          hint: 'flatten the repetition (one quantifier per group), or drop the pattern',
          docsRef: 'schemas/components.md',
        });
        continue;
      }
      try {
        zod = z.fromJSONSchema(decl.schema as Parameters<typeof z.fromJSONSchema>[0]);
      } catch (error) {
        notices.push({
          path: `${opts.pointer ?? '/components'}/${escapePointer(name)}/schema`,
          code: 'component_schema_unsupported',
          message: `component "${name}" schema could not be compiled (${error instanceof Error ? error.message : String(error)})`,
          hint: 'use the JSON Schema subset: type object/array/number/integer/string/boolean, properties, required, additionalProperties, items, enum, const, min*/max*',
          docsRef: 'schemas/components.md',
        });
        continue;
      }
    }
    registry.set(name, {
      name,
      zod,
      meta: {
        description: decl.description,
        examples: decl.examples,
        owner: opts.owner ?? 'declared',
      },
    });
  }
  return notices;
}

export function listComponents(registry: ComponentRegistry = components): ComponentSummary[] {
  return [...registry.values()]
    .map((c) => ({ name: c.name, description: c.meta.description, owner: c.meta.owner }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function componentNames(registry: ComponentRegistry = components): string[] {
  return [...registry.keys()].sort();
}

export interface ComponentValidateOptions {
  registry?: ComponentRegistry;
  /** When true, unknown component names are never flagged (not even near-typos). */
  allowUnknownComponents?: boolean;
  /**
   * The data is a partial layer (entity `overrides`, or `components` stacked on a prefab/type
   * base): keep the unknown-name did-you-mean but skip shape validation — only the RESOLVED
   * component map can be checked for completeness.
   */
  partial?: boolean;
}

function escapePointer(seg: string): string {
  return seg.replaceAll('~', '~0').replaceAll('/', '~1');
}

function shortExample(value: JsonValue | undefined): string | undefined {
  if (value === undefined) return undefined;
  const s = JSON.stringify(value);
  return s !== undefined && s.length <= 80 ? s : undefined;
}

/**
 * Validate one component's data, returning prefixed ValidationIssues. `basePointer` is the JSON
 * Pointer to the component itself (e.g. "/entities/0/components/transform").
 */
export function componentIssues(
  name: string,
  data: unknown,
  basePointer: string,
  opts?: ComponentValidateOptions,
): ValidationIssue[] {
  const registry = opts?.registry ?? components;
  const entry = registry.get(name);
  if (entry === undefined) {
    if (opts?.allowUnknownComponents === true) return [];
    const near = nearestWithDistance(name, componentNames(registry));
    // Genuinely novel component names are allowed (custom vocabulary for your own scripts).
    if (near === undefined) return [];
    // A strong near-miss (case-only, or a single edit that is not a plural) is a typo: error.
    // Anything else close-ish ("team" vs "tag") is a custom component that happens to be near
    // a core name: accept it with an advisory notice that a declaration would silence.
    const lower = name.toLowerCase();
    const candidate = near.candidate.toLowerCase();
    const strong = lower === candidate || (near.distance <= 1 && lower !== `${candidate}s`);
    if (strong) {
      return [
        {
          path: basePointer,
          code: 'unknown_component',
          message: `unknown component "${name}"`,
          expected: `one of: ${componentNames(registry).join(', ')}`,
          hint: `did you mean "${near.candidate}"? (or declare "${name}" under "components" if it is intentional)`,
          docsRef: 'schemas/components.md',
        },
      ];
    }
    return [
      {
        path: basePointer,
        code: 'undeclared_component',
        message: `"${name}" is not a known component; accepted as a custom component`,
        hint: `declare "${name}" under "components" (description + examples) to document it and silence this notice — or did you mean "${near.candidate}"?`,
        docsRef: 'schemas/components.md',
        severity: 'notice',
      },
    ];
  }
  if (opts?.partial === true) return []; // known name, partial layer — shape checked post-merge
  const result = entry.zod.safeParse(data);
  if (result.success) return [];
  const issues = zodErrorToIssues(result.error, data, entry.zod);
  const example = shortExample(entry.meta.examples[0]);
  let hintApplied = false;
  return issues.map((issue) => {
    const out: ValidationIssue = {
      ...issue,
      path: basePointer + issue.path,
      docsRef: issue.docsRef ?? entry.meta.docsRef ?? 'schemas/components.md',
    };
    if (out.hint === undefined && !hintApplied && example !== undefined) {
      out.hint = `e.g. "${name}": ${example}`;
      hintApplied = true;
    }
    return out;
  });
}

/** Renderable kinds that need no `ref` (their geometry comes from another component). */
const RENDERABLE_DEFAULT_REFS: Readonly<Record<string, string>> = { figure: 'procedural' };

/**
 * Checks on a renderable that its flat schema cannot express: a `ref` is required unless the
 * kind names a default, and a `plane` sized like a floor gets a hint (a plane stands upright).
 */
function renderableIssues(
  componentMap: Record<string, unknown>,
  basePointer: string,
  opts?: ComponentValidateOptions,
): ValidationIssue[] {
  const r = componentMap.renderable as
    | { kind?: unknown; ref?: unknown; primitive?: { size?: unknown } }
    | undefined;
  if (r === undefined || r === null || typeof r !== 'object' || typeof r.kind !== 'string') {
    return [];
  }
  if ((opts?.registry ?? components).get('renderable') === undefined) return [];
  const out: ValidationIssue[] = [];
  const pointer = `${basePointer}/renderable`;
  if (r.ref === undefined && RENDERABLE_DEFAULT_REFS[r.kind] === undefined) {
    out.push({
      path: `${pointer}/ref`,
      code: 'missing_ref',
      message: `renderable kind "${r.kind}" needs a ref`,
      expected: r.kind === 'primitive' ? 'box, sphere, plane or cylinder' : 'a project asset id',
      hint: r.kind === 'primitive' ? 'e.g. "ref": "box"' : undefined,
      docsRef: 'schemas/components.md',
    });
  }
  const rot = (componentMap.transform as { rot?: unknown } | undefined)?.rot;
  const size = r.primitive?.size;
  if (
    r.kind === 'primitive' &&
    r.ref === 'plane' &&
    rot === undefined &&
    Array.isArray(size) &&
    size.length === 3 &&
    typeof size[1] === 'number' &&
    typeof size[2] === 'number' &&
    size[1] <= 0.5 &&
    size[2] > 1
  ) {
    out.push({
      path: `${pointer}/primitive/size`,
      code: 'plane_upright',
      message:
        'this plane is sized like a floor, but a plane is drawn standing upright (x by z in the XY plane)',
      hint: `for a floor use a thin box: "ref": "box", "primitive": { "size": [${size[0]}, 0.1, ${size[2]}] }`,
      docsRef: 'schemas/components.md',
      severity: 'notice',
    });
  }
  return out;
}

/** Walk a component map and collect issues for each entry. */
export function componentMapIssues(
  componentMap: Record<string, unknown> | undefined,
  basePointer: string,
  opts?: ComponentValidateOptions,
): ValidationIssue[] {
  if (componentMap === undefined || componentMap === null) return [];
  const out: ValidationIssue[] = [];
  for (const [name, data] of Object.entries(componentMap)) {
    out.push(...componentIssues(name, data, `${basePointer}/${escapePointer(name)}`, opts));
  }
  if (opts?.partial !== true) out.push(...renderableIssues(componentMap, basePointer, opts));
  if (opts?.partial !== true && componentMap.collider3d !== undefined) {
    const scale = (componentMap.transform as { scale?: unknown } | undefined)?.scale;
    if (
      scale !== undefined &&
      (!Array.isArray(scale) ||
        scale.length !== 3 ||
        !scale.every((v) => typeof v === 'number' && Number.isFinite(v) && v > 0) ||
        scale[0] !== scale[1] ||
        scale[0] !== scale[2])
    ) {
      out.push({
        path: `${basePointer}/transform/scale`,
        code: 'unsupported_physics_scale',
        message: 'collider3d requires positive uniform transform.scale',
        hint: 'bake nonuniform or mirrored scale into collision geometry',
      });
    }
  }
  return out;
}

// --- core component schemas (the engine-provided vocabulary) ---
//
// Every field carries a `.describe()` so the emitted JSON Schema (molen component <name>,
// get_component, docs-src/schemas/components.md) documents units and axis conventions; JSDoc
// alone is compiled away. See the CONVENTIONS block at the top of this file.

const num = z.number();
const vec3 = z.array(num).length(3);
const quat = z.array(num).length(4);
const jsonValueLoose = z.json();

const makeTransformSchema = (frame: string) =>
  z.strictObject({
    pos: vec3.describe(`${frame} position [x, y, z] in meters (Y-up).`),
    rot: quat
      .describe(`${frame} orientation quaternion [x, y, z, w]; defaults to identity [0, 0, 0, 1].`)
      .optional(),
    scale: vec3.describe('Per-axis scale factors [x, y, z]; defaults to [1, 1, 1].').optional(),
    /** Client interpolation hint: skip lerp for this update. */
    teleport: z
      .boolean()
      .describe(
        'Client interpolation hint: when true the client snaps to this update instead of lerping from the previous tick.',
      )
      .optional(),
  });
const transformSchema = makeTransformSchema('World');
const localTransformSchema = makeTransformSchema('Parent-relative');

// STRICTNESS: every ENGINE-OWNED component is a strictObject, so an unknown key is reported
// with the did-you-mean machinery above ("materialref" → materialRef) instead of being dropped
// in silence while the entity renders with a default. AGENTS.md promises that error; it has to
// hold for `renderable.materialRef` and `collider.isStatic`, not just `transform.rotation`.
// Loose (extra keys kept) is reserved for the two shapes whose whole point is content-owned
// extra data — `health` and `tag`, flagged where they are defined — plus a scene/project
// component DECLARED without a schema, which is "any object" by definition.
export interface RenderableKindMeta {
  /** What the kind renders (e.g. "an imported project asset"); shown in the `kind` field docs. */
  description: string;
  /** Owning layer (the capability's client half), for docs grouping. */
  owner?: string;
  /**
   * Extra `renderable` fields this kind reads, e.g. figures' `lod`. `renderable` is strict, so a
   * capability that reads a field nobody declared would have its own documents rejected as typos.
   * Declare it here and it joins the schema, the emitted JSON Schema and the docs. Each field is
   * made optional (one flat renderable shape serves every kind) and may not shadow a core field.
   */
  fields?: Record<string, z.ZodType>;
}

// The renderable `kind` vocabulary: core kinds here, capability client halves add theirs with
// registerRenderableKind (which re-registers `renderable` so validation, the emitted JSON Schema,
// and docs enumerate every kind).
const renderableKinds = new Map<string, RenderableKindMeta>([
  ['primitive', { description: 'built-in geometry named by ref', owner: 'client' }],
  ['gltf', { description: 'an imported project asset', owner: 'client' }],
]);

const renderableKindDescription = (): string =>
  `Render source: ${[...renderableKinds]
    .map(([kind, meta]) => `'${kind}' (${meta.description})`)
    .join(', ')}.`;

const renderableFields = {
  /** Primitive name (box/sphere/plane/cylinder), or a project asset id / URL-ish path for gltf. */
  ref: z
    .string()
    .min(1)
    .describe(
      "Primitive name (box, sphere, plane, cylinder) or, for gltf, the project asset id. Optional for kinds that name a default (figure: 'procedural').",
    )
    .optional(),
  materialRef: z
    .string()
    .describe(
      "Material reference, e.g. 'palette:#rrggbb' or a project material doc id; overrides the asset's own materials.",
    )
    .optional(),
  primitive: z
    .strictObject({
      size: vec3
        .describe(
          'Primitive extents [x, y, z] in meters: box = full extents; sphere = x is the diameter; cylinder = x diameter, y height; plane = x wide by z tall, drawn standing upright in the XY plane facing +z (rotate it, or use a thin box, for a floor). Default [1, 1, 1].',
        )
        .optional(),
    })
    .describe('Primitive geometry parameters (kind = primitive).')
    .optional(),
  /** gltf: named sub-node to instance (default: the whole scene). */
  node: z
    .string()
    .min(1)
    .describe('gltf: named sub-node of the asset to instance (default: the whole scene).')
    .optional(),
  visible: z.boolean().describe('Whether the object is drawn; default true.').optional(),
  shadows: z
    .strictObject({
      cast: z.boolean().describe('Whether this object casts shadows onto others.').optional(),
      receive: z.boolean().describe('Whether this object receives shadows from others.').optional(),
    })
    .describe('Shadow participation flags.')
    .optional(),
  /** gltf clip playback: client-owned; clip time derives deterministically from startTick. */
  animation: z
    .strictObject({
      clip: z.string().min(1).describe('Name of the glTF animation clip to play.'),
      speed: num.describe('Playback rate multiplier (1 = authored speed).').optional(),
      loop: z
        .enum(['repeat', 'once', 'pingpong'])
        .describe('Loop mode: repeat, once (hold the last frame), or pingpong.')
        .optional(),
      paused: z
        .boolean()
        .describe('Freeze playback at pausedAtTick (default startTick).')
        .optional(),
      pausedAtTick: z
        .int()
        .nonnegative()
        .describe(
          'Simulation tick to hold while paused; serialize this when pausing so live and captured poses agree.',
        )
        .optional(),
      startTick: z
        .int()
        .nonnegative()
        .describe(
          'Tick the clip started at; clip time = (tick - startTick) / tickRate * speed seconds (default 0).',
        )
        .optional(),
    })
    .describe(
      'gltf clip playback (client-owned); clip time derives deterministically from startTick.',
    )
    .optional(),
};

/** The extra fields capability kinds declared, all optional (see RenderableKindMeta.fields). */
const registeredRenderableFields = (): Record<string, z.ZodType> => {
  const extra: Record<string, z.ZodType> = {};
  for (const meta of renderableKinds.values()) {
    for (const [field, zod] of Object.entries(meta.fields ?? {})) extra[field] = zod.optional();
  }
  return extra;
};

const buildRenderableSchema = () =>
  z.strictObject({
    kind: z
      .enum([...renderableKinds.keys()] as [string, ...string[]])
      .describe(renderableKindDescription()),
    ...renderableFields,
    ...registeredRenderableFields(),
  });

const colorHex = z.string().regex(/^#[0-9a-fA-F]{6}$/, { error: 'must be "#rrggbb"' });

const lightSchema = z.strictObject({
  type: z
    .enum(['directional', 'point', 'spot'])
    .describe(
      'Light type: directional (parallel rays), point (omnidirectional), or spot (cone). Directional/spot lights aim at the world origin by default.',
    ),
  color: colorHex.describe("Light color as '#rrggbb'.").optional(),
  intensity: num
    .nonnegative()
    .describe('Light intensity (three.js units; a unitless multiplier).')
    .optional(),
  /** point/spot falloff distance. */
  range: num
    .positive()
    .describe('point/spot falloff distance in meters (absent = unlimited).')
    .optional(),
  /** spot cone angle in degrees. */
  angleDeg: num
    .positive()
    .describe('spot cone half-angle in degrees, measured from the aim direction (default 45).')
    .optional(),
  /** spot soft-edge fraction 0..1. */
  penumbra: num
    .min(0)
    .max(1)
    .describe('spot soft-edge fraction 0..1 of the cone (default 0 = hard edge).')
    .optional(),
  castShadow: z.boolean().describe('Whether this light casts shadows.').optional(),
});

const environmentSchema = z.strictObject({
  preset: z
    .enum(ENVIRONMENT_PRESET_NAMES as [EnvironmentPresetName, ...EnvironmentPresetName[]])
    .describe(
      'Time-of-day lighting: morning, noon, evening, night or overcast. Fills ambient, sun, background and exposure so the frame is readable; fields set here still win.',
    )
    .optional(),
  sky: skySchema
    .optional()
    .describe(
      'Clear sky with sun, moon, stars and automatic lighting. Earth mode uses an explicit UTC epoch and observer; custom mode accepts authored body directions. See guide/sky.md.',
    ),
  ambient: z
    .strictObject({
      sky: colorHex.describe("Sky-side (from above) ambient color '#rrggbb'.").optional(),
      ground: colorHex.describe("Ground-side (from below) ambient color '#rrggbb'.").optional(),
      intensity: num
        .nonnegative()
        .describe('Ambient intensity (unitless multiplier; default 1.1).')
        .optional(),
    })
    .describe('Hemisphere ambient light.')
    .optional(),
  sun: z
    .strictObject({
      direction: vec3
        .describe(
          'Vector [x, y, z] pointing FROM the world origin TOWARD the sun: the directional light is placed at this offset and shines back toward the origin, so y > 0 puts the sun above the horizon (Y-up). Default [5, 10, 7].',
        )
        .optional(),
      color: colorHex.describe("Sun light color '#rrggbb'.").optional(),
      intensity: num
        .nonnegative()
        .describe('Sun intensity (unitless multiplier; default 1.4).')
        .optional(),
      castShadow: z
        .boolean()
        .describe("Whether the sun casts shadows (also requires shadows != 'off').")
        .optional(),
    })
    .describe('Directional sun light.')
    .optional(),
  /** Background clear color. */
  background: colorHex.describe("Background clear color '#rrggbb'.").optional(),
  fog: z
    .strictObject({
      color: colorHex.describe("Fog color '#rrggbb'."),
      near: num
        .nonnegative()
        .describe('Distance from the camera in meters at which fog starts.')
        .optional(),
      far: num
        .positive()
        .describe('Distance from the camera in meters at which fog is fully opaque.')
        .optional(),
    })
    .describe('Linear distance fog.')
    .optional(),
  toneMapping: z
    .enum(['none', 'aces', 'agx', 'neutral'])
    .describe(
      'Tone-mapping operator: none, aces, agx, or neutral (Khronos PBR Neutral: keeps authored base colors and saturation below the highlights).',
    )
    .optional(),
  exposure: num.positive().describe('Tone-mapping exposure multiplier (1 = neutral).').optional(),
  shadows: z
    .enum(['off', 'low', 'medium', 'high'])
    .describe('Shadow quality tier (shadow-map resolution); off disables all shadows.')
    .optional(),
});

registerComponent(
  'boostMode',
  z.strictObject({
    enabled: z.boolean().describe('Enable 4× travel speed for this traveller.'),
  }),
  {
    description:
      '4× travel assist for one traveller (the player), on their own entity: their movement and any vehicle they drive. Everyone else keeps normal speed; control response times stay normal.',
    owner: 'kernel',
    examples: [{ enabled: true }],
    docsRef: 'guide/boost-mode.md',
  },
);

registerComponent('weather', weatherSchema, {
  description:
    'Singleton physical atmosphere and visual weather: temperature, pressure, humidity, wind, independent cloud cover, precipitation and visibility. Readable by scripts and physics; see guide/weather.md.',
  examples: [
    {
      atmosphere: { temperatureK: 282.15, pressurePa: 100200, windVelocity: [7, 0, 3] },
      clouds: { coverage: 0.95 },
      precipitation: { kind: 'rain', intensity: 0.7 },
      visibility: 4500,
    },
  ],
});

registerComponent('audioSource', audioSourceSchema, {
  description:
    'Sound emitter on an entity: a sound-bank id, loop/autoplay, gain and pitch driven by signals (vehicleState.speed, listener.distance…), and one-shot triggers. Positional when the entity has a transform. Render-side only; see guide/audio.md.',
  owner: 'audio',
  docsRef: 'guide/audio.md',
  examples: [
    {
      sound: 'vehicle.engine.car',
      loop: true,
      spatial: { refDistance: 3, maxDistance: 120 },
      pitchFrom: {
        signal: 'vehicleState.speed',
        curve: [
          [0, 0.8],
          [30, 1.7],
        ],
      },
      gainFrom: {
        signal: 'vehicleInput.throttle',
        curve: [
          [0, 0.45],
          [1, 1],
        ],
      },
    },
  ],
});

registerComponent('audioZone', audioZoneSchema, {
  description:
    'Area ambience: a looping sound that fades in as the listener enters a sphere or box around the entity (a waterfall, a machine room, a market).',
  owner: 'audio',
  docsRef: 'guide/audio.md',
  examples: [{ sound: 'ambience.water.stream', shape: { kind: 'sphere', radius: 12 }, fade: 8 }],
});

registerComponent('audioEnvironment', audioEnvironmentSchema, {
  description:
    'Singleton soundscape rules: bus gains, ambience layers gated on weather/sky/listener signals, music playlist, event → sound mappings and listener footsteps.',
  owner: 'audio',
  docsRef: 'guide/audio.md',
  examples: [
    {
      buses: { music: 0.5 },
      ambience: [
        {
          sound: 'ambience.rain.medium',
          when: { 'weather.precipitation.kind': 'rain' },
          gainFrom: {
            signal: 'weather.precipitation.intensity',
            curve: [
              [0, 0],
              [1, 1],
            ],
          },
        },
        { sound: 'ambience.birds.day', when: { 'sky.daylight': { min: 0.3 } }, fadeS: 4 },
      ],
      music: { playlist: ['music.ambient.dawn'], mode: 'sequence' },
      events: { crash: { sound: 'impact.metal.heavy' } },
      footsteps: { sound: 'footstep.grass', strideM: 0.75 },
    },
  ],
});

const collisionMask = z.number().int().min(0).max(0xffffffff);
const layerField = collisionMask.describe(
  'Bitmask of collision layers this collider belongs to; a collides with b when (a.mask & b.layer) or (b.mask & a.layer) is non-zero.',
);
const maskField = collisionMask.describe(
  'Bitmask of layers this collider collides with (see layer for the rule).',
);
const isStaticField = z
  .boolean()
  .describe('Static colliders never move and are never pushed by other bodies.')
  .optional();
const colliderSchema = z.discriminatedUnion('shape', [
  z.strictObject({
    shape: z.literal('circle').describe('Circle collider in the XZ plane.'),
    radius: num.positive().describe('Circle radius in meters (default 0.5).').optional(),
    layer: layerField,
    mask: maskField,
    isStatic: isStaticField,
  }),
  z.strictObject({
    shape: z.literal('aabb').describe('Axis-aligned box collider in the XZ plane.'),
    halfExtents: z
      .array(num.positive())
      .length(2)
      .describe(
        'Half-extents [x, z] in meters of the box in the XZ plane (2.5D; default [0.5, 0.5]).',
      )
      .optional(),
    layer: layerField,
    mask: maskField,
    isStatic: isStaticField,
  }),
]);

const kinematicBodySchema = z.strictObject({
  vel: vec3.describe(
    'Velocity [x, y, z] in meters per second, integrated each tick (dt = 1/tickRate).',
  ),
  slide: z
    .boolean()
    .describe('When true, blocked motion slides along the contact surface instead of stopping.'),
});

const characterSchema = z.strictObject({
  speed: num.describe('Planar move speed in meters per second.'),
  jumpSpeed: num.describe(
    'Initial upward velocity in meters per second applied when jumping from the ground.',
  ),
  gravity: num.describe(
    'Downward acceleration in meters per second squared applied to vy each tick.',
  ),
  vy: num.describe('Current vertical velocity in meters per second (kernel-owned).'),
  grounded: z
    .boolean()
    .describe('True when the character stood on the ground as of the last tick (kernel-owned).'),
});

const moveIntentSchema = z.strictObject({
  dir: z
    .array(num)
    .length(2)
    .describe(
      'Desired planar move direction [x, z]: +x east, +z south (screen-down in top-down views); magnitudes above 1 are normalized.',
    ),
  jump: z.boolean().describe('Request a jump this tick (honored only while grounded).'),
});

const lifetimeSchema = z.strictObject({
  ticksLeft: num.describe('Ticks remaining before the entity is despawned; decremented each tick.'),
});
// health and tag stay LOOSE on purpose: they are content-owned shapes, not engine contracts.
// The engine reads only `hp` / `name`; a game routinely carries its own fields alongside them
// (armor, faction, spawnGroup) and no engine system can know what those should be.
const healthSchema = z.looseObject({ hp: num.describe('Hit points.') });
const tagSchema = z.looseObject({
  name: z.string().min(1).describe("Tag name used for selecting/grouping entities, e.g. 'enemy'."),
});

registerComponent('transform', transformSchema, {
  description: 'World position + orientation. pos is required; rot defaults to identity.',
  owner: 'kernel',
  examples: [{ pos: [0, 1.5, -3], rot: [0, 0, 0, 1] }],
  docsRef: 'schemas/components.md',
});
function registerRenderableComponent(): void {
  registerComponent(
    'renderable',
    buildRenderableSchema(),
    {
      description:
        'Client render contract: a primitive, a gltf asset (by project asset id) with optional sub-node, material override, shadows, and clip playback, or a capability-registered kind.',
      owner: 'client',
      examples: [
        { kind: 'primitive', ref: 'box', materialRef: 'palette:#4363d8' },
        { kind: 'gltf', ref: 'crate', animation: { clip: 'spin', loop: 'repeat' } },
      ],
      docsRef: 'schemas/components.md',
    },
    { override: true },
  );
}
registerRenderableComponent();

registerComponent('livery', liverySchema, {
  description:
    'Reusable model paint slots, bound surface markings and selectable liveries. Visual only.',
  owner: 'client',
  docsRef: 'guide/liveries.md',
  examples: [
    {
      selected: 'red',
      slots: { body: { materials: ['body-paint'] } },
      variants: [
        {
          id: 'red',
          label: 'Red',
          provenance: { kind: 'original', note: 'Original paint.', references: [] },
          paints: { body: { color: '#b8463d' } },
        },
      ],
    },
  ],
});

registerComponent('model.signals', modelSignalsSchema, {
  description:
    'Bind same-entity simulation fields and named numeric expressions to GLB transforms and visibility. Supports calibration, cyclic needles and timed response. Visual only; no physics writes.',
  owner: 'client',
  examples: [
    {
      sources: { speed: { component: 'vehicleState', path: ['speed'] } },
      derived: { speedKmh: { op: 'multiply', args: ['speed', 3.6] } },
      bindings: [
        {
          node: 'speed-pointer',
          source: 'speedKmh',
          property: 'rotation',
          axis: 'z',
          keys: [
            [0, -2],
            [60, 0],
            [180, 2],
          ],
          responseSeconds: 0.2,
        },
      ],
    },
  ],
  docsRef: 'guide/vehicle-interiors.md',
});

/**
 * Register a renderable `kind` rendered by a capability client half (e.g. 'figure'). Idempotent
 * (re-registering updates the description) and additive: `renderable` is re-registered with the
 * widened `kind` enum — and with any `fields` the kind declares — so `molen validate`, the
 * emitted JSON Schema, and the docs all list it.
 */
export function registerRenderableKind(kind: string, meta: RenderableKindMeta): void {
  if (!/^[a-z][a-z0-9-]*$/.test(kind)) {
    throw new Error(`renderable kind "${kind}" must match /^[a-z][a-z0-9-]*$/`);
  }
  for (const field of Object.keys(meta.fields ?? {})) {
    if (field === 'kind' || field in renderableFields) {
      throw new Error(`renderable kind "${kind}" cannot redefine the core field "${field}"`);
    }
  }
  renderableKinds.set(kind, meta);
  registerRenderableComponent();
}

/** Every registered renderable kind, in registration order (core kinds first). */
export function listRenderableKinds(): { kind: string; description: string; owner?: string }[] {
  return [...renderableKinds].map(([kind, meta]) => ({
    kind,
    description: meta.description,
    ...(meta.owner !== undefined ? { owner: meta.owner } : {}),
  }));
}
registerComponent('light', lightSchema, {
  description: 'A light source at the entity transform (directional/point/spot).',
  owner: 'client',
  examples: [{ type: 'point', color: '#ffdca8', intensity: 2, range: 12 }],
  docsRef: 'schemas/components.md',
});
registerComponent('environment', environmentSchema, {
  description:
    'Singleton scene environment: optional Earth/custom sky, ambient/sun lighting, background, fog, tone mapping, shadow quality tier.',
  owner: 'client',
  examples: [
    {
      ambient: { sky: '#ffffff', ground: '#444455', intensity: 1.1 },
      sun: { direction: [5, 10, 7], intensity: 1.4, castShadow: true },
      shadows: 'medium',
    },
    {
      sky: {
        mode: 'earth',
        observer: { latitude: 47.6, longitude: -122.3 },
        time: { epochMs: 1718942400000, scale: 60 },
      },
      toneMapping: 'agx',
    },
  ],
  docsRef: 'schemas/components.md',
});
registerComponent('lifetime', lifetimeSchema, {
  description: 'Auto-despawn countdown in ticks.',
  owner: 'kernel',
  examples: [{ ticksLeft: 30 }],
  docsRef: 'schemas/components.md',
});
registerComponent('collider', colliderSchema, {
  description: '2.5D kinematic collider (circle or XZ AABB) with layer/mask bitmasks.',
  owner: 'kernel/kinematics',
  examples: [{ shape: 'circle', radius: 0.5, layer: 1, mask: 1 }],
  docsRef: 'schemas/components.md',
});
registerComponent('kinematicBody', kinematicBodySchema, {
  description: 'Velocity-driven body for the kinematic collision layer.',
  owner: 'kernel/kinematics',
  examples: [{ vel: [0, 0, 0], slide: true }],
  docsRef: 'schemas/components.md',
});
registerComponent('character', characterSchema, {
  description:
    'Kinematic character controller state (speed/jump/gravity + kernel-owned vy/grounded).',
  owner: 'kernel/character',
  examples: [{ speed: 6, jumpSpeed: 8, gravity: 20, vy: 0, grounded: true }],
  docsRef: 'schemas/components.md',
});
registerComponent('moveIntent', moveIntentSchema, {
  description: 'Desired planar move direction + jump flag, consumed by the character controller.',
  owner: 'kernel/character',
  examples: [{ dir: [1, 0], jump: false }],
  docsRef: 'schemas/components.md',
});
// --- 3D physics (consumed by @bendyline/molen-physics-rapier; same-platform determinism) ---

const shape3dSchema = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('ball').describe('Sphere.'),
    radius: num.positive().describe('Sphere radius in meters.'),
  }),
  z.strictObject({
    type: z.literal('cuboid').describe('Axis-aligned box (in the collider frame).'),
    hx: num.positive().describe('Half-extent along X in meters.'),
    hy: num.positive().describe('Half-extent along Y in meters.'),
    hz: num.positive().describe('Half-extent along Z in meters.'),
  }),
  z.strictObject({
    type: z.literal('capsule').describe('Capsule aligned with the Y axis.'),
    halfHeight: num
      .nonnegative()
      .describe('Half the length of the cylindrical section along Y in meters (caps excluded).'),
    radius: num.positive().describe('Capsule radius in meters.'),
  }),
  z.strictObject({
    type: z.literal('convexHull').describe('Convex hull of a point cloud.'),
    points: z
      .array(num)
      .min(12)
      .describe(
        'Flat [x, y, z, x, y, z, ...] point list in meters (at least 4 points); the shape is their convex hull.',
      ),
  }),
  z.strictObject({
    type: z.literal('trimesh').describe('Triangle mesh (static geometry).'),
    vertices: z.array(num).min(9).describe('Flat [x, y, z, ...] vertex positions in meters.'),
    indices: z
      .array(z.int().nonnegative())
      .min(3)
      .describe('Triangle vertex indices, three per triangle.'),
  }),
  z.strictObject({
    type: z.literal('asset').describe("Collision geometry from a project asset's sidecar."),
    assetId: z
      .string()
      .min(1)
      .describe('Project asset id whose sidecar collision geometry is used.'),
    collision: z
      .enum(['hull', 'trimesh'])
      .describe('Which sidecar geometry to use: hull (convex, default) or trimesh.')
      .optional(),
    index: z
      .int()
      .nonnegative()
      .describe('Index of the sidecar hull to use when the asset has several (default 0).')
      .optional(),
  }),
  z.strictObject({
    type: z.literal('heightfield').describe('Terrain heightfield.'),
    ref: z
      .string()
      .min(1)
      .describe('Heightfield reference id resolved by the host (e.g. the scene terrain).'),
  }),
]);

const collider3dSchema = z.strictObject({
  shape: shape3dSchema.describe('Collision shape.'),
  offset: vec3
    .describe('Shape offset [x, y, z] in meters relative to the entity transform.')
    .optional(),
  rotOffset: quat
    .describe('Shape rotation quaternion [x, y, z, w] relative to the entity transform.')
    .optional(),
  layer: z
    .int()
    .min(0)
    .max(0xffff)
    .describe('16-bit collision-group bitmask this collider belongs to (default 1).')
    .optional(),
  mask: z
    .int()
    .min(0)
    .max(0xffff)
    .describe('16-bit bitmask of groups this collider collides with (default 0xffff = all).')
    .optional(),
  sensor: z
    .boolean()
    .describe('Sensor colliders detect overlaps (collision events) but produce no contact forces.')
    .optional(),
  events: z
    .boolean()
    .describe("Emit 'collision' / 'collisionEnd' world events for this collider.")
    .optional(),
  restitution: num.min(0).describe('Bounciness coefficient (0 = inelastic).').optional(),
  friction: num.min(0).describe('Coulomb friction coefficient.').optional(),
  density: num
    .positive()
    .describe('Mass density in kg/m^3 used to derive the body mass from the shape volume.')
    .optional(),
});

const rigidbodySchema = z.strictObject({
  body: z
    .enum(['dynamic', 'fixed', 'kinematicPosition'])
    .describe(
      'Body type: dynamic (simulated), fixed (immovable), or kinematicPosition (driven by transform writes, e.g. characters).',
    ),
  gravityScale: num
    .describe('Multiplier on scene gravity for this body (1 = normal, 0 = weightless).')
    .optional(),
  linearDamping: num
    .min(0)
    .describe('Linear velocity damping coefficient per second (0 = none).')
    .optional(),
  angularDamping: num
    .min(0)
    .describe('Angular velocity damping coefficient per second (0 = none).')
    .optional(),
  ccd: z
    .boolean()
    .describe('Enable continuous collision detection for fast-moving bodies.')
    .optional(),
  lockRot: z.boolean().describe('Lock all rotations so the body never tumbles.').optional(),
});

const jointSchema = z.strictObject({
  type: z
    .enum(['fixed', 'revolute', 'spherical', 'prismatic'])
    .describe('Joint type: fixed, revolute (hinge), spherical (ball), or prismatic (slider).'),
  other: z.string().min(1).describe('Entity id of the other body.'),
  anchor1: vec3.describe("Anchor point [x, y, z] in meters in this body's local frame."),
  anchor2: vec3.describe("Anchor point [x, y, z] in meters in the other body's local frame."),
  axis: vec3
    .describe("Joint axis [x, y, z] in this body's local frame (revolute/prismatic).")
    .optional(),
  limits: z
    .array(num)
    .length(2)
    .describe('[min, max] joint limits: radians for revolute, meters for prismatic.')
    .optional(),
  motor: z
    .strictObject({
      targetVel: num.describe('Target joint velocity: rad/s for revolute, m/s for prismatic.'),
      maxForce: num.positive().describe('Maximum force (N) or torque (N*m) the motor may apply.'),
    })
    .describe('Velocity motor driving the joint (revolute/prismatic).')
    .optional(),
});

const forceSchema = z.strictObject({
  linear: vec3
    .describe('Force [x, y, z] in newtons applied at the center of mass every tick while present.')
    .optional(),
  torque: vec3.describe('Torque [x, y, z] in N*m applied every tick while present.').optional(),
});
const impulseSchema = z.strictObject({
  v: vec3.describe('Linear impulse [x, y, z] in N*s (kg*m/s) applied once.').optional(),
  torque: vec3.describe('Angular impulse [x, y, z] in N*m*s applied once.').optional(),
});
const setVelocitySchema = z.strictObject({
  linear: vec3.describe('Linear velocity [x, y, z] in m/s to set once.').optional(),
  angular: vec3.describe('Angular velocity [x, y, z] in rad/s to set once.').optional(),
});
const velocitySchema = z.strictObject({
  linear: vec3.describe('Current linear velocity [x, y, z] in m/s (plugin-written each tick).'),
  angular: vec3.describe('Current angular velocity [x, y, z] in rad/s (plugin-written each tick).'),
});

registerComponent('collider3d', collider3dSchema, {
  description:
    '3D collider (ball/cuboid/capsule/hull/trimesh/asset/heightfield) with layer/mask, sensor, and material params. Static without a rigidbody.',
  owner: 'physics-rapier',
  examples: [{ shape: { type: 'cuboid', hx: 10, hy: 0.5, hz: 10 } }],
  docsRef: 'schemas/components.md',
});
registerComponent('rigidbody', rigidbodySchema, {
  description: '3D rigid-body dynamics: dynamic, fixed, or kinematicPosition (characters).',
  owner: 'physics-rapier',
  examples: [{ body: 'dynamic' }],
  docsRef: 'schemas/components.md',
});
registerComponent('joint', jointSchema, {
  description: 'Impulse joint to another body (fixed/revolute/spherical/prismatic + limits/motor).',
  owner: 'physics-rapier',
  examples: [
    { type: 'revolute', other: 'chassis', anchor1: [0, 0, 1], anchor2: [0, 0, 0], axis: [0, 0, 1] },
  ],
  docsRef: 'schemas/components.md',
});
registerComponent('force', forceSchema, {
  description: 'Continuous force/torque applied every tick while present.',
  owner: 'physics-rapier',
  examples: [{ linear: [0, 20, 0] }],
  docsRef: 'schemas/components.md',
});
registerComponent('impulse', impulseSchema, {
  description: 'One-shot impulse/torque; consumed the tick it is applied.',
  owner: 'physics-rapier',
  examples: [{ v: [10, 0, 0] }],
  docsRef: 'schemas/components.md',
});
registerComponent('setVelocity', setVelocitySchema, {
  description: 'One-shot velocity set; consumed the tick it is applied.',
  owner: 'physics-rapier',
  examples: [{ linear: [0, 0, 5] }],
  docsRef: 'schemas/components.md',
});
registerComponent('velocity', velocitySchema, {
  description: 'Opt-in per-tick body velocity mirror (presence = subscription; plugin-written).',
  owner: 'physics-rapier',
  examples: [{ linear: [0, 0, 0], angular: [0, 0, 0] }],
  docsRef: 'schemas/components.md',
});

// --- gameplay layer (kernel systems installed by installGameplay) ---

const parentSchema = z.strictObject({
  id: z.string().min(1).describe('Entity id of the parent.'),
  /** What happens to this entity when the parent dies. Default: destroy (cascade). */
  onParentDestroyed: z
    .enum(['destroy', 'detach'])
    .describe(
      'When the parent is destroyed: destroy this entity too (default, cascading) or detach it and keep it alive.',
    )
    .optional(),
});
const timerSchema = z.strictObject({
  timers: z
    .array(
      z.strictObject({
        id: z.string().min(1).describe('Timer id, unique within this entity.'),
        ticksLeft: z
          .int()
          .positive()
          .describe('Ticks until the timer fires; decremented each tick.'),
        event: z
          .string()
          .min(1)
          .describe(
            'World event type emitted when the timer fires (payload carries entity + timerId).',
          ),
        payload: jsonValueLoose
          .describe('Optional JSON payload included in the emitted event.')
          .optional(),
        repeatEvery: z
          .int()
          .positive()
          .describe('If set, the timer re-arms with this many ticks after firing (repeating).')
          .optional(),
      }),
    )
    .describe('Active timers on this entity.'),
});
const tweenSchema = z.strictObject({
  tweens: z
    .array(
      z.strictObject({
        id: z.string().min(1).describe('Optional tween id.').optional(),
        component: z.string().min(1).describe('Name of the component whose value is animated.'),
        path: z
          .string()
          .min(1)
          .describe(
            "Select-style value path within the component, e.g. 'pos', 'pos[1]', or 'primitive.size'.",
          ),
        from: z
          .union([num, z.array(num)])
          .describe(
            'Start value (number or number array); defaults to the current value when the tween starts.',
          )
          .optional(),
        to: z
          .union([num, z.array(num)])
          .describe('End value (number or number array, same arity as from).'),
        ticks: z.int().positive().describe('Duration in ticks.'),
        delay: z
          .int()
          .nonnegative()
          .describe(
            'Ticks to wait before starting (kernel counts it down); from is read when it starts.',
          )
          .optional(),
        elapsed: z
          .int()
          .nonnegative()
          .describe('Ticks elapsed so far (kernel-owned; starts at 0).')
          .optional(),
        easing: z
          .enum(['linear', 'quadIn', 'quadOut', 'quadInOut', 'cubicIn', 'cubicOut', 'cubicInOut'])
          .describe('Easing curve (default linear).')
          .optional(),
        loop: z
          .enum(['none', 'loop', 'pingpong'])
          .describe(
            'After completing: none (remove, default), loop (restart from `from`), or pingpong (swap from/to).',
          )
          .optional(),
        emitOnComplete: z
          .string()
          .describe('World event type emitted (payload { entity }) each time the tween completes.')
          .optional(),
      }),
    )
    .describe('Active tweens on this entity.'),
});
const fsmSchema = z.strictObject({
  state: z.string().min(1).describe('Current state name.'),
  transitions: z
    .array(
      z.strictObject({
        from: z.string().min(1).describe("State the transition leaves ('*' matches any state)."),
        event: z
          .string()
          .min(1)
          .describe(
            'World event type that triggers the transition (events with payload.entity only match that entity).',
          ),
        to: z.string().min(1).describe('State entered.'),
      }),
    )
    .describe('Transition table, checked in order; the first match wins.'),
});

registerComponent('parent', parentSchema, {
  description:
    'Attach to a parent entity: transform becomes parent.transform × localTransform each tick.',
  owner: 'kernel/gameplay',
  examples: [{ id: 'turret-base' }],
  docsRef: 'schemas/components.md',
});
registerComponent('localTransform', localTransformSchema, {
  description: 'Parent-relative transform for entities carrying `parent`.',
  owner: 'kernel/gameplay',
  examples: [{ pos: [0, 1, 0], rot: [0, 0, 0, 1] }],
  docsRef: 'schemas/components.md',
});
registerComponent('timer', timerSchema, {
  description:
    'Snapshot-safe countdown timers that emit events (one-shot or repeating). Replaces callbacks.',
  owner: 'kernel/gameplay',
  examples: [{ timers: [{ id: 'respawn', ticksLeft: 90, event: 'respawn_ready' }] }],
  docsRef: 'schemas/components.md',
});
registerComponent('tween', tweenSchema, {
  description:
    'Data-driven value animation over ticks: component + select-style path, lerp with easing.',
  owner: 'kernel/gameplay',
  examples: [
    { tweens: [{ component: 'transform', path: 'pos[1]', to: 4, ticks: 30, easing: 'quadOut' }] },
  ],
  docsRef: 'schemas/components.md',
});
registerComponent('fsm', fsmSchema, {
  description:
    'Minimal event-driven state machine: transitions fire on world events targeting the entity.',
  owner: 'kernel/gameplay',
  examples: [
    {
      state: 'idle',
      transitions: [{ from: 'idle', event: 'player_seen', to: 'aggro' }],
    },
  ],
  docsRef: 'schemas/components.md',
});

registerComponent('rules', rulesSchema, {
  description:
    'Rules of play as data: when a trigger fires (event, touch, command, every, tick, becomes) and the conditions hold, run actions. A failing rule emits rule-error and is disabled; it never stops the world.',
  owner: 'kernel/gameplay',
  examples: [
    {
      rules: [
        {
          when: { touch: ['#player', 'tag:coin'] },
          do: [
            { destroy: '$b' },
            { add: { target: '#game', component: 'vars', path: 'score', value: 1 } },
          ],
        },
      ],
    },
  ],
  docsRef: 'guide/play-data.md',
});
registerComponent('cues', cuesSchema, {
  description:
    'Timed actions: at a tick (optionally repeating every loop ticks), run actions such as path, figure, set or emit.',
  owner: 'kernel/gameplay',
  examples: [
    {
      cues: [
        { tick: 30, do: [{ path: { target: '#ana', points: [[2, 0, 3]], speed: 1.3 } }] },
        { tick: 200, do: [{ figure: { target: '#ana', mode: 'sit' } }] },
      ],
    },
  ],
  docsRef: 'guide/play-data.md',
});
registerComponent('path', pathSchema, {
  description:
    'Move along waypoints at a speed or over a number of ticks, from where the entity stands when the path starts.',
  owner: 'kernel/gameplay',
  examples: [
    {
      points: [
        [4, 0, 0],
        [4, 0, 4],
      ],
      speed: 2,
      loop: 'pingpong',
    },
    { points: [[0, 0, 6]], ticks: 90, easing: 'smooth', delay: 30 },
  ],
  docsRef: 'guide/play-data.md',
});
registerComponent('mover', moverSchema, {
  description:
    'Steering in the XZ plane: chase or flee a target, or wander. Drives kinematicBody.vel when present (walls still stop it), otherwise the transform.',
  owner: 'kernel/gameplay',
  examples: [
    { mode: 'chase', target: '#player', speed: 3 },
    { mode: 'wander', speed: 2, turnTicks: 60 },
  ],
  docsRef: 'guide/play-data.md',
});
registerComponent('trigger', triggerSchema, {
  description:
    'A touch zone, separate from any collider: each tick, overlapping zones whose layers interact emit touch { a, b }.',
  owner: 'kernel/gameplay',
  examples: [
    { shape: 'circle', radius: 0.5, layer: 2, mask: 1 },
    { shape: 'box', halfExtents: [0.5, 1], plane: 'xy' },
  ],
  docsRef: 'guide/play-data.md',
});
registerComponent('controller', controllerSchema, {
  description:
    'Bind declared commands (move { dir: [x, y] }, jump { held }) to this entity: kinematicBody.vel, platformIntent, or moveIntent.',
  owner: 'kernel/gameplay',
  examples: [
    { move: 'move', speed: 5 },
    { move: 'move', jump: 'jump' },
  ],
  docsRef: 'guide/play-data.md',
});
registerComponent('vars', varsSchema, {
  description: 'A flat record of named numbers, strings and booleans (score, lives, status).',
  owner: 'kernel/gameplay',
  examples: [{ score: 0, lives: 3, status: 'playing' }],
  docsRef: 'guide/play-data.md',
});

registerComponent('health', healthSchema, {
  description: 'Common gameplay hit-points component.',
  owner: 'content',
  examples: [{ hp: 100 }],
  docsRef: 'schemas/components.md',
});
registerComponent('tag', tagSchema, {
  description: 'Named tag for selecting/grouping entities (e.g. tag.name === "enemy").',
  owner: 'content',
  examples: [{ name: 'enemy' }],
  docsRef: 'schemas/components.md',
});

// Lightweight XY platform games: dimensions are explicit world-space meters, independent of
// renderable geometry and visual scale. Static axis-aligned solids, no rigid-body response.
// array().length(2) (not tuple) so the emitted JSON Schema carries minItems/maxItems; z.tuple
// emits prefixItems only, which lenient Ajv accepts at any length and strict Ajv refuses to
// compile at all. Same reason as rngStateSchema in formats.ts.
const platformHalf = z.array(num.positive()).length(2);
const platformVec2 = z.array(num).length(2);
registerComponent(
  'platformSolid',
  z.strictObject({
    halfExtents: platformHalf.describe(
      'Static XY box half-width/half-height in world meters. Rotation and visual scale do not affect collision.',
    ),
    oneWay: z
      .boolean()
      .describe('Only stop descending bodies crossing the top; default false.')
      .optional(),
  }),
  {
    owner: 'kernel',
    description: 'Static XY solid for physics.engine=platformer; Z is ignored.',
    examples: [{ halfExtents: [3, 0.5] }],
  },
);
registerComponent(
  'platformBody',
  z.strictObject({
    halfExtents: platformHalf.describe(
      'Moving XY box half-width/half-height, world meters. Z remains unchanged.',
    ),
    vel: platformVec2.optional().describe('XY velocity in meters/second; default [0,0].'),
    speed: num.positive().optional().describe('Maximum horizontal speed; default 7 m/s.'),
    acceleration: num
      .positive()
      .optional()
      .describe('Horizontal acceleration/braking; default 45 m/s squared.'),
    gravity: num.positive().optional().describe('Downward acceleration; default 28 m/s squared.'),
    jumpSpeed: num.positive().optional().describe('Jump velocity; default 11 m/s.'),
    grounded: z.boolean().optional().describe('Output: landed in the last physics tick.'),
    coyoteTicks: z
      .int()
      .nonnegative()
      .optional()
      .describe('Jump grace after leaving a ledge; default 3 ticks.'),
    bufferTicks: z
      .int()
      .nonnegative()
      .optional()
      .describe('Jump input buffer before landing; default 4 ticks.'),
    grace: z
      .int()
      .nonnegative()
      .optional()
      .describe('Runtime remaining coyote ticks; checkpointed.'),
    buffered: z
      .int()
      .nonnegative()
      .optional()
      .describe('Runtime remaining buffered jump ticks; checkpointed.'),
  }),
  {
    owner: 'kernel',
    description:
      'Deterministic XY platform controller: gravity, swept wall/floor/ceiling collision, jump buffering and coyote time.',
    examples: [{ halfExtents: [0.4, 0.6], speed: 7, jumpSpeed: 11 }],
  },
);
registerComponent(
  'platformIntent',
  z.strictObject({
    move: num.min(-1).max(1).describe('Horizontal intent -1..1.'),
    jump: z
      .boolean()
      .optional()
      .describe(
        'One-shot jump request, consumed by the controller. Send on press, not every tick.',
      ),
    jumpHeld: z
      .boolean()
      .optional()
      .describe('Hold for full height; false cuts upward velocity for a short hop. Default true.'),
  }),
  {
    owner: 'kernel',
    description: 'Input to a platformBody. Scripts translate declared commands to this component.',
    examples: [{ move: 1, jump: true, jumpHeld: true }],
  },
);

function describedFields<T extends Record<string, z.ZodType>>(shape: T): T {
  return Object.fromEntries(
    Object.entries(shape).map(([name, schema]) => [
      name,
      schema.description ? schema : schema.describe(`External ${name} setting.`),
    ]),
  ) as T;
}

/**
 * Generic body styles, independent of any make or model name, so a host can classify or relabel
 * a reference vehicle without showing what it depicts.
 */
const vehicleBodyStyleSchema = z
  .enum([
    'city',
    'hatchback',
    'sedan',
    'fastback',
    'coupe',
    'roadster',
    'wagon',
    'crossover',
    'suv',
    'offroad',
    'pickup',
    'van',
    'cargo-van',
    'box-truck',
    'motorhome',
    'bus',
    'light-rail',
    'locomotive',
    'freight-car',
    'passenger-car',
    'bicycle',
    'motorcycle',
    'scooter',
    'moped',
    'kick-scooter',
    'skateboard',
    'auto-rickshaw',
    'skis',
    'snowboard',
    'snowmobile',
  ])
  .describe('Generic body style, independent of any make or model name.');
const handlebarFields = {
  riderLean: num.min(0).max(1).describe('Forward torso lean in radians.'),
  handlebarPivot: vec3.describe('Steering pivot in model-local meters.'),
  grips: z
    .tuple([vec3, vec3])
    .describe(
      'Left and right hand targets in model-local meters; they turn with the bars. A sideways rider holds them free: unturned, moving with the hips of a shorter or taller body.',
    ),
  footrests: z
    .tuple([vec3, vec3])
    .describe('Left and right ankle targets on the footrests or deck, in model-local meters.'),
};
const railVehicleSpecSchema = z
  .strictObject({
    truckCenters: num
      .positive()
      .describe(
        'Distance between the two truck (bogie) pivots along the body, meters. The body rides as the chord between them on curves.',
      ),
    couplerLength: num
      .positive()
      .optional()
      .describe(
        'Length over the coupler pulling faces, meters; spacing in a consist. Default length.',
      ),
    power: num
      .nonnegative()
      .optional()
      .describe(
        'Power at the rail in watts. Tractive effort is engineForce up to power / speed; 0 (default) is an unpowered car that only brakes.',
      ),
    gauge: num
      .positive()
      .optional()
      .describe('Track gauge between rail heads, meters. Default 1.435 (standard gauge).'),
    profile: z
      .enum([
        'box',
        'hopper',
        'tank',
        'gondola',
        'flat',
        'well',
        'autorack',
        'locomotive',
        'coach',
        'railcar',
      ])
      .optional()
      .describe(
        'Silhouette of the low-detail stand-in drawn at a distance (parked in a yard, far traffic). Default box.',
      ),
  })
  .describe(
    'Track-guided running gear. With a host track guide the vehicle follows the rails and A/D pick the route at the next switch; without one it drives straight with locked steering.',
  );
const genericLabelSchema = z
  .string()
  .min(1)
  .describe(
    "Name-free display label such as 'Full-size pickup', for hosts that must not show a manufacturer, model or type name.",
  );

registerComponent('glass', glassSchema, {
  description:
    'Breakable glass surfaces with metric geometry, material fracture and independent frame/interlayer retention.',
  owner: 'kernel/glass',
  docsRef: 'guide/glass.md',
  examples: [
    {
      surfaces: [
        {
          id: 'windshield',
          material: 'laminated',
          center: [0, 1.2, 0.8],
          rotation: [0, 0, 0, 1],
          size: [1.4, 0.7],
          thickness: 0.005,
        },
      ],
    },
  ],
});
registerComponent('glassState', glassStateSchema, {
  description:
    'Persistent glass fracture, retention and release state. Missing panes are intact; remove the component to repair.',
  owner: 'kernel/glass',
  docsRef: 'guide/glass.md',
  examples: [{ surfaces: {} }],
});

const vehicleSpecSchema = z
  .strictObject(
    describedFields({
      collisionParts: z
        .array(
          z.strictObject({
            id: z
              .string()
              .regex(/^[a-zA-Z][a-zA-Z0-9_-]*$/)
              .describe('Unique part id used by damage and debris state.'),
            role: z
              .enum(['frontWheel', 'rearWheel', 'panel', 'engine'])
              .describe('Wheel axle, exterior panel or drivetrain role.'),
            hinge: z
              .strictObject({
                pivot: vec3.describe('Hinge pivot in model coordinates, meters.'),
                axis: vec3
                  .refine((v) => Math.abs(Math.hypot(...v) - 1) < 1e-5, 'Expected a unit axis.')
                  .describe('Unit hinge axis in model coordinates.'),
                angle: num.describe('Hinge rotation in radians at full actuator travel.'),
                actuator: z.string().min(1).describe('Vehicle actuator id supplying hinge travel.'),
              })
              .optional()
              .describe('Panel hinge driven by the named vehicle actuator.'),
            center: vec3.describe('Debris origin in model coordinates, meters.'),
            probes: z
              .array(vec3)
              .min(1)
              .max(64)
              .describe('Sphere centers in model coordinates, meters.'),
            radius: num.positive().describe('Probe and debris collision radius, meters.'),
            massFraction: num
              .positive()
              .max(1)
              .describe('Share of the original mass removed on separation.'),
            breakSpeed: num
              .positive()
              .describe('Normal impact speed that breaks an intact joint, m/s.'),
            nodes: z
              .array(z.string().min(1))
              .min(1)
              .describe('Exact GLB node names owned by this part.'),
          }),
        )
        .max(64)
        .superRefine((parts, ctx) => {
          if (new Set(parts.map((p) => p.id)).size !== parts.length)
            ctx.addIssue({ code: 'custom', message: 'Collision part ids must be unique.' });
          const nodes = parts.flatMap((p) => p.nodes);
          if (new Set(nodes).size !== nodes.length)
            ctx.addIssue({
              code: 'custom',
              message: 'Each node must belong to one collision part.',
            });
          if (parts.reduce((sum, p) => sum + p.massFraction, 0) >= 0.8)
            ctx.addIssue({
              code: 'custom',
              message: 'Detachable parts must leave at least 20% of the chassis mass.',
            });
        })
        .optional()
        .describe(
          'Independent wheels, panels and engines: model-space sphere probes, joint strength in m/s and GLB node ownership.',
        ),
      actuators: actuatorSpecsSchema.optional(),
      label: z.string().min(1),
      bodyStyle: vehicleBodyStyleSchema.optional(),
      genericLabel: genericLabelSchema.optional(),
      width: num.positive(),
      length: num.positive(),
      height: num.positive(),
      centerOfMass: vec3,
      wheelbase: num.positive(),
      wheelTrack: num.nonnegative().describe('Lateral wheel spacing in meters; zero for cycles.'),
      wheelRadius: num.positive(),
      mass: num.positive(),
      engineForce: num.positive(),
      maxSpeed: num.positive(),
      reverseSpeed: num
        .nonnegative()
        .describe('Maximum reverse speed; zero disables powered reverse.'),
      brakeDeceleration: num.positive(),
      maxSteer: num.nonnegative(),
      grip: num
        .positive()
        .describe(
          'Peak tire friction on dry pavement as an acceleration in m/s²; grip / 9.81 is the friction coefficient. Rain and snow lower it.',
        ),
      driverEye: vec3,
      steeringRate: num.positive(),
      steeringFadeSpeed: num.positive(),
      rollingResistance: num.nonnegative(),
      aerodynamicResistance: num.nonnegative(),
      terrainAlignRate: num.positive(),
      supportTolerance: num.nonnegative(),
      maxStepHeight: num.nonnegative(),
      maxSlope: num.positive(),
      drive: z.enum(['front', 'rear', 'all']).optional().describe('Driven wheels. Default front.'),
      corneringStiffness: num
        .positive()
        .optional()
        .describe(
          'Tire side force per unit load per radian of slip angle before it saturates at the grip limit. Default 18.',
        ),
      brakeBias: num
        .min(0)
        .max(1)
        .optional()
        .describe('Share of braking force on the front wheels. Default 0.65.'),
      yawInertia: num
        .positive()
        .optional()
        .describe('Yaw moment of inertia in kg m². Default mass * (length² + width²) / 12.'),
      rollStiffness: num
        .nonnegative()
        .optional()
        .describe('Body roll in radians per g of cornering. Default 0.05.'),
      pitchStiffness: num
        .nonnegative()
        .optional()
        .describe(
          'Body pitch in radians per g of braking or acceleration. Default 0.03. Weight shifts between the axles through this pitch; 0 keeps the axle loads fixed.',
        ),
      suspensionFrequency: num
        .positive()
        .optional()
        .describe('Suspension natural frequency in Hz for body roll and pitch. Default 1.5.'),
      suspensionDamping: num
        .positive()
        .optional()
        .describe('Suspension damping ratio. Default 0.5.'),
      powertrain: z
        .strictObject({
          power: num.positive().describe('Peak power at the engine or motor shaft, in watts.'),
          peakPowerRpm: num.positive().describe('Engine speed at peak power, rev/min.'),
          redline: num
            .positive()
            .optional()
            .describe('Rev limit, rev/min. Default 1.1 × peakPowerRpm.'),
          idle: num
            .nonnegative()
            .optional()
            .describe('Idle speed, rev/min. Default 800, or 0 for an electric motor.'),
          curve: z
            .enum(['gasoline', 'turbo', 'diesel', 'electric'])
            .optional()
            .describe(
              'Torque curve shape. Default gasoline; turbo and diesel hold a low-speed torque plateau, electric holds its peak torque from rest up to peakPowerRpm and then constant power.',
            ),
          gears: z
            .array(num.positive())
            .min(1)
            .max(12)
            .describe(
              'Overall ratios (gearbox × final drive: engine revs per wheel rev), lowest gear first.',
            ),
          continuous: z
            .boolean()
            .optional()
            .describe(
              'Continuously variable transmission ranging between the first and last gears ratios.',
            ),
          reverse: num.positive().optional().describe('Overall reverse ratio. Default first gear.'),
          efficiency: num
            .positive()
            .max(1)
            .optional()
            .describe('Share of engine torque that reaches the wheels. Default 0.9.'),
          shiftTime: num
            .nonnegative()
            .optional()
            .describe('Seconds of reduced drive during a gear change. Default 0.3.'),
          engineBraking: num
            .nonnegative()
            .optional()
            .describe(
              'Engine braking off the throttle (regeneration for an electric motor), as a share of the torque at peak power. Default 0.2.',
            ),
          response: num
            .positive()
            .optional()
            .describe(
              'How fast delivered torque follows the pedal, 1/s. Default 8; turbo and diesel 4, electric 20.',
            ),
          inertia: num
            .nonnegative()
            .optional()
            .describe(
              'Rotating inertia of the engine, flywheel and gearbox input in kg m², spun up with the car (most in low gears). Default 0.1 + power / 1 MW, or 0.06 for an electric motor.',
            ),
        })
        .superRefine((powertrain, ctx) => {
          if (powertrain.gears.some((ratio, i) => i > 0 && ratio >= (powertrain.gears[i - 1] ?? 0)))
            ctx.addIssue({
              code: 'custom',
              path: ['gears'],
              message: 'Gear ratios must fall from the lowest gear to the highest.',
            });
          if (powertrain.redline !== undefined && powertrain.redline < powertrain.peakPowerRpm)
            ctx.addIssue({
              code: 'custom',
              path: ['redline'],
              message: 'The rev limit cannot be below the peak-power speed.',
            });
        })
        .optional()
        .describe(
          'Engine, gears and driveline: wheel force is engine torque through the selected gear. Without one the constant engineForce drives the vehicle up to maxSpeed.',
        ),
      rearGrip: num
        .positive()
        .optional()
        .describe(
          'Rear tire grip in m/s² where it differs from the front (wider rear tires). Default grip.',
        ),
      tireLoadSensitivity: num
        .min(0)
        .max(0.6)
        .optional()
        .describe(
          'Share of its friction a tire loses when its load doubles from a quarter of the weight. Default 0.25; the heavier and the stiffer-sprung axle slides first. 0 keeps grip proportional to load.',
        ),
      rollBalance: num
        .min(0)
        .max(1)
        .optional()
        .describe(
          'Front axle share of the roll stiffness. Default 0.6; the stiffer axle carries more of the cornering weight transfer and loses grip first, so more is understeer.',
        ),
      aerodynamicLift: num
        .optional()
        .describe(
          'Aerodynamic lift as an acceleration per (m/s)² of airspeed, in 1/m; negative is downforce. Default 0.',
        ),
      tractionControl: z
        .boolean()
        .optional()
        .describe('Traction control holds wheelspin at the grip limit. Default true.'),
      stabilityControl: z
        .boolean()
        .optional()
        .describe('Stability control brakes one wheel to catch a slide. Default true.'),
      wheels: z
        .strictObject({
          inertia: num
            .positive()
            .optional()
            .describe(
              'Rotating inertia of one wheel and tire, kg m². Default from mass and radius.',
            ),
          travel: num
            .positive()
            .optional()
            .describe('Suspension travel from ride height to the bump stop, m. Default 0.09.'),
          antiLock: z.boolean().optional().describe('Anti-lock brakes. Default true.'),
        })
        .optional()
        .describe(
          'Four wheels on struts: each wheel carries its own load, meets its own road and turns at its own speed. Cars only.',
        ),
      limitedSlip: num
        .min(0)
        .max(1)
        .optional()
        .describe(
          'How far the driven axle resists one-wheel spin: 0 open differential (the unloaded inside wheel spins first), 1 locked. Default 0.',
        ),
      looseSurfaceGrip: num
        .min(0)
        .max(1)
        .optional()
        .describe(
          'Share of the grip loose surfaces take away that the tires win back (off-road tread). Default 0.',
        ),
      runners: z
        .strictObject({
          friction: num
            .nonnegative()
            .max(1)
            .describe(
              'Sliding friction coefficient on snow; resists as friction × g. About 0.05 for waxed skis, 0.12 for a snowmobile track.',
            ),
          bareDrag: num
            .nonnegative()
            .optional()
            .describe(
              'Resistance in m/s² off the snow, where runners scrape bare ground. Default 3.',
            ),
          pushSpeed: num
            .positive()
            .optional()
            .describe(
              'Fastest the rider pushing (poling, skating) drives it, m/s; gravity may take it on to maxSpeed. Absent: engineForce works up to maxSpeed.',
            ),
          flat: z
            .boolean()
            .optional()
            .describe(
              'A cycle whose runners stay flat on the snow in a turn (a pair of skis) instead of banking as one plank (a snowboard); the lean stays in vehicleState.bodyRoll for the rider pose. Default false.',
            ),
          sidecut: num
            .positive()
            .optional()
            .describe(
              'Sidecut radius in meters: on edge the runner carves a turn of this radius times the cosine of the lean. Absent, it turns as it is steered.',
            ),
          dig: z
            .strictObject({
              force: num
                .positive()
                .describe('Push from a stand, newtons averaged over a push (about 220 on poles).'),
              power: num
                .positive()
                .describe('What the rider keeps up, watts: the push fades with speed.'),
            })
            .optional()
            .describe(
              "What the rider of a cycle on runners puts into vehicleInput.dig: double pushes of a skier's poles, or a boarder's kicks (cycle.kick). Absent: dig does nothing.",
            ),
        })
        .optional()
        .describe(
          'Runners in place of tires (skis, a snowboard, a snowmobile): slides on the weather snow cover with this friction, holds its full grip there and floats over any depth; scrapes to a stop off the snow. Slides downhill from rest unless braked.',
        ),
      cycle: z
        .strictObject({
          maxLean: num.positive().max(1.2).describe('Maximum balanced inward lean in radians.'),
          camber: num
            .nonnegative()
            .optional()
            .describe(
              'Camber thrust: side force of a leaned tire per radian of lean and unit of load. Default 0.9.',
            ),
          ...handlebarFields,
          stance: z
            .enum(['seated', 'standing', 'sideways'])
            .optional()
            .describe(
              "How the rider stands: on a saddle (seated, default), upright on a deck facing the bars (standing), or across a board left foot forward (sideways). Standing and sideways seats are adult hip positions; the pose fits the hips to each body's legs.",
            ),
          kick: z
            .strictObject({
              stride: num.positive().describe('Meters travelled per push.'),
            })
            .optional()
            .describe(
              'Push-powered (a skateboard): under power the rider turns forward and pushes off the ground with the rear foot.',
            ),
          paddle: z
            .strictObject({
              speed: num
                .positive()
                .max(3)
                .describe('Fastest the rider walks it backward, meters per second (about 1).'),
              force: num
                .positive()
                .optional()
                .describe('How hard the feet push, newtons. Default 300.'),
            })
            .optional()
            .describe(
              "Walked backward on the rider's feet: reverse brakes until the cycle stops, then the feet come down beside it and push it backward. Absent, reverse only brakes.",
            ),
          pedals: z
            .strictObject({
              center: vec3.describe('Crank centre in model-local meters.'),
              radius: num.positive().describe('Crank arm length in meters.'),
              halfWidth: num
                .positive()
                .describe('Distance from centreline to each pedal in meters.'),
              ratio: num.positive().describe('Wheel revolutions per crank revolution.'),
            })
            .optional()
            .describe('Bicycle crank geometry and gearing; omitted on motor vehicles.'),
        })
        .optional()
        .describe(
          'Self-balancing cycle handling and rider contact points. Driver seat anchors the pelvis.',
        ),
      headlamps: z
        .array(vec3)
        .max(2)
        .optional()
        .describe(
          'Headlamp lens centres in model-local meters, at most two; night lighting places its beams there. Empty: no headlamps. Absent: a pair guessed from the body size.',
        ),
      handlebar: z
        .strictObject(handlebarFields)
        .optional()
        .describe(
          'Handlebar steering on a vehicle that does not lean (a three-wheeler): the driver contact points, the driver seat anchoring the pelvis. Ignored with cycle.',
        ),
      rail: railVehicleSpecSchema.optional(),
    }),
  )
  .superRefine((spec, ctx) => {
    if (spec.cycle === undefined && spec.wheelTrack === 0)
      ctx.addIssue({
        code: 'custom',
        path: ['wheelTrack'],
        message: 'Vehicles without cycle tuning need a positive wheel track.',
      });
  });
const animationSchema = modelSignalSpecSchema.describe(
  'Exterior moving parts (gear legs and doors, flaps, control surfaces, doors) posed from the interior signals; bindings may use keyframed curves.',
);
/** The interior and the exterior animation pose a model together; neither may take the other's channel. */
function exclusiveAnimationChannels(
  visual: { interior?: ModelSignalSpec; animation?: ModelSignalSpec },
  ctx: z.RefinementCtx,
  path: (string | number)[],
): void {
  const interior = new Set(
    (visual.interior?.bindings ?? []).map((b) => JSON.stringify([b.node, b.property, b.axis])),
  );
  visual.animation?.bindings.forEach((b, index) => {
    if (interior.has(JSON.stringify([b.node, b.property, b.axis])))
      ctx.addIssue({
        code: 'custom',
        path: [...path, 'animation', 'bindings', index],
        message: 'Node transform channel is already bound by interior',
      });
  });
}
const vehiclePlateMountSchema = z.strictObject({
  end: z
    .enum(['front', 'rear'])
    .describe('The end the holder is on: a front plate faces +Z, a rear plate -Z.'),
  node: z
    .string()
    .min(1)
    .optional()
    .describe(
      'The model node the holder moves with (a tailgate); at and pitch are then in its frame at rest. Absent: the model frame.',
    ),
  at: vec3.describe("Center of the holder's face, meters."),
  pitch: num
    .min(-1.2)
    .max(1.2)
    .describe(
      "Radians the face's outward normal is turned up from horizontal; negative on a valance tucked under the bumper.",
    ),
  size: z
    .array(num.positive().max(1))
    .length(2)
    .describe("The holder face's [width, height], meters."),
});
const vehicleVisualSchema = z
  .strictObject(
    describedFields({
      wheelNodes: z
        .array(z.string().min(1))
        .describe(
          'Wheel nodes, spun by the wheel angle. At least one, except on a vehicle with runners (skis, a board), which has none.',
        ),
      frontWheelNodes: z
        .array(z.string().min(1))
        .describe(
          'Wheel nodes turned by the steering angle. Empty when animation bindings pose the steering instead (a skateboard turns its trucks).',
        ),
      steeringWheelNode: z.string().min(1).optional(),
      paintMaterial: z.string().min(1),
      interior: vehicleInteriorSchema.optional(),
      animation: animationSchema.optional(),
      plates: z
        .array(vehiclePlateMountSchema)
        .max(4)
        .optional()
        .describe(
          'Number plate holders: blank mounts a host draws its own plates on (the Earth view draws regional plates). Absent: the model carries none.',
        ),
    }),
  )
  .superRefine((value, ctx) => exclusiveAnimationChannels(value, ctx, []));

registerComponent('water', waterSettingsSchema, {
  description:
    'Deterministic swells and current for boats; heights and coverage come from the host water field.',
  owner: 'kernel/boats',
  docsRef: 'guide/boats.md',
  examples: [{ waves: [], current: [0, 0] }],
});
registerComponent(
  'boat',
  z.strictObject({
    kind: z.string().min(1).describe('Stable external vessel entity/type id.'),
    spec: boatSpecSchema.describe('Complete hull dimensions and handling configuration.'),
    visual: vehicleVisualSchema
      .safeExtend({
        wheelNodes: z.array(z.string().min(1)).describe('Wheel nodes; empty for ordinary hulls.'),
        frontWheelNodes: z
          .array(z.string().min(1))
          .describe('Steering wheel nodes; usually empty.'),
      })
      .describe('Named GLB nodes, material and animation bindings.'),
    color: z.string().optional().describe('Optional hull paint override.'),
  }),
  {
    description: 'Waterline-aligned powered hull with data-driven handling and shared seats.',
    owner: 'kernel/boats',
    docsRef: 'guide/boats.md',
    examples: [
      {
        kind: 'demo.boat',
        spec: {
          label: 'Launch',
          length: 6,
          width: 2.4,
          height: 2,
          draft: 0.5,
          mass: 1200,
          thrust: 3600,
          maxSpeed: 14,
          reverseSpeed: 3,
          turnRate: 0.5,
          turnResponse: 1,
          lateralDrag: 2,
          buoyancyFrequency: 1,
          driverEye: [0.5, 1.2, 0],
        },
        visual: { wheelNodes: [], frontWheelNodes: [], paintMaterial: 'hull' },
      },
    ],
  },
);
registerComponent('boatInput', boatInputSchema, {
  description:
    'Helm intent: signed thrust, steering and low-speed anchor. Only the driver controls it.',
  owner: 'kernel/boats',
  docsRef: 'guide/boats.md',
  examples: [{ throttle: 0, steering: 0, anchor: true }],
});
registerComponent('boatState', boatStateSchema, {
  description: 'Snapshot-safe hull motion, buoyancy and anchoring; owned by installBoats.',
  owner: 'kernel/boats',
  docsRef: 'guide/boats.md',
  examples: [
    {
      speed: 0,
      lateralSpeed: 0,
      velocity: [0, 0],
      yaw: 0,
      yawRate: 0,
      steer: 0,
      pitch: 0,
      roll: 0,
      vy: 0,
      anchored: true,
      grounded: false,
      waitingForWater: false,
    },
  ],
});
registerComponent(
  'vehicle',
  z
    .strictObject({
      kind: z.string().min(1).describe('Stable external entity/type id.'),
      color: z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/)
        .describe('Body paint as an sRGB #rrggbb color.'),
      spec: vehicleSpecSchema.describe('Complete data-driven chassis and handling configuration.'),
      visual: vehicleVisualSchema.describe('Named GLB nodes/material used by the generic client.'),
    })
    .superRefine((vehicle, ctx) => {
      if (vehicle.visual.wheelNodes.length === 0 && vehicle.spec.runners === undefined)
        ctx.addIssue({
          code: 'custom',
          path: ['visual', 'wheelNodes'],
          message: 'Vehicles without runners need at least one wheel node.',
        });
    }),
  {
    description:
      'External wheeled-vehicle instance: stable id, paint, complete physics tuning, and GLB bindings.',
    owner: 'kernel/vehicles',
    examples: [
      {
        kind: 'example.vehicle',
        color: '#566d82',
        spec: {
          label: 'Example car',
          width: 1.8,
          length: 4.6,
          height: 1.5,
          centerOfMass: [0, 0.55, 0],
          wheelbase: 2.75,
          wheelTrack: 1.5,
          wheelRadius: 0.31,
          mass: 1450,
          engineForce: 6200,
          maxSpeed: 42,
          reverseSpeed: 8,
          brakeDeceleration: 9.5,
          maxSteer: 0.56,
          grip: 8,
          driverEye: [0.4, 1.14, 0.25],
          steeringRate: 1.8,
          steeringFadeSpeed: 18,
          rollingResistance: 0.15,
          aerodynamicResistance: 0.0025,
          terrainAlignRate: 1.8,
          supportTolerance: 0.08,
          maxStepHeight: 0.4,
          maxSlope: 0.61,
        },
        visual: {
          wheelNodes: ['wheel-front-left'],
          frontWheelNodes: ['wheel-front-left'],
          steeringWheelNode: 'steering-wheel',
          paintMaterial: 'vehicle-paint-and-trim',
        },
      },
    ],
    docsRef: 'guide/vehicles.md',
  },
);
registerComponent(
  'vehicleInput',
  z.strictObject({
    actuators: actuatorInputsSchema
      .optional()
      .describe('Mechanism targets from zero to one, or on/off selections.'),
    throttle: num
      .min(-1)
      .max(1)
      .describe('Signed accelerator; opposite input brakes to zero before reversing.'),
    steering: num.min(-1).max(1).describe('Steering intent -1..1; positive turns right.'),
    brake: z
      .boolean()
      .describe(
        'Apply the service brakes (all wheels, anti-lock) while true; holds the car at rest.',
      ),
    handbrake: z
      .boolean()
      .optional()
      .describe(
        'Lock the rear wheels while true: they slide instead of rolling, for handbrake turns.',
      ),
    brakePedal: num
      .min(0)
      .max(1)
      .optional()
      .describe('How hard the brake pedal is pressed while brake is true, 0..1. Default 1.'),
    controlMode: z
      .enum(['assisted', 'direct', 'sport'])
      .optional()
      .describe(
        'assisted (default): the steering is held to what the tires can use and countersteers a slide, and the car has its traction, stability and anti-lock controls. sport: the same controls, set to let the tires slide: wheelspin under hard power, and a tail that steps out and can be held there or lost (cars with wheels on struts; others drive as assisted). direct: steering is the wheel angle and none of those act.',
      ),
    dig: z
      .boolean()
      .optional()
      .describe(
        'On skis or a snowboard with runners.dig: dig in to speed up while true. A skier pushes off both poles, a boarder kicks with the rear foot; a push once begun is finished.',
      ),
    pivot: num
      .min(-1)
      .max(1)
      .optional()
      .describe(
        'On skis or a snowboard: a harder turn than steering asks for, -1..1, right positive. The rider plants the pole (or a hand) on that side and swings round it, tighter and losing more speed; at a stand they step round on the spot. Turns by itself and adds to steering.',
      ),
    skid: num
      .min(0)
      .max(1)
      .optional()
      .describe(
        'On skis or a snowboard: throw them across the way they are going and skid to slow down, 0..1. The way does not change.',
      ),
  }),
  {
    description:
      'Driver intent: signed throttle (negative brakes then reverses), signed steering (positive right), service brake and optional handbrake.',
    owner: 'kernel/vehicles',
    examples: [{ throttle: 1, steering: 0, brake: false }],
    docsRef: 'guide/vehicles.md',
  },
);
const poleCarrySchema = z.strictObject({
  reach: vec3.describe('Meters the hand has moved from its grip: left, up and forward.'),
  tilt: num.describe('Radians the pole leans about the hand, its tip back positive.'),
  cant: num.describe('Radians the pole leans about the hand, its tip left positive.'),
});
registerComponent(
  'vehicleState',
  z.strictObject({
    damage: z
      .record(z.string(), z.strictObject({ integrity: num.min(0).max(1), detached: z.boolean() }))
      .optional()
      .describe('Persistent joint integrity and separation, keyed by collision part id.'),
    debris: z
      .array(
        z.strictObject({
          part: z.string().min(1).describe('Collision part id of the separated geometry.'),
          pos: vec3.describe('Debris origin in world coordinates, meters.'),
          rot: quat.describe('Debris orientation as a quaternion.'),
          velocity: vec3.describe('World-space linear velocity, m/s.'),
          angularVelocity: vec3.describe('Local angular velocity about X, Y and Z, radians/s.'),
          age: num.nonnegative().describe('Elapsed simulation seconds since separation.'),
        }),
      )
      .max(64)
      .optional()
      .describe(
        'Detached parts in world coordinates; expire after 20 simulated seconds without repairing the vehicle.',
      ),
    actuators: actuatorPositionsSchema
      .optional()
      .describe('Current mechanism positions and cycle phases, from zero to one.'),
    boosted: z.boolean().optional().describe('Speeds include the 4× travel boost; kernel-owned.'),
    speed: num.describe('Signed forward speed in meters per second.'),
    steer: num.describe('Current front wheel steering angle in radians. Positive turns right.'),
    yaw: num.describe('Chassis rotation about Y in radians; zero faces +Z.'),
    pitch: num.describe(
      'Chassis rotation about local X in radians from terrain support, nose down positive.',
    ),
    roll: num.describe(
      'Chassis rotation about local Z in radians from terrain support, right side down positive.',
    ),
    vy: num.describe('Vertical velocity in meters per second.'),
    grounded: z.boolean().describe('Whether wheel support currently carries the chassis.'),
    waitingForTerrain: z
      .boolean()
      .describe('Motion is paused because one or more wheel samples have no terrain.'),
    wheelAngle: num.describe('Accumulated wheel spin angle in radians, wrapped each revolution.'),
    pedalAngle: num
      .optional()
      .describe(
        'Cycle crank angle in radians; advances under forward power and holds while coasting or braking. On a push-powered cycle, the phase of the current push.',
      ),
    kick: num
      .min(0)
      .max(1)
      .optional()
      .describe(
        'Push-powered cycles: 0 riding sideways to 1 turned forward to push off; eases between them.',
      ),
    paddle: num
      .min(0)
      .max(1)
      .optional()
      .describe(
        "Cycles with cycle.paddle: 0 with the rider's feet on the pedals or footrests to 1 with them on the ground walking it backward; eases between them.",
      ),
    paddleAngle: num
      .optional()
      .describe("Cycles with cycle.paddle: the phase of the rider's backward walk, radians."),
    stroke: num
      .min(0)
      .max(1)
      .optional()
      .describe(
        "On runners: phase of the hard push under way (vehicleInput.dig), a double push of the poles or a boarder's kick. Present only during one.",
      ),
    plant: num
      .min(-1)
      .max(1)
      .optional()
      .describe(
        'On runners: the hard turn being made round a planted pole or hand, -1 left to 1 right, eased. Present only while there is one.',
      ),
    across: num
      .min(-1)
      .max(1)
      .optional()
      .describe(
        'On runners: how far they are thrown across the way to scrub speed, -1 (tips left) to 1 (tips right), eased; 1 is 1.2 radians. yaw stays the way they are going. Present only while they are.',
      ),
    poles: z
      .strictObject({
        left: poleCarrySchema.describe('The pole in the left hand.'),
        right: poleCarrySchema.describe('The pole in the right hand.'),
      })
      .optional()
      .describe(
        'Skis: where the hands carry the poles while they work them. Present only then; the poles hang from the grips otherwise.',
      ),
    lateralSpeed: num
      .optional()
      .describe('Sideways speed in meters per second, positive to the left: the slide.'),
    yawRate: num.optional().describe('Yaw rate in radians per second, positive turning left.'),
    bodyPitch: num
      .optional()
      .describe('Suspension pitch in radians on top of the terrain, nose down positive.'),
    bodyPitchRate: num.optional().describe('Suspension pitch rate in radians per second.'),
    bodyRoll: num
      .optional()
      .describe('Suspension roll in radians on top of the terrain, right side down positive.'),
    bodyRollRate: num.optional().describe('Suspension roll rate in radians per second.'),
    bodyHeave: num
      .optional()
      .describe('With wheels on struts: the body above its ride height in meters.'),
    bodyHeaveRate: num.optional().describe('Rate of bodyHeave in meters per second.'),
    wheelSpin: z
      .tuple([num, num, num, num])
      .optional()
      .describe(
        'With wheels on struts: wheel speeds in rad/s, front left, front right, rear left, rear right.',
      ),
    wheelLoad: z
      .tuple([num, num, num, num])
      .optional()
      .describe('With wheels on struts: load on each wheel in newtons, in the same order.'),
    wheelTravel: z
      .tuple([num, num, num, num])
      .optional()
      .describe(
        "With wheels on struts: how far the road holds each wheel up its strut from the static ride height, in meters and the same order. Positive is compressed; a wheel that hangs clear of the road is at the strut's full reach below it.",
      ),
    wheelRoad: z
      .tuple([num, num, num, num])
      .optional()
      .describe(
        'With wheels on struts, on the road: how far the road under each wheel stands above the plane bodyHeave, bodyPitch and bodyRoll are measured from, in meters and the same order. Absent on a level road.',
      ),
    wheelRoadRate: z
      .tuple([num, num, num, num])
      .optional()
      .describe(
        'With wheels on struts, on the road: how fast the road under each wheel is rising as its tire follows it, in meters per second and the same order. Absent on a level road.',
      ),
    wheelSpent: z
      .tuple([z.boolean(), z.boolean(), z.boolean(), z.boolean()])
      .optional()
      .describe(
        'With wheels on struts: true for each wheel whose strut the road closed solid and which has not yet opened to its ride height again; it opens slowly. Present only while there is one.',
      ),
    freeBody: z
      .object({
        velocity: z
          .tuple([num, num, num])
          .describe(
            'Velocity of the center of mass in world axes, m/s; the horizontal parts include the travel boost.',
          ),
        omega: z
          .tuple([num, num, num])
          .describe(
            'Angular velocity about the body axes, rad/s: nose down, turning left, right side down.',
          ),
        still: num
          .nonnegative()
          .optional()
          .describe('Seconds it has lain still off its wheels; after half a second it rests.'),
      })
      .optional()
      .describe(
        'Present while a car on four wheels is off the plane of its road: in the air, tipping over, tumbling, or lying on its side or roof. The transform is then its true pose, pitch and roll are its own attitude, and it moves as a free rigid body until it stands on its wheels again.',
      ),
    skid: num
      .min(0)
      .max(1)
      .optional()
      .describe('0–1: how far the tires are past their grip (sliding, wheelspin, locked wheels).'),
    wheelSlide: z
      .tuple([num.nonnegative(), num.nonnegative(), num.nonnegative(), num.nonnegative()])
      .optional()
      .describe(
        'With wheels on struts: how fast each tire slides over the ground in m/s, front left, front right, rear left, rear right: what it leaves in rubber, smoke or thrown dirt. 0 for a tire that grips; absent while none slides.',
      ),
    gear: z
      .int()
      .min(-1)
      .max(12)
      .optional()
      .describe('Selected gear with a powertrain: -1 reverse, 1 upward forward gears.'),
    rpm: num
      .nonnegative()
      .optional()
      .describe('Engine speed in rev/min with a powertrain; rises and falls with the gears.'),
    engineLoad: num
      .min(0)
      .max(1)
      .optional()
      .describe('0–1 share of the engine torque being delivered, after its throttle response.'),
    shift: num
      .nonnegative()
      .optional()
      .describe('Seconds until the gearbox may change gear again; drive is reduced as it starts.'),
    assist: num
      .min(0)
      .max(1)
      .optional()
      .describe('0–1: how hard traction or stability control is intervening.'),
    surfaceGrip: num
      .nonnegative()
      .optional()
      .describe('Grip of the surface under the wheels relative to dry pavement; 1 on the road.'),
    surfaceRoughness: num
      .nonnegative()
      .optional()
      .describe(
        '0–1 unevenness of the ground under the wheels, with lying snow blended in: what shakes the body on its springs. Absent on pavement and smooth ground.',
      ),
    snowDepth: num
      .nonnegative()
      .optional()
      .describe(
        'Meters of lying snow under the vehicle (the weather snow cover, less what a ploughed road clears); absent on bare ground.',
      ),
    floating: num
      .nonnegative()
      .optional()
      .describe(
        "On runners: meters the ground has dropped away under a body falling freely, taken up by the rider's legs or the sled's springs while the runners stay on the snow; past what those can reach it takes off. Present only while above zero.",
      ),
    fallen: num
      .nonnegative()
      .optional()
      .describe(
        'A skier or snowboarder down after a hard landing or a hit: seconds until they are up again, counting once they have slid to a stop. Down they neither steer nor push. Present only while above zero.',
      ),
    stuck: z
      .boolean()
      .optional()
      .describe(
        'Deep snow is holding the vehicle against its own drive: it cannot pull away from a stand.',
      ),
    held: num
      .nonnegative()
      .optional()
      .describe(
        'How long the vehicle has been held by what it is pressed against (a wall, another car): seconds of refused moves, counting back down as it moves freely, at most 0.2. From a tenth of a second on it has no speed. Present only while above zero.',
      ),
    track: z
      .strictObject({
        trail: z
          .array(num)
          .max(3072)
          .describe(
            'Recent track centreline under the vehicle, newest first, as flat x, y, z triples in world meters about 2 m apart; coupled cars ride on it.',
          ),
        prefer: z
          .union([z.literal(-1), z.literal(0), z.literal(1)])
          .describe('Route at the next switch: -1 left, 0 straight on, 1 right.'),
        ended: z
          .boolean()
          .optional()
          .describe('True while the vehicle stands at the end of its track.'),
        ref: z
          .string()
          .optional()
          .describe("The host track guide's reference for the piece of track under the head."),
        turned: z
          .boolean()
          .optional()
          .describe(
            'The leader itself faces the rear of the train: its yaw is half a turn round from the way its trail runs.',
          ),
        emergency: z
          .boolean()
          .optional()
          .describe('The brakes are on in emergency until the train stands: cars of it derailed.'),
      })
      .optional()
      .describe('Track-guided vehicles (spec.rail with a host track guide): where the rails ran.'),
    derailed: z
      .strictObject({
        lean: num.describe(
          'Roll the car settles to where it lies, radians, right side down positive.',
        ),
      })
      .optional()
      .describe(
        'Rail vehicles: off the rails, thrown by a collision, a curve taken too fast or the end of its track. It slides to rest and lies there until it is re-railed.',
      ),
    uncoupledFrom: z
      .string()
      .optional()
      .describe(
        'Rail vehicles: the car its coupler was just opened from. The two push each other without coupling until they have drawn apart.',
      ),
  }),
  {
    description:
      'Snapshot-safe chassis state. Speeds in m/s, angles in radians; owned by installVehicles.',
    owner: 'kernel/vehicles',
    examples: [
      {
        speed: 0,
        steer: 0,
        yaw: 0,
        pitch: 0,
        roll: 0,
        vy: 0,
        grounded: true,
        waitingForTerrain: false,
        wheelAngle: 0,
      },
    ],
    docsRef: 'guide/vehicles.md',
  },
);
registerComponent(
  'mountable',
  z.strictObject({
    seats: z
      .array(
        z.strictObject({
          id: z.string().min(1).describe('Unique seat identifier within this mount.'),
          role: z
            .enum(['driver', 'passenger'])
            .describe('Only a driver seat grants vehicle control.'),
          position: vec3.describe(
            'Local rider/camera anchor in meters, transformed by the chassis quaternion.',
          ),
        }),
      )
      .min(1)
      .describe('Available seat definitions. Each seat can hold one actor.'),
    entries: z
      .array(vec3)
      .min(1)
      .optional()
      .describe(
        'Optional boarding points in local meters, e.g. a boat gangway; seat anchors remain valid entry points.',
      ),
    exits: z.array(vec3).min(1).describe('Ordered local foot positions to check when dismounting.'),
    reach: num
      .positive()
      .describe('Maximum distance in meters from the actor to the seat to enter.'),
    title: z
      .string()
      .min(1)
      .max(60)
      .optional()
      .describe(
        'What a player boards, as a prompt names it ("Ferris wheel"). Hosts that list rides show it.',
      ),
  }),
  {
    description:
      'Mount points in local meters, ordered safe exit candidates, and interaction reach. Seat position is the rider camera anchor.',
    owner: 'kernel/vehicles',
    examples: [
      {
        seats: [{ id: 'driver', role: 'driver', position: [0.4, 1.14, 0.25] }],
        exits: [
          [-1.56, 0, 0.25],
          [1.56, 0, 0.25],
        ],
        reach: 3,
      },
    ],
    docsRef: 'guide/vehicles.md',
  },
);
registerComponent(
  'mounted',
  z.strictObject({
    vehicle: z.string().min(1).describe('Entity ID of the mount.'),
    seat: z.string().min(1).describe('Occupied seat ID in the mountable component.'),
  }),
  {
    description:
      'Rider-to-mount relationship. Occupied seats are exclusive; mounted characters bypass walking physics.',
    owner: 'kernel/vehicles',
    examples: [{ vehicle: 'car-1', seat: 'driver' }],
    docsRef: 'guide/vehicles.md',
  },
);
registerComponent(
  'coupled',
  z.strictObject({
    leader: z
      .string()
      .min(1)
      .describe('Entity ID of the track-guided vehicle at the head of the consist.'),
    offset: num
      .positive()
      .describe(
        "Distance in meters along the track from the leader's centre back to this car's centre.",
      ),
    turned: z
      .boolean()
      .optional()
      .describe(
        'The car runs turned around, its front toward the rear of the train (the far cab of a push-pull set or an articulated unit).',
      ),
  }),
  {
    description:
      "A rail car in a consist: rides the leader's track trail at a fixed distance behind it, sharing its speed. Powered cars add their traction to the leader's (multiple-unit control); every car adds its mass and brakes. Written by installVehicles too, as cars couple, uncouple and derail.",
    owner: 'kernel/vehicles',
    examples: [{ leader: 'train-1-loco', offset: 21.5 }],
    docsRef: 'guide/vehicles.md',
  },
);
const visualBindingSchema = z.strictObject(
  describedFields({
    node: z.string().min(1),
    axis: z.enum(['x', 'y', 'z']),
    multiplier: num,
  }),
);
const airplanePhysicsSchema = z.strictObject(
  describedFields({
    wingPosition: vec3,
    wingArea: num.positive(),
    controlAuthoritySpeed: num
      .positive()
      .describe(
        'Reference equivalent airspeed in m/s for the control, stability and damping rates.',
      ),
    maxControlAuthority: num
      .positive()
      .describe('Cap on aileron, elevator and rudder power relative to the reference speed.'),
    pitchAuthority: num
      .positive()
      .describe('Angle of attack in radians that full elevator adds to the trim angle.'),
    pitchResponse: num.positive().describe('Elevator travel per second, in full deflections.'),
    stallPitchRate: num
      .nonnegative()
      .describe('Nose-down pitch rate in rad/s at full flow separation (the stall break).'),
    rollAuthority: num
      .positive()
      .describe(
        'Roll rate in rad/s at full aileron and reference speed; grows with speed up to maxControlAuthority.',
      ),
    rollResponse: num
      .positive()
      .describe('Roll damping in 1/s at reference speed; grows with airspeed.'),
    rudderAuthority: num
      .positive()
      .describe(
        'Yaw acceleration in rad/s² at full rudder and reference speed; propwash keeps some at low speed.',
      ),
    groundSteerSpeed: num
      .positive()
      .describe('Ground speed in m/s at which tailwheel steering reaches full turn rate.'),
    groundLevelRate: num.positive(),
    maxGroundPitch: num.positive(),
    camberAngle: num,
    flapLift: num.nonnegative(),
    postStallFlapEffect: num.nonnegative(),
    stallAngle: num.positive(),
    criticalMach: num
      .positive()
      .optional()
      .describe('Mach at which compressibility wave drag begins; omitted disables wave drag.'),
    waveDrag: num
      .nonnegative()
      .optional()
      .describe('Wave drag coefficient at criticalMach + 0.25; default 0.'),
    maxEquivalentAirspeed: num
      .positive()
      .optional()
      .describe('Airframe operating limit in m/s equivalent airspeed; alert only.'),
    maxMach: num.positive().optional().describe('Airframe Mach operating limit; alert only.'),
    gearLimitSpeed: num
      .positive()
      .optional()
      .describe('Maximum equivalent airspeed with gear extended, m/s; alert only.'),
    flapLimitSpeed: num
      .positive()
      .optional()
      .describe('Maximum equivalent airspeed with flaps extended, m/s; alert only.'),
    groundEffect: z
      .boolean()
      .optional()
      .describe('Reduce wing induced drag near the ground; default false.'),
    departure: z
      .strictObject({
        onsetAngle: num
          .min(0)
          .max(Math.PI / 2)
          .describe('High-alpha departure onset, radians.'),
        fullAngle: num
          .positive()
          .max(Math.PI / 2)
          .describe('Fully developed departure incidence, radians; greater than onsetAngle.'),
        yawInstability: num.nonnegative().describe('Separated-flow yaw growth rate, per second.'),
        yawSaturationRate: num
          .positive()
          .describe('Autorotation saturation scale, radians per second.'),
        rudderBlanking: num
          .min(0)
          .max(1)
          .describe('Fraction of rudder authority lost at full departure.'),
        pitchBlanking: num
          .min(0)
          .max(1)
          .describe('Fraction of pitch stability and control lost at full departure.'),
        aileronReversal: num
          .min(0)
          .max(1)
          .describe('Aileron reversal: 0 unchanged, 0.5 ineffective, 1 reversed.'),
      })
      .refine((d) => d.fullAngle > d.onsetAngle, 'Full departure angle must exceed onset.')
      .optional(),
    stallTransitionAngle: num
      .positive()
      .optional()
      .describe('Radians beyond stallAngle over which flow separates smoothly. Default 0.12.'),
    pitchFrequency: num
      .positive()
      .optional()
      .describe('Short-period natural frequency in rad/s at reference speed. Default 3.5.'),
    pitchDamping: num.positive().optional().describe('Short-period damping ratio. Default 0.7.'),
    maxLoadFactor: num
      .positive()
      .optional()
      .describe('Load factor in g that full back stick pulls at high speed. Default 6.'),
    minLoadFactor: num
      .negative()
      .optional()
      .describe('Load factor in g that full forward stick pushes at high speed. Default -3.'),
    autoTrim: num
      .nonnegative()
      .optional()
      .describe(
        'Rate in 1/s at which trim follows the angle of attack that holds the flight path; 0 leaves trim fixed. Default 1.',
      ),
    directionalStability: num
      .nonnegative()
      .optional()
      .describe(
        'Weathercock stiffness: yaw acceleration in rad/s² per radian of sideslip at reference speed. Default 4.',
      ),
    yawDamping: num
      .nonnegative()
      .optional()
      .describe('Yaw damping in 1/s at reference speed. Default 1.2.'),
    dihedralEffect: num
      .optional()
      .describe(
        'Roll acceleration in rad/s² per radian of sideslip at reference speed, away from the slip. Default 3.',
      ),
    rollInertia: num
      .positive()
      .optional()
      .describe('Roll inertia in kg m². Default mass * (0.14 * span)².'),
    pitchInertia: num
      .positive()
      .optional()
      .describe('Pitch inertia in kg m². Default mass * (0.18 * length)².'),
    yawInertia: num
      .positive()
      .optional()
      .describe('Yaw inertia in kg m². Default mass * (span² + length²) / 12.'),
    propellerEffects: num
      .min(0)
      .max(1)
      .optional()
      .describe(
        'Scale of propeller torque, P-factor and slipstream yaw, and gyroscopic precession; 0 disables them. Default 0.',
      ),
    stallSpeed: num
      .positive()
      .describe(
        'Legacy tuning reference in m/s; aerodynamic stall detection uses angle of attack.',
      ),
    liftSlope: num.positive(),
    postStallLift: num.nonnegative(),
    postStallDecay: num.nonnegative(),
    profileDrag: num.nonnegative(),
    inducedDrag: num.nonnegative(),
    gearDrag: num
      .nonnegative()
      .describe('Drag coefficient of the landing gear fully down; scales with the gear position.'),
    speedBrakeDrag: num
      .nonnegative()
      .optional()
      .describe('Additional drag coefficient at full speedBrake actuator extension.'),
    flapDrag: num
      .nonnegative()
      .describe('Drag coefficient of the flaps fully down; scales with the flap position.'),
    fixedGear: z
      .boolean()
      .optional()
      .describe('Fixed undercarriage stays down regardless of the gear selection.'),
    gearTransitTime: num
      .nonnegative()
      .optional()
      .describe(
        'Seconds for a full landing-gear cycle, doors included, either way. The gear holds still with weight on the wheels, and only a locked-down gear can land. Default 0 (instant).',
      ),
    flapTransitTime: num
      .nonnegative()
      .optional()
      .describe('Seconds for the flaps to travel fully up to fully down. Default 0 (instant).'),
    stallDrag: num
      .nonnegative()
      .describe(
        'Broadside separated-flow drag coefficient, blended by separation and sin(alpha)^2.',
      ),
    propellerEfficiency: num.nonnegative(),
    maxThrust: num.positive(),
    minPropellerSpeed: num.positive(),
    lateralDamping: num.nonnegative(),
    brakeDeceleration: num.positive(),
    rollingDeceleration: num.nonnegative(),
    groundTrackRate: num
      .positive()
      .describe(
        'Tire side grip with full weight on the wheels: lateral deceleration in m/s² and yaw grip in 1/s.',
      ),
    tailwheel: z
      .boolean()
      .optional()
      .describe(
        'Main wheels ahead of the center of mass with a tailwheel: a firm touchdown pitches the nose up and hard braking lifts the tail. Default false (nosewheel).',
      ),
    gearRebound: num
      .min(0)
      .max(1)
      .optional()
      .describe(
        'Share of the sink speed beyond 0.6 m/s that struts and tires give back at touchdown. Default 0.45.',
      ),
    pilotGTolerance: num
      .positive()
      .optional()
      .describe(
        'Sustained positive g the pilot holds before vision dims. Default 4.5, or 6.5 when maxLoadFactor is 7.5 or more.',
      ),
    footLaunch: z
      .strictObject({
        runSpeed: num.positive().describe('Fastest run in m/s.'),
        acceleration: num.positive().describe('How fast the run gathers, in m/s².'),
      })
      .optional()
      .describe(
        "Launched and landed on foot (a hang glider): on the ground the power input is the pilot's run.",
      ),
    trimIncidence: num
      .optional()
      .describe(
        'Angle of attack in radians the wing trims itself to, hands off: a weight-shift wing, whose stick sets a speed. Default: holds the flight path.',
      ),
    surfaces: z
      .object({
        dihedral: num.describe('Effective wing dihedral in radians.'),
        aileron: num
          .nonnegative()
          .describe('Lift coefficient full aileron adds to one outer wing panel.'),
        bodyYaw: num
          .nonnegative()
          .optional()
          .describe(
            'Yaw moment coefficient per radian of sideslip with which the fuselage turns the nose away from a slip. Default 0.',
          ),
        sideForce: num
          .nonnegative()
          .optional()
          .describe(
            'Side force coefficient of the airframe per radian of sideslip, on wing area. Omitted, lateralDamping stands in.',
          ),
        liftArm: num
          .nonnegative()
          .optional()
          .describe("How far ahead of the center of mass the wing's lift acts, m. Default 0."),
        tailArm: num.positive().describe('Center of mass back to the tailplane, m.'),
        tailArea: num.positive().describe('Tailplane area, m².'),
        tailLiftSlope: num.positive().describe('Tailplane lift-curve slope per radian.'),
        tailIncidence: num.describe('Tailplane setting in radians.'),
        downwash: num.min(0).max(1).describe('Downwash at the tail per radian of wing lift angle.'),
        elevator: num.positive().describe('Angle of attack full elevator adds to the tail, rad.'),
        finArm: num.positive().describe('Center of mass back to the fin, m.'),
        finHeight: num.describe('Height of the fin above the center of mass, m.'),
        finArea: num.positive().describe('Fin area, m².'),
        finLiftSlope: num.positive().describe('Fin lift-curve slope per radian.'),
        rudder: num.positive().describe('Angle full rudder adds to the fin, rad.'),
        slipstream: num
          .min(0)
          .max(1)
          .optional()
          .describe('Share of the tail in the propeller slipstream. Default 0.'),
        flyByWire: z
          .boolean()
          .optional()
          .describe('Flown only through flight computers: direct control is not offered.'),
      })
      .optional()
      .describe(
        'Tailplane, fin and control surfaces. With them the rotation in flight comes from forces on wing panels, tail and fin; without them from the response constants.',
      ),
  }),
);
const helicopterPhysicsSchema = z.strictObject(
  describedFields({
    fixedGear: z
      .boolean()
      .optional()
      .describe('Fixed skids or wheels by default; false enables retractable gear.'),
    gearTransitTime: num
      .nonnegative()
      .optional()
      .describe('Seconds for full retractable gear travel.'),
    rotorPosition: vec3,
    rotorRadius: num.positive(),
    powerLimitedRotor: z
      .boolean()
      .optional()
      .describe(
        'Govern rotor RPM and limit thrust using installed shaft power and actuator-disc momentum theory.',
      ),
    rotorEfficiency: num
      .positive()
      .max(1)
      .optional()
      .describe('Rotor induced-power efficiency; default 0.75.'),
    profilePowerFraction: num
      .min(0)
      .max(1)
      .optional()
      .describe(
        'Installed shaft-power fraction spent on rotor profile drag at governed RPM; default 0.12.',
      ),
    vortexRing: z
      .boolean()
      .optional()
      .describe('Enable estimated powered-descent vortex-ring loss of lift; default false.'),
    retreatingBladeSpeed: num
      .positive()
      .optional()
      .describe(
        'Sea-level TAS the type is not to exceed, m/s: on a rotor block the retreating blades stall past it and the assist holds it; on the response model drag rises from it.',
      ),
    rotorDiscs: num
      .int()
      .min(1)
      .max(2)
      .optional()
      .describe('Effective lifting-disc count, 2 for a tandem rotor; default 1.'),
    rotorInertiaTime: num
      .positive()
      .optional()
      .describe(
        'Seconds of hover power stored in the rotor at full speed; default 2. Sets how long an unpowered rotor carries the helicopter (autorotation); needs powerLimitedRotor.',
      ),
    directionalStability: num
      .nonnegative()
      .optional()
      .describe(
        'Tail-fin weathervaning in forward flight; default 1, 0 disables. The nose turns into the relative wind at directionalStability × airspeed / length rad/s per radian of sideslip, so a banked helicopter turns its nose with its track.',
      ),
    cyclicRate: num
      .positive()
      .optional()
      .describe(
        'Direct-cyclic pitch and roll rate at full stick with the rotor carrying the weight, rad/s; default cyclicResponse / 4.',
      ),
    hubStiffness: num
      .min(0)
      .max(1)
      .optional()
      .describe(
        'Share of direct-cyclic control power independent of rotor thrust, 0..1; default 0.25. Near 0 for a teetering rotor (no control at zero g), higher for articulated and hingeless rotors.',
      ),
    cyclicTilt: num.positive(),
    cyclicResponse: num.positive(),
    cyclicDamping: num.nonnegative(),
    groundLevelRate: num.positive(),
    maxTilt: num.positive(),
    yawRate: num.positive(),
    liftMultiplier: num.positive(),
    rotor: z
      .strictObject({
        blades: z.int().min(2).max(9).describe('Number of main rotor blades.'),
        chord: num.positive().describe('Main rotor blade chord in meters.'),
        tipSpeed: num.positive().describe('Blade tip speed at full rotor speed, m/s.'),
        rotation: z
          .enum(['counterclockwise', 'clockwise'])
          .optional()
          .describe(
            'Which way the main rotor turns seen from above. Default counterclockwise: the fuselage is twisted right and left pedal adds tail rotor thrust.',
          ),
        shaftTilt: num
          .optional()
          .describe('Forward tilt of the rotor shaft in radians. Default 0.05.'),
        lock: num.positive().optional().describe('Lock number of the blades. Default 7.'),
        hingeOffset: num
          .min(0)
          .max(0.3)
          .optional()
          .describe(
            'Flap hinge offset as a share of the radius: 0 teetering, about 0.04 articulated, about 0.12 hingeless. Default 0.04.',
          ),
        collective: z
          .tuple([num, num])
          .describe(
            'Blade pitch at three quarters of the radius with the collective fully down and fully up, radians.',
          ),
        cyclic: num
          .positive()
          .optional()
          .describe(
            'Greatest swashplate tilt aft and to each side, radians; forward, 1.4 times it. Default 0.2.',
          ),
        groundEffect: num
          .min(0)
          .optional()
          .describe(
            "How much less air the rotor has to move standing on the ground than in free air, fading out by a rotor radius of height. Default: the helicopter's groundEffect.",
          ),
        inducedFactor: num
          .min(1)
          .optional()
          .describe('Induced power over the ideal. Default 1.15.'),
        profileDrag: num
          .positive()
          .optional()
          .describe('Profile drag coefficient of the blades. Default 0.008.'),
        maxLift: num
          .positive()
          .optional()
          .describe(
            'Mean blade lift coefficient at which the blades stall in a hover. Default 1.2.',
          ),
        dragArea: num
          .nonnegative()
          .describe('Equivalent flat-plate drag area of the fuselage, m².'),
        download: num
          .min(0)
          .max(0.3)
          .optional()
          .describe(
            "Share of the thrust lost to the rotor's wash on the fuselage in a hover. Default 0.04.",
          ),
        transmission: num
          .min(0.5)
          .max(1)
          .optional()
          .describe(
            'Share of shaft power that reaches the rotors through the gearbox. Default 0.97.',
          ),
        tail: z
          .strictObject({
            radius: num.positive().describe('Tail rotor radius in meters.'),
            blades: z.int().min(2).max(18).describe('Number of tail rotor blades.'),
            chord: num.positive().describe('Tail rotor blade chord in meters.'),
            tipSpeed: num.positive().describe('Tail rotor tip speed at full rotor speed, m/s.'),
            arm: num
              .positive()
              .describe("Distance from the main rotor's shaft back to the tail rotor, m."),
            height: num.describe("Height of the tail rotor's hub above the main rotor's, m."),
            pitch: z
              .tuple([num, num])
              .optional()
              .describe(
                'Blade pitch at full right and full left pedal, radians. Default -0.14 and 0.42; a fan (eight blades or more) -0.35 and 0.75.',
              ),
          })
          .optional()
          .describe("The anti-torque rotor. Omitted, nothing holds the main rotor's torque."),
        finArea: num.nonnegative().optional().describe('Area of the vertical fin, m².'),
        stabilizerArea: num
          .nonnegative()
          .optional()
          .describe('Area of the horizontal stabilizer, m².'),
        inertia: z
          .strictObject({
            roll: num.positive().describe('Moment of inertia about the roll axis, kg m².'),
            pitch: num.positive().describe('Moment of inertia about the pitch axis, kg m².'),
            yaw: num.positive().describe('Moment of inertia about the yaw axis, kg m².'),
          })
          .optional()
          .describe("Moments of inertia. Default from the rotor's size."),
      })
      .optional()
      .describe(
        'The rotors as built. With it the helicopter flies on them: thrust and power from the blades and the air they move, a disc that tilts with the cyclic and flaps back from the air it flies into, the torque on the fuselage, and a tail rotor that has to hold it.',
      ),
    liftLimit: num
      .positive()
      .optional()
      .describe(
        "The rotor's greatest thrust at sea-level density and full rotor speed, as a multiple of the weight of liftMass. Default liftMultiplier.",
      ),
    liftMass: num
      .positive()
      .optional()
      .describe("Mass in kg whose weight liftLimit is a multiple of. Default the aircraft's mass."),
    groundEffect: num.nonnegative(),
    translationalLift: num.nonnegative(),
    translationalLiftSpeed: num.positive(),
    verticalDrag: num.nonnegative(),
    horizontalDrag: num.nonnegative(),
    quadraticDrag: num.nonnegative(),
    groundDeceleration: num.positive(),
  }),
);
const aircraftEngineSchema = z.strictObject(
  describedFields({
    mixtureControl: z
      .boolean()
      .optional()
      .describe('Manual piston mixture; omitted leaves fuel scheduling automatic.'),
    propellerControl: z
      .strictObject({
        minRpm: num
          .min(0.3)
          .max(0.95)
          .describe('Minimum governed RPM as a fraction of rated propeller RPM.'),
        coarseWindmill: num
          .min(0)
          .max(1)
          .optional()
          .describe(
            "Share of the idling propeller's drag (windmillDrag) left with the lever full back, its blades coarse. Default 1.",
          ),
      })
      .optional()
      .describe('Constant-speed propeller; the lever selects RPM and the governor varies pitch.'),
    propulsion: z
      .enum(['propeller', 'jet'])
      .optional()
      .describe('Installed propulsion type; omitted preserves the legacy constant-power model.'),
    dryThrust: num
      .positive()
      .optional()
      .describe('Sea-level static dry jet thrust in newtons, per engine.'),
    afterburnerThrust: num
      .positive()
      .optional()
      .describe(
        'Total sea-level static augmented thrust in newtons, per engine; must exceed dry thrust.',
      ),
    afterburnerDetent: num
      .min(0.1)
      .max(0.99)
      .optional()
      .describe('Throttle fraction where reheat starts; default 0.85.'),
    densityExponent: num
      .nonnegative()
      .max(3)
      .optional()
      .describe('Installed power/thrust density lapse exponent.'),
    highAltitudeDensityRatio: num
      .positive()
      .max(1)
      .optional()
      .describe('Density ratio where upper-altitude engine lapse begins; continuous at this knee.'),
    highAltitudeExponent: num
      .nonnegative()
      .max(3)
      .optional()
      .describe(
        'Density lapse exponent below highAltitudeDensityRatio; defaults to densityExponent.',
      ),
    ratedDensityRatio: num
      .positive()
      .max(1)
      .optional()
      .describe('Lowest density ratio retaining flat-rated power or thrust; default 1.'),
    ramRise: num
      .nonnegative()
      .max(2)
      .optional()
      .describe(
        'Jet net-thrust multiplier per Mach squared, representing inlet ram recovery; default 0.',
      ),
    position: vec3.describe(
      'Engine thrust application point in aircraft-local meters, relative to the landing-contact origin.',
    ),
    thrustAxis: vec3
      .refine((axis) => axis.some((value) => value !== 0), 'Thrust axis must be nonzero.')
      .describe('Local thrust direction; normalized by the solver.'),
    power: num
      .positive()
      .describe(
        'Maximum shaft power in watts, per engine; retained as compatibility metadata for jets.',
      ),
    idleRpm: num.min(0).max(1),
    spoolRate: num.positive(),
    rotorAngularSpeed: num.positive(),
    vectored: z
      .boolean()
      .optional()
      .describe('Rotate +Z thrust toward +Y with the powered-lift lever.'),
    propellerEfficiency: num
      .min(0)
      .max(1)
      .optional()
      .describe('Per-engine override of airplane.propellerEfficiency.'),
    maxThrust: num
      .positive()
      .optional()
      .describe('Per-engine static thrust cap in newtons; defaults to airplane.maxThrust.'),
    minPropellerSpeed: num
      .positive()
      .optional()
      .describe(
        'Minimum propeller advance speed in m/s for the power/thrust calculation; defaults to airplane.minPropellerSpeed.',
      ),
    propellerRotation: z
      .enum(['clockwise', 'counterclockwise'])
      .optional()
      .describe(
        'Turning direction seen from the cockpit. Clockwise (default) swings the nose left; scaled by airplane.propellerEffects.',
      ),
    propellerInertia: num
      .nonnegative()
      .optional()
      .describe(
        'Propeller polar moment of inertia in kg m², for gyroscopic precession. Default 0.',
      ),
    propellerDiameter: num
      .positive()
      .optional()
      .describe(
        'Propeller diameter in meters. With it, thrust follows momentum theory: shaft power makes less thrust at low airspeed than the constant-efficiency model gives, down to a finite static thrust. Omitted keeps the constant-efficiency model.',
      ),
    lowSpeedThrust: z
      .object({
        atRest: num
          .min(0.3)
          .max(1)
          .describe('Share of the thrust power the propeller delivers standing still.'),
        fullSpeed: num
          .positive()
          .describe('True airspeed in m/s from which it delivers all of it.'),
      })
      .optional()
      .describe(
        'Loss of a real propeller when slow, beyond momentum theory: blades set or governed for cruise, and a fixed-pitch one holding the engine below rated speed. Needs propellerDiameter.',
      ),
    windmillDrag: num
      .nonnegative()
      .max(1)
      .optional()
      .describe(
        'Drag of the idling propeller as a coefficient on its disc area, fading out by a quarter throttle. Default 0. Needs propellerDiameter.',
      ),
    windmillPower: num
      .positive()
      .optional()
      .describe(
        "Governed propeller: the most power in watts the airflow can put into turning the idling engine. Past the speed where the fine-pitch disc would take more, the idling propeller's drag is this power over the airspeed. Omitted leaves windmillDrag growing with dynamic pressure at every speed.",
      ),
    bypassRatio: num
      .nonnegative()
      .max(15)
      .optional()
      .describe(
        'Turbofan bypass ratio. With it, thrust falls with Mach number as a fan does, faster for a higher ratio, in place of ramRise.',
      ),
    fuelConsumption: num
      .positive()
      .optional()
      .describe(
        'Specific fuel consumption when the aircraft declares fuel: kg per joule of shaft work for a propeller or rotor engine (default 7.5e-8 with a manual mixture, 9.5e-8 otherwise), kg per newton-second of thrust for a jet (default 2e-5).',
      ),
    afterburnerFuelConsumption: num
      .positive()
      .optional()
      .describe(
        'Jet consumption in kg per newton-second of total thrust at full reheat. Default 5.4e-5.',
      ),
  }),
);
const aircraftEngineId = z
  .string()
  .regex(/^[A-Za-z][A-Za-z0-9_-]*$/)
  .refine((id) => !['__proto__', 'constructor', 'prototype'].includes(id), 'Reserved engine id.')
  .describe('Stable engine id, such as left or right; single-engine form uses main.');
const aircraftSpecSchema = z
  .strictObject(
    describedFields({
      actuators: actuatorSpecsSchema.optional(),
      label: z.string().min(1),
      genericLabel: genericLabelSchema.optional(),
      model: z.enum(['airplane', 'helicopter']),
      mass: num.positive(),
      span: num.positive(),
      length: num.positive(),
      height: num.positive(),
      centerOfMass: vec3,
      pilotEye: vec3,
      engine: aircraftEngineSchema
        .optional()
        .describe(
          'Single engine, implicitly named main. Supply engine or engines, not both; an airplane with neither is a glider.',
        ),
      engines: z
        .array(aircraftEngineSchema.extend({ id: aircraftEngineId }))
        .min(1)
        .optional()
        .describe(
          'Named independent airplane engines; ids must be unique. Each power/thrust limit is per engine.',
        ),
      airplane: airplanePhysicsSchema.optional(),
      guidedFlight: z
        .strictObject({
          maxSpeed: num.positive().describe('Full throttle speed in m/s.'),
          acceleration: num.positive().describe('Speed change in m/s².'),
          brakeDeceleration: num.positive().describe('Ground and air braking in m/s².'),
          hoverClimb: num.positive().describe('Climb or descent speed from hover in m/s.'),
        })
        .optional()
        .describe('Fictional fixed-gear airplane with powered hover in place of wing physics.'),
      helicopter: helicopterPhysicsSchema.optional(),
      harness: z
        .strictObject({
          settle: num
            .min(0)
            .optional()
            .describe('Meters the craft is set down lower with nobody under it. Default 0.'),
          eye: vec3.describe("The pilot's eye lying down; pilotEye is it standing."),
          seats: z
            .record(
              z.string(),
              z.strictObject({
                hips: vec3.describe('Their hips in flight; on the ground they stand over them.'),
                grips: z
                  .tuple([vec3, vec3])
                  .describe('Hands on the control bar in flight, left then right.'),
                carry: z
                  .tuple([vec3, vec3])
                  .optional()
                  .describe('Hands on the frame while standing. Default: grips.'),
              }),
            )
            .describe('By seat id, in model coordinates.'),
        })
        .optional()
        .describe(
          'People hang under the wing: on their feet on the ground, lying face down in flight.',
        ),
      gear: z
        .strictObject({
          wheelbase: num
            .positive()
            .optional()
            .describe(
              'Distance from the main wheels to the nose or tail wheel in meters; for a helicopter the length of skid on the ground. Default 0.33 of the length (0.55 with a tailwheel, 0.22 on skids).',
            ),
          track: num
            .positive()
            .optional()
            .describe(
              'Distance between the main wheels, or the skids, in meters. Default from the span or rotor.',
            ),
          auxiliaryShare: num
            .min(0.02)
            .max(0.4)
            .optional()
            .describe(
              'Share of the weight on the nose or tail wheel at rest. Default 0.1 (0.07 for a tailwheel).',
            ),
          frequency: num
            .positive()
            .optional()
            .describe('Bounce frequency on the struts in Hz. Default 1.4 (2.2 on skids).'),
          damping: num
            .min(0)
            .max(2)
            .optional()
            .describe('Damping ratio of the struts. Default 0.65 (0.55 on skids).'),
          travel: num
            .positive()
            .optional()
            .describe(
              'Strut travel from rest to its stop in meters. Default 0.6 of the static deflection, plus a quarter of the main wheel radius for the tire (skids: no tire).',
            ),
          wheelRadius: num
            .positive()
            .optional()
            .describe('Main wheel radius in meters. Default from the length.'),
          grip: num
            .positive()
            .optional()
            .describe('Peak tire friction on a dry runway. Default 0.8.'),
        })
        .optional()
        .describe(
          "Dimensions of the undercarriage, whose struts and tires carry the aircraft on the ground. Omitted, they follow from the airframe's size, with the nose or tail wheel carrying about a tenth of the weight.",
        ),
      poweredLift: z
        .strictObject({
          transitTime: num
            .positive()
            .describe('Seconds for thrust-vector travel from forward to vertical.'),
          controlFadeSpeed: num
            .positive()
            .describe('Axial airspeed in m/s at which assisted hover controls fade to zero.'),
          pitchAuthority: num
            .positive()
            .describe('Full-stick hover pitch angular acceleration in rad/s².'),
          rollAuthority: num
            .positive()
            .describe('Full-stick hover roll angular acceleration in rad/s².'),
          yawAuthority: num
            .positive()
            .describe('Full-pedal hover yaw angular acceleration in rad/s².'),
          damping: num.positive().describe('Thrust-dependent hover angular-rate damping in 1/s.'),
        })
        .optional()
        .describe(
          'Assisted hover controls and 0–90 degree thrust-vector actuator; airplane model only.',
        ),
      fuel: z
        .strictObject({
          capacity: num.positive().describe('Usable fuel in kg with full tanks.'),
        })
        .optional()
        .describe(
          'Fuel on board: mass is the aircraft with full tanks, it lightens as fuel burns and the engines stop when the tanks are dry. Omitted is unlimited fuel at constant mass.',
        ),
      hardLandingSpeed: num.positive(),
      hardLandingRoll: num.positive(),
      hardLandingPitch: num.positive(),
      maxSupportStep: num.nonnegative(),
      collisionProbes: z.array(vec3).min(1),
      collisionParts: z
        .array(
          z.strictObject({
            id: z
              .string()
              .regex(/^[a-zA-Z][a-zA-Z0-9_-]*$/)
              .describe('Unique section id used by damage and debris state.'),
            role: z
              .enum([
                'body',
                'leftWing',
                'rightWing',
                'tail',
                'rotor',
                'tailRotor',
                'gear',
                'engine',
              ])
              .describe('Flight role; +X is the left wing. Body sections cannot detach.'),
            probes: z.array(vec3).max(64).describe('Local collision sphere centers, meters.'),
            radius: num.positive().describe('Probe and detached-piece collision radius, meters.'),
            disc: z
              .strictObject({
                center: vec3.describe('Rotor hub in model coordinates, meters.'),
                normal: vec3
                  .refine((v) => Math.abs(Math.hypot(...v) - 1) < 1e-5, 'Expected a unit normal.')
                  .describe('Unit rotation axis in model coordinates.'),
                radius: num.positive().describe('Full swept rotor radius, meters.'),
                halfThickness: num.positive().describe('Half the swept blade thickness, meters.'),
                rotor: z
                  .string()
                  .min(1)
                  .describe('Node in visual.rotors supplying engine RPM and speed multiplier.'),
                tilt: z
                  .strictObject({
                    pivot: vec3.describe('Powered-lift hinge pivot in model coordinates, meters.'),
                    axis: vec3
                      .refine((v) => Math.abs(Math.hypot(...v) - 1) < 1e-5, 'Expected a unit axis.')
                      .describe('Unit powered-lift hinge axis in model coordinates.'),
                    angle: num.describe('Hinge rotation in radians at full thrustVectorPosition.'),
                  })
                  .optional()
                  .describe('Powered-lift hinge, in model coordinates at forward thrust.'),
              })
              .optional()
              .describe(
                'Finite rotor disc replacing sphere probes, including at rest. Blade speed contributes to strike damage.',
              ),
            parent: z
              .string()
              .min(1)
              .optional()
              .describe('Supporting part id; separation also releases this part.'),
            center: vec3.describe('Section center in model coordinates, meters.'),
            massFraction: num
              .positive()
              .max(1)
              .describe('Share of the original mass removed on separation.'),
            breakSpeed: num
              .positive()
              .optional()
              .describe(
                'Joint failure speed in m/s for a normal impact. Loaded sliding also causes shear damage. Omit for an unbreakable section.',
              ),
            nodes: z
              .array(z.string().min(1))
              .describe('GLB node names belonging to this section, including attached controls.'),
            fragments: z
              .strictObject({
                nodes: z
                  .array(z.string().min(1))
                  .min(1)
                  .describe('Shared static meshes to partition by triangle centroid.'),
                min: vec3.describe('Minimum corner of the section region in model meters.'),
                max: vec3.describe('Maximum corner of the section region in model meters.'),
              })
              .optional()
              .describe('Optional region for splitting shared markings and detail meshes.'),
            engines: z
              .array(aircraftEngineId)
              .optional()
              .describe('Engine ids that fail when this section detaches.'),
          }),
        )
        .min(1)
        .max(64)
        .optional()
        .describe(
          'Breakable airframe sections: local probe spheres, section center, mass fraction, normal break speed (m/s), GLB nodes and attached engines. Replaces collisionProbes.',
        ),
      visual: z.strictObject(
        describedFields({
          rotors: z.array(
            visualBindingSchema.extend({
              engine: aircraftEngineId
                .optional()
                .describe('Engine id driving this propeller; omitted follows the first engine.'),
            }),
          ),
          exhausts: z
            .array(
              z.strictObject(
                describedFields({
                  engine: aircraftEngineId.describe('The jet engine this nozzle belongs to.'),
                  position: vec3.describe('Center of the nozzle exit, model coordinates (m).'),
                  radius: num
                    .positive()
                    .describe('Exit radius fully open (full reheat), or of a fixed nozzle (m).'),
                  closedRadius: num
                    .positive()
                    .optional()
                    .describe(
                      "Exit radius of a variable nozzle closed to its minimum (military power); the exit follows the engine's nozzle signal between the two.",
                    ),
                  direction: vec3
                    .optional()
                    .describe(
                      "Direction the exhaust leaves in; default the reverse of the engine's thrust axis.",
                    ),
                  aspect: num
                    .positive()
                    .optional()
                    .describe('Width over height of a rectangular (2-D) nozzle exit; default 1.'),
                }),
              ),
            )
            .optional()
            .describe(
              'Jet nozzle exits the client draws the afterburner flame and tailpipe glow at.',
            ),
          displays: z
            .array(
              z.strictObject(
                describedFields({
                  page: z
                    .enum([
                      'pfd',
                      'nd',
                      'mfd',
                      'engine',
                      'systems',
                      'standby',
                      'text',
                      'hsd',
                      'radar',
                      'status',
                    ])
                    .describe(
                      'What it shows: flight, navigation, engine-and-map, engine, systems or standby instruments, printed lines, or a fighter format.',
                    ),
                  style: z
                    .enum([
                      'garmin',
                      'airbus',
                      'boeing',
                      'epic',
                      'collins',
                      'efis',
                      'fighter',
                      'mono',
                    ])
                    .describe('The display family whose layout and colours it is drawn in.'),
                  center: vec3.describe('Middle of the glass, model coordinates (m).'),
                  normal: vec3.describe('Out of the glass toward its reader.'),
                  up: vec3.optional().describe('Up the glass; default model up.'),
                  size: z
                    .tuple([num.positive().max(1.5), num.positive().max(1.5)])
                    .describe('Width and height of the lit area (m).'),
                  engine: z
                    .enum(['piston', 'turboprop', 'turbofan', 'turboshaft', 'fighter'])
                    .optional()
                    .describe('Kind of engine whose readings an engine or mfd page shows.'),
                  engines: z
                    .number()
                    .int()
                    .min(1)
                    .max(4)
                    .optional()
                    .describe(
                      'Engines shown there when the flight model joins them in one, as on a twin helicopter; default those declared.',
                    ),
                  title: z
                    .string()
                    .max(40)
                    .optional()
                    .describe('Heading of a systems, mfd or status page.'),
                  lines: z
                    .array(z.string().max(32))
                    .max(14)
                    .optional()
                    .describe('Lines of a text page.'),
                }),
              ),
            )
            .max(16)
            .optional()
            .describe(
              'Screens of a glass cockpit the client paints live while someone is in the seat.',
            ),
          hud: z
            .strictObject(
              describedFields({
                profile: z
                  .enum(['us-gen4', 'us-gen5', 'euro', 'soviet'])
                  .describe('Symbology family; several types share each.'),
                display: z
                  .enum(['combiner', 'helmet'])
                  .optional()
                  .describe(
                    'combiner (default): symbols show only through the combiner glass. helmet: on a visor whose window turns with the head.',
                  ),
                combiner: z
                  .array(vec3)
                  .min(3)
                  .optional()
                  .describe(
                    "The combiner glass's outline in model coordinates (m): a convex, planar polygon in order round it.",
                  ),
                field: z
                  .tuple([num.positive().max(90), num.positive().max(90)])
                  .describe('Total field of view, degrees wide and high.'),
                round: z
                  .boolean()
                  .optional()
                  .describe('A round field, field[0] across, instead of a rectangle.'),
                center: num
                  .min(-45)
                  .max(45)
                  .optional()
                  .describe(
                    "Elevation of the field's center from the boresight (model +Z), degrees; default the boresight 6 degrees below the field's top.",
                  ),
              }),
            )
            .superRefine((hud, ctx) => {
              if ((hud.display ?? 'combiner') === 'combiner' && hud.combiner === undefined)
                ctx.addIssue({
                  code: 'custom',
                  path: ['combiner'],
                  message: 'A combiner display needs its combiner outline.',
                });
            })
            .optional()
            .describe(
              'Collimated head-up display the client draws for the pilot: flight symbology at optical infinity, seen through the combiner glass or on a helmet visor.',
            ),
          lights: aircraftLightsSchema.optional(),
          cabinLights: aircraftCabinLightsSchema.optional(),
          gearNodes: z
            .array(z.string().min(1))
            .describe('Nodes hidden while the landing gear is fully up.'),
          flaps: z
            .array(visualBindingSchema)
            .describe(
              'Flap nodes turned by multiplier radians at full travel, in proportion to the flap position.',
            ),
          ailerons: z.array(visualBindingSchema),
          controlStick: z
            .strictObject(
              describedFields({
                node: z.string().min(1),
                pitchAxis: z.enum(['x', 'y', 'z']),
                rollAxis: z.enum(['x', 'y', 'z']),
              }),
            )
            .optional(),
          collective: visualBindingSchema.optional(),
          airspeedGaugeMax: num.positive().optional(),
          interior: vehicleInteriorSchema.optional(),
          animation: animationSchema.optional(),
        }),
      ),
    }),
  )
  .superRefine((value, ctx) => {
    const installations = value.engines ?? (value.engine ? [value.engine] : []);
    if (value.poweredLift && (value.model !== 'airplane' || !installations.some((e) => e.vectored)))
      ctx.addIssue({
        code: 'custom',
        path: ['poweredLift'],
        message: 'Powered lift requires an airplane with a vectored engine.',
      });
    for (const [index, engine] of installations.entries()) {
      const path = value.engine ? ['engine'] : ['engines', index];
      if (engine.propulsion === 'jet' && (engine.mixtureControl || engine.propellerControl))
        ctx.addIssue({
          code: 'custom',
          path,
          message: 'Jets cannot have manual piston mixture or propeller controls.',
        });
      if (
        engine.propellerControl &&
        (value.model !== 'airplane' || engine.propellerControl.minRpm <= engine.idleRpm)
      )
        ctx.addIssue({
          code: 'custom',
          path,
          message: 'Propeller governing requires an airplane and minimum RPM above idle.',
        });
      if (
        engine.propulsion === 'jet' &&
        (engine.dryThrust === undefined || value.model !== 'airplane')
      )
        ctx.addIssue({
          code: 'custom',
          path,
          message: 'Jet propulsion requires dryThrust and model airplane.',
        });
      if (
        engine.afterburnerThrust !== undefined &&
        (engine.propulsion !== 'jet' || engine.afterburnerThrust <= (engine.dryThrust ?? 0))
      )
        ctx.addIssue({
          code: 'custom',
          path,
          message: 'Afterburner thrust requires a jet and must exceed dry thrust.',
        });
    }
    for (const engine of installations)
      if (
        engine.vectored &&
        (!value.poweredLift ||
          engine.thrustAxis[0] !== 0 ||
          engine.thrustAxis[1] !== 0 ||
          (engine.thrustAxis[2] ?? 0) <= 0)
      )
        ctx.addIssue({
          code: 'custom',
          path: ['poweredLift'],
          message: 'Vectored engines require poweredLift and a forward +Z thrust axis.',
        });
    const glider = value.airplane !== undefined && value.poweredLift === undefined;
    if (value.engine === undefined ? value.engines === undefined && !glider : value.engines)
      ctx.addIssue({
        code: 'custom',
        path: ['engines'],
        message: 'Supply exactly one of engine or engines (neither for a glider).',
      });
    if (value.model === 'helicopter' && value.engines !== undefined)
      ctx.addIssue({
        code: 'custom',
        path: ['engines'],
        message:
          'Independent propeller engines require model airplane; helicopters use engine and a shared rotor.',
      });
    const ids = new Set<string>();
    if (value.engine !== undefined) ids.add('main');
    for (const [index, engine] of (value.engines ?? []).entries()) {
      if (ids.has(engine.id))
        ctx.addIssue({
          code: 'custom',
          path: ['engines', index, 'id'],
          message: 'Engine ids must be unique.',
        });
      ids.add(engine.id);
    }
    for (const [index, exhaust] of (value.visual.exhausts ?? []).entries()) {
      const engine = value.engines
        ? value.engines.find((candidate) => candidate.id === exhaust.engine)
        : exhaust.engine === 'main'
          ? value.engine
          : undefined;
      if (engine?.propulsion !== 'jet')
        ctx.addIssue({
          code: 'custom',
          path: ['visual', 'exhausts', index, 'engine'],
          message: 'An exhaust must name one of the aircraft’s jet engines.',
        });
      if (exhaust.closedRadius !== undefined && exhaust.closedRadius > exhaust.radius)
        ctx.addIssue({
          code: 'custom',
          path: ['visual', 'exhausts', index, 'closedRadius'],
          message: 'A closed nozzle cannot be wider than the open one.',
        });
    }
    exclusiveAnimationChannels(value.visual, ctx, ['visual']);
    const lightIds = new Set<string>();
    for (const [index, light] of (value.visual.lights ?? []).entries()) {
      if (lightIds.has(light.id))
        ctx.addIssue({
          code: 'custom',
          path: ['visual', 'lights', index, 'id'],
          message: 'Light ids must be unique.',
        });
      lightIds.add(light.id);
      const actuator =
        AIRCRAFT_LIGHT_ACTUATORS[light.group ?? AIRCRAFT_LIGHT_DEFAULTS[light.kind].group];
      if (value.actuators?.[actuator] === undefined)
        ctx.addIssue({
          code: 'custom',
          path: ['visual', 'lights', index, 'group'],
          message: `A light's switch group needs its actuator: declare actuators.${actuator}.`,
        });
      if (
        light.part !== undefined &&
        !(value.collisionParts ?? []).some((part) => part.id === light.part)
      )
        ctx.addIssue({
          code: 'custom',
          path: ['visual', 'lights', index, 'part'],
          message: `Unknown collision part ${light.part}.`,
        });
    }
    if (value.visual.cabinLights !== undefined && value.actuators?.cabinLights === undefined)
      ctx.addIssue({
        code: 'custom',
        path: ['visual', 'cabinLights'],
        message: 'Cabin windows need their switch: declare actuators.cabinLights.',
      });
    const partIds = new Set<string>();
    const partNodes = new Set<string>();
    let detachedMass = 0;
    for (const [index, part] of (value.collisionParts ?? []).entries()) {
      if (partIds.has(part.id))
        ctx.addIssue({
          code: 'custom',
          path: ['collisionParts', index, 'id'],
          message: 'Collision part ids must be unique.',
        });
      partIds.add(part.id);
      if (!part.disc && part.probes.length === 0)
        ctx.addIssue({
          code: 'custom',
          path: ['collisionParts', index, 'probes'],
          message: 'A section needs sphere probes or a rotor disc.',
        });
      if (part.disc && !value.visual.rotors.some((rotor) => rotor.node === part.disc?.rotor))
        ctx.addIssue({
          code: 'custom',
          path: ['collisionParts', index, 'disc', 'rotor'],
          message: 'Unknown visual rotor node.',
        });
      const ancestors = new Set([part.id]);
      let parent = part.parent;
      while (parent !== undefined) {
        const support = value.collisionParts?.find((candidate) => candidate.id === parent);
        if (!support || ancestors.has(parent) || part.role === 'body') {
          ctx.addIssue({
            code: 'custom',
            path: ['collisionParts', index, 'parent'],
            message: 'Part parents must exist, be acyclic, and cannot carry the body.',
          });
          break;
        }
        ancestors.add(parent);
        parent = support.parent;
      }
      if (part.fragments?.min.some((v, i) => v >= (part.fragments?.max[i] ?? 0)))
        ctx.addIssue({
          code: 'custom',
          path: ['collisionParts', index, 'fragments'],
          message: 'Fragment bounds must have positive size on every axis.',
        });
      if (part.breakSpeed !== undefined || part.parent !== undefined)
        detachedMass += part.massFraction;
      if (part.role === 'body' && part.breakSpeed !== undefined)
        ctx.addIssue({
          code: 'custom',
          path: ['collisionParts', index, 'breakSpeed'],
          message: 'The body cannot detach.',
        });
      for (const node of part.nodes) {
        if (partNodes.has(node))
          ctx.addIssue({
            code: 'custom',
            path: ['collisionParts', index, 'nodes'],
            message: 'A node can belong to only one collision part.',
          });
        partNodes.add(node);
      }
      for (const engine of part.engines ?? [])
        if (!ids.has(engine))
          ctx.addIssue({
            code: 'custom',
            path: ['collisionParts', index, 'engines'],
            message: `Unknown engine id ${engine}.`,
          });
    }
    if (detachedMass >= 0.8)
      ctx.addIssue({
        code: 'custom',
        path: ['collisionParts'],
        message: 'Detachable sections must leave at least 20% of the aircraft mass.',
      });
    if (value.collisionParts && !value.collisionParts.some((part) => part.role === 'body'))
      ctx.addIssue({
        code: 'custom',
        path: ['collisionParts'],
        message: 'Collision parts must include a body.',
      });
    for (const [index, rotor] of value.visual.rotors.entries())
      if (rotor.engine !== undefined && !ids.has(rotor.engine))
        ctx.addIssue({
          code: 'custom',
          path: ['visual', 'rotors', index, 'engine'],
          message: `Unknown engine id ${rotor.engine}.`,
        });
    if (
      value.guidedFlight &&
      (value.model !== 'airplane' || value.airplane || value.poweredLift || !value.engine)
    )
      ctx.addIssue({
        code: 'custom',
        path: ['guidedFlight'],
        message:
          'Guided flight requires a single engine and airplane controls without wing or powered-lift physics.',
      });
    const expected =
      value.model === 'airplane' ? (value.airplane ?? value.guidedFlight) : value.helicopter;
    if (expected === undefined)
      ctx.addIssue({
        code: 'custom',
        path: [value.model],
        message: `${value.model} configuration is required for model ${value.model}`,
      });
  });

registerComponent(
  'aircraft',
  z.strictObject({
    kind: z.string().min(1).describe('Stable external entity/type id.'),
    spec: aircraftSpecSchema.describe('Complete airplane or helicopter performance configuration.'),
  }),
  {
    owner: 'kernel/aircraft',
    description: 'External airplane/helicopter instance. Y up, Z forward; landing-contact origin.',
    docsRef: 'guide/aircraft.md',
    examples: [
      {
        kind: 'example.airplane',
        spec: {
          label: 'Example airplane',
          model: 'airplane',
          mass: 1200,
          span: 10,
          length: 8,
          height: 3,
          centerOfMass: [0, 1, 0],
          pilotEye: [0, 1.8, 0],
          engine: {
            position: [0, 1, 2.5],
            thrustAxis: [0, 0, 1],
            power: 200000,
            idleRpm: 0.2,
            spoolRate: 0.5,
            rotorAngularSpeed: 200,
          },
          airplane: {
            wingPosition: [0, 1, 0],
            wingArea: 16,
            controlAuthoritySpeed: 45,
            maxControlAuthority: 1.3,
            pitchAuthority: 0.4,
            pitchResponse: 3,
            stallPitchRate: 0.18,
            rollAuthority: 1,
            rollResponse: 2,
            rudderAuthority: 1,
            groundSteerSpeed: 8,
            groundLevelRate: 2,
            maxGroundPitch: 0.2,
            camberAngle: 0.04,
            flapLift: 0.3,
            postStallFlapEffect: 0.4,
            stallAngle: 0.28,
            stallSpeed: 22,
            liftSlope: 4.5,
            postStallLift: 0.2,
            postStallDecay: 2.8,
            profileDrag: 0.025,
            inducedDrag: 0.065,
            gearDrag: 0.018,
            flapDrag: 0.035,
            stallDrag: 0.2,
            propellerEfficiency: 0.8,
            maxThrust: 5000,
            minPropellerSpeed: 40,
            lateralDamping: 0.8,
            brakeDeceleration: 7,
            rollingDeceleration: 0.22,
            groundTrackRate: 12,
          },
          hardLandingSpeed: 4.5,
          hardLandingRoll: 0.3,
          hardLandingPitch: 0.35,
          maxSupportStep: 0.65,
          collisionProbes: [[0, 1, 0]],
          visual: {
            rotors: [{ node: 'propeller', axis: 'z', multiplier: 1 }],
            gearNodes: ['gear'],
            flaps: [{ node: 'flap', axis: 'x', multiplier: -0.45 }],
            ailerons: [{ node: 'aileron', axis: 'x', multiplier: 0.3 }],
            controlStick: { node: 'control-stick', pitchAxis: 'x', rollAxis: 'z' },
            airspeedGaugeMax: 180,
          },
        },
      },
    ],
  },
);
registerComponent(
  'aircraftInput',
  z.strictObject({
    actuators: actuatorInputsSchema
      .optional()
      .describe('Mechanism targets from zero to one, or on/off selections.'),
    mixture: num
      .min(0)
      .max(1)
      .optional()
      .describe('Common mixture: 0 idle cutoff, 1 full rich (default).'),
    propeller: num
      .min(0)
      .max(1)
      .optional()
      .describe('Common propeller lever: 0 minimum governed RPM, 1 maximum (default).'),
    power: num
      .min(0)
      .max(1)
      .describe('Absolute throttle for a plane; collective for a helicopter.'),
    pitch: num.min(-1).max(1).describe('Positive pulls the nose up.'),
    roll: num.min(-1).max(1).describe('Positive banks right.'),
    yaw: num.min(-1).max(1).describe('Positive rudder/pedals turns right.'),
    brake: z.boolean().describe('Ground wheel brake.'),
    engine: z.boolean().describe('Engine on; rotor/propeller spools over time.'),
    engines: z
      .record(
        aircraftEngineId,
        z.strictObject({
          power: num
            .min(0)
            .max(1)
            .optional()
            .describe('Absolute throttle override; omitted inherits common power.'),
          mixture: num
            .min(0)
            .max(1)
            .optional()
            .describe('Individual mixture override; inherits common mixture.'),
          propeller: num
            .min(0)
            .max(1)
            .optional()
            .describe('Individual propeller RPM override; inherits common propeller.'),
          enabled: z
            .boolean()
            .optional()
            .describe('Individual engine switch; common engine switch is the master cutoff.'),
        }),
      )
      .optional()
      .describe(
        'Per-engine pilot overrides by id. Failures live in aircraftState and cannot be cleared by pilot input.',
      ),
    gear: z.boolean().describe('Landing gear extended; helicopter skids are fixed.'),
    flaps: z
      .union([z.boolean(), num.min(0).max(1)])
      .describe('Plane flap selection: boolean up/down or fraction 0..1.'),
    thrustVector: num
      .min(0)
      .max(1)
      .optional()
      .describe('Powered-lift lever: 0 forward to 1 vertical.'),
    cyclicMode: z
      .enum(['assisted', 'direct'])
      .optional()
      .describe(
        'Helicopter cyclic: assisted (default) commands a bounded, self-levelling tilt; direct is full authority (loops, rolls, straight down). On a rotor block direct is the swashplate itself, about a trim that starts where the assist had it and follows a held stick; without one it commands pitch and roll rates and is assisted on the ground.',
      ),
    pedalMode: z
      .enum(['assisted', 'direct'])
      .optional()
      .describe(
        "A helicopter's pedals where it flies on its rotors: assisted asks for a rate of turn and the tail rotor is worked to give it; direct is the tail rotor's pitch, about a trim that starts where the assist had the pedals and follows a held pedal. Default: as cyclicMode.",
      ),
    controlMode: z
      .enum(['assisted', 'direct'])
      .optional()
      .describe(
        'Airplane controls with surfaces: assisted (default) holds the flight path and coordinates the rudder; direct moves elevator, ailerons and rudder themselves. Ignored by fly-by-wire types.',
      ),
    pitchTrim: num
      .min(-1)
      .max(1)
      .optional()
      .describe(
        'Elevator trim rate in direct control, -1 nose down to 1 nose up. Omitted, the trim follows a held stick slowly.',
      ),
  }),
  {
    owner: 'kernel/aircraft',
    description: 'Pilot flight controls. Power is retained when input keys are released.',
    docsRef: 'guide/aircraft.md',
    examples: [
      { power: 0, pitch: 0, roll: 0, yaw: 0, brake: true, engine: false, gear: true, flaps: false },
    ],
  },
);
registerComponent(
  'aircraftState',
  z.strictObject({
    actuators: actuatorPositionsSchema
      .optional()
      .describe('Current mechanism positions and cycle phases, from zero to one.'),
    damage: z
      .record(
        z.string(),
        z.strictObject({
          integrity: num.min(0).max(1).describe('Remaining joint integrity, 0 broken to 1 intact.'),
          detached: z
            .boolean()
            .describe('Section has separated and no longer supplies lift or collision probes.'),
        }),
      )
      .optional()
      .describe('Persistent section integrity and separation, keyed by collision part id.'),
    debris: z
      .array(
        z.strictObject({
          part: z.string().min(1).describe('Owning collision section id.'),
          pos: vec3.describe('Section center in world meters.'),
          rot: quat.describe('World-space section orientation quaternion.'),
          velocity: vec3.describe(
            'World velocity in m/s, inherited at separation including travel boost.',
          ),
          angularVelocity: vec3.describe('Local angular velocity about +X, +Y and +Z, rad/s.'),
          age: num
            .nonnegative()
            .describe('Simulated seconds since separation; expires at 20 seconds.'),
        }),
      )
      .max(64)
      .optional()
      .describe(
        'Detached sections in world coordinates, simulated for 20 seconds. Their removal does not repair the aircraft.',
      ),
    boosted: z.boolean().optional().describe('Speeds include the 4× travel boost; kernel-owned.'),
    mach: num.nonnegative().optional().describe('True airspeed divided by local speed of sound.'),
    equivalentAirspeed: num
      .nonnegative()
      .optional()
      .describe('Airspeed normalized to standard sea-level density, m/s; not calibrated IAS.'),
    overspeed: z
      .boolean()
      .optional()
      .describe(
        'An airframe, surface or rotor speed limit is exceeded; informational, not a speed clamp.',
      ),
    departure: num.min(0).max(1).optional().describe('Developed high-alpha departure fraction.'),
    vortexRing: num
      .min(0)
      .max(1)
      .optional()
      .describe('Rotor vortex-ring severity in powered slow descent.'),
    velocity: vec3.describe('World velocity in meters per second.'),
    yaw: num.describe(
      'Heading in radians, zero +Z. Airplanes report it from transform.rot, which is authoritative.',
    ),
    pitch: num.describe('Nose-up angle in radians (±π/2 at the vertical).'),
    roll: num.describe('Right bank angle in radians; ±π inverted.'),
    pitchRate: num.describe('Body pitch rate, nose up, in radians per second.'),
    rollRate: num.describe('Body roll rate, right wing down, in radians per second.'),
    yawRate: num
      .optional()
      .describe('Airplane body yaw rate about local +Y (nose left), in rad/s.'),
    elevator: num
      .min(-1)
      .max(1)
      .optional()
      .describe('Airplane elevator position after its travel limit, -1..1.'),
    gearPosition: num
      .min(0)
      .max(1)
      .optional()
      .describe(
        'Landing gear: 0 up and locked, 1 down and locked, between them in transit. Fixed undercarriages stay down.',
      ),
    prone: num
      .min(0)
      .max(1)
      .optional()
      .describe('With a harness: from standing (0) to lying face down (1).'),
    flapPosition: num
      .min(0)
      .max(1)
      .optional()
      .describe(
        'Airplane flaps as a fraction of full travel, 0..1. Starts at the commanded position.',
      ),
    pitchTrim: num
      .optional()
      .describe('Airplane trimmed angle of attack in radians, flown with the stick centered.'),
    elevatorTrim: num
      .min(-1)
      .max(1)
      .optional()
      .describe('Elevator trim in direct control, as a share of full travel.'),
    surfaces: z
      .object({
        elevator: num.describe('Elevator position, -1..1; positive raises the nose.'),
        aileron: num.describe('Aileron position, -1..1; positive rolls right.'),
        rudder: num.describe('Rudder position, -1..1; positive turns the nose right.'),
      })
      .optional()
      .describe('Elevator, aileron and rudder positions, -1..1, when flying on surfaces.'),
    rotor: z
      .object({
        inflow: num.describe('Air the main rotor is pulling down through itself, m/s.'),
        collective: num.describe('Main rotor blade pitch at three quarters radius, radians.'),
        cyclic: z.tuple([num, num]).describe('Swashplate tilt forward and to the left, radians.'),
        pedal: num.describe('Tail rotor blade pitch, radians.'),
        trim: z
          .tuple([num, num])
          .optional()
          .describe('Cyclic trim held in direct control, as shares of full travel.'),
        pedalTrim: num
          .optional()
          .describe(
            'Pedal trim held in direct control, as a share of full travel; positive is right pedal.',
          ),
        torque: num.describe('Torque on the mast as a share of the gearbox limit.'),
      })
      .optional()
      .describe('A helicopter flying on its rotors: its inflow, blade pitches and mast torque.'),
    wheels: z
      .object({
        spin: z.array(num).describe('Wheel speeds in radians per second, one per leg.'),
        load: z.array(num).describe('Load on each leg in newtons.'),
        travel: z
          .array(num)
          .optional()
          .describe(
            "How far the ground holds each leg's strut closed from where it rests, in meters: positive compressed, negative extended, and at the strut's full reach below rest where the wheel hangs clear.",
          ),
      })
      .optional()
      .describe(
        "The undercarriage. An airplane's legs are its nose or tail wheel, left main and right main; a helicopter's the front left, front right, rear left and rear right ends of its skids.",
      ),
    thrustVectorPosition: num
      .min(0)
      .max(1)
      .optional()
      .describe('Actual thrust-vector position after actuator travel, 0 forward to 1 vertical.'),
    sideslip: num
      .optional()
      .describe('Airplane sideslip in radians, positive with the relative wind from the left.'),
    loadFactor: num
      .optional()
      .describe('Airplane aerodynamic and thrust load along its up axis, in g.'),
    fuel: num
      .nonnegative()
      .optional()
      .describe('Fuel remaining in kg when the aircraft declares fuel; absent is full tanks.'),
    buffet: num
      .min(0)
      .max(1)
      .optional()
      .describe(
        'Pre-stall and stalled-wing buffet, 0..1: a cue to shake the view, starting a few degrees before the stall. On a helicopter with a rotor block, its retreating blades.',
      ),
    greyout: num
      .min(0)
      .max(1)
      .optional()
      .describe(
        'Pilot strain under positive g, 0..1: vision starts to dim near 0.3 and is gone at 1.',
      ),
    redout: num.min(0).max(1).optional().describe('Pilot strain under negative g, 0..1.'),
    engines: z
      .record(
        aircraftEngineId,
        z.strictObject({
          rpm: num.min(0).max(1),
          shaftPower: num.nonnegative().optional(),
          combustion: num.min(0).max(1).optional(),
          rotorAngle: num,
          failed: z.boolean(),
          afterburner: num.min(0).max(1).optional(),
          thrust: num
            .nonnegative()
            .describe('Current propeller thrust in newtons; zero for the helicopter shaft engine.'),
        }),
      )
      .optional()
      .describe(
        'Authoritative individual spool, rotor phase, failure and thrust state; initialized by the solver.',
      ),
    rpm: num
      .min(0)
      .max(1)
      .describe('Maximum normalized RPM across all engines; used by common HUDs and exit checks.'),
    rotorAngle: num.describe(
      'First engine rotor phase, wrapped in radians; bind visuals by engine id for independent phases.',
    ),
    airspeed: num.nonnegative().describe('Speed relative to wind in meters per second.'),
    altitudeAGL: num.nonnegative().describe('Height above available terrain in meters.'),
    verticalSpeed: num.describe('Vertical velocity in meters per second.'),
    angleOfAttack: num.describe('Wing incidence relative to airflow in radians.'),
    stalled: z.boolean().describe('Wing beyond useful lift envelope.'),
    grounded: z.boolean().describe('Supported by landing surface.'),
    crashed: z
      .boolean()
      .describe(
        'Airframe damage requiring recovery. Motion continues under forces and collision impulses.',
      ),
    waitingForTerrain: z
      .boolean()
      .describe('Paused at last known position while terrain is unavailable.'),
  }),
  {
    owner: 'kernel/aircraft',
    description:
      'Deterministic flight state, including rotor phase and engine spool, preserved by keyframes.',
    docsRef: 'guide/aircraft.md',
    examples: [
      {
        velocity: [0, 0, 0],
        yaw: 0,
        pitch: 0,
        roll: 0,
        pitchRate: 0,
        rollRate: 0,
        rpm: 0,
        rotorAngle: 0,
        airspeed: 0,
        altitudeAGL: 0,
        verticalSpeed: 0,
        angleOfAttack: 0,
        stalled: false,
        grounded: true,
        crashed: false,
        waitingForTerrain: false,
      },
    ],
  },
);

// Snapshotted after the engine's own registrations above: the vocabulary no document, project,
// or test may take away (see unregisterComponent). Capability packages register later, so
// theirs stay removable — a host that installed them can uninstall them.
const CORE_COMPONENTS: ReadonlySet<string> = new Set(components.keys());
