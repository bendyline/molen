import { rasterizeGraph } from './matgraph-raster';
import type { MatGraphDoc, MatNode } from './matgraph-types';
import type { BakedMaterial } from './types';

type Node = MatNode;

const MAX_GRAPH_NODES = 256;
const MAX_GRAPH_DEPTH = 64;

// Every parameter each node type reads. `bakeMatGraph` takes a *validated* document — one whose
// schema defaults have been applied — and this table is how it refuses anything else: an
// unvalidated doc has `undefined` where a default belongs, fbm then multiplies by undefined and
// every sample is NaN, which Math.round(NaN * 255) quietly stores as 0. A plausible-looking flat
// texture is the worst possible failure mode, so bake loudly refuses instead.
const REQUIRED_PARAMS = new Map<string, readonly string[]>([
  ['const', ['value']],
  ['uv', []],
  ['uv-transform', ['scale', 'offset', 'rotateDeg']],
  ['noise', ['kind', 'octaves', 'lacunarity', 'gain', 'scale', 'seedOffset']],
  ['worley', ['scale', 'jitter', 'output']],
  ['gradient', ['kind', 'angleDeg']],
  ['checker', ['scale']],
  ['bricks', ['rows', 'cols', 'mortarWidth', 'offset', 'output']],
  ['ramp', ['stops']],
  ['blend', ['mode', 'factor']],
  ['threshold', ['edge', 'smoothness']],
  ['invert', []],
  ['levels', ['inMin', 'inMax', 'gamma', 'outMin', 'outMax']],
  ['height-to-normal', ['strength']],
]);

const VALIDATE_HINT =
  "bake a validated document — validateByKind('matgraph', doc) applies the schema defaults";

/** Every number reachable from a parameter value must be finite (NaN/Infinity poison a texture). */
function allFinite(value: unknown): boolean {
  if (typeof value === 'number') return Number.isFinite(value);
  if (Array.isArray(value)) return value.every(allFinite);
  if (typeof value === 'object' && value !== null) return Object.values(value).every(allFinite);
  return value !== undefined;
}

function assertNodeParams(node: Node): void {
  const required = REQUIRED_PARAMS.get(node.type);
  if (required === undefined) {
    throw new Error(
      `material graph node "${node.id}" has unknown type "${node.type}" — known types: ${[...REQUIRED_PARAMS.keys()].join(', ')}`,
    );
  }
  const params = (node as { params?: Record<string, unknown> }).params;
  if (required.length > 0 && (params === null || typeof params !== 'object')) {
    throw new Error(
      `material graph node "${node.id}" (${node.type}) has no params — ${VALIDATE_HINT}`,
    );
  }
  for (const key of required) {
    const value = (params as Record<string, unknown>)[key];
    if (value === undefined) {
      throw new Error(
        `material graph node "${node.id}" (${node.type}) is missing params.${key} — ${VALIDATE_HINT}`,
      );
    }
    if (!allFinite(value)) {
      throw new Error(
        `material graph node "${node.id}" (${node.type}) has a non-finite params.${key} — ${VALIDATE_HINT}`,
      );
    }
  }
}

/** Refuse anything but a validated, acyclic graph, and list its nodes inputs first. */
function orderNodes(doc: MatGraphDoc): Node[] {
  if (!Array.isArray(doc.nodes) || doc.nodes.length < 1 || doc.nodes.length > MAX_GRAPH_NODES) {
    throw new Error(`material graph must contain 1..${MAX_GRAPH_NODES} nodes`);
  }
  if (!Number.isFinite(doc.seed)) {
    throw new Error(
      `material graph has a non-finite seed (${String(doc.seed)}) — ${VALIDATE_HINT}`,
    );
  }
  if (doc.outputs === null || typeof doc.outputs !== 'object') {
    throw new Error(`material graph has no outputs map — ${VALIDATE_HINT}`);
  }
  const byId = new Map<string, Node>();
  for (const node of doc.nodes) {
    assertNodeParams(node);
    byId.set(node.id, node);
  }
  const state = new Map<string, number>(); // 0=unseen,1=onstack,2=done
  const path: string[] = [];
  const ordered: Node[] = [];
  const visit = (id: string): void => {
    const s = state.get(id) ?? 0;
    if (s === 2) return;
    if (s === 1) {
      const cycle = [...path.slice(path.indexOf(id)), id].join(' → ');
      throw new Error(`material graph has a cycle: ${cycle}`);
    }
    state.set(id, 1);
    path.push(id);
    if (path.length > MAX_GRAPH_DEPTH) {
      throw new Error(`material graph depth exceeds the limit of ${MAX_GRAPH_DEPTH}`);
    }
    const node = byId.get(id) as Node;
    const inputs = [node.input, ...Object.values(node.inputs ?? {})];
    for (const input of inputs) if (input !== undefined && byId.has(input)) visit(input);
    path.pop();
    state.set(id, 2);
    ordered.push(node);
  };
  for (const node of doc.nodes) visit(node.id);
  return ordered;
}

/**
 * Bake a validated material graph into per-slot RGBA textures.
 *
 * The document must have been through the schema (`validateByKind('matgraph', doc)`) so every
 * parameter default is applied — an unvalidated document is rejected rather than baked into a
 * silently wrong (usually flat) texture.
 *
 * `size` rasterizes the same picture at another number of pixels than the document's.
 */
export function bakeMatGraph(
  doc: MatGraphDoc,
  options: { size?: readonly [number, number] } = {},
): BakedMaterial {
  if (
    (doc.alphaCoverage !== undefined && typeof doc.alphaCoverage !== 'boolean') ||
    (doc.alphaCoverage && (doc.alphaTest !== undefined || !doc.outputs?.baseColor))
  ) {
    throw new Error(
      `material graph alphaCoverage requires baseColor and excludes alphaTest — ${VALIDATE_HINT}`,
    );
  }
  if (
    doc.alphaTest !== undefined &&
    (!Number.isFinite(doc.alphaTest) || doc.alphaTest < 0 || doc.alphaTest > 1)
  ) {
    throw new Error(
      `material graph alphaTest must be finite and between 0 and 1 — ${VALIDATE_HINT}`,
    );
  }
  if (!Array.isArray(doc.size) || doc.size.length !== 2) {
    throw new Error(`material graph has no size [width, height] — ${VALIDATE_HINT}`);
  }
  const nodes = orderNodes(doc);
  const slots = rasterizeGraph(nodes, doc.outputs, doc.seed, options.size ?? doc.size, doc.size);
  return {
    slots,
    meta: {
      filter: 'linear',
      ...(doc.alphaTest === undefined ? {} : { alphaTest: doc.alphaTest }),
      ...(doc.alphaCoverage ? { alphaCoverage: true } : {}),
    },
  };
}
