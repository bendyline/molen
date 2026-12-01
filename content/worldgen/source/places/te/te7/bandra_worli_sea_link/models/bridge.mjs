import { readFileSync } from 'node:fs';
import { bandraWorliBridge } from '../../../../../../../../packages/worldgen/scripts/city-cable-bridge-mesh.mjs';

const { controls } = JSON.parse(
  readFileSync(new URL('../map-frame.json', import.meta.url), 'utf8'),
);

export const buildSkyline = (out) => bandraWorliBridge(controls, out, 0);
export const buildDistrict = (out) => bandraWorliBridge(controls, out, 1);
export const buildMaster = (out) => bandraWorliBridge(controls, out, 2);
