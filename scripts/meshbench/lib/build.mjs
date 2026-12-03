/**
 * From a model's answer to a GLB, whatever the format. The result says which stage failed
 * (extract, parse, compile, build, glb) so feedback and the funnel can name it.
 */
import { extractAnswer, parseJsonWithPosition } from './extract.mjs';
import { ObjError, parseObj } from './formats/obj.mjs';
import { CompileError, compileParts } from './formats/parts.mjs';
import { decodeGlb, encodeGlb, GlbError } from './glb.mjs';

/**
 * @param {'three'|'parts'|'obj'} format
 * @param {string} reply the model's whole reply
 * @param {{ buildThree: (source: string) => Promise<any> }} renderer
 * @returns {Promise<{ ok: true, source: string, glb: Buffer, parts: any[], notes: string[] }
 *   | { ok: false, stage: string, source: string | null, error: string, notes: string[] }>}
 */
export async function buildAnswer(format, reply, renderer) {
  const extracted = extractAnswer(reply, format);
  if ('error' in extracted)
    return { ok: false, stage: 'extract', source: null, error: extracted.error, notes: [] };
  return buildSource(format, extracted.source, renderer, extracted.notes);
}

export async function buildSource(format, source, renderer, notes = []) {
  let glb;
  if (format === 'parts') {
    const parsed = parseJsonWithPosition(source);
    if ('error' in parsed) return { ok: false, stage: 'parse', source, error: parsed.error, notes };
    try {
      const compiled = compileParts(parsed.value);
      notes.push(...compiled.warnings);
      glb = Buffer.from(await encodeGlb(compiled.parts, { name: compiled.name }));
    } catch (error) {
      if (error instanceof CompileError)
        return { ok: false, stage: 'compile', source, error: error.message, notes };
      throw error;
    }
  } else if (format === 'obj') {
    try {
      const parsed = parseObj(source);
      notes.push(...parsed.warnings);
      glb = Buffer.from(await encodeGlb(parsed.parts));
    } catch (error) {
      if (error instanceof ObjError)
        return { ok: false, stage: 'parse', source, error: error.message, notes };
      throw error;
    }
  } else if (format === 'three') {
    const built = await renderer.buildThree(source);
    notes.push(...(built.notes ?? []));
    if (!built.ok) return { ok: false, stage: 'build', source, error: built.error, notes };
    glb = built.bytes;
  } else {
    throw new Error(`unknown format ${format}`);
  }
  try {
    const decoded = await decodeGlb(glb);
    notes.push(...decoded.notes);
    return { ok: true, source, glb, parts: decoded.parts, notes };
  } catch (error) {
    if (error instanceof GlbError)
      return { ok: false, stage: 'glb', source, error: error.message, notes };
    throw error;
  }
}
