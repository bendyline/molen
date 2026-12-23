import type { RailVehicleProfile, VehicleData } from '@bendyline/molen-schema';
/**
 * `createAmbientRenderer`: draws a main-thread world's ambient agents (the Earth view's shared
 * vehicle world, or any host stepping a World itself). Cars, buses and rail cars are instanced
 * proxies with pooled full models near the camera, pedestrians are procedural figures, aircraft
 * are models or proxies. Everything lives under one group in absolute world coordinates.
 */

import type { SceneAdmission } from '@bendyline/molen-client';
import { MOVING_CASTERS } from '@bendyline/molen-client/instancing';
import type { VehicleLamps } from '@bendyline/molen-client/vehicles';
import { cycleRiderPose, type FigureData, type FigureStyle } from '@bendyline/molen-figures/client';
import type { SeatData, VehicleStateData } from '@bendyline/molen-kernel/vehicles';
import { componentHandle, Transform, type World } from '@bendyline/molen-kernel/world';
import * as THREE from 'three';
import { AmbientAgent, type AmbientAgentData } from '../kernel/components';
import { type AmbientOccupant, type AmbientOccupantSeat, carOccupants } from '../kernel/occupants';
import { DEFAULT_TEMPLATES } from '../kernel/templates';
import { AmbientAircraft, type AmbientAircraftModels } from './aircraft';
import { ProxyBatches } from './batches';
import {
  type AmbientVehicleModels,
  type DetailCandidate,
  type DetailOptions,
  VehicleDetail,
} from './detail';
import { AmbientFigures, type WalkerView } from './figures';
import { OccupantBatches } from './occupants';
import { type ProxyShape, proxyHeight, proxyShapeFor } from './proxies';

export interface AmbientRenderBudget {
  /** Cars drawn with their full model at most. */
  detailedCars: number;
  /**
   * Meters within which a car takes its full model (default 45, the nearest `detailedCars`
   * first); it gives the model back past 1.45 times this, so a car at the edge does not flicker
   * between the two. Farther, the jump from the proxy to the model happens where the car is
   * smaller on screen, and more cars are drawn in full: each is its model's dozens of meshes,
   * drawn again in every shadow cascade it falls in.
   */
  detailedCarReach?: number;
  /** Full vessel models at most (default 4). */
  detailedBoats?: number;
  /** Idle detailed instances per pool (default 4); active instances have separate caps. */
  idleVehicleModels?: number;
  /** Estimated geometry/texture bytes per detail pool, including active and idle (default 32 MiB). */
  vehicleModelBytes?: number;
  /** Concurrent detailed model loads per pool (default 2). */
  vehicleLoads?: number;
  /** Animated (skinned) pedestrians at most. */
  skinnedFigures: number;
  /** Pedestrians beyond this distance (m) are not drawn. */
  figureRadius: number;
  /** Pedestrian pose evaluations per frame. */
  posesPerFrame: number;
  /**
   * People drawn in a car that holds its full model, at most (default 3; 0 draws nobody). The
   * same number tells `carOccupants` who is in a car, so a host that turns a car's people into
   * walkers passes it there too.
   */
  occupantsPerCar?: number;
  /**
   * The most opaque the glass of a car with people in it is drawn (default 0.62), so they show
   * through it. Other traffic keeps its tinted glass.
   */
  occupantGlassOpacity?: number;
}

export interface AmbientRendererOptions {
  /** Default style for pedestrians, riders and car occupants. */
  figureStyle?: FigureStyle;
  world: World;
  /** Parent in absolute world coordinates (e.g. the terrain stream object). */
  parent: THREE.Object3D;
  /** Shader warm-up for new objects (e.g. `renderer.prepareObject`). */
  prepare?: (object: THREE.Object3D) => Promise<void> | void;
  /** Main-thread admission (e.g. `renderer.admission`) for building aircraft models. */
  admission?: SceneAdmission;
  /** Full vehicle models for nearby cars (absent: proxies only). */
  vehicles?: AmbientVehicleModels;
  /** Aircraft models (absent: proxies only). */
  aircraft?: AmbientAircraftModels;
  /** Body heights by type id, for proxies (the kernel stores length and width only). */
  heights?: Readonly<Record<string, number>>;
  /** Rail vehicle silhouettes by type id (`spec.rail.profile`), for train proxies. */
  railProfiles?: Readonly<Record<string, RailVehicleProfile>>;
  /**
   * Car types ridden in the open, by type id: two-wheelers and auto-rickshaws, whose driver is
   * drawn on the saddle (two-wheelers also lean into their turns and draw as two-wheelers).
   */
  riders?: Readonly<Record<string, AmbientRider>>;
  /**
   * Seats of enclosed car types, by type id: who is in a car follows from its seed and these
   * (`carOccupants`), and they are drawn from the chest up in the cars near enough to hold their
   * full model. Absent, or a type left out: nobody is drawn inside.
   */
  occupants?: Readonly<Record<string, readonly AmbientOccupantSeat[]>>;
  /**
   * Dress the cars near enough to hold their full model (number plates), and undo it before a
   * model is freed (`DetailOptions.dress`, `undress`). The candidate carries the agent's seed.
   */
  dress?: Pick<DetailOptions, 'dress' | 'undress'>;
  budget?: Partial<AmbientRenderBudget>;
}

/** The driver drawn on a two- or three-wheeler in traffic. */
export interface AmbientRider {
  /** The vehicle's data; `spec.cycle` or `spec.handlebar` places the hands and feet. */
  vehicle: VehicleData;
  /** The driver seat: the pelvis position in model space. */
  seat: SeatData;
}

/** Per-rider heading history: lean and bar angle follow the turn rate, tick to tick. */
interface Ridden {
  tick: number;
  yaw: number;
  rate: number;
  roll: number;
  figure: FigureData;
  seen: number;
}

export interface AmbientRenderStats {
  cars: number;
  pedestrians: number;
  trains: number;
  aircraft: number;
  boats: number;
  proxies: number;
  detailedCars: number;
  detailedBoats: number;
  figures: number;
  drawBatches: number;
  /** People drawn in cars this frame, and the instanced draws they took. */
  occupants: number;
  occupantBatches: number;
}

export interface AmbientRenderer {
  readonly object: THREE.Group;
  /** Draw the current world state; `camera` is the absolute camera position. */
  update(camera: readonly [number, number, number], dt: number): void;
  /**
   * How dark it is, 0 by day to 1 at night (`earthNightFactor`): aircraft lights glow larger and
   * brighter, and crews turn on cabin and logo lights. Read by the next `update`.
   */
  setNightFactor(factor: number): void;
  /**
   * Whether a car is drawn with its full model now, and that model lights its own headlamps,
   * tail and brake lamps (a host then draws no lamps of its own for it).
   */
  modelled(id: string): boolean;
  /** A car type's lamps as its model draws them (lens centres, model frame), once one has loaded. */
  lampsOf(type: string): VehicleLamps | undefined;
  setBudget(budget: Partial<AmbientRenderBudget>): void;
  setVisible(visible: boolean): void;
  stats(): AmbientRenderStats;
  dispose(): void;
}

/** How far past `detailedCarReach` a car drawn in full keeps its model (45 m in, 65 m out). */
const DETAIL_HOLD = 1.45;
/** Meters past the give-back distance a car is still offered as a candidate. */
const CANDIDATE_MARGIN = 15;

const DEFAULT_BUDGET: AmbientRenderBudget = {
  detailedCars: 8,
  detailedCarReach: 45,
  detailedBoats: 4,
  skinnedFigures: 32,
  figureRadius: 120,
  posesPerFrame: 20,
  occupantsPerCar: 3,
  occupantGlassOpacity: 0.62,
};

/** A detailed car's people, kept while the car is drawn: who they are does not change. */
interface Seated {
  seed: number;
  type: string;
  max: number;
  people: readonly AmbientOccupant[];
  seen: number;
}

const FADE_TICKS = 30;
const Figure = componentHandle('figure');

export function createAmbientRenderer(options: AmbientRendererOptions): AmbientRenderer {
  const { world } = options;
  const object = new THREE.Group();
  object.name = 'ambient';
  object.userData[MOVING_CASTERS] = true;
  options.parent.add(object);
  const batches = new ProxyBatches(options.prepare);
  object.add(batches.group);
  let budget: AmbientRenderBudget = { ...DEFAULT_BUDGET, ...options.budget };
  const occupantsPerCar = (): number => Math.max(0, Math.floor(budget.occupantsPerCar ?? 3));
  const detail =
    options.vehicles !== undefined
      ? new VehicleDetail({
          models: options.vehicles,
          parent: object,
          ...(options.prepare !== undefined ? { prepare: options.prepare } : {}),
          glassOpacity: (type) =>
            options.occupants?.[type] !== undefined && occupantsPerCar() > 0
              ? (budget.occupantGlassOpacity ?? 0.62)
              : undefined,
          ...(options.dress?.dress !== undefined ? { dress: options.dress.dress } : {}),
          ...(options.dress?.undress !== undefined ? { undress: options.dress.undress } : {}),
        })
      : undefined;
  // People are drawn only in cars that hold a model, so without models there is nobody to draw.
  const occupants =
    detail !== undefined && options.occupants !== undefined
      ? new OccupantBatches(options.prepare, undefined, options.figureStyle)
      : undefined;
  if (occupants !== undefined) object.add(occupants.group);
  const seated = new Map<string, Seated>();
  const boatDetail =
    options.vehicles !== undefined
      ? new VehicleDetail({
          models: options.vehicles,
          parent: object,
          near: 1200,
          far: 1500,
          ...(options.prepare !== undefined ? { prepare: options.prepare } : {}),
        })
      : undefined;
  const figures = new AmbientFigures(options.prepare, options.figureStyle);
  object.add(figures.group);
  const aircraft =
    options.aircraft !== undefined
      ? new AmbientAircraft(options.aircraft, object, options.prepare, options.admission)
      : undefined;
  const applyBudget = (): void => {
    detail?.setMax(budget.detailedCars);
    const reach = Math.max(0, budget.detailedCarReach ?? 45);
    detail?.setRange(reach, reach * DETAIL_HOLD);
    boatDetail?.setMax(budget.detailedBoats ?? 4);
    for (const pool of [detail, boatDetail])
      pool?.setCacheBudget({
        ...(budget.idleVehicleModels !== undefined ? { idleModels: budget.idleVehicleModels } : {}),
        ...(budget.vehicleModelBytes !== undefined ? { modelBytes: budget.vehicleModelBytes } : {}),
        ...(budget.vehicleLoads !== undefined ? { concurrentLoads: budget.vehicleLoads } : {}),
      });
    figures.setBudget({
      skinned: budget.skinnedFigures,
      radius: budget.figureRadius,
      posesPerFrame: budget.posesPerFrame,
    });
  };
  applyBudget();
  const colors = new Map<string, THREE.Color>();
  const colorOf = (hex: string | undefined): THREE.Color => {
    const key = hex ?? '#d8d8d4';
    let color = colors.get(key);
    if (color === undefined) {
      color = new THREE.Color(key);
      colors.set(key, color);
    }
    return color;
  };
  const ridden = new Map<string, Ridden>();
  let frame = 0;
  /**
   * The rider's walker for a ridden agent, and the body rotation both draw with: a two-wheeler
   * leans into its turn (a = g tan θ, eased) up to the type's lean limit.
   */
  const ride = (
    id: string,
    agent: Readonly<AmbientAgentData>,
    pos: readonly [number, number, number],
    rot: readonly [number, number, number, number],
    rider: AmbientRider,
    dt: number,
    tick: number,
  ): { rot: [number, number, number, number]; walker: WalkerView } => {
    const [qx, qy, qz, qw] = rot;
    const yaw = Math.atan2(2 * (qx * qz + qw * qy), 1 - 2 * (qx * qx + qy * qy));
    let state = ridden.get(id);
    if (state === undefined) {
      // Dressed as an adult pedestrian of the same seed would be.
      const figure = DEFAULT_TEMPLATES.pedestrian({
        id,
        kind: 'pedestrian',
        type: 'human.adult',
        seed: agent.seed,
      }).figure as FigureData | undefined;
      state = {
        tick,
        yaw,
        rate: 0,
        roll: 0,
        figure: figure ?? { preset: 'human.adult', seed: id },
        seen: frame,
      };
      ridden.set(id, state);
    } else if (tick !== state.tick) {
      let turn = yaw - state.yaw;
      if (turn > Math.PI) turn -= 2 * Math.PI;
      else if (turn < -Math.PI) turn += 2 * Math.PI;
      state.rate = turn / ((tick - state.tick) / world.tickRate);
      state.tick = tick;
      state.yaw = yaw;
    }
    state.seen = frame;
    const spec = rider.vehicle.spec;
    const maxLean = spec.cycle?.maxLean ?? 0;
    const target = Math.max(
      -maxLean,
      Math.min(maxLean, -Math.atan2(agent.speed * state.rate, 9.81)),
    );
    state.roll += (target - state.roll) * Math.min(1, dt * 4);
    let body: [number, number, number, number] = [qx, qy, qz, qw];
    if (maxLean > 0) {
      const s = Math.sin(state.roll / 2),
        c = Math.cos(state.roll / 2);
      body = [qx * c + qy * s, qy * c - qx * s, qz * c + qw * s, qw * c - qz * s];
    }
    const steer = Math.max(
      -spec.maxSteer,
      Math.min(spec.maxSteer, Math.atan2(spec.wheelbase * state.rate, Math.max(1, agent.speed))),
    );
    const seat = new THREE.Vector3(...rider.seat.position).applyQuaternion(
      new THREE.Quaternion(...body),
    );
    return {
      rot: body,
      walker: {
        id: `${id}:rider`,
        figure: state.figure,
        pos: [pos[0] + seat.x, pos[1] + seat.y, pos[2] + seat.z],
        rot: body,
        speed: 0,
        since: agent.spawnedTick,
        hidden: false,
        mode: 'sit',
        anchor: 'pelvis',
        riding: cycleRiderPose(
          rider.vehicle,
          { steer, speed: agent.speed } as VehicleStateData,
          rider.seat,
        ),
      },
    };
  };
  let lastSelect = Number.NEGATIVE_INFINITY;
  let elapsed = 0;
  let night = 0;
  let counts: AmbientRenderStats = {
    cars: 0,
    pedestrians: 0,
    trains: 0,
    aircraft: 0,
    boats: 0,
    proxies: 0,
    detailedCars: 0,
    detailedBoats: 0,
    figures: 0,
    drawBatches: 0,
    occupants: 0,
    occupantBatches: 0,
  };

  return {
    object,
    update(camera, dt) {
      elapsed += dt;
      if (!object.visible) return;
      const tick = world.tick;
      frame++;
      batches.begin(camera);
      const walkers: WalkerView[] = [];
      const planes: {
        id: string;
        type: string;
        pos: readonly number[];
        rot: readonly number[];
        speed: number;
        descending: boolean;
      }[] = [];
      const candidates: DetailCandidate[] = [];
      const boatCandidates: DetailCandidate[] = [];
      /** Detailed cars with people in them, placed this frame. */
      const occupied: {
        id: string;
        pos: readonly [number, number, number];
        rot: readonly [number, number, number, number];
        people: readonly AmbientOccupant[];
      }[] = [];
      const perCar = occupants !== undefined ? occupantsPerCar() : 0;
      // Cars and trains as far as a model is kept, and a little past it.
      const candidateReach = (detail?.reach ?? 65) + CANDIDATE_MARGIN;
      const next = { cars: 0, pedestrians: 0, trains: 0, aircraft: 0, boats: 0 };
      const agentExists = (id: string): boolean => world.has(id, AmbientAgent);
      detail?.dropGone(agentExists);
      boatDetail?.dropGone(agentExists);
      for (const [id, a, t] of world.query(AmbientAgent, Transform)) {
        const agent = a as Readonly<AmbientAgentData>;
        if (agent.kind === 'pedestrian') {
          next.pedestrians++;
          const figure = world.get(id, Figure) as FigureData | undefined;
          if (figure !== undefined)
            walkers.push({
              id,
              figure,
              pos: t.pos,
              rot: t.rot,
              speed: agent.speed,
              since: agent.since,
              hidden: agent.hidden === true,
            });
          continue;
        }
        if (agent.kind === 'car') next.cars++;
        else if (agent.kind === 'train') next.trains++;
        else if (agent.kind === 'boat') next.boats++;
        else next.aircraft++;
        if (agent.hidden === true) continue;
        if (agent.kind === 'aircraft') {
          planes.push({
            id,
            type: agent.type,
            pos: t.pos,
            rot: t.rot,
            speed: agent.speed,
            descending: agent.air !== undefined && agent.air.y1 < agent.air.y0,
          });
          if (aircraft?.modelled(id) === true) continue;
        }
        if (agent.kind === 'boat') {
          const distance = Math.hypot(
            t.pos[0] - camera[0],
            t.pos[1] - camera[1],
            t.pos[2] - camera[2],
          );
          boatCandidates.push({ id, type: agent.type, color: agent.color ?? '#d8d8d4', distance });
          if (boatDetail?.has(id) === true) {
            boatDetail.update(id, t.pos, t.rot, agent.speed, dt);
            continue;
          }
        }
        const rider = agent.kind === 'car' ? options.riders?.[agent.type] : undefined;
        let rot = t.rot;
        if (rider !== undefined) {
          const ridden = ride(id, agent, t.pos, t.rot, rider, dt, tick);
          rot = ridden.rot;
          walkers.push(ridden.walker);
        }
        if (agent.kind === 'car' || agent.kind === 'train') {
          // Long vehicles count from their nearest end.
          const distance = Math.max(
            0,
            Math.hypot(t.pos[0] - camera[0], t.pos[1] - camera[1], t.pos[2] - camera[2]) -
              agent.length / 2,
          );
          if (distance < candidateReach)
            candidates.push({
              id,
              type: agent.type,
              color: agent.color ?? '#d8d8d4',
              distance,
              seed: agent.seed,
              x: t.pos[0],
              z: t.pos[2],
            });
          if (detail?.has(id) === true) {
            detail.update(id, t.pos, rot, agent.speed, dt);
            const seats =
              perCar > 0 && rider === undefined && agent.kind === 'car'
                ? options.occupants?.[agent.type]
                : undefined;
            if (seats !== undefined) {
              let entry = seated.get(id);
              if (
                entry === undefined ||
                entry.seed !== agent.seed ||
                entry.type !== agent.type ||
                entry.max !== perCar
              ) {
                entry = {
                  seed: agent.seed,
                  type: agent.type,
                  max: perCar,
                  people: carOccupants(agent.seed, seats, perCar),
                  seen: frame,
                };
                seated.set(id, entry);
              }
              entry.seen = frame;
              if (entry.people.length > 0)
                occupied.push({ id, pos: t.pos, rot, people: entry.people });
            }
            continue;
          }
        }
        const profile = agent.kind === 'train' ? options.railProfiles?.[agent.type] : undefined;
        const shape: ProxyShape =
          profile !== undefined
            ? `rail-${profile}`
            : rider?.vehicle.spec.cycle !== undefined
              ? 'two-wheeler'
              : rider?.vehicle.spec.bodyStyle === 'auto-rickshaw'
                ? 'three-wheeler'
                : proxyShapeFor(agent.kind, agent.length);
        const height =
          options.heights?.[agent.type] ??
          proxyHeight(shape, agent.length, agent.width, agent.type);
        const age = tick - agent.spawnedTick;
        batches.add({
          shape,
          dims: { length: agent.length, width: agent.width, height },
          pos: t.pos,
          rot,
          scale: age >= FADE_TICKS ? 1 : Math.max(0.05, age / FADE_TICKS),
          color: colorOf(agent.color),
        });
      }
      const proxies = batches.end();
      for (const [id, state] of ridden) if (state.seen !== frame) ridden.delete(id);
      figures.update(walkers, camera, tick, world.tickRate);
      aircraft?.sync(planes, dt, { camera, night, time: tick / world.tickRate });
      if (detail !== undefined && elapsed - lastSelect >= 0.2) {
        lastSelect = elapsed;
        detail.select(candidates, (id) => world.exists(id));
        boatDetail?.select(boatCandidates, (id) => world.exists(id));
      }
      let drawn = 0;
      if (occupants !== undefined) {
        // After the selection: a car that just gave its model up takes its people with it.
        occupants.begin(camera);
        for (const car of occupied)
          if (detail?.has(car.id) === true)
            for (const person of car.people) occupants.add(person, car.pos, car.rot);
        drawn = occupants.end();
        for (const [id, entry] of seated) if (entry.seen !== frame) seated.delete(id);
      }
      counts = {
        ...next,
        proxies,
        detailedCars: detail?.count ?? 0,
        detailedBoats: boatDetail?.count ?? 0,
        figures: figures.count,
        drawBatches: batches.meshCount,
        occupants: drawn,
        occupantBatches: occupants?.meshCount ?? 0,
      };
    },
    setNightFactor(factor) {
      night = Number.isFinite(factor) ? Math.max(0, Math.min(1, factor)) : 0;
      detail?.setNight(night);
    },
    modelled(id) {
      return detail?.lightsOwn(id) === true;
    },
    lampsOf(type) {
      return detail?.lampsOf(type);
    },
    setBudget(next) {
      const glass = `${occupantsPerCar()}:${budget.occupantGlassOpacity}`;
      budget = { ...budget, ...next };
      applyBudget();
      // People in or out of the cars, or clearer glass over them: on the cars drawn now too.
      if (glass !== `${occupantsPerCar()}:${budget.occupantGlassOpacity}`) detail?.refreshGlass();
    },
    setVisible(visible) {
      object.visible = visible;
    },
    stats: () => counts,
    dispose() {
      detail?.dispose();
      boatDetail?.dispose();
      aircraft?.dispose();
      figures.dispose();
      occupants?.dispose();
      batches.dispose();
      object.removeFromParent();
    },
  };
}
