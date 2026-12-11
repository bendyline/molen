import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// Reversing lenses carry their own material (molen-client's vehicle-lamps.ts lights them in
// reverse). The asset import's dedup merges materials alike in everything but their names, so a
// reversing material drawn like the other white optics vanishes from the runtime model; these
// read the committed runtime sidecars, which list the materials the imported models kept.
const assets = new URL('../../../content/entities/assets/molen/entities/vehicle/', import.meta.url);
const materialsOf = async (id: string): Promise<string[]> => {
  const sidecar = JSON.parse(
    await readFile(fileURLToPath(new URL(`${id}/asset.json`, assets)), 'utf8'),
  );
  return (sidecar.materials as { name: string }[]).map((material) => material.name);
};

describe('reversing lamps survive the asset import', () => {
  it.each([
    ['sedan', 'reverse-optics', 'led-optics'],
    ['toyota_camry_2025', 'reverse-optics', 'led-optics'],
    ['box_truck', 'box-lens-reverse', 'box-lens-white'],
    ['auto_rickshaw', 'reverse-optics', undefined],
  ])('%s keeps %s apart from the other white optics', async (id, reversing, white) => {
    const materials = await materialsOf(id);
    expect(materials).toContain(reversing);
    if (white !== undefined) expect(materials).toContain(white);
  });
});
