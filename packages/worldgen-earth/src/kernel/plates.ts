/**
 * Number plates by region: a `molen/vehicle-plates@1` document of plate designs (the look of a
 * jurisdiction's standard plate, and how its serials run), bound to the road-sign regions (ISO
 * country codes, `us-wa` for a U.S. state). A vehicle's plates are its region's design with a
 * serial drawn from a seed, so the same car reads the same wherever and whenever it is drawn.
 *
 * Serials follow a design's real format but are made up: any likeness to a real registration is
 * chance. Letter runs in the document's `banned` list are never drawn.
 *
 * Related: worldgen's plate-mesh.ts (setting the art on holders), molen-earth's plates.ts.
 */
import { hashJson } from '@bendyline/molen-kernel/determinism';
import {
  getSchema,
  type JsonValue,
  parseIgnoringUnknownKeys,
  registerSchema,
} from '@bendyline/molen-schema';
import {
  hashString,
  type PlateArt,
  type PlateLayer,
  type PlateSerialStyle,
  type PlateText,
  unit01,
} from '@bendyline/molen-worldgen/kernel';
import { z } from 'zod';

/** A serial format and how often it is drawn among its design's formats. */
export interface PlatePattern {
  /**
   * `A` a letter of the design's `letters`, `#` a digit, `[...]` one of the characters listed,
   * anything else as written (`AAA####`, `###-[JKL]AA`).
   */
  pattern: string;
  /** Relative share (default 1). */
  weight?: number;
}

/** The parts of a plate's look the rear plate may change (a British rear plate is yellow). */
export interface PlateRearDoc {
  field?: string;
  border?: PlateArt['border'];
  layers?: PlateLayer[];
  texts?: PlateText[];
  serial?: Partial<PlateSerialStyle>;
}

/** A plate design as written: any field it leaves out comes from the design it `extends`. */
export interface PlateDesignDoc {
  title: string;
  /** What the design depicts and what was simplified or left out. */
  notes?: string;
  /** Pages its look and formats come from. */
  sources?: string[];
  extends?: string;
  size?: [number, number];
  field?: string;
  /** A line round the field; `null` takes away the one a design it extends has. */
  border?: PlateArt['border'] | null;
  layers?: PlateLayer[];
  texts?: PlateText[];
  serial?: PlateSerialStyle;
  patterns?: PlatePattern[];
  /** The letters `A` draws from (default every letter but I, O and Q). */
  letters?: string;
  /** Whether a front plate is carried (default true); without one the front holder stays blank. */
  front?: boolean;
  rear?: PlateRearDoc;
}

export interface VehiclePlatesDoc {
  format: 'molen/vehicle-plates@1';
  version: number;
  notes?: string;
  designs: Record<string, PlateDesignDoc>;
  /** Region ids (the road-sign regions': `us`, `us-wa`, `de`) to design ids. */
  regions: Record<string, string>;
  /** The design wherever neither a region nor its country names one. */
  fallback: string;
  /** Letter runs no serial contains, in capitals. */
  banned?: string[];
}

/** A vehicle's plates: the design they are, their serial, and the art of each end. */
export interface VehiclePlates {
  design: string;
  serial: string;
  /** Absent when the design carries no front plate. */
  front?: PlateArt;
  rear: PlateArt;
}

export interface PlateLibrary {
  /** Hash of the document. */
  readonly hash: string;
  readonly doc: VehiclePlatesDoc;
  /** The design a region takes: its own, else its country's (`us` for `us-wa`), else the fallback. */
  designFor(region: string | undefined): string;
  /** A vehicle's plates in a region, its serial drawn from `seed`. */
  plates(region: string | undefined, seed: string | number): VehiclePlates;
}

const DEFAULT_LETTERS = 'ABCDEFGHJKLMNPRSTUVWXYZ';
const DIGITS = '0123456789';
/** A serial with a banned run is drawn again, at most this many times. */
const REDRAWS = 16;

const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, { error: 'must be "#rrggbb"' });
const unit = z.number().min(0).max(1);
const box = z.tuple([unit, unit, unit, unit]);
const font = z.string().min(1).max(64);
const border = z.strictObject({
  color,
  width: z.number().positive().max(0.2).describe("Share of the plate's height."),
});
const layer = z.union([
  z.strictObject({ color, box }),
  z.strictObject({
    color,
    polygon: z
      .array(z.tuple([unit, unit]))
      .min(3)
      .max(64),
  }),
]);
const text = z.strictObject({
  text: z.string().min(1).max(32),
  font,
  ink: color,
  box,
  letterSpacing: z.number().min(-0.2).max(1).optional(),
});
const serialStyle = z.strictObject({
  font,
  ink: color,
  box,
  letterSpacing: z.number().min(-0.2).max(1).optional(),
});
const design = z.strictObject({
  title: z.string().min(1).max(100),
  notes: z.string().max(2000).optional(),
  sources: z
    .array(z.string().regex(/^https:\/\/\S+$/))
    .max(20)
    .optional(),
  extends: z.string().min(1).optional(),
  size: z.tuple([z.number().min(0.1).max(0.7), z.number().min(0.05).max(0.4)]).optional(),
  field: color.optional(),
  border: border.nullable().optional(),
  layers: z.array(layer).max(12).optional(),
  texts: z.array(text).max(4).optional(),
  serial: serialStyle.optional(),
  patterns: z
    .array(
      z.strictObject({
        pattern: z.string().min(1).max(24),
        weight: z.number().positive().optional(),
      }),
    )
    .min(1)
    .max(12)
    .optional(),
  letters: z
    .string()
    .regex(/^[A-Z]+$/)
    .optional(),
  front: z.boolean().optional(),
  rear: z
    .strictObject({
      field: color.optional(),
      border: border.optional(),
      layers: z.array(layer).max(12).optional(),
      texts: z.array(text).max(4).optional(),
      serial: serialStyle.partial().optional(),
    })
    .optional(),
});
const platesSchema = z.strictObject({
  format: z.literal('molen/vehicle-plates@1'),
  version: z.number().int().min(1),
  notes: z.string().max(4000).optional(),
  designs: z.record(z.string().regex(/^[a-z0-9][a-z0-9-]*$/), design),
  regions: z.record(z.string().regex(/^[a-z]{2}(-[a-z0-9]{1,3})?$/), z.string().min(1)),
  fallback: z.string().min(1),
  banned: z
    .array(z.string().regex(/^[A-Z]{2,8}$/))
    .max(500)
    .optional(),
}) as unknown as z.ZodType<VehiclePlatesDoc>;

/** A design with everything it inherits, as its plates are drawn. */
interface ResolvedDesign {
  front?: PlateArt;
  rear: PlateArt;
  patterns: PlatePattern[];
  letters: string;
}

/** Validate a vehicle plates document: every design it names exists and resolves completely. */
export function validateVehiclePlates(data: unknown): VehiclePlatesDoc {
  const doc = parseIgnoringUnknownKeys(platesSchema, data);
  resolveDesigns(doc);
  return doc;
}

function resolveDesigns(doc: VehiclePlatesDoc): Map<string, ResolvedDesign> {
  const known = (id: string, where: string): void => {
    if (!Object.hasOwn(doc.designs, id))
      throw new Error(`Plates ${where} names unknown design: ${id}`);
  };
  known(doc.fallback, 'fallback');
  for (const [region, id] of Object.entries(doc.regions)) known(id, `region ${region}`);
  const merged = new Map<string, PlateDesignDoc>();
  const merge = (id: string, seen: string[]): PlateDesignDoc => {
    const cached = merged.get(id);
    if (cached !== undefined) return cached;
    if (seen.includes(id))
      throw new Error(`Plate design extends itself: ${[...seen, id].join(' > ')}`);
    const own = doc.designs[id] as PlateDesignDoc;
    let result = own;
    if (own.extends !== undefined) {
      known(own.extends, `design ${id}`);
      const parent = merge(own.extends, [...seen, id]);
      result = { ...parent, ...own };
      if (own.rear === undefined && parent.rear !== undefined) result.rear = parent.rear;
    }
    merged.set(id, result);
    return result;
  };
  const resolved = new Map<string, ResolvedDesign>();
  for (const id of Object.keys(doc.designs)) {
    const d = merge(id, []);
    const missing = (['size', 'field', 'serial', 'patterns'] as const).filter(
      (key) => d[key] === undefined,
    );
    if (missing.length > 0)
      throw new Error(`Plate design ${id} lacks ${missing.join(', ')} (own or inherited)`);
    const art: PlateArt = {
      size: d.size as [number, number],
      field: d.field as string,
      ...(d.border ? { border: d.border } : {}),
      ...(d.layers !== undefined ? { layers: d.layers } : {}),
      ...(d.texts !== undefined ? { texts: d.texts } : {}),
      serial: d.serial as PlateSerialStyle,
    };
    const r = d.rear;
    const rear: PlateArt =
      r === undefined
        ? art
        : {
            ...art,
            ...(r.field !== undefined ? { field: r.field } : {}),
            ...(r.border !== undefined ? { border: r.border } : {}),
            ...(r.layers !== undefined ? { layers: r.layers } : {}),
            ...(r.texts !== undefined ? { texts: r.texts } : {}),
            serial: { ...art.serial, ...r.serial } as PlateSerialStyle,
          };
    resolved.set(id, {
      ...(d.front !== false ? { front: art } : {}),
      rear,
      patterns: d.patterns as PlatePattern[],
      letters: d.letters ?? DEFAULT_LETTERS,
    });
  }
  return resolved;
}

/**
 * A serial from `patterns` (see `PlatePattern`), drawn from `seed`: the same seed gives the same
 * serial. Serials holding a `banned` run are drawn again.
 */
export function plateSerial(
  patterns: readonly PlatePattern[],
  seed: string | number,
  options: { letters?: string; banned?: readonly string[] } = {},
): string {
  const letters = options.letters ?? DEFAULT_LETTERS;
  const banned = options.banned ?? [];
  let serial = '';
  for (let attempt = 0; attempt <= REDRAWS; attempt++) {
    // One hash of the seed, then a mixed draw per choice: the string hash alone does not mix, and
    // draws keyed by neighbouring strings were so alike that 2,000 cars shared 337 serials.
    const base = hashString(attempt === 0 ? String(seed) : `${seed}#${attempt}`);
    const total = patterns.reduce((sum, p) => sum + (p.weight ?? 1), 0);
    let pick = unit01(base, 0) * total;
    let chosen = patterns[patterns.length - 1] as PlatePattern;
    for (const p of patterns) {
      pick -= p.weight ?? 1;
      if (pick < 0) {
        chosen = p;
        break;
      }
    }
    serial = '';
    const source = chosen.pattern;
    let position = 0;
    for (let i = 0; i < source.length; i++) {
      const c = source[i] as string;
      let set: string | undefined;
      if (c === 'A') set = letters;
      else if (c === '#') set = DIGITS;
      else if (c === '[') {
        const close = source.indexOf(']', i + 1);
        if (close > i + 1) {
          set = source.slice(i + 1, close);
          i = close;
        }
      }
      if (set === undefined) {
        serial += c;
        continue;
      }
      serial += set[Math.floor(unit01(base, ++position) * set.length)] as string;
    }
    const runs = serial.replace(/[^A-Z]+/g, ' ');
    if (!banned.some((run) => runs.includes(run))) break;
  }
  return serial;
}

/** Build the plate library from its document (validated here). */
export function createPlateLibrary(data: unknown): PlateLibrary {
  const doc = parseIgnoringUnknownKeys(platesSchema, data);
  const designs = resolveDesigns(doc);
  const designFor = (region: string | undefined): string => {
    const id = region?.toLowerCase();
    if (id !== undefined) {
      const own = doc.regions[id];
      if (own !== undefined) return own;
      const country = doc.regions[id.split('-')[0] as string];
      if (country !== undefined) return country;
    }
    return doc.fallback;
  };
  return {
    hash: hashJson(doc as unknown as JsonValue),
    doc,
    designFor,
    plates(region, seed) {
      const id = designFor(region);
      const d = designs.get(id) as ResolvedDesign;
      const serial = plateSerial(d.patterns, seed, {
        letters: d.letters,
        ...(doc.banned !== undefined ? { banned: doc.banned } : {}),
      });
      return {
        design: id,
        serial,
        ...(d.front !== undefined ? { front: d.front } : {}),
        rear: d.rear,
      };
    },
  };
}

// Documentation example only; the document is content (the molen.earth pack).
const EXAMPLE: VehiclePlatesDoc = {
  format: 'molen/vehicle-plates@1',
  version: 1,
  designs: {
    plain: {
      title: 'Plain plate',
      size: [0.305, 0.152],
      field: '#f4f5f2',
      serial: { font: 'condensed', ink: '#1d2c5e', box: [0.08, 0.2, 0.92, 0.78] },
      patterns: [{ pattern: 'AAA####' }],
    },
  },
  regions: { us: 'plain' },
  fallback: 'plain',
};

export function registerVehiclePlatesSchema(): void {
  if (getSchema('vehicle-plates') === undefined)
    registerSchema('vehicle-plates', platesSchema, {
      id: 'molen/vehicle-plates@1',
      title: 'Vehicle number plates',
      description:
        'Number plate designs by region (field, shapes, fixed lines, serial formats) and the regions that take them; serials are made up from a seed.',
      examples: [EXAMPLE as unknown as JsonValue],
      docsRef: 'guide/regional-fleets.md',
    });
}
