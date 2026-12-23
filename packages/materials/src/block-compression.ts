// Texture block encoders for surfaces baked in the browser. A 4x4 block takes 16 bytes in either
// format, a quarter of its RGBA pixels, and the GPU reads it as it is.
//
// Both favor speed over the last bit of quality: BC7 writes only mode 6 (one line through the
// block's colors, 16 steps along it, eight bits per endpoint channel), which suits surfaces whose
// colors vary together, as brick, stone and render do.

/** Steps along a BC7 mode 6 block's color line, in 64ths. */
const WEIGHTS = [0, 4, 9, 13, 17, 21, 26, 30, 34, 38, 43, 47, 51, 55, 60, 64] as const;

/** Bytes of one compressed level: 16 for each 4x4 block, a small level taking one whole block. */
export function blockLevelBytes(width: number, height: number): number {
  return Math.max(1, Math.ceil(width / 4)) * Math.max(1, Math.ceil(height / 4)) * 16;
}

/** Working storage shared by every block of one call. */
interface Bc7Scratch {
  /** The block's 16 pixels, RGBA. */
  pixels: Float64Array;
  /** Endpoints as fitted, then as stored: first RGBA, second RGBA. */
  ends: Float64Array;
  quantized: Uint8Array;
  parity: Uint8Array;
  decoded: Float64Array;
  indices: Uint8Array;
}

/** Round both endpoints to seven bits and a shared low bit per endpoint, the nearer of the two. */
function quantizeEnds({ ends, quantized, parity, decoded }: Bc7Scratch): void {
  for (let e = 0; e < 8; e += 4) {
    let best = Number.POSITIVE_INFINITY;
    for (let p = 0; p < 2; p++) {
      let error = 0;
      for (let c = 0; c < 4; c++) {
        const value = ends[e + c] as number;
        const q = Math.max(0, Math.min(127, Math.round((value - p) / 2)));
        const d = q * 2 + p - value;
        error += d * d;
      }
      if (error >= best) continue;
      best = error;
      parity[e >> 2] = p;
      for (let c = 0; c < 4; c++) {
        const q = Math.max(0, Math.min(127, Math.round(((ends[e + c] as number) - p) / 2)));
        quantized[e + c] = q;
        decoded[e + c] = q * 2 + p;
      }
    }
  }
}

/** Nearest step along the stored line for each pixel. */
function chooseIndices({ pixels, decoded, indices }: Bc7Scratch): void {
  const r = decoded[0] as number;
  const g = decoded[1] as number;
  const b = decoded[2] as number;
  const a = decoded[3] as number;
  const dr = (decoded[4] as number) - r;
  const dg = (decoded[5] as number) - g;
  const db = (decoded[6] as number) - b;
  const da = (decoded[7] as number) - a;
  const length = dr * dr + dg * dg + db * db + da * da;
  const scale = length > 0 ? 15 / length : 0;
  for (let i = 0; i < 16; i++) {
    const p = i * 4;
    const t =
      (((pixels[p] as number) - r) * dr +
        ((pixels[p + 1] as number) - g) * dg +
        ((pixels[p + 2] as number) - b) * db +
        ((pixels[p + 3] as number) - a) * da) *
      scale;
    indices[i] = t <= 0 ? 0 : t >= 15 ? 15 : Math.round(t);
  }
}

/** Fit the block's line: its principal axis through the mean, as long as the pixels reach. */
function fitLine({ pixels, ends }: Bc7Scratch): void {
  const mean = [0, 0, 0, 0];
  for (let i = 0; i < 64; i += 4)
    for (let c = 0; c < 4; c++) mean[c] = (mean[c] as number) + (pixels[i + c] as number) / 16;
  const [mr, mg, mb, ma] = mean as [number, number, number, number];
  let rr = 0;
  let rg = 0;
  let rb = 0;
  let ra = 0;
  let gg = 0;
  let gb = 0;
  let ga = 0;
  let bb = 0;
  let ba = 0;
  let aa = 0;
  for (let i = 0; i < 64; i += 4) {
    const r = (pixels[i] as number) - mr;
    const g = (pixels[i + 1] as number) - mg;
    const b = (pixels[i + 2] as number) - mb;
    const a = (pixels[i + 3] as number) - ma;
    rr += r * r;
    rg += r * g;
    rb += r * b;
    ra += r * a;
    gg += g * g;
    gb += g * b;
    ga += g * a;
    bb += b * b;
    ba += b * a;
    aa += a * a;
  }
  // Power iteration from the channel that varies most, which is never at right angles to it.
  let [x, y, z, w] =
    rr >= gg && rr >= bb && rr >= aa
      ? [rr, rg, rb, ra]
      : gg >= bb && gg >= aa
        ? [rg, gg, gb, ga]
        : bb >= aa
          ? [rb, gb, bb, ba]
          : [ra, ga, ba, aa];
  for (let pass = 0; pass < 4; pass++) {
    const size = Math.max(Math.abs(x), Math.abs(y), Math.abs(z), Math.abs(w));
    if (size === 0) break;
    const [px, py, pz, pw] = [x / size, y / size, z / size, w / size];
    x = rr * px + rg * py + rb * pz + ra * pw;
    y = rg * px + gg * py + gb * pz + ga * pw;
    z = rb * px + gb * py + bb * pz + ba * pw;
    w = ra * px + ga * py + ba * pz + aa * pw;
  }
  const length = Math.sqrt(x * x + y * y + z * z + w * w);
  const inverse = length > 0 ? 1 / length : 0;
  x *= inverse;
  y *= inverse;
  z *= inverse;
  w *= inverse;
  let low = 0;
  let high = 0;
  for (let i = 0; i < 64; i += 4) {
    const t =
      ((pixels[i] as number) - mr) * x +
      ((pixels[i + 1] as number) - mg) * y +
      ((pixels[i + 2] as number) - mb) * z +
      ((pixels[i + 3] as number) - ma) * w;
    if (t < low) low = t;
    if (t > high) high = t;
  }
  const axis = [x, y, z, w];
  for (let c = 0; c < 4; c++) {
    ends[c] = Math.max(0, Math.min(255, (mean[c] as number) + low * (axis[c] as number)));
    ends[c + 4] = Math.max(0, Math.min(255, (mean[c] as number) + high * (axis[c] as number)));
  }
}

/** Move the endpoints to the least-squares fit of the steps the pixels chose; false if none. */
function refineEnds({ pixels, ends, indices }: Bc7Scratch): boolean {
  let aa = 0;
  let ab = 0;
  let bb = 0;
  for (let i = 0; i < 16; i++) {
    const t = (WEIGHTS[indices[i] as number] as number) / 64;
    aa += (1 - t) * (1 - t);
    ab += (1 - t) * t;
    bb += t * t;
  }
  const determinant = aa * bb - ab * ab;
  if (determinant < 1e-6) return false;
  for (let c = 0; c < 4; c++) {
    let first = 0;
    let second = 0;
    for (let i = 0; i < 16; i++) {
      const t = (WEIGHTS[indices[i] as number] as number) / 64;
      const value = pixels[i * 4 + c] as number;
      first += (1 - t) * value;
      second += t * value;
    }
    ends[c] = Math.max(0, Math.min(255, (first * bb - second * ab) / determinant));
    ends[c + 4] = Math.max(0, Math.min(255, (second * aa - first * ab) / determinant));
  }
  return true;
}

function writeBc7(out: Uint8Array, at: number, scratch: Bc7Scratch): void {
  const { quantized, parity, indices } = scratch;
  // The first pixel's step stores no top bit: turn the line round when it would need one.
  const turn = (indices[0] as number) >= 8;
  let bit = at * 8;
  const put = (value: number, bits: number): void => {
    for (let i = 0; i < bits; i++, bit++)
      if ((value >> i) & 1) out[bit >> 3] = (out[bit >> 3] as number) | (1 << (bit & 7));
  };
  put(1 << 6, 7);
  const first = turn ? 4 : 0;
  for (let c = 0; c < 4; c++) {
    put(quantized[first + c] as number, 7);
    put(quantized[4 - first + c] as number, 7);
  }
  put(parity[turn ? 1 : 0] as number, 1);
  put(parity[turn ? 0 : 1] as number, 1);
  for (let i = 0; i < 16; i++)
    put(turn ? 15 - (indices[i] as number) : (indices[i] as number), i === 0 ? 3 : 4);
}

/** Encode RGBA8 pixels (a repeating texture: a level under four pixels wraps) as BC7. */
export function encodeBc7(
  rgba: ArrayLike<number>,
  width: number,
  height: number,
  out: Uint8Array,
  offset: number,
): void {
  const scratch: Bc7Scratch = {
    pixels: new Float64Array(64),
    ends: new Float64Array(8),
    quantized: new Uint8Array(8),
    parity: new Uint8Array(2),
    decoded: new Float64Array(8),
    indices: new Uint8Array(16),
  };
  const { pixels } = scratch;
  let at = offset;
  for (let by = 0; by < Math.max(4, height); by += 4)
    for (let bx = 0; bx < Math.max(4, width); bx += 4, at += 16) {
      for (let i = 0; i < 16; i++) {
        const from = (((by + (i >> 2)) % height) * width + ((bx + (i & 3)) % width)) * 4;
        for (let c = 0; c < 4; c++) pixels[i * 4 + c] = rgba[from + c] as number;
      }
      fitLine(scratch);
      quantizeEnds(scratch);
      chooseIndices(scratch);
      if (refineEnds(scratch)) {
        quantizeEnds(scratch);
        chooseIndices(scratch);
      }
      writeBc7(out, at, scratch);
    }
}

/** One BC4 half of a BC5 block: a channel's range in eight steps. */
function writeBc4(out: Uint8Array, at: number, values: Uint8Array): void {
  let low = 255;
  let high = 0;
  for (let i = 0; i < 16; i++) {
    const value = values[i] as number;
    if (value < low) low = value;
    if (value > high) high = value;
  }
  out[at] = high;
  out[at + 1] = low;
  if (high === low) return;
  let bit = (at + 2) * 8;
  for (let i = 0; i < 16; i++) {
    const step = Math.round(((high - (values[i] as number)) * 7) / (high - low));
    // Stored order: the high end, the low end, then the six steps between them.
    const index = step === 0 ? 0 : step === 7 ? 1 : step + 1;
    for (let b = 0; b < 3; b++, bit++)
      if ((index >> b) & 1) out[bit >> 3] = (out[bit >> 3] as number) | (1 << (bit & 7));
  }
}

/** Encode the first two channels of RGBA8 pixels (a tangent normal's x and y) as BC5. */
export function encodeBc5(
  rgba: ArrayLike<number>,
  width: number,
  height: number,
  out: Uint8Array,
  offset: number,
): void {
  const values = new Uint8Array(16);
  let at = offset;
  for (let by = 0; by < Math.max(4, height); by += 4)
    for (let bx = 0; bx < Math.max(4, width); bx += 4, at += 16)
      for (let c = 0; c < 2; c++) {
        for (let i = 0; i < 16; i++)
          values[i] = rgba[
            (((by + (i >> 2)) % height) * width + ((bx + (i & 3)) % width)) * 4 + c
          ] as number;
        writeBc4(out, at + c * 8, values);
      }
}
