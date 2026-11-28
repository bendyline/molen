/**
 * Which of the regional catalog's plants a vehicle drives through (`isSoftPlant`): its garden
 * shrubs, hedges and saplings, never its street trees, palms, bamboo, logs or rocks. Guards the
 * rule's stem and height thresholds against the catalog's real presets.
 */
import { readFile } from 'node:fs/promises';
import { isSoftPlant } from '@bendyline/molen-worldgen/kernel';
import { describe, expect, it } from 'vitest';
import { regionalCatalogSchema } from '../src/kernel/regional-content-schema';
import { createRegionalEnvironment } from '../src/kernel/regional-environment';

const json = async (name: string) =>
  JSON.parse(await readFile(new URL(`../../../content/ecology/${name}`, import.meta.url), 'utf8'));
const catalog = regionalCatalogSchema.parse(await json('regional.catalog.json'));
const { plants } = createRegionalEnvironment(
  { atlas: await json('ecoregions.json'), catalogs: [catalog] },
  1,
).library;

const plant = (name: string) => {
  const preset = plants[`molen.ecology.plant.${name}`];
  if (preset === undefined) throw new Error(`no plant ${name}`);
  return preset;
};

describe('soft plants', () => {
  it('lets vehicles through garden shrubs, hedges, ground plants and saplings', () => {
    for (const name of [
      'boxwood',
      'clipped_hedge',
      'laurel_screen',
      'tropical_shrub',
      'oleander',
      'hazel',
      'tea',
      'coffee',
      'grapevine',
      'temperate_sapling',
      'tropical_sapling.slender',
      'conifer_sapling',
    ])
      expect(isSoftPlant(plant(name)), name).toBe(true);
  });

  it('keeps trees, palms, bamboo, cacti, logs and rocks solid', () => {
    for (const name of [
      'fruit_tree',
      'japanese_maple',
      'vine_maple',
      'arborvitae',
      'bamboo',
      'fallen_log',
      'stump',
      'mossy_boulders',
    ])
      expect(isSoftPlant(plant(name)), name).toBe(false);
    for (const preset of Object.values(plants))
      if (['palm', 'cactus', 'mangrove', 'deadwood', 'rock', 'fallenwood'].includes(preset.family))
        expect(isSoftPlant(preset), preset.id).toBe(false);
      else if (preset.height > 8 && preset.family !== 'crop')
        expect(isSoftPlant(preset), preset.id).toBe(false);
  });
});
