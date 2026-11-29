// The --signs sheet of scripts/sign-sheet.mjs: mapped names through the real namer and the real
// sign mesh, drawn by a small software rasterizer (orthographic, the camera turned a little so
// depth and projecting signs show). It reads the built packages and the content in the tree, so
// run it after `tsdown` in materials, worldgen and worldgen-earth and `node scripts/build-fonts.mjs`.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { blend, createImage, label, sampleField } from './sign-sheet-draw.mjs';

/** Names a street might hold, with the class the map gives each. */
export const SAMPLE_PLACES = [
  ['restaurant', "Lee's Kitchen"],
  ['fast_food', 'Shake & Stack Burgers'],
  ['restaurant', 'Thai Tom'],
  ['restaurant', "Samir's Mediterranean Grill"],
  ['restaurant', 'Pho Bac'],
  ['fast_food', 'Blue Moon Burgers'],
  ['restaurant', 'Pagliacci Pizza'],
  ['restaurant', 'Taqueria El Sabor'],
  ['restaurant', "Ivar's Seafood Bar"],
  ['restaurant', 'Kiku Sushi'],
  ['restaurant', 'Ramen Danbo'],
  ['restaurant', 'Golden Star Chinese Restaurant'],
  ['restaurant', 'Royal India'],
  ['restaurant', 'Smokehouse BBQ'],
  ['pub', 'Big Time Brewery'],
  ['restaurant', 'The Pink Door'],
  ['restaurant', 'Il Bistro'],
  ['restaurant', 'Pizzeria Pulcinella'],
  ['restaurant', 'Fat Hen'],
  ['fast_food', 'Wing Dome'],
  ['fast_food', 'Hot Dog Heaven'],
  ['ice_cream', "Molly Moon's Ice Cream"],
  ['fast_food', 'Top Pot Doughnuts'],
  ['restaurant', 'Trattoria Da Vinci'],
  ['restaurant', 'Café Presse'],
  ['bar', 'Harbor Lounge'],
  ['restaurant', 'Cedars Restaurant'],
  ['pub', 'Tavern on the Ave'],
  ['restaurant', 'Noodle Nation'],
  ['restaurant', 'PORTAGE BAY CAFE'],
  ['cafe', 'Cafe Allegro'],
  ['cafe', 'Sureshot Espresso'],
  ['cafe', 'Herkimer Coffee'],
  ['cafe', 'Ugly Mug Cafe'],
  ['cafe', 'Tea Republik'],
  ['cafe', 'Bean & Bagel'],
  ['cafe', 'Slate Coffee Roasters'],
  ['cafe', 'Solstice'],
  ['books', 'University Book Store'],
  ['retail', 'Bulldog News'],
  ['retail', 'Scarecrow Video'],
  ['clothes', 'Red Light Vintage Clothing'],
  ['doityourself', 'Hardwick & Sons Hardware'],
  ['retail', 'Recycled Cycles'],
  ['florist', 'Petals Florist'],
  ['hairdresser', "Rudy's Barbershop"],
  ['books', 'Magus Books'],
  ['musical_instrument', "Al's Music & Games"],
  ['jewelry', 'Crown Jewelers'],
  ['retail', "Shiga's Imports"],
  ['dry_cleaning', 'Sunshine Cleaners'],
  ['pet', 'Paws & Claws Pet Supply'],
  ['optician', 'Vision Optical'],
  ['dentist', 'Smile Dental'],
  ['mobile_phone', 'Wireless World'],
  ['retail', "Glazer's Camera"],
  ['retail', 'Artist & Craftsman Supply'],
  ['fitness_centre', 'Iron Works Gym'],
  ['bakery', 'Sea Wolf Bakers'],
  ['bank', 'Sound Credit Union'],
  ['supermarket', 'Safeway'],
  ['supermarket', 'Uwajimaya'],
  ['supermarket', 'H Mart'],
  ['supermarket', 'PCC Community Markets'],
  ['supermarket', 'Ballard Market'],
  ['greengrocer', 'Rising Sun Produce'],
  ['pharmacy', 'Kelley-Ross Pharmacy'],
  ['pharmacy', 'Bartell Drugs'],
  ['pharmacy', 'Corner Drugs'],
  ['mall', 'University Village'],
  ['department_store', 'Frederick & Nelson'],
  ['strip_mall', 'Roosevelt Square'],
  ['fast_food', "McDonald's"],
  ['cafe', 'Starbucks'],
  ['fast_food', 'Subway'],
  ['bakery', 'Boulangerie Pierre'],
  ['pharmacy', 'Farmacia San Pablo'],
  ['restaurant', 'Warung Made'],
  ['bakery', 'Bäckerei Müller'],
  ['restaurant', 'ラーメン横綱'],
  ['cafe', 'スターバックス'],
  ['books', '大垣書店'],
  ['restaurant', '居酒屋 とりあえず'],
];

const json = async (root, path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));

/** The places content of the tree, as a host builds it, and the atlas pixels beside it. */
export async function loadSignContent(root) {
  const { createPlacesContent } = await import('../packages/worldgen-earth/dist/kernel.mjs');
  const { assembleGlyphAtlasPixels } = await import('../packages/materials/dist/text.mjs');
  const catalog = await json(root, 'content/worldgen/landmarks/catalog.json');
  const models = {};
  for (const [key, path] of Object.entries(catalog.models))
    models[key] = await json(root, `content/worldgen/landmarks/${path}`);
  const glyphDirs = ['content/earth/fonts', 'content/glyphs-kyoto/glyphs'];
  const glyphFiles = ['signs.glyphs.json', 'kyoto.glyphs.json'];
  const glyphs = await Promise.all(
    glyphFiles.map((file, i) => json(root, `${glyphDirs[i]}/${file}`)),
  );
  const places = createPlacesContent({
    landmarks: { catalog, models },
    businesses: await json(root, 'content/earth/businesses/catalog.json'),
    signLooks: await json(root, 'content/earth/businesses/sign-looks.json'),
    glyphs,
  });
  const pixels = await assembleGlyphAtlasPixels(places.signs.glyphs, (doc, path) =>
    readFile(resolve(root, glyphDirs[doc], path)),
  );
  return { places, pixels };
}

const LINEAR_TO_SRGB = Uint8Array.from({ length: 256 }, (_, i) => {
  const v = i / 255;
  return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));
});
const hexLinear = (hex) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((byte) => {
    const v = byte / 255;
    return Math.round(255 * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  });
};

/**
 * Draw sign placements. `cells` are `{ x, y, width, band, accent, wall }` storefront bays in the
 * mesh's own meters (yaw 0, the wall on z = 0); `view` is the camera's turn in degrees.
 */
export function drawSigns({ mesh, pixels, range, cells, bounds, pixelsPerMeter, view }) {
  const [minX, minY, maxX, maxY] = bounds;
  const turn = (view * Math.PI) / 180,
    cos = Math.cos(turn),
    sin = Math.sin(turn);
  const width = Math.ceil((maxX - minX) * pixelsPerMeter),
    height = Math.ceil((maxY - minY) * pixelsPerMeter);
  const image = createImage(width, height, [196, 205, 214]);
  const depthBuffer = new Float32Array(width * height).fill(-Infinity);
  // A turned camera slides each bay sideways by its depth; the bay's own center stays put.
  const project = (p, anchor) => [
    (anchor + (p[0] - anchor) * cos - p[2] * sin - minX) * pixelsPerMeter,
    (maxY - p[1]) * pixelsPerMeter,
    (p[0] - anchor) * sin + p[2] * cos,
  ];
  const light = [0.35, 0.7, 0.62];
  const triangle = (a, b, c, shade) => {
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))),
      x1 = Math.min(width - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
    const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))),
      y1 = Math.min(height - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 1e-9) return;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5,
          py = y + 0.5;
        const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
        const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        shade(x, y, w0, w1, w2, w0 * a[2] + w1 * b[2] + w2 * c[2]);
      }
  };
  const solid = (corners, normal, color, anchor) => {
    const facing = normal[0] * sin + normal[2] * cos;
    if (facing <= 0) return;
    const lit =
      0.5 + 0.5 * Math.max(0, normal[0] * light[0] + normal[1] * light[1] + normal[2] * light[2]);
    const rgb = color.map((v) => LINEAR_TO_SRGB[Math.min(255, Math.round(v * lit))]);
    const p = corners.map((corner) => project(corner, anchor));
    for (let i = 1; i + 1 < p.length; i++)
      triangle(p[0], p[i], p[i + 1], (x, y, _a, _b, _c, depth) => {
        const at = y * width + x;
        if (depth <= depthBuffer[at]) return;
        depthBuffer[at] = depth;
        blend(image, x, y, rgb, 1);
      });
  };
  for (const cell of cells) {
    const { x, y, width: w, band } = cell;
    // The wall, the fascia band and a canopy under it, as buildStorefronts draws them.
    const box = (x0, y0, x1, y1, z0, z1, color) => {
      const c = hexLinear(color);
      solid(
        [
          [x0, y0, z1],
          [x1, y0, z1],
          [x1, y1, z1],
          [x0, y1, z1],
        ],
        [0, 0, 1],
        c,
        x,
      );
      solid(
        [
          [x0, y1, z1],
          [x1, y1, z1],
          [x1, y1, z0],
          [x0, y1, z0],
        ],
        [0, 1, 0],
        c,
        x,
      );
      solid(
        [
          [x1, y0, z1],
          [x1, y0, z0],
          [x1, y1, z0],
          [x1, y1, z1],
        ],
        [1, 0, 0],
        c,
        x,
      );
      solid(
        [
          [x0, y0, z0],
          [x0, y0, z1],
          [x0, y1, z1],
          [x0, y1, z0],
        ],
        [-1, 0, 0],
        c,
        x,
      );
    };
    box(
      x - w / 2 - 0.4,
      y - band / 2 - 0.9,
      x + w / 2 + 0.4,
      y + band / 2 + 0.5,
      -0.2,
      0,
      cell.wall,
    );
    box(x - w / 2, y - band / 2, x + w / 2, y + band / 2, -0.04, 0.24, cell.accent);
    box(
      x - w / 2 - 0.05,
      y - band / 2 - 0.24,
      x + w / 2 + 0.05,
      y - band / 2 - 0.04,
      0,
      1.35,
      cell.accent,
    );
  }
  // Which bay a vertex belongs to: the nearest center, since every sign stays inside its bay.
  const anchorOf = (px, py) => {
    let best = cells[0],
      distance = Infinity;
    for (const cell of cells) {
      const d = Math.abs(px - cell.x) + 4 * Math.abs(py - cell.y);
      if (d < distance) {
        distance = d;
        best = cell;
      }
    }
    return best.x;
  };
  const vertex = (i) => [
    mesh.positions[i * 3],
    mesh.positions[i * 3 + 1],
    mesh.positions[i * 3 + 2],
  ];
  const colorOf = (array, i) => [array[i * 4], array[i * 4 + 1], array[i * 4 + 2]];
  for (let t = 0; t < mesh.plateIndexCount; t += 3) {
    const [i0, i1, i2] = [mesh.indices[t], mesh.indices[t + 1], mesh.indices[t + 2]];
    const normal = [
      mesh.normals[i0 * 4] / 127,
      mesh.normals[i0 * 4 + 1] / 127,
      mesh.normals[i0 * 4 + 2] / 127,
    ];
    const corners = [vertex(i0), vertex(i1), vertex(i2)];
    solid(corners, normal, colorOf(mesh.plate, i0), anchorOf(corners[0][0], corners[0][1]));
  }
  for (let t = mesh.plateIndexCount; t < mesh.indices.length; t += 3) {
    const ids = [mesh.indices[t], mesh.indices[t + 1], mesh.indices[t + 2]];
    const normal = [mesh.normals[ids[0] * 4] / 127, 0, mesh.normals[ids[0] * 4 + 2] / 127];
    if (normal[0] * sin + normal[2] * cos <= 0) continue;
    const corners = ids.map(vertex);
    const anchor = anchorOf(corners[0][0], corners[0][1]);
    const p = corners.map((corner) => project(corner, anchor));
    const uv = ids.map((i) => [
      mesh.uvs[i * 2] * pixels.width,
      mesh.uvs[i * 2 + 1] * pixels.height,
    ]);
    const ink = colorOf(mesh.ink, ids[0]).map((v) => LINEAR_TO_SRGB[v]);
    // Texels per pixel, from the triangle's own spans.
    const spanUv = Math.max(
      Math.hypot(uv[1][0] - uv[0][0], uv[1][1] - uv[0][1]),
      Math.hypot(uv[2][0] - uv[0][0], uv[2][1] - uv[0][1]),
    );
    const spanPx = Math.max(
      Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]),
      Math.hypot(p[2][0] - p[0][0], p[2][1] - p[0][1]),
    );
    const perPixel = Math.max(spanUv / Math.max(spanPx, 1e-6), 1e-4);
    triangle(p[0], p[1], p[2], (x, y, w0, w1, w2, depth) => {
      if (depth < depthBuffer[y * width + x] - 1e-4) return;
      const u = w0 * uv[0][0] + w1 * uv[1][0] + w2 * uv[2][0],
        v = w0 * uv[0][1] + w1 * uv[1][1] + w2 * uv[2][1];
      const value = sampleField(pixels.data, pixels.width, pixels.height, u, v);
      const distance = (value / 255 - 0.5) * 2 * range;
      const scale = Math.max(1 / perPixel, 0.5 / range);
      blend(image, x, y, ink, Math.min(1, Math.max(0, distance * scale + 0.5)));
    });
  }
  return image;
}

/** One sheet of sample places: `columns` bays across, each sign through the real namer and mesh. */
export async function signSheet(
  root,
  { columns = 4, view = 24, filter, bay = 9, start = 0, count = 44 },
) {
  const { buildSignMesh } = await import('../packages/worldgen/dist/kernel.mjs');
  const { places, pixels } = await loadSignContent(root);
  const namer = places.signs;
  const BAND = 1.5,
    CELL_W = bay + 1.6,
    CELL_H = 3.5,
    PPM = 46;
  const placements = [],
    cells = [],
    notes = [];
  const sample = SAMPLE_PLACES.filter(
    ([kind, name]) => filter === undefined || `${kind} ${name}`.toLowerCase().includes(filter),
  ).slice(start, start + count);
  sample.forEach(([kind, name], index) => {
    const business = places.businesses.resolve({ class: kind, name });
    const named = business !== undefined ? namer.sign({ name, class: kind }, business) : undefined;
    const x = (index % columns) * CELL_W + CELL_W / 2,
      y = -Math.floor(index / columns) * CELL_H - CELL_H / 2 + 0.25;
    cells.push({
      x,
      y,
      width: bay,
      band: BAND,
      accent: named?.accent ?? business?.accent ?? '#405574',
      wall: '#cdbfa6',
    });
    const sign = named?.sign;
    notes.push({
      x,
      y,
      text:
        sign === undefined
          ? `- ${kind}`
          : [
              sign.style ?? 'plate',
              sign.font ?? '',
              sign.icon ? `i.${sign.icon.name}` : '',
              sign.second ? '2' : '',
              sign.blade ? 'b' : '',
            ]
              .filter(Boolean)
              .join(' '),
    });
    if (sign === undefined) return;
    placements.push({
      identity: String(index),
      sign,
      x,
      y,
      z: 0,
      yaw: 0,
      maxWidth: bay * 0.88,
      height: BAND * 0.84,
      blade: { side: bay / 2 - 0.12, bottom: -BAND / 2, top: BAND / 2 },
      fallback: { model: 'none', x, y, z: 0, yaw: 0, scale: 1, color: [1, 1, 1] },
    });
  });
  const { mesh, fallbacks } = buildSignMesh(placements, namer.glyphs, 1000);
  const rows = Math.ceil(sample.length / columns);
  const bounds = [0, -rows * CELL_H, columns * CELL_W, 0];
  const image = drawSigns({
    mesh,
    pixels,
    range: namer.glyphs.distanceRange,
    cells,
    bounds,
    pixelsPerMeter: PPM,
    view,
  });
  for (const note of notes)
    label(
      image,
      note.text,
      Math.round((note.x - bay / 2) * PPM),
      Math.round((-note.y + BAND / 2 + 1.05) * PPM),
      [60, 66, 74],
      2,
    );
  return {
    image,
    signs: mesh.count,
    fallbacks: fallbacks.length,
    triangles: mesh.indices.length / 3,
  };
}
