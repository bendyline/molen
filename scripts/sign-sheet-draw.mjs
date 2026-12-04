// Drawing helpers shared by the sign review sheets (scripts/sign-sheet.mjs): an RGB image, a PNG
// encoder, a bilinear sampler for distance fields and a small label font.
import { crc32, deflateSync } from 'node:zlib';

/** An RGB image, row 0 at the top. */
export function createImage(width, height, [r, g, b]) {
  const data = new Uint8Array(width * height * 3);
  for (let i = 0; i < data.length; i += 3) {
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }
  return { width, height, data };
}

/** Blend `color` over a pixel by `alpha` (0..1). */
export function blend(image, x, y, [r, g, b], alpha) {
  if (x < 0 || y < 0 || x >= image.width || y >= image.height || alpha <= 0) return;
  const at = (y * image.width + x) * 3;
  const a = alpha > 1 ? 1 : alpha;
  image.data[at] = Math.round(image.data[at] * (1 - a) + r * a);
  image.data[at + 1] = Math.round(image.data[at + 1] * (1 - a) + g * a);
  image.data[at + 2] = Math.round(image.data[at + 2] * (1 - a) + b * a);
}

export function encodePng({ width, height, data }) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++)
    Buffer.from(data.buffer, data.byteOffset + y * width * 3, width * 3).copy(
      raw,
      y * (width * 3 + 1) + 1,
    );
  const chunk = (type, body) => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(body.length, 0);
    head.write(type, 4, 'latin1');
    const tail = Buffer.alloc(4);
    tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])) >>> 0, 0);
    return Buffer.concat([head, body, tail]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/** Bilinear sample of a single-channel image at texel coordinates (texel centers at +0.5). */
export function sampleField(field, width, height, x, y) {
  const fx = Math.min(width - 1, Math.max(0, x - 0.5)),
    fy = Math.min(height - 1, Math.max(0, y - 0.5));
  const x0 = Math.floor(fx),
    y0 = Math.floor(fy);
  const x1 = Math.min(width - 1, x0 + 1),
    y1 = Math.min(height - 1, y0 + 1);
  const tx = fx - x0,
    ty = fy - y0;
  const top = field[y0 * width + x0] * (1 - tx) + field[y0 * width + x1] * tx;
  const bottom = field[y1 * width + x0] * (1 - tx) + field[y1 * width + x1] * tx;
  return top * (1 - ty) + bottom * ty;
}

/** 5x7 capitals, digits and a few marks, for labelling cells. */
const FONT = {
  A: '0E11111F111111',
  B: '1E11111E11111E',
  C: '0E11101010110E',
  D: '1E11111111111E',
  E: '1F10101E10101F',
  F: '1F10101E101010',
  G: '0E11101711110F',
  H: '1111111F111111',
  I: '0E04040404040E',
  J: '0702020202120C',
  K: '11121418141211',
  L: '1010101010101F',
  M: '111B1515111111',
  N: '11191513111111',
  O: '0E11111111110E',
  P: '1E11111E101010',
  Q: '0E11111115120D',
  R: '1E11111E141211',
  S: '0F10100E01011E',
  T: '1F040404040404',
  U: '1111111111110E',
  V: '1111111111 0A04'.replace(' ', ''),
  W: '1111111515150A',
  X: '11110A040A1111',
  Y: '11110A04040404',
  Z: '1F01020408101F',
  0: '0E11131519110E',
  1: '040C040404040E',
  2: '0E11010204081F',
  3: '1F02040201110E',
  4: '02060A121F0202',
  5: '1F101E0101110E',
  6: '0608101E11110E',
  7: '1F010204080808',
  8: '0E11110E11110E',
  9: '0E11110F01020C',
  '-': '0000001F000000',
  '.': '00000000000C0C',
  '/': '01010204081010',
  ' ': '00000000000000',
};

export function label(image, text, x, y, color = [40, 44, 52], size = 2) {
  let pen = x;
  for (const char of text.toUpperCase()) {
    const rows = FONT[char] ?? FONT['-'];
    for (let row = 0; row < 7; row++) {
      const bits = Number.parseInt(rows.slice(row * 2, row * 2 + 2), 16);
      for (let col = 0; col < 5; col++)
        if (bits & (0x10 >> col))
          for (let dy = 0; dy < size; dy++)
            for (let dx = 0; dx < size; dx++)
              blend(image, pen + col * size + dx, y + row * size + dy, color, 1);
    }
    pen += 6 * size;
  }
}
