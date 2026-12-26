/** Shared by the kernel, mirrored figure kind and Earth avatar renderer. No host state. */
import { dmath as m, type Vec3 } from '@bendyline/molen-kernel/determinism';
import {
  RUNNER_ACROSS_ANGLE,
  type SeatData,
  strokeBend,
  type VehicleStateData,
} from '@bendyline/molen-kernel/vehicles';
import type { AircraftData, AircraftStateData, VehicleData } from '@bendyline/molen-schema';
import type { PoseEvalOptions } from './pose';

/** Meters a hanging pilot's body moves for a full pull or push of the bar, and in a brisk roll. */
const WEIGHT_SHIFT = 0.2;

/**
 * How somebody in an aircraft's `harness` hangs (see `AircraftSpec.harness`), relative to their
 * seat: on their feet on the ground, face down in flight, a pilot's weight following the bar.
 * Undefined for any other aircraft or seat.
 */
export function harnessPose(
  aircraft: AircraftData | undefined,
  state: AircraftStateData | undefined,
  seat: SeatData | undefined,
): PoseEvalOptions['hanging'] {
  const held = seat === undefined ? undefined : aircraft?.spec.harness?.seats[seat.id];
  if (seat === undefined || held === undefined) return undefined;
  const relative = (p: Vec3): Vec3 => [
    p[0] - seat.position[0],
    p[1] - seat.position[1],
    p[2] - seat.position[2],
  ];
  const pair = ([left, right]: [Vec3, Vec3]): [Vec3, Vec3] => [relative(left), relative(right)];
  return {
    prone: state?.prone ?? 0,
    hips: relative(held.hips),
    ground: -seat.position[1],
    grips: pair(held.grips),
    ...(held.carry !== undefined ? { carry: pair(held.carry) } : {}),
    shift: [
      -WEIGHT_SHIFT * m.clamp(2 * (state?.rollRate ?? 0), -1, 1),
      -WEIGHT_SHIFT * m.clamp(state?.elevator ?? 0, -1, 1),
    ],
  };
}

/**
 * The pushing foot's path beside the board, in model space, at push phase `phase` (0–1): planted
 * ahead, driven back along the ground for half the cycle, then lifted and swung forward again.
 */
function pushFoot(phase: number, side: number, front: number, back: number): Vec3 {
  const x = side * 0.23;
  if (phase < 0.5) {
    const t = m.smoothstep(phase / 0.5);
    return [x, 0.085, front + (back - front) * t];
  }
  const t = (phase - 0.5) / 0.5;
  return [x, 0.085 + 0.13 * m.sin(m.PI * t), back + (front - back) * m.smoothstep(t)];
}

/**
 * A foot walking a cycle backward, in model space, at walk phase `phase` (0–1): planted a little
 * behind the hips and pushed forward along the ground at the ground's own pace (which sends the
 * machine back) for 60% of the step, then lifted and set down behind the hips again. `x` is the
 * foot's distance out to the side. The planted stretch, 0.35 m, is 60% of the kernel's
 * `PADDLE_STRIDE`, so a planted foot keeps still on the ground.
 */
function paddleFoot(phase: number, x: number, hips: number): Vec3 {
  const back = hips - 0.15,
    front = hips + 0.2;
  if (phase < 0.6) return [x, 0.085, back + (front - back) * (phase / 0.6)];
  const t = (phase - 0.6) / 0.4;
  return [x, 0.085 + 0.08 * m.sin(m.PI * t), front + (back - front) * m.smoothstep(t)];
}

/**
 * The rider's posture and hand/foot targets for the driver of a handlebar-steered vehicle: a
 * cycle (seated, standing or sideways, see `CycleSpec.stance`) or a non-leaning vehicle with
 * `spec.handlebar`. Undefined for every other vehicle and seat.
 *
 * On runners the body follows what the rider is doing with them: hands on the poles wherever
 * `vehicleState.poles` carries them, folding over a double push, sunk into a turn round a planted
 * pole (a boarder's hand down on the snow), and legs swung with the skis or board thrown across
 * the way.
 */
export function cycleRiderPose(
  vehicle: VehicleData | undefined,
  state: VehicleStateData | undefined,
  seat: SeatData | undefined,
): PoseEvalOptions['riding'] {
  const spec = vehicle?.spec;
  const cycle = spec?.cycle;
  const contacts = cycle ?? spec?.handlebar;
  if (contacts === undefined || seat?.role !== 'driver') return undefined;
  const stance = cycle?.stance ?? 'seated';
  const relative = (p: Vec3): Vec3 => [
    p[0] - seat.position[0],
    p[1] - seat.position[1],
    p[2] - seat.position[2],
  ];
  const pivot = contacts.handlebarPivot;
  // A sideways rider has no bars to turn: the hands stay where the board carries them.
  const steer = stance === 'sideways' ? 0 : -(state?.steer ?? 0);
  const carried = state?.poles;
  const hands = contacts.grips.map((p, i): Vec3 => {
    const reach = i === 0 ? carried?.left.reach : carried?.right.reach;
    const x = p[0] + (reach?.[0] ?? 0) - pivot[0],
      z = p[2] + (reach?.[2] ?? 0) - pivot[2];
    return relative([
      pivot[0] + x * m.cos(steer) + z * m.sin(steer),
      p[1] + (reach?.[1] ?? 0),
      pivot[2] - x * m.sin(steer) + z * m.cos(steer),
    ]);
  });
  // Thrown across the way, the runners and the boots on them turn about the vehicle's middle.
  const thrown = -(state?.across ?? 0) * RUNNER_ACROSS_ANGLE;
  const swung = (p: Vec3): Vec3 =>
    thrown === 0
      ? p
      : [
          p[0] * m.cos(thrown) + p[2] * m.sin(thrown),
          p[1],
          p[2] * m.cos(thrown) - p[0] * m.sin(thrown),
        ];
  const feet = contacts.footrests.map((p) => relative(swung(p)));
  const plant = state?.plant ?? 0;
  if (stance === 'sideways') {
    // Their free hands go round with their body, and one goes down to the snow inside the turn:
    // the trailing hand in front of them on their toes, the leading one behind on their heels.
    for (const [i, hand] of hands.entries()) hands[i] = swung(hand);
    const down = hands[plant > 0 ? 1 : 0];
    if (plant !== 0 && down !== undefined) {
      const inside = plant > 0 ? -1 : 1;
      const w = m.smoothstep(m.abs(plant));
      down[0] += (inside * 0.55 - down[0]) * w;
      down[1] += (-0.5 - down[1]) * w;
    }
  }
  const pedals = cycle?.pedals;
  if (pedals !== undefined) {
    const angle = state?.pedalAngle ?? 0;
    for (const [i, side] of [
      [0, 1],
      [1, -1],
    ] as const)
      feet[i] = relative([
        pedals.center[0] + side * pedals.halfWidth,
        pedals.center[1] + side * pedals.radius * m.cos(angle) + 0.08,
        pedals.center[2] + side * pedals.radius * m.sin(angle) - 0.06,
      ]);
  }
  // Pushing off: the rear foot leaves the deck for the ground beside it. The board's toe side
  // (where a left-foot-forward rider faces) is its right, -x.
  const push = cycle?.kick !== undefined && stance === 'sideways' ? (state?.kick ?? 0) : 0;
  if (push > 0) {
    const [left, right] = contacts.footrests;
    const rear = left[2] >= right[2] ? 1 : 0;
    const [lead, deck] = rear === 1 ? [left, right] : [right, left];
    const ground = pushFoot((state?.pedalAngle ?? 0) / m.TAU, -1, lead[2] - 0.05, lead[2] - 0.75);
    const lift = 0.5 * push * (1 - push);
    feet[rear] = relative(
      swung([
        deck[0] + (ground[0] - deck[0]) * push,
        deck[1] + (ground[1] - deck[1]) * push + lift,
        deck[2] + (ground[2] - deck[2]) * push,
      ]),
    );
  }
  // Walking it backward (`cycle.paddle`): the feet leave the pedals or footrests for the ground
  // out beside the machine and step it back, half a step apart. A seated rider walks with both
  // feet; a standing or sideways rider keeps the front foot on the deck and walks with the rear
  // one, a sideways rider turning forward to do it, as to push off.
  // A skier's boots stay in the bindings: they push off the poles instead (`poles`).
  const paddle =
    cycle?.paddle !== undefined && spec?.runners?.flat !== true
      ? m.clamp(state?.paddle ?? 0, 0, 1)
      : 0;
  if (paddle > 0) {
    const [left, right] = contacts.footrests;
    const walkers = stance === 'seated' ? [0, 1] : [left[2] >= right[2] ? 1 : 0];
    const phase = (state?.paddleAngle ?? 0) / m.TAU;
    for (const [k, i] of walkers.entries()) {
      const rest = contacts.footrests[i],
        from = feet[i];
      if (rest === undefined || from === undefined) continue;
      const side = stance === 'sideways' ? -1 : i === 0 ? 1 : -1;
      const out =
        side *
        m.max(
          m.abs(rest[0]) + 0.08,
          stance === 'seated' ? 0.24 : stance === 'sideways' ? 0.23 : 0.18,
        );
      const ground = relative(paddleFoot((phase + k * 0.5) % 1, out, seat.position[2]));
      feet[i] = [
        from[0] + (ground[0] - from[0]) * paddle,
        from[1] + (ground[1] - from[1]) * paddle,
        from[2] + (ground[2] - from[2]) * paddle,
      ];
    }
  }
  const turned = stance === 'sideways' ? m.max(push, paddle) : push;
  // Skis lie on the slope across them (the terrain roll); their rider stands plumb on it, one
  // knee bent more than the other, as on any traverse. Where the skis stay flat through a turn,
  // the rider alone leans into it.
  const level =
    stance === 'standing' && spec?.runners !== undefined
      ? (state?.roll ?? 0) - (spec.runners.flat === true ? (state?.bodyRoll ?? 0) : 0)
      : 0;
  // Every place a seated rider's feet must reach whatever the crank: the footrests, or the pedal
  // circle all the way round. The pose slides a rider with short legs forward on the saddle by
  // one amount for all of them, so the body does not shuffle through a revolution (see
  // evaluatePose). The grips are left out: the reach to them changes as the rider leans into a
  // turn, and a slide that followed the steering would rock the rider on the saddle.
  const reach: NonNullable<NonNullable<PoseEvalOptions['riding']>['reach']> = [];
  if (stance === 'seated') {
    for (const [i, effector] of (['foot.l', 'foot.r'] as const).entries()) {
      if (pedals === undefined) {
        const rest = contacts.footrests[i];
        if (rest !== undefined) reach.push({ effector, point: relative(rest) });
        continue;
      }
      const side = i === 0 ? 1 : -1;
      for (let k = 0; k < 8; k++) {
        const angle = (k * m.TAU) / 8;
        reach.push({
          effector,
          point: relative([
            pedals.center[0] + side * pedals.halfWidth,
            pedals.center[1] + side * pedals.radius * m.cos(angle) + 0.08,
            pedals.center[2] + side * pedals.radius * m.sin(angle) - 0.06,
          ]),
        });
      }
    }
  }
  // Folded over the poles in a push, and down into the knees for it, for a turn round a planted
  // pole and to throw the runners across.
  const bend = stance === 'standing' ? strokeBend(state?.stroke ?? 0) : 0;
  const backing = spec?.runners?.flat === true ? m.clamp(state?.paddle ?? 0, 0, 1) : 0;
  const crouch = m.max(
    0.55 * bend,
    m.max(
      (stance === 'sideways' ? 1 : 0.8) * m.abs(plant),
      m.max(0.7 * m.abs(state?.across ?? 0), 0.5 * backing),
    ),
  );
  // A boarder folds down toward their toes for a turn to the right, and sits back for one left.
  const over = stance === 'sideways' ? (plant > 0 ? 0.65 : -0.2) : 0.12;
  return {
    lean:
      contacts.riderLean + m.abs(steer) * 0.2 + 0.5 * bend + over * m.abs(plant) + 0.25 * backing,
    turn: steer,
    ik: { 'hand.l': hands[0], 'hand.r': hands[1], 'foot.l': feet[0], 'foot.r': feet[1] },
    ...(stance !== 'seated' ? { stance } : {}),
    ...(turned > 0 ? { push: turned } : {}),
    ...(level !== 0 ? { level } : {}),
    ...(crouch > 0 ? { crouch } : {}),
    ...(thrown !== 0 ? { across: thrown } : {}),
    ...(reach.length > 0 ? { reach } : {}),
    ...(paddle > 0 && stance === 'seated' ? { afoot: paddle } : {}),
  };
}
