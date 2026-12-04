import { setBoostMode, World } from '@bendyline/molen-kernel/world';
import { expect, it } from 'vitest';
import { AmbientAgent, type AmbientKind, installAmbient } from '../src/kernel';
import { stepAgents } from '../src/kernel/agents/step';
import { DEFAULT_POLICY } from '../src/kernel/spawn/policy';

// Boost is the player's own travel assist: ambient life keeps its normal pace around them.
it.each([
  'car',
  'pedestrian',
  'train',
  'boat',
  'aircraft',
] as AmbientKind[])('keeps ambient %s at normal speed while the player is boosted', (kind) => {
  const make = () => {
    const world = new World({ tickRate: 60, seed: 'boost' });
    const ambient = installAmbient(world, {
      classes: ['car', 'pedestrian', 'train', 'boat', 'aircraft'],
    });
    const laneClass =
      kind === 'pedestrian'
        ? 'walk'
        : kind === 'train'
          ? 'rail'
          : kind === 'boat'
            ? 'water'
            : 'road';
    ambient.addDocument({
      format: 'molen/transport-network@1',
      ways: [
        {
          class: laneClass === 'walk' ? 'path' : laneClass,
          oneway: true,
          speed: 10,
          width: 30,
          points: [
            [0, 0],
            [100_000, 0],
          ],
        },
      ],
    });
    const lane = [...ambient.network.laneIds()]
      .map((id) => ambient.network.lane(id))
      .find((l) => l?.class === laneClass);
    if (!lane) throw new Error('Missing test lane');
    world.spawnRaw(
      {
        ambientAgent: {
          kind,
          type: 'proxy',
          lane: kind === 'aircraft' ? '' : lane.id,
          s: 1000,
          speed: 10,
          seed: 1,
          length: 2,
          width: 1,
          state: 'move',
          since: 0,
          hops: 0,
          spawnedTick: 0,
          ...(kind === 'aircraft'
            ? { air: { x: 0, z: 0, dx: 1, dz: 0, y0: 1000, y1: 1000, length: 100_000 } }
            : {}),
        },
      },
      'agent',
    );
    world.spawnRaw({ transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] } }, 'player');
    return {
      world,
      env: {
        net: ambient.network,
        policy: DEFAULT_POLICY,
        tick: 0,
        tickRate: 60,
        dt: 1 / 60,
        solids: [],
      },
    };
  };
  const normal = make(),
    boosted = make();
  setBoostMode(boosted.world, 'player', true);
  for (let tick = 0; tick < 120; tick++) {
    stepAgents(normal.world, { ...normal.env, tick });
    stepAgents(boosted.world, { ...boosted.env, tick });
  }
  const a = normal.world.get('agent', AmbientAgent);
  const b = boosted.world.get('agent', AmbientAgent);
  if (!a || !b) throw new Error('Missing test agent');
  expect(a.s).toBeGreaterThan(1000);
  expect(b).toEqual(a);
});
