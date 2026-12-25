/**
 * Memorial to the Murdered Jews of Europe, Berlin (Peter Eisenman, 2005): 2,711 concrete slabs in a
 * grid of narrow lanes on a floor that falls away toward the middle, so the tops roll in one wave and
 * the floor in another.
 *
 * Frame (footprint.json): +X is east, +Z south; Y = 0 is the graded street level, 34.3 m above the sea. CRESTS and FLOOR
 * hold measured heights: Berlin's surface and terrain models of 2025 (one metre grids, dl-de/zero-2-0), read at every
 * slab of the mapped grid. OpenStreetMap maps 2,604 slabs; the 107 gaps closed are single ones inside full lines. For
 * 361 slabs, most of them under trees, the surface model shows no concrete; they take the middle of their neighbours.
 * The slabs' 2.38 by 0.95 m are given. Levels: 0 skyline, 1 district, 2 street, 3 closeup; the coarser ones join
 * neighbours into ridges.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  floor: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
};

/** One sign a height: tenths of a metre above -2.5 m. */
const SIGNS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const metres = (sign) => SIGNS.indexOf(sign) / 10 - 2.5;
/** Tops of the slabs: a line for each of the 82 mapped lines from north to south, a sign for each column, a point for none. */
// biome-ignore format: one line of slabs per entry
const CRESTS = [
  '....................................T....W',
  '...............................VW...WYV.TU',
  '.........................VS..U.VWT.WWX',
  '.......................a.ZTU.YXWXWWTV..WW',
  '.............RS.T....b.XXVVUTWVRWXTTT..YZY',
  '........S.VVURS..WY..daYRRUVZVWWXXUUW...da',
  '.......S..STSSS.UWYYYaWYWUVUVXUVWRSWVaY.ad',
  '......SSRVPSTUSTUWYa.WaZXZZXVVUWWVTSSXWYZYa',
  '.......SSRR.UTXXWbWV.WbSZWXXXWVTVUVOWXWWWYZ',
  '......USSRS..STUUWWZXc.YXZYWWVTSRUUWWVUVVWW',
  '.......SRQQQ.SSSUUXaYa.aXYWUTRRRSUUUTQPQTU',
  '.....XTSTQQOTUSTVWWXYZbYWWXVRSPPRRRTTUPUPVS',
  '.....VWRWUTQSPUWVZXVVZZVVVWSUTRPQPRQVVUPQPR',
  '......TWSTTSRNPWWYbabbaZXXZXWVUSUSUUSSRTUUSR',
  '.....TUQTROSSPWXadaecbecbYXVWXWSVTUWTWTUYPVT',
  '.....TQVPSTSTVXabbdheffffdcbbcYZTUWXXVWWVYX',
  '......VQTSSUUWYZbeikiifghhdeefcabTUXZVVVVWRX',
  '.....RSQUUSUVXabbikjgkijihfeehecaZWWYVWXUQV.W',
  '.....RSRTTTTVXaedjklkkhkjifdcgfecbWWXUSVVWQW',
  '......SPPTVSXZcghjnmmklkljidgegedbYWXTWVVXYV',
  '.....RVTRUVWZbgjllqnmmllkmiggggccbZXUVUUTVVVV',
  '......XUWYXZbdeinorsonpoolighgffcbcYXTUWU.VU',
  '.....SWXYYXaecgnpqqpooqoopmghhfecaaWWWUWX.RR',
  '.....SUWVXZaZejmoqpqooonnnmigegfcaZYVWWVXSTQT',
  '....RTUTXYaddglmisrrpqmpnmjggffaccaXVUTSUUVU',
  '....RUUVYbcdcikmmnrponklljhffghedcZXUSUWT.X',
  '....RTRTZZZefiloomoqpoonmjihegggecYZWUXWU.X..V',
  '.....VSXaZZeglmnosrqqoomokgedeegfeaZZYaXVWUVT',
  '.....QVRVdbcfjmoqsrrqpnnkhdbcdcfedbcbZbbaZWWVWS',
  '.....WTTVZadgknpqsstqolkgedbdceeccZccbdbZYZaWW',
  '....TSVWWVbccelopsqrommkggbYZacccbXabZcZbaaXXVZ',
  '....VWVVYYZcfhimnpppmljhfcZVXYababbccbdeYXVXW',
  '....WYXXZaYdbflknnmkjkjeeebcbWYZaZbdebbcaYVVa',
  '....WbXWYabdfgklkmmmihjhhhcZacccbcdegeecYbaV',
  '....WXXXZcbdfhhhmjkkklmkikfcaabdefhfffeedaaY...U',
  '....RXYYabcehihkknnnlmjmlomkgghghjkihgegfdbXa.VR',
  '....WUWXbcdggjkllpnmnmqloqqmjiliiiifdfgghecaa.V',
  '...VWVSTcbcfhjklnponnpqpmoqmhkljijjfeecceacbc.W',
  '...VVWXZbcffhiimommoplhoqqqoponnljiiZecaddde...T',
  '...WVVWbbcdbfhijmpomppihlnnnlnlnljjggggeeeef..cV',
  '....VVVbbcdfgijmkooopmllllljjjkijiicddfXcbbd.adVS',
  '...VWVXbcdeafgfghlomlkjgghgggffehggccdccXYXc..cXS',
  '...WWWYbdcefegghhlonljjhegigggdehhfdecdaXVTY..cZS',
  '....aXYbdcefggggggkkijhgeeffefchgfhecccZWUXV..bXT',
  '...WWXYYZacedfcdhjiigfeeeedbbebhbaecddcaZXXZ..XZ',
  '....WXYXbXZadegdejljheccecdbeddbcbffggecbYYZYZVT',
  '....YYYYWXZZdhgfgjllihgfhgfeefhiieigijhgecZWWWWV.T',
  '...WXYYYaYeffhgfilimhihfhkjjkklmmnmolnnlhebZZWaaW',
  '....WXXVYVacefeeilmoolhhjjlknjnnnooolnmkgedbaX..YU',
  '...WVXXWcZVeddedjlnpoomjjmnlonkmpooommnigddaXX..WV',
  '..R.WZYYcZcbdgefinmoonkiimlqppoopoom.l.d...daZ..YV',
  '...WZWXaYZXbdedgklnoonpponolpooqnmml.......caY..X',
  '..UWYXXYbacacefgilmmnlmqnoqkkmlmmmjli.ffdYaZVXUW.VV',
  '...RWXVdbcabbeegijmmllmonmpplinlmmlk.cedcWZZXW.TV',
  '...RTVXXZZWbaefggimmklmpooppmnomgmmk.c.ccaZbWU.TTT',
  '..RQORVVYYYcbdghfggjkjkmmnmlkkkhegibZb.babZXWVTRRR',
  '..QQSOVXWZUZdfgggdcbhhkkjjighdhdbdcZWY..WZVWXW.R',
  '..SPTRVXWaYcehfggddfffekjjhgecffddbVYVWW..WTVS',
  '..SVUTVXYYYcegfgfebdeffeeedaaZZYYYXZVXZWW...R',
  '...WXSUWSSZbdeefegaaceddWZZZYYWTSTSWXXXY.VU',
  '..RSVTYbWXZZbdccbaddbaZYUWWSTUTSSVSXUXWU',
  '...STTXZXaXZZccbZddcaXTVVUUTVQTUTUVXXVV',
  '...SYUWYYXYZYWabbddbZWTTTTTWUSUTWUYXX',
  '.RRRSTVXWYaZVXZaaabaYXSTTTTUYXTWUTTT',
  '.RRROSRSVTZYWYaaYZZYWVUTUUSTWWT.US',
  '.VUSOMSVSVYYXYXZbYYYUTWUTVVTTUT',
  '.VUTRQMMTUVWWXZZXWUWVVYTUT..SQ',
  '..TSRNMKMVUVWWXXVUWTVQUSWX.T',
  '.VRUUTQLKSSUWWYXVSTSSUUSSUT',
  '.VVVUSSNOLUVVVTXVTWYVUU.Q',
  '.VTUTRQOMMUVWXZYXWW.UVV',
  '.RSQOOPMKSUVVWXXYV..S',
  '.MOSSQRMNSTVVRWXW.V',
  '.PPOQQQTSTTQVVVTW',
  '.PRMOQQQSRYW.W.X',
  '.USNPNRUTTUVV',
  'UTTOPQORVT',
  'UTXPPSNQT',
  '.YTU.PQR',
  'UUTR.T',
  'WYURR',
  'VY',
];
/** The floor between them every 8 m, from (-104, -88) eastward and southward. */
// biome-ignore format: one line of the grid per entry
const FLOOR = [
  'NOOOOOOONOOOOPPPQQRRRRRR',
  'NONNNNNNOOOOOPQRRSSRRSRR',
  'NNNNOOPPQQQRRRONQSRQQRRV',
  'NNOPQPQRSSQPLJIJKMQQPQTd',
  'NNOQQPNNMPMICCEGJKNPOPTX',
  'NNOQQNKHHFEC8AAEHLPQOORS',
  'NNOQNKIGECB989CFIMPPONQR',
  'NNOQOMLIGEB977ADGJMNOMPR',
  'MNPPMJHFDB75569DFJMOOMOR',
  'MNPQPMMJGEB979CGKLNOONNQ',
  'MNPRPKHEC989ABDHKMOQOONP',
  'LMPTQOLKHEBBCCCIKNPSPONP',
  'LNPSPLIFDA9A97AFKMOOOPPO',
  'LNPQOMJGD987789EHJLMNOPP',
  'KNONJFA7555689BFJMNNOPQQ',
  'KNONKE74477568ACGLOPPQQP',
  'LNNJFA8779ABBCEGLOOOOPPP',
  'LNPMGEACEFFHIKNNMNNOOPQR',
  'LNKIEFGHJMNNNMMMMNNPQSVU',
  'MNLJLLMNNNMMMMMMNOQTUVVU',
  'MNMNNNNMMMMMMNQRRRTPPPVU',
  'LNNNMMMMMMNQQPQRSTPPQPQV',
  'KMMMMMNNRQQQQQRRTSPOOOPV',
].map((line) => [...line].map(metres));
const X0 = -95.3,
  PX = 3.3176,
  Z0 = -76.68,
  PZ = 1.8975; // the mapped grid
const LONG = 2.38 / 2,
  SHORT = 0.95 / 2;
/** Kerb line of the field. */
const EDGE = [
  [-99.5, 80.8],
  [75.8, 26.4],
  [41, -85.4],
  [22.3, -80.3],
  [11.3, -78],
  [-2.8, -77.3],
  [-80.5, -68.3],
];
const RIM = 0.32;
const TOPS = ['a09c96', '989490', 'a8a49d', '94908c'].map(rgb),
  SIDES = ['85827d', '7e7b77', '8b8882', '797672'].map(rgb);
const COBBLE = rgb('6f6b65'),
  KERB = rgb('9a958c'),
  PIT = rgb('2f2d2b');

const cells = CRESTS.map((line) => new Set([...line].flatMap((sign, c) => (sign === '.' ? [] : [c]))));
const step = (t) => {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
};
/** Distance from the kerb, metres. */
function inland(x, z) {
  let best = 1e9;
  EDGE.forEach(([ax, az], i) => {
    const [bx, bz] = EDGE[(i + 1) % EDGE.length];
    const ux = bx - ax,
      uz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz)));
    best = Math.min(best, Math.hypot(x - ax - ux * t, z - az - uz * t));
  });
  return best;
}
const measured = (x, z) => {
  const u = Math.max(0, Math.min(22.999, (x + 104) / 8)),
    v = Math.max(0, Math.min(21.999, (z + 88) / 8));
  const i = Math.floor(u),
    j = Math.floor(v);
  const row = (k) => FLOOR[k][i] + (FLOOR[k][i + 1] - FLOOR[k][i]) * (u - i);
  return row(j) + (row(j + 1) - row(j)) * (v - j);
};
/** The kerb is level in the model; the true street is up to 0.3 m lower or higher, and that is evened out over 10 m. */
const lift = (x, z) => (RIM - measured(x, z)) * (1 - step(inland(x, z) / 10));
const floorAt = (x, z) => measured(x, z) + lift(x, z);
/** A stable scatter in 0..1 for a slab. */
const scatter = (r, c, k) => {
  const v = Math.sin(r * 12.9898 + c * 78.233 + k * 37.719) * 43758.5453;
  return v - Math.floor(v);
};
const topAt = (r, c, x, z) => Math.max(floorAt(x, z) + 0.07, metres(CRESTS[r][c]) + lift(x, z));
/** The middle height of the slabs round a place, for the joined ridges. */
const crest = (x, z) => {
  const c = Math.round((x - X0) / PX),
    r = Math.round((z - Z0) / PZ);
  let sum = 0,
    n = 0;
  for (let i = r - 2; i <= r + 2; i++)
    for (let k = c - 1; k <= c + 1; k++)
      if (cells[i]?.has(k)) {
        sum += topAt(i, k, x, z);
        n++;
      }
  return n ? sum / n : floorAt(x, z) + 0.3;
};
const at = (r, c) => [X0 + PX * c, Z0 + PZ * r];
/** The two open stairs to the Information Centre, x0, z0, x1, z1. */
const STAIRS = [
  [49.4, -15.6, 56.2, 4.8],
  [26.6, 18.7, 42.2, 21.1],
];
for (const [x0, z0, x1, z1] of STAIRS)
  cells.forEach((on, r) => {
    for (const c of [...on]) {
      const [x, z] = at(r, c);
      if (x > x0 - 1.6 && x < x1 + 1.6 && z > z0 - 0.9 && z < z1 + 0.9) on.delete(c);
    }
  });

/** A slab without its underside: sides slightly leaning, top slightly tilted. */
function slab(out, [x0, z0], [x1, z1], y0, y1, shade, lean = [0, 0], tilt = [0, 0]) {
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2;
  const B = (x, z) => [x, y0, z],
    T = (x, z) => [x + lean[0], y1 + (x - cx) * tilt[0] + (z - cz) * tilt[1], z + lean[1]];
  const side = SIDES[shade],
    top = TOPS[shade];
  quad4(out, 'concrete', B(x0, z1), B(x1, z1), T(x1, z1), T(x0, z1), side);
  quad4(out, 'concrete', B(x1, z0), B(x0, z0), T(x0, z0), T(x1, z0), side);
  quad4(out, 'concrete', B(x1, z1), B(x1, z0), T(x1, z0), T(x1, z1), side);
  quad4(out, 'concrete', B(x0, z0), B(x0, z1), T(x0, z1), T(x0, z0), side);
  quad4(out, 'concrete', T(x0, z1), T(x1, z1), T(x1, z0), T(x0, z0), top);
}

function slabs(out) {
  cells.forEach((on, r) => {
    for (const c of on) {
      const [x, z] = at(r, c);
      const y = topAt(r, c, x, z),
        low = floorAt(x, z);
      const k = Math.min(1, (y - low) / 3);
      const lean = [(scatter(r, c, 3) - 0.5) * 0.14 * k, (scatter(r, c, 4) - 0.5) * 0.14 * k];
      slab(out, [x - LONG, z - SHORT], [x + LONG, z + SHORT], low - 0.6, y, Math.floor(scatter(r, c, 5) * 4), lean, [(scatter(r, c, 6) - 0.5) * 0.03, (scatter(r, c, 7) - 0.5) * 0.03]);
    }
  });
}

/** Two slabs of neighbouring lines as one block. */
function pairs(out) {
  for (let r = 0; r < cells.length; r += 2)
    for (let c = 0; c < 51; c++) {
      const a = cells[r].has(c),
        b = cells[r + 1]?.has(c);
      if (!a && !b) continue;
      const [x, z] = at(a ? r : r + 1, c),
        z1 = at(b ? r + 1 : r, c)[1];
      const m = (z + z1) / 2;
      const t = topAt(a ? r : r + 1, c, x, z),
        t1 = topAt(b ? r + 1 : r, c, x, z1);
      slab(out, [x - LONG, z - SHORT], [x + LONG, z1 + SHORT], floorAt(x, m) - 0.6, (t + t1) / 2, Math.floor(scatter(r, c, 5) * 4), [0, 0], [0, (t1 - t) / PZ]);
    }
}

/** Whole columns as ridges that follow the wave: `wide` columns together, a knot every `every` lines. */
function ridges(out, wide, every) {
  for (let c = 0; c < 51; c += wide) {
    const lines = cells.map((on, r) => (on.has(Math.min(50, c + (wide >> 1))) ? r : -1)).filter((r) => r >= 0);
    if (lines.length < 2) continue;
    const from = lines[0],
      to = lines.at(-1);
    const n = Math.max(1, Math.round((to - from) / every));
    const x0 = at(0, c)[0] - LONG,
      x1 = at(0, Math.min(50, c + wide - 1))[0] + LONG,
      x = (x0 + x1) / 2;
    const knots = Array.from({ length: n + 1 }, (_, i) => {
      const r = from + ((to - from) * i) / n,
        z = Z0 + PZ * r;
      return [z + (i === 0 ? -SHORT : i === n ? SHORT : 0), floorAt(x, z) - 0.6, Math.max(floorAt(x, z) + 0.25, crest(x, z))];
    });
    const side = SIDES[0];
    for (let i = 0; i < n; i++) {
      const [z, b, t] = knots[i],
        [Z, B, T] = knots[i + 1];
      quad4(out, 'concrete', [x0, T, Z], [x1, T, Z], [x1, t, z], [x0, t, z], TOPS[c % 4]);
      tri(out, 'concrete', [x1, B, Z], [x1, b, z], [x1, t, z], side);
      tri(out, 'concrete', [x1, B, Z], [x1, t, z], [x1, T, Z], side);
      tri(out, 'concrete', [x0, b, z], [x0, B, Z], [x0, T, Z], side);
      tri(out, 'concrete', [x0, b, z], [x0, T, Z], [x0, t, z], side);
    }
    const [z, b, t] = knots[0],
      [Z, B, T] = knots[n];
    quad4(out, 'concrete', [x1, b, z], [x0, b, z], [x0, t, z], [x1, t, z], side);
    quad4(out, 'concrete', [x0, B, Z], [x1, B, Z], [x1, T, Z], [x0, T, Z], side);
  }
}

/** The cobbled floor: rings from the kerb to the middle, sunk with the ground. */
function ground(out, around, shares) {
  const rim = [];
  EDGE.forEach(([ax, az], i) => {
    const [bx, bz] = EDGE[(i + 1) % EDGE.length];
    const n = Math.max(1, Math.round((Math.hypot(bx - ax, bz - az) / 500) * around));
    for (let k = 0; k < n; k++) rim.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  });
  const c = [-10, 0];
  const ring = (t) => rim.map(([x, z]) => {
    const X = c[0] + (x - c[0]) * t,
      Z = c[1] + (z - c[1]) * t;
    return [X, t === 1 ? RIM : floorAt(X, Z), Z];
  });
  const rings = shares.map(ring),
    n = rim.length;
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    const a = rings[0][i],
      b = rings[0][k];
    quad4(out, 'floor', [a[0], -1.2, a[2]], [b[0], -1.2, b[2]], b, a, KERB);
    for (let j = 0; j + 1 < rings.length; j++) {
      const color = j === 0 ? KERB : COBBLE;
      tri(out, 'floor', rings[j][i], rings[j][k], rings[j + 1][k], color);
      tri(out, 'floor', rings[j][i], rings[j + 1][k], rings[j + 1][i], color);
    }
    tri(out, 'floor', rings.at(-1)[i], rings.at(-1)[k], [c[0], floorAt(...c), c[1]], COBBLE);
  }
}

/** Openings of the Information Centre below: the way in and the way out, walled, with their steps. */
function stairwells(out, detail) {
  for (const [x0, z0, x1, z1] of STAIRS) {
    const alongZ = z1 - z0 > x1 - x0;
    const at = (t, u) => (alongZ ? [x0 + (x1 - x0) * u, z0 + (z1 - z0) * t] : [x0 + (x1 - x0) * t, z0 + (z1 - z0) * u]);
    // The dark plate of the opening follows the floor from the head of the steps to the lower end and lies over every point of it.
    const over = (t) => Math.max(...[-0.05, 0.25, 0.5, 0.75, 1.05].map((u) => floorAt(...at(t, u))));
    const [head, end] = [over(0), over(1)];
    let up = 0.14;
    for (let i = -1; i <= 17; i++) up = Math.max(up, over(i / 16) + 0.14 - head - ((end - head) * i) / 16);
    const level = (t) => head + up + (end - head) * t;
    const y = Math.max(level(0), level(1));
    const P = (t, u, h) => {
      const [x, z] = at(t, u);
      return [x, h ?? level(t), z];
    };
    const low = y - 1.6;
    quad4(out, 'floor', P(0, 0), P(0, 1), P(1, 1), P(1, 0), PIT);
    quad4(out, 'floor', P(0, 0, low), P(0, 1, low), P(0, 1), P(0, 0), KERB);
    quad4(out, 'floor', P(1, 1, low), P(1, 0, low), P(1, 0), P(1, 1), PIT);
    quad4(out, 'floor', P(0, 1, low), P(1, 1, low), P(1, 1), P(0, 1), PIT);
    quad4(out, 'floor', P(1, 0, low), P(0, 0, low), P(0, 0), P(1, 0), PIT);
    const w = 0.3,
      H = y + 0.95;
    // A wall along both long sides and across the lower end.
    const walls = alongZ
      ? [[x0 - w, z0, x0, z1], [x1, z0, x1 + w, z1], [x0 - w, z1, x1 + w, z1 + w]]
      : [[x0, z0 - w, x1, z0], [x0, z1, x1, z1 + w], [x1, z0 - w, x1 + w, z1 + w]];
    for (const [a, b, A, B] of walls) abox(out, 'concrete', [a, y - 1.6, b], [A, H, B], SIDES[0], { bottom: false });
    if (detail < 3) continue;
    const n = alongZ ? 14 : 12;
    for (let i = 0; i < n; i++) {
      const t = i / n,
        c = rgb(['8a867f', '7c7872', '6e6a65', '605d58'][Math.min(3, Math.floor(t * 4.6))]);
      const p = alongZ ? z0 + t * 9 : x0 + t * 7,
        s = (p - (alongZ ? z0 : x0)) / (alongZ ? z1 - z0 : x1 - x0),
        y = Math.max(level(s), level(s + 0.36 / (alongZ ? z1 - z0 : x1 - x0)));
      if (alongZ) abox(out, 'floor', [x0 + 0.1, y - 0.1, p], [x1 - 0.1, y + 0.02 + (1 - t) * 0.05, p + 0.36], c, { bottom: false });
      else abox(out, 'floor', [p, y - 0.1, z0 + 0.1], [p + 0.33, y + 0.02 + (1 - t) * 0.05, z1 - 0.1], c, { bottom: false });
    }
  }
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['floor', 'concrete'] });
const raw = {
  skyline: (out) => {
    ground(out, 24, [1, 0.95, 0.72, 0.4]);
    ridges(out, 2, 19);
  },
  district: (out) => {
    ground(out, 40, [1, 0.97, 0.88, 0.74, 0.5]);
    ridges(out, 1, 7);
  },
  street: (out) => {
    ground(out, 48, [1, 0.97, 0.9, 0.8, 0.66, 0.45, 0.2]);
    pairs(out);
    stairwells(out, 2);
  },
  closeup: (out) => {
    ground(out, 110, [1, 0.98, 0.95, 0.9, 0.84, 0.77, 0.69, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1]);
    slabs(out);
    stairwells(out, 3);
  },
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
