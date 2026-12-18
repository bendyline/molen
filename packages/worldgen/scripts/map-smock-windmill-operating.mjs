import './install-deterministic-math.mjs';
import { driveJoints } from '../../../content/worldgen/source/map-structures/map_smock_windmill/models/map-smock-windmill-drivetrain.mjs';
import { millingRamps } from '../../../content/worldgen/source/map-structures/map_smock_windmill/models/map-smock-windmill-interior.mjs';
import {
  buildSmockSkyline,
  buildSmockWindmill,
  galleryRamps,
} from '../../../content/worldgen/source/map-structures/map_smock_windmill/models/map-smock-windmill-model.mjs';
import { rotationTrack } from '../../tooling/scripts/operating-structure-glb.mjs';

const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.9, projection: 'courses' },
  smock: { slot: 'wall', graph: 'wood_painted_lap', roughness: 0.7, projection: 'courses' },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.8, projection: 'long-edge' },
  roof: { slot: 'roof', graph: 'wood_painted_shingle', roughness: 0.79 },
  canvas: { slot: 'roof', graph: 'fabric_canvas', roughness: 0.96, projection: 'long-edge' },
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.56, metallic: 0.14 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23, metallic: 0.14 },
};
const shaftTilt = (10 * Math.PI) / 180;
const baseRig = [
  { name: 'Foundation', key: 'base', origin: [0, 0, 0] },
  { name: 'WindingCap', key: 'cap', parent: 'base', origin: [0, 19.1, 0] },
  { name: 'Windshaft', key: 'windshaft', parent: 'cap', origin: [0, 19.2, 4.6] },
];
const yawTimes = [0, 4, 12, 20, 28, 40];
const yawAngles = [0, 0, 0.26, 0.26, 0.26, 0];
function yawAt(second) {
  const next = yawTimes.findIndex((time) => time > second);
  if (next < 0) return yawAngles.at(-1);
  const mix = (second - yawTimes[next - 1]) / (yawTimes[next] - yawTimes[next - 1]);
  return yawAngles[next - 1] * (1 - mix) + yawAngles[next] * mix;
}
function spin(key, axis, ratio, yawRatio = 0) {
  const times = Array.from({ length: 81 }, (_, i) => i * 0.5);
  return rotationTrack(
    key,
    axis,
    times,
    times.map((t) => ((t * Math.PI) / 4) * ratio + yawAt(t) * yawRatio),
  );
}
const sweptBounds = { min: [-12, 0, -9.4], max: [13.4, 31.1, 9.4] };
export function smockOperatingDefinition(level) {
  const inReach = level >= 2;
  const detailed = level === 1 || level === 3;
  const parts = inReach
    ? [
        ...baseRig,
        ...driveJoints,
        { key: 'steps', name: 'StairTreads', parent: 'base', origin: [0, 0, 0] },
      ]
    : baseRig;
  const build = inReach ? buildSmockWindmill : buildSmockSkyline;
  const tracks = [
    rotationTrack('cap', [0, 1, 0], yawTimes, yawAngles),
    spin('windshaft', [0, Math.sin(shaftTilt), Math.cos(shaftTilt)], 1),
    ...parts
      .filter((part) => part.ratio)
      .map((part) => spin(part.key, part.axis, part.ratio, part.yawRatio)),
  ];
  return {
    name: 'Smock windmill',
    surfaces,
    parts,
    draw: (builders) => build(builders.base, builders, detailed),
    tracks,
    sweptBounds,
    walkRamps: inReach ? [...millingRamps, ...galleryRamps] : undefined,
  };
}
