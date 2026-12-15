import * as THREE from 'three';

// One texel per half metre. A fixed-rate damped wave equation with c dt / dx = 0.4,
// below the two-dimensional stability bound. The two time slices are also our
// scratch space when the camera moves. No readback and no per-tile simulation.
const N = 128;
const STEP = 1 / 24;
const MAX_SOURCES = 12;
const encode = (slope: number): number => Math.min(255, Math.max(1, 128 + Math.round(slope * 254)));

/** Near-field disturbances shared by every water tile. Coordinates are absolute world metres.
 * Queue sources each frame before update. Own one field per view and dispose it with the view. */
export class WaterWakeField {
  private now = new Float32Array(N * N);
  private prior = new Float32Array(N * N);
  private readonly pending = new Float64Array(3 * MAX_SOURCES);
  private count = 0;
  private x = 0;
  private z = 0;
  private time = Number.NaN;
  private remaining = 0;
  private readonly pixels = new Uint8Array(N * N * 2).fill(128);
  readonly texture: THREE.DataTexture = new THREE.DataTexture(this.pixels, N, N, THREE.RGFormat);
  /** Origin in rendered metres and inverse extent. A zero scale means idle. */
  readonly frame: THREE.Vector4 = new THREE.Vector4(0, 0, 0, 0);
  constructor() {
    this.texture.name = 'terrain:wakes';
    this.texture.magFilter = this.texture.minFilter = THREE.LinearFilter;
    this.texture.needsUpdate = true;
  }

  disturb(x: number, z: number, strength: number): void {
    if (!(strength > 0) || !Number.isFinite(x + z + strength) || this.count >= MAX_SOURCES) return;
    const i = 3 * this.count++;
    this.pending[i] = x;
    this.pending[i + 1] = z;
    this.pending[i + 2] = Math.min(1, strength);
  }

  update(seconds: number, x: number, z: number, origin: readonly [number, number]): void {
    const left = Math.round(x * 2) - N / 2,
      top = Math.round(z * 2) - N / 2;
    const dx = left - this.x,
      dz = top - this.z;
    const reset =
      !Number.isFinite(this.time) ||
      seconds < this.time ||
      seconds - this.time > 0.5 ||
      Math.abs(dx) >= N ||
      Math.abs(dz) >= N;
    if (reset) {
      this.time = seconds - STEP;
      if (this.remaining > 0) {
        this.now.fill(0);
        this.prior.fill(0);
      }
      this.remaining = 0;
    }
    let steps = Math.min(4, Math.floor((seconds - this.time + 1e-8) / STEP));
    if (steps > 0) {
      this.time = seconds - ((seconds - this.time + 1e-8) % STEP);
      if (this.remaining > 0 && (dx || dz)) {
        this.shift(this.now, dx, dz);
        this.shift(this.prior, dx, dz);
      }
      this.x = left;
      this.z = top;
      while (steps-- > 0) {
        for (let k = 0; k < this.count; k++) {
          const col = (this.pending[k * 3] ?? 0) * 2 - left - 0.5,
            row = (this.pending[k * 3 + 1] ?? 0) * 2 - top - 0.5;
          if (col < 3 || row < 3 || col > N - 4 || row > N - 4) continue;
          this.remaining = 84;
          const force = (this.pending[k * 3 + 2] ?? 0) * 0.04;
          for (let j = Math.floor(row) - 1; j <= row + 2; j++)
            for (let i = Math.floor(col) - 1; i <= col + 2; i++) {
              const w = Math.max(0, 1 - ((i - col) ** 2 + (j - row) ** 2) * 0.25);
              const p = j * N + i;
              this.prior[p] = (this.prior[p] ?? 0) - force * w * w;
            }
        }
        if (this.remaining > 0) {
          this.solve();
          if (--this.remaining === 0) {
            this.now.fill(0);
            this.prior.fill(0);
          }
        }
      }
      if (this.remaining > 0) {
        const a = this.now;
        for (let j = 1; j < N - 1; j++)
          for (let i = 1; i < N - 1; i++) {
            const p = j * N + i;
            const edge = Math.min(1, Math.min(i, j, N - 1 - i, N - 1 - j) / 10);
            this.pixels[p * 2] = encode(((a[p + 1] ?? 0) - (a[p - 1] ?? 0)) * edge);
            this.pixels[p * 2 + 1] = encode(((a[p + N] ?? 0) - (a[p - N] ?? 0)) * edge);
          }
        this.texture.needsUpdate = true;
      }
    }
    this.count = 0;
    this.frame.set(
      this.x * 0.5 - origin[0],
      this.z * 0.5 - origin[1],
      2 / N,
      this.remaining ? 1 : 0,
    );
  }

  private solve(): void {
    const a = this.now,
      b = this.prior;
    for (let j = 1; j < N - 1; j++)
      for (let i = 1; i < N - 1; i++) {
        const p = j * N + i;
        const v = a[p] ?? 0;
        const laplace =
          (a[p - 1] ?? 0) + (a[p + 1] ?? 0) + (a[p - N] ?? 0) + (a[p + N] ?? 0) - 4 * v;
        const damp = i < 6 || j < 6 || i > N - 7 || j > N - 7 ? 0.78 : 0.953;
        b[p] = v + damp * (v - (b[p] ?? 0)) + 0.16 * laplace;
      }
    this.now = b;
    this.prior = a;
  }

  private shift(a: Float32Array, dx: number, dz: number): void {
    const start = Math.max(1, 1 - dx),
      end = Math.min(N - 1, N - 1 - dx);
    for (let k = 1; k < N - 1; k++) {
      const row = dz >= 0 ? k : N - 1 - k;
      const to = N * row,
        from = N * (row + dz);
      if (from < N || from >= N * (N - 1) || start >= end) a.fill(0, to, to + N);
      else {
        a.copyWithin(to + start, from + start + dx, from + end + dx);
        a.fill(0, to, to + start);
        a.fill(0, to + end, to + N);
      }
    }
  }

  dispose(): void {
    this.texture.dispose();
  }
}
