import { readFileSync } from 'node:fs';
import {
  initialVehicleState,
  type MountableData,
  RUNNER_ACROSS_ANGLE,
  stepVehicle,
  type VehicleInputData,
  type VehicleStateData,
} from '@bendyline/molen-kernel/vehicles';
import type { TransformData } from '@bendyline/molen-kernel/world';
import type { VehicleData } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import {
  deriveRig,
  evaluatePose,
  jointTransform,
  poseModelSpace,
  resolveFigureDescriptor,
} from '../src/kernel';
import { cycleRiderPose } from '../src/kernel/riding';
import {
  DEFAULT_FIGURE_LOOK_CATALOG,
  figureFromLook,
  randomFigureLook,
  setFigureLookHeight,
  setFigureLookOption,
} from '../src/look';

const rig = deriveRig(resolveFigureDescriptor({ preset: 'human.adult' }));
const slugs = [
  'standard-motorcycle',
  'cruiser-motorcycle',
  'motor-scooter',
  'city-bicycle',
  'road-bicycle',
  'cargo-bicycle',
  'underbone-moped',
  'electric-moped',
];

type RiderComponents = { vehicle: VehicleData; mountable: MountableData };
const riderComponents = (category: string, slug: string): RiderComponents => {
  const doc = JSON.parse(
    readFileSync(
      new URL(
        `../../../content/entities/source/${category}/${slug}/entity.types.json`,
        import.meta.url,
      ),
      'utf8',
    ),
  );
  return (Object.values(doc.types)[0] as { components: RiderComponents }).components;
};

/** Seat-relative contact error of every effector, for a pose anchored at the pelvis. */
function contactErrors(
  body: ReturnType<typeof deriveRig>,
  riding: NonNullable<ReturnType<typeof cycleRiderPose>>,
  /** Free hands (a sideways rider) are measured from the hips, which move with body size. */
  freeHands = false,
): { hips: number[]; errors: Record<string, number> } {
  const pose = evaluatePose(
    body,
    { mode: 'sit', speed: 0, strideRate: 0, phaseAt: 0, phaseAtTick: 0, modeAtTick: 0 },
    100,
    { tickRate: 60, anchor: 'pelvis', riding },
  );
  const model = poseModelSpace(pose);
  const errors: Record<string, number> = {};
  const hips = [...jointTransform(model, body.index.hips as number).pos];
  for (const name of ['hand.l', 'hand.r', 'foot.l', 'foot.r'] as const) {
    const actual = jointTransform(model, body.index[name] as number).pos;
    const goal = riding.ik[name];
    if (!goal) throw new Error(`Missing rider target ${name}`);
    const from = freeHands && name.startsWith('hand') ? hips : [0, 0, 0];
    errors[name] = Math.hypot(
      ...actual.map((v, axis) => v - (from[axis] as number) - (goal[axis] as number)),
    );
  }
  return { hips, errors };
}
describe('standing, sideways and handlebar riders', () => {
  // The seat of a standing or sideways rider is an adult's hip position; shorter and taller
  // bodies keep their hands and feet on the deck and bars while their hips move.
  const bodies = [1.55, 1.7, 1.9].map((height) =>
    deriveRig(resolveFigureDescriptor({ preset: 'human.adult', height })),
  );
  it.each([
    ['kick-scooter', 'standing'],
    ['skateboard', 'sideways'],
    ['electric-skateboard', 'sideways'],
    // On snow: boots in the ski bindings with a hand on each pole, and across a snowboard.
    ['skis', 'standing'],
    ['snowboard', 'sideways'],
  ])('%s reaches its deck and grips for every body size', (slug, stance) => {
    const components = riderComponents('cycles', slug);
    expect(components.vehicle.spec.cycle?.stance).toBe(stance);
    const states: VehicleStateData[] = [
      { steer: 0 } as VehicleStateData,
      { steer: components.vehicle.spec.maxSteer } as VehicleStateData,
    ];
    if (components.vehicle.spec.cycle?.kick)
      for (let i = 0; i < 6; i++)
        states.push({ steer: 0, kick: 1, pedalAngle: (i * Math.PI) / 3 } as VehicleStateData);
    for (const body of bodies)
      for (const state of states) {
        const riding = cycleRiderPose(components.vehicle, state, components.mountable.seats[0]);
        if (!riding) throw new Error(`No rider pose for ${slug}`);
        expect(riding.stance).toBe(stance);
        const { hips, errors } = contactErrors(body, riding, stance === 'sideways');
        expect(hips[0]).toBeCloseTo(0, 6);
        expect(hips[2]).toBeCloseTo(0, 6);
        for (const [name, error] of Object.entries(errors))
          expect(error, `${slug} ${body.height} ${name} ${JSON.stringify(state)}`).toBeLessThan(
            0.07,
          );
      }
  });

  it("puts a pushing skateboarder's rear foot on the ground beside the board", () => {
    const components = riderComponents('cycles', 'skateboard');
    const seat = components.mountable.seats[0];
    if (!seat) throw new Error('No seat');
    const riding = cycleRiderPose(
      components.vehicle,
      { steer: 0, kick: 1, pedalAngle: 1 } as VehicleStateData,
      seat,
    );
    const foot = riding?.ik['foot.r'];
    if (!foot) throw new Error('No push foot');
    // Seat-relative: down at shoe height, out past the board's toe-side edge.
    expect(foot[1] + seat.position[1]).toBeLessThan(0.12);
    expect(foot[0] + seat.position[0]).toBeLessThan(-0.15);
    expect(riding?.push).toBe(1);
  });

  /** The poses a rider on runners goes through, from the simulation itself. */
  const working = (
    slug: string,
    input: Partial<VehicleInputData>,
    speed: number,
    ticks: number,
  ) => {
    const { vehicle } = riderComponents('cycles', slug);
    const states: VehicleStateData[] = [];
    let at = {
      transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] } as TransformData,
      state: { ...initialVehicleState(), speed },
    };
    for (let tick = 0; tick < ticks; tick++) {
      at = stepVehicle(
        at.transform,
        at.state,
        { throttle: 0, steering: 0, brake: false, ...input },
        vehicle.spec,
        1 / 60,
        {
          groundHeight: () => 0,
          weather: {
            snowCover: { level: -1e5, transition: 0, depth: 0.5, depthGain: 0, maxDepth: 10 },
          },
        },
      );
      if (tick % 6 === 5) states.push(at.state);
    }
    return states;
  };

  it.each([
    ['digging in', { dig: true }, 0, 66],
    ['digging in under way', { dig: true }, 6, 66],
    ['turning round the right pole', { pivot: 1 }, 7, 60],
    ['turning round the left pole', { pivot: -1 }, 7, 60],
    ['skidding', { skid: 1 }, 12, 60],
    ['backing up', { throttle: -1 }, 0, 120],
  ] as const)('keeps a skier on the skis and hands on both poles: %s', (_name, input, speed, ticks) => {
    const { vehicle, mountable } = riderComponents('cycles', 'skis');
    const seat = mountable.seats[0];
    const grips = vehicle.spec.cycle?.grips;
    const states = working('skis', input, speed, ticks);
    expect(states.some((s) => s.poles !== undefined || s.across !== undefined)).toBe(true);
    for (const state of states) {
      const riding = cycleRiderPose(vehicle, state, seat);
      if (!riding || !seat || !grips) throw new Error('No rider pose');
      // Each hand is asked for where the pole's grip has gone (the bar turned with the steering).
      if (state.poles && Math.abs(state.steer) < 1e-6)
        for (const [i, carry] of [state.poles.left, state.poles.right].entries())
          for (let axis = 0; axis < 3; axis++)
            expect(riding.ik[i === 0 ? 'hand.l' : 'hand.r']?.[axis]).toBeCloseTo(
              (grips[i]?.[axis] ?? 0) + (carry.reach[axis] ?? 0) - (seat.position[axis] ?? 0),
              6,
            );
      // Boots never leave the bindings: the two stay as far apart as the skis are.
      const [left, right] = [riding.ik['foot.l'], riding.ik['foot.r']];
      if (!left || !right) throw new Error('No boots');
      expect(Math.hypot(left[0] - right[0], left[2] - right[2])).toBeCloseTo(0.26, 6);
      for (const body of bodies) {
        const { errors } = contactErrors(body, riding);
        for (const [name, error] of Object.entries(errors))
          expect(error, `${body.height} ${name} ${JSON.stringify(state)}`).toBeLessThan(
            name.startsWith('foot') ? 0.02 : 0.12,
          );
      }
    }
  });

  it("turns the skier's legs and the boarder's whole body with runners thrown across", () => {
    for (const slug of ['skis', 'snowboard']) {
      const { vehicle, mountable } = riderComponents('cycles', slug);
      const at = (across: number) =>
        cycleRiderPose(vehicle, { steer: 0, across } as VehicleStateData, mountable.seats[0]);
      expect(at(0)?.across, slug).toBeUndefined();
      // Tips to the right is a turn to the right: negative about the up axis.
      expect(at(1)?.across, slug).toBeCloseTo(-RUNNER_ACROSS_ANGLE, 9);
      expect(at(-1)?.across, slug).toBeCloseTo(RUNNER_ACROSS_ANGLE, 9);
      expect(at(1)?.crouch, slug).toBeGreaterThan(0.5);
      const feet = (across: number): number[] => {
        const ik = at(across)?.ik;
        const [l, r] = [ik?.['foot.l'], ik?.['foot.r']];
        if (!l || !r) throw new Error('No feet');
        return [l[0] - r[0], l[2] - r[2]];
      };
      const [x0 = 0, z0 = 0] = feet(0);
      const [x1 = 0, z1 = 0] = feet(1);
      const turned = Math.acos((x0 * x1 + z0 * z1) / (Math.hypot(x0, z0) * Math.hypot(x1, z1)));
      expect(turned, slug).toBeCloseTo(RUNNER_ACROSS_ANGLE, 6);
    }
  });

  it('puts the hand of a boarder down on the side they turn to', () => {
    const { vehicle, mountable } = riderComponents('cycles', 'snowboard');
    const hands = (plant: number) => {
      const ik = cycleRiderPose(
        vehicle,
        { steer: 0, plant } as VehicleStateData,
        mountable.seats[0],
      )?.ik;
      return { left: ik?.['hand.l'] ?? [0, 0, 0], right: ik?.['hand.r'] ?? [0, 0, 0] };
    };
    const rest = hands(0);
    const toRight = hands(1);
    expect(toRight.right[0]).toBeLessThan(-0.4);
    expect(toRight.right[1]).toBeLessThan(rest.right[1] - 0.3);
    expect(toRight.left).toEqual(rest.left);
    const toLeft = hands(-1);
    expect(toLeft.left[0]).toBeGreaterThan(0.4);
    expect(toLeft.left[1]).toBeLessThan(rest.left[1] - 0.3);
    expect(toLeft.right).toEqual(rest.right);
  });

  it.each([
    ['city-bicycle', 'seated'],
    ['road-bicycle', 'seated'],
    ['cargo-bicycle', 'seated'],
    ['electric-moped', 'seated'],
    ['underbone-moped', 'seated'],
    ['motor-scooter', 'seated'],
    ['standard-motorcycle', 'seated'],
    ['cruiser-motorcycle', 'seated'],
    ['kick-scooter', 'standing'],
  ])("%s walks backward on its rider's feet, down on the ground beside it", (slug, stance) => {
    const components = riderComponents('cycles', slug);
    const seat = components.mountable.seats[0];
    if (!seat || !components.vehicle.spec.cycle?.paddle) throw new Error(`${slug} cannot paddle`);
    // Feet down off: the pose is the riding pose it always was.
    expect(
      cycleRiderPose(components.vehicle, { steer: 0, paddle: 0 } as VehicleStateData, seat),
    ).toEqual(cycleRiderPose(components.vehicle, { steer: 0 } as VehicleStateData, seat));
    const [left, right] = components.vehicle.spec.cycle.footrests;
    // Seated, both feet walk; standing, the rear one does and the front one keeps the deck.
    const walking: ('foot.l' | 'foot.r')[] =
      stance === 'seated' ? ['foot.l', 'foot.r'] : left[2] >= right[2] ? ['foot.r'] : ['foot.l'];
    for (const body of bodies)
      for (let k = 0; k < 8; k++) {
        const riding = cycleRiderPose(
          components.vehicle,
          { steer: 0, paddle: 1, paddleAngle: (k * Math.PI) / 4 } as VehicleStateData,
          seat,
        );
        if (!riding) throw new Error(`No rider pose for ${slug}`);
        if (stance === 'seated') expect(riding.afoot).toBe(1);
        // Planted or stepping, each walking foot is at shoe height out beside the machine.
        for (const name of walking) {
          const foot = riding.ik[name];
          if (!foot) throw new Error(`No ${name}`);
          expect(foot[1] + seat.position[1]).toBeGreaterThan(0.08);
          expect(foot[1] + seat.position[1]).toBeLessThan(0.17);
          expect(Math.abs(foot[0] + seat.position[0])).toBeGreaterThan(0.17);
        }
        // Every body reaches the ground, a seated one coming down off the saddle (never up).
        const { hips, errors } = contactErrors(body, riding);
        for (const name of walking)
          expect(errors[name], `${slug} ${body.height} ${name} ${k}`).toBeLessThan(0.02);
        if (stance === 'seated') expect(hips[1]).toBeLessThanOrEqual(1e-9);
      }
    // A seated rider's feet are half a step apart.
    if (stance === 'seated') {
      const riding = cycleRiderPose(
        components.vehicle,
        { steer: 0, paddle: 1, paddleAngle: 0 } as VehicleStateData,
        seat,
      );
      expect(
        Math.abs((riding?.ik['foot.l']?.[2] ?? 0) - (riding?.ik['foot.r']?.[2] ?? 0)),
      ).toBeGreaterThan(0.1);
    }
  });

  it('drives an auto-rickshaw from the saddle with hands on its bars, passengers seated', () => {
    const components = riderComponents('vehicles', 'auto-rickshaw');
    expect(components.vehicle.spec.cycle).toBeUndefined();
    expect(components.vehicle.spec.handlebar).toBeDefined();
    const [driver, passenger] = components.mountable.seats;
    for (const steer of [-components.vehicle.spec.maxSteer, 0, components.vehicle.spec.maxSteer]) {
      const riding = cycleRiderPose(components.vehicle, { steer } as VehicleStateData, driver);
      if (!riding) throw new Error('No driver pose');
      expect(riding.stance).toBeUndefined();
      const { hips, errors } = contactErrors(rig, riding);
      expect(hips).toEqual([0, 0, 0]);
      for (const [name, error] of Object.entries(errors))
        expect(error, `${name} steer ${steer}`).toBeLessThan(0.07);
    }
    expect(cycleRiderPose(components.vehicle, undefined, passenger)).toBeUndefined();
  });

  it('drives a snowmobile from its seat with hands on the bars and boots on the boards', () => {
    const components = riderComponents('vehicles', 'snowmobile');
    expect(components.vehicle.spec.cycle).toBeUndefined();
    expect(components.vehicle.spec.runners).toBeDefined();
    const [driver, passenger] = components.mountable.seats;
    for (const steer of [-components.vehicle.spec.maxSteer, 0, components.vehicle.spec.maxSteer]) {
      const riding = cycleRiderPose(components.vehicle, { steer } as VehicleStateData, driver);
      if (!riding) throw new Error('No driver pose');
      expect(riding.stance).toBeUndefined();
      const { hips, errors } = contactErrors(rig, riding);
      expect(hips).toEqual([0, 0, 0]);
      for (const [name, error] of Object.entries(errors))
        expect(error, `${name} steer ${steer}`).toBeLessThan(0.07);
    }
    expect(passenger?.role).toBe('passenger');
    expect(cycleRiderPose(components.vehicle, undefined, passenger)).toBeUndefined();
  });
});

describe('seated riders of every body', () => {
  // Every body shape the figure-look catalogue offers, at its shortest, middle and tallest
  // heights: a rider with short legs slides forward and down the saddle to reach the pedals, by
  // one amount through the whole revolution.
  const shapes = DEFAULT_FIGURE_LOOK_CATALOG.categories.find((c) => c.id === 'body')?.options ?? [];
  const riders = (height: number) =>
    shapes.map((option) => ({
      name: `${option.id} ${height} m`,
      rig: deriveRig(
        resolveFigureDescriptor(
          figureFromLook(
            setFigureLookHeight(
              setFigureLookOption(randomFigureLook('r'), 'body', option.id),
              height,
            ),
          ),
        ),
      ),
    }));
  const pose = (body: ReturnType<typeof deriveRig>, riding: ReturnType<typeof cycleRiderPose>) =>
    poseModelSpace(
      evaluatePose(
        body,
        { mode: 'sit', speed: 0, strideRate: 0, phaseAt: 0, phaseAtTick: 0, modeAtTick: 0 },
        100,
        { tickRate: 60, anchor: 'pelvis', riding },
      ),
    );

  it.each(slugs)('%s keeps every rider still on the saddle through a revolution', (slug) => {
    const components = riderComponents('cycles', slug);
    for (const { name, rig: body } of [...riders(1.5), ...riders(1.95)]) {
      let first: number[] | undefined;
      for (let i = 0; i < 8; i++) {
        const riding = cycleRiderPose(
          components.vehicle,
          { pedalAngle: (i * Math.PI) / 4, steer: 0 } as VehicleStateData,
          components.mountable.seats[0],
        );
        const hips = [...jointTransform(pose(body, riding), body.index.hips as number).pos];
        first ??= hips;
        for (const [axis, v] of hips.entries())
          expect(v, `${slug} ${name} crank ${i}`).toBeCloseTo(first[axis] as number, 6);
      }
    }
  });

  it.each(slugs)('%s puts the feet of every body from 1.6 m on the pedals', (slug) => {
    const components = riderComponents('cycles', slug);
    for (const { name, rig: body } of [...riders(1.6), ...riders(1.75), ...riders(1.95)])
      for (let i = 0; i < 8; i++) {
        const riding = cycleRiderPose(
          components.vehicle,
          { pedalAngle: (i * Math.PI) / 4, steer: 0 } as VehicleStateData,
          components.mountable.seats[0],
        );
        if (!riding) throw new Error(`No rider pose for ${slug}`);
        const model = pose(body, riding);
        for (const effector of ['foot.l', 'foot.r'] as const) {
          const actual = jointTransform(model, body.index[effector] as number).pos;
          const goal = riding.ik[effector] as number[];
          // Observed at most 0.07 (a 1.6 m rider at a road bicycle's lowest pedal); allow 0.08.
          expect(
            Math.hypot(...actual.map((v, axis) => v - (goal[axis] as number))),
            `${slug} ${name} ${effector} crank ${i}`,
          ).toBeLessThan(0.08);
        }
      }
  });

  it('leaves an average adult where the saddle puts them', () => {
    for (const slug of slugs) {
      const components = riderComponents('cycles', slug);
      const riding = cycleRiderPose(
        components.vehicle,
        { steer: 0 } as VehicleStateData,
        components.mountable.seats[0],
      );
      const hips = jointTransform(pose(rig, riding), rig.index.hips as number).pos;
      expect(Math.hypot(...hips), slug).toBeLessThan(0.01);
    }
  });
});

describe('cycle rider contact points', () => {
  it.each(
    slugs,
  )('%s anchors the pelvis and reaches grips and pedals throughout a revolution', (slug) => {
    const doc = JSON.parse(
      readFileSync(
        new URL(
          `../../../content/entities/source/cycles/${slug}/entity.types.json`,
          import.meta.url,
        ),
        'utf8',
      ),
    );
    // Source documents own every posture; the pose evaluator has no model-specific branches.
    const components = (
      Object.values(doc.types)[0] as {
        components: { vehicle: VehicleData; mountable: MountableData };
      }
    ).components;
    for (const steer of [-components.vehicle.spec.maxSteer, 0, components.vehicle.spec.maxSteer]) {
      for (let i = 0; i < 8; i++) {
        const riding = cycleRiderPose(
          components.vehicle,
          { pedalAngle: (i * Math.PI) / 4, steer } as VehicleStateData,
          components.mountable.seats[0],
        );
        expect(riding).toBeDefined();
        const pose = evaluatePose(
          rig,
          { mode: 'sit', speed: 0, strideRate: 0, phaseAt: 0, phaseAtTick: 0, modeAtTick: 0 },
          100,
          { tickRate: 60, anchor: 'pelvis', riding },
        );
        const model = poseModelSpace(pose);
        expect(jointTransform(model, rig.index.hips as number).pos).toEqual([0, 0, 0]);
        for (const name of ['hand.l', 'hand.r', 'foot.l', 'foot.r'] as const) {
          const actual = jointTransform(model, rig.index[name] as number).pos;
          const goal = riding?.ik[name];
          if (!goal) throw new Error(`Missing rider target ${name}`);
          expect(
            Math.hypot(...actual.map((v, axis) => v - (goal[axis] as number))),
            `${slug} ${name} steer ${steer} crank ${i}`,
          ).toBeLessThan(0.07);
        }
      }
    }
  });
});
