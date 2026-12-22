import { readFileSync } from 'node:fs';
import {
  bridgeSurfaces,
  signatureBridge,
} from '../../../../../../../../packages/worldgen/scripts/city-cable-bridge-mesh.mjs';
import { westernTransition } from './west-approach.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const { controls } = JSON.parse(
  readFileSync(new URL('../map-frame.json', import.meta.url), 'utf8'),
);

export const surfaces = {
  ...bridgeSurfaces,
  deck: { slot: 'trim', graph: 'concrete_plain', roughness: 0.98, metallic: 0 },
  marking: {
    slot: 'trim',
    localRef: 'palette:#f3f2e8',
    name: 'carriageway paint',
    roughness: 0.87,
    metallic: 0,
  },
};

function build(out, detail) {
  signatureBridge(controls, out, detail);
  westernTransition(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildMaster = outward((out) => build(out, 2));
