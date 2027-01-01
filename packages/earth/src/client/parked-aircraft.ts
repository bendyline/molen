/**
 * The aircraft standing at an airport that nobody can board: a generic shape at every taken stand
 * (parked-aircraft-geometry.ts), so that a large airport's gates are full as far as they can be
 * seen. The nearest stands get a real aircraft, with a cockpit and a flight model, from
 * airport-population.ts, which also says what stands where; its shape here steps aside once that
 * aircraft's own model is drawn, and comes back when it leaves.
 *
 * All of one kind are two instanced batches, the airframe and its painted parts, in a near and a
 * far form. Half an airport's aircraft wear one livery, its home carrier's; the liveries are
 * invented.
 *
 * Related files: airport-population.ts, parked-aircraft-geometry.ts, earth-view.ts (the host).
 *
 * Gotchas:
 * - Heights come from the drawn ground, so an aircraft appears once its tile has streamed, and
 *   keeps its last height while that tile is replaced.
 * - Batches hang under an anchor near the viewer: instance matrices are 32-bit.
 */
import { InstanceBatch } from '@bendyline/molen-client/instancing';
import { vehicleProxyMaterial } from '@bendyline/molen-client/vehicles';
import type { StandAircraft } from '@bendyline/molen-worldgen-earth/kernel';
import * as THREE from 'three';
import type { EarthParkedAircraft } from './airport-population';
import { type ParkedAircraftGeometry, parkedAircraftGeometry } from './parked-aircraft-geometry';

/** Height of a drawn apron over its ground (terrain's airport-surfaces.ts), meters. */
const APRON_LIFT = 0.48;
/** Beyond this from the viewer the far form is drawn, meters. */
const NEAR_M = 700;
/** How far a moved viewer or a changed list may be behind before the batches are written again. */
const REDRAW_M = 60;

/** Body and accent of the invented carriers, commonest first. */
const LIVERIES: readonly (readonly [body: string, accent: string])[] = [
  ['#f7f8f8', '#1d4f91'],
  ['#f7f8f8', '#b3202a'],
  ['#eef1f3', '#0f6b6b'],
  ['#f7f8f8', '#e07b1f'],
  ['#dfe4e8', '#22304a'],
  ['#f7f8f8', '#2f7d3b'],
  ['#f3efe6', '#6a2a6e'],
  ['#f7f8f8', '#d9a514'],
  ['#e9edf0', '#3f7fc4'],
  ['#f7f8f8', '#7a1f2b'],
];
/** An airfield's private aircraft are white with whatever trim their owner chose. */
const TRIM: readonly string[] = ['#a3202a', '#1d4f91', '#2f6b3b', '#caa21c', '#4a4f55', '#b9552a'];

export interface EarthParkedAircraftFrame {
  root: THREE.Object3D;
  toWorld(latitude: number, longitude: number): readonly [number, number];
  /** Height of the drawn ground, undefined where none has streamed. */
  groundHeight(x: number, z: number): number | undefined;
  viewer: { x: number; z: number };
  /** Whether the aircraft of the stand at x, z is drawn or has left it: its shape here is left out. */
  drawn(id: string, x: number, z: number): boolean;
}

interface Placed {
  aircraft: EarthParkedAircraft;
  x: number;
  z: number;
  y: number | undefined;
}

interface Batches {
  body: InstanceBatch;
  livery: InstanceBatch;
}

const KINDS: readonly StandAircraft[] = ['widebody', 'narrowbody', 'regional', 'light'];

/** A stable pick from a string, 0 to 2^32. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  return (h ^ (h >>> 13)) >>> 0;
}

/** Body and accent colors of a parked aircraft: half of an airport's are its home carrier's. */
export function parkedAircraftLivery({
  id,
  airport,
  aircraft,
}: Pick<EarthParkedAircraft, 'id' | 'airport' | 'aircraft'>): readonly [string, string] {
  const own = hash(id);
  if (aircraft === 'light') return ['#f7f8f8', TRIM[own % TRIM.length] as string];
  const pick = own % 2 === 0 ? hash(airport) : own >>> 3;
  return LIVERIES[pick % LIVERIES.length] as readonly [string, string];
}

export class EarthParkedAircraftLayer {
  private readonly group = new THREE.Group();
  private readonly batches = new Map<string, Batches>();
  private placed: Placed[] = [];
  private root: THREE.Object3D | undefined;
  private changed = false;
  private hidden = '';
  private drawnFrom: { x: number; z: number } | undefined;
  private count = 0;

  constructor(private readonly prepare?: (object: THREE.Object3D) => Promise<void> | undefined) {
    this.group.name = 'parked-aircraft';
  }

  /** How many are drawn. */
  get size(): number {
    return this.count;
  }

  /** Everything standing near the viewer; the same array again changes nothing. */
  set(aircraft: readonly EarthParkedAircraft[]): void {
    const known = new Map(this.placed.map((p) => [p.aircraft.id, p]));
    let same = aircraft.length === this.placed.length;
    const next = aircraft.map((one, i): Placed => {
      const before = known.get(one.id);
      if (this.placed[i]?.aircraft.id !== one.id) same = false;
      return before ?? { aircraft: one, x: Number.NaN, z: Number.NaN, y: undefined };
    });
    if (same) return;
    this.placed = next;
    this.changed = true;
  }

  /** A few times a second; without a frame (a view between two grounds) nothing is drawn. */
  update(frame: EarthParkedAircraftFrame | undefined): void {
    if (frame === undefined || frame.root !== this.root) {
      this.group.removeFromParent();
      this.root = frame?.root;
      if (frame === undefined) return;
      frame.root.add(this.group);
      // Another frame of reference: everything is placed again.
      for (const p of this.placed) p.x = p.z = Number.NaN;
      this.changed = true;
    }
    const hidden: string[] = [];
    for (const p of this.placed) {
      if (Number.isNaN(p.x)) {
        [p.x, p.z] = frame.toWorld(p.aircraft.latitude, p.aircraft.longitude);
        p.y = undefined;
      }
      const y = frame.groundHeight(p.x, p.z);
      if (y !== undefined && (p.y === undefined || Math.abs(p.y - y) > 0.03)) {
        p.y = y;
        this.changed = true;
      }
      if (frame.drawn(p.aircraft.id, p.x, p.z)) hidden.push(p.aircraft.id);
    }
    const key = hidden.join('|');
    const { x, z } = frame.viewer;
    const moved =
      this.drawnFrom === undefined ||
      Math.hypot(x - this.drawnFrom.x, z - this.drawnFrom.z) > REDRAW_M;
    if (!this.changed && key === this.hidden && !moved) return;
    this.changed = false;
    this.hidden = key;
    this.drawnFrom = { x, z };
    this.write(new Set(hidden), x, z);
  }

  private write(hidden: ReadonlySet<string>, x: number, z: number): void {
    const groups = new Map<string, Placed[]>();
    for (const p of this.placed) {
      if (p.y === undefined || hidden.has(p.aircraft.id)) continue;
      const form = Math.hypot(p.x - x, p.z - z) < NEAR_M ? 'near' : 'far';
      const key = `${p.aircraft.aircraft}:${form}`;
      const list = groups.get(key);
      if (list) list.push(p);
      else groups.set(key, [p]);
    }
    this.group.position.set(x, 0, z);
    this.count = 0;
    const matrix = new THREE.Matrix4();
    const turn = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const color = new THREE.Color();
    for (const kind of KINDS)
      for (const form of ['near', 'far']) {
        const key = `${kind}:${form}`;
        const list = groups.get(key) ?? [];
        const batch = this.batchFor(key, kind, form === 'far', list.length);
        if (batch === undefined) continue;
        list.forEach(({ aircraft, x: ax, z: az, y }, i) => {
          turn.setFromAxisAngle(up, Math.PI - aircraft.heading);
          const s = aircraft.scale ?? 1;
          matrix.compose(
            new THREE.Vector3(ax - x, (y as number) + APRON_LIFT, az - z),
            turn,
            new THREE.Vector3(s, s, s),
          );
          const [body, accent] = parkedAircraftLivery(aircraft);
          batch.body.setMatrixAt(i, matrix);
          batch.livery.setMatrixAt(i, matrix);
          batch.body.setColorAt(i, color.set(body));
          batch.livery.setColorAt(i, color.set(accent));
        });
        this.count += list.length;
        for (const mesh of [batch.body, batch.livery]) {
          mesh.count = list.length;
          mesh.visible = list.length > 0;
          mesh.instanceMatrix.needsUpdate = true;
          if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
          if (list.length > 0) mesh.computeBoundingSphere();
        }
      }
  }

  /** The batches of a kind and form with room for `count`, made or grown when needed. */
  private batchFor(
    key: string,
    kind: StandAircraft,
    far: boolean,
    count: number,
  ): Batches | undefined {
    let batch = this.batches.get(key);
    if (batch !== undefined && batch.body.instanceMatrix.count >= count) return batch;
    if (count === 0) return undefined;
    if (batch !== undefined) this.drop(batch);
    const shape: ParkedAircraftGeometry = parkedAircraftGeometry(kind, far);
    const make = (geometry: THREE.BufferGeometry, name: string): InstanceBatch => {
      const mesh = new InstanceBatch(geometry, vehicleProxyMaterial, Math.ceil(count * 1.5) + 4);
      mesh.name = `parked-aircraft:${key}:${name}`;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      // Colors before the first draw: a batch drawn without keeps its build.
      for (let i = 0; i < mesh.instanceMatrix.count; i++) mesh.setColorAt(i, new THREE.Color());
      mesh.count = 0;
      this.group.add(mesh);
      return mesh;
    };
    batch = { body: make(shape.body, 'body'), livery: make(shape.livery, 'livery') };
    this.batches.set(key, batch);
    void this.prepare?.(batch.body)?.catch(() => undefined);
    return batch;
  }

  private drop({ body, livery }: Batches): void {
    for (const mesh of [body, livery]) {
      mesh.removeFromParent();
      mesh.dispose();
    }
  }

  dispose(): void {
    this.group.removeFromParent();
    for (const batch of this.batches.values()) this.drop(batch);
    this.batches.clear();
    this.placed = [];
    this.count = 0;
  }
}
