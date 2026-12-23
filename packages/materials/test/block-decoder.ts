// Reference decoders for the formats the encoders write, straight from the block layouts.

const WEIGHTS = [0, 4, 9, 13, 17, 21, 26, 30, 34, 38, 43, 47, 51, 55, 60, 64];

function reader(block: Uint8Array): (bits: number) => number {
  let bit = 0;
  return (bits) => {
    let value = 0;
    for (let i = 0; i < bits; i++, bit++)
      value |= (((block[bit >> 3] as number) >> (bit & 7)) & 1) << i;
    return value;
  };
}

function eachBlock(
  data: Uint8Array,
  size: number,
  decode: (block: Uint8Array) => (pixel: number, channel: number) => number,
): Uint8Array {
  const out = new Uint8Array(size * size * 4);
  let at = 0;
  for (let y = 0; y < size; y += 4)
    for (let x = 0; x < size; x += 4, at += 16) {
      const texel = decode(data.subarray(at, at + 16));
      for (let i = 0; i < 16; i++) {
        const px = x + (i & 3);
        const py = y + (i >> 2);
        if (px >= size || py >= size) continue;
        for (let c = 0; c < 4; c++) out[(py * size + px) * 4 + c] = texel(i, c);
      }
    }
  return out;
}

/** BC7 mode 6 to RGBA8. */
export function decodeBc7(data: Uint8Array, size: number): Uint8Array {
  return eachBlock(data, size, (block) => {
    const read = reader(block);
    if (read(7) !== 64) throw new Error('not a mode 6 block');
    const ends: number[][] = [];
    for (let c = 0; c < 4; c++) ends.push([read(7), read(7)]);
    const parity = [read(1), read(1)];
    const color = ends.map((pair) => pair.map((value, e) => value * 2 + (parity[e] as number)));
    const indices = Array.from({ length: 16 }, (_, i) => read(i === 0 ? 3 : 4));
    return (i, c) => {
      const w = WEIGHTS[indices[i] as number] as number;
      const [from, to] = color[c] as [number, number];
      return ((64 - w) * from + w * to + 32) >> 6;
    };
  });
}

/** BC5 to RG in RGBA8, blue and alpha as a GPU fills them. */
export function decodeBc5(data: Uint8Array, size: number): Uint8Array {
  return eachBlock(data, size, (block) => {
    const halves = [0, 8].map((from) => {
      const r0 = block[from] as number;
      const r1 = block[from + 1] as number;
      const palette = [r0, r1];
      if (r0 > r1) for (let i = 1; i < 7; i++) palette.push(((7 - i) * r0 + i * r1) / 7);
      else {
        for (let i = 1; i < 5; i++) palette.push(((5 - i) * r0 + i * r1) / 5);
        palette.push(0, 255);
      }
      const read = reader(block.subarray(from + 2, from + 8));
      return Array.from({ length: 16 }, () => palette[read(3)] as number);
    });
    return (i, c) => (c < 2 ? Math.round(halves[c]?.[i] as number) : c === 2 ? 0 : 255);
  });
}
