import { readFileSync } from 'node:fs';
import { signatureBridge } from '../../../../../../../../packages/worldgen/scripts/city-cable-bridge-mesh.mjs';

const { controls } = JSON.parse(
  readFileSync(new URL('../map-frame.json', import.meta.url), 'utf8'),
);

export const buildSkyline = (out) => signatureBridge(controls, out, 0);
export const buildDistrict = (out) => signatureBridge(controls, out, 1);
export const buildMaster = (out) => signatureBridge(controls, out, 2);
