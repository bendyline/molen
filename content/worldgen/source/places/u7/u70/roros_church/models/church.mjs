import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { extrude, facade, fan, fbox, lathe, opening, outwardRing, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import mapped from '../native-map.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: .94 },
  stone: { slot: 'trim', graph: 'stone_granite', roughness: .94 },
  roof: { slot: 'roof', graph: 'wood_painted_shingle', roughness: .92 },
  joinery: { slot: 'door', graph: 'wood_painted_lap', roughness: .86 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: .8 },
  accent: { slot: 'window', localRef: 'palette:#ffffff', roughness: .87 },
};

const [plaster, trim, base, shingle, wine, glass, pale, copper, gild] = [
  'eeeae0', '434544', '746f63', '404341', '773f36', '3d4a50', 'c8d1cb', '68847b', '9f8757',
].map(hex => rgb(hex));
const points = mapped.entries[0].ring;
const ring = (...indices) => outwardRing(indices.map(i => points[i]));
const nave = ring(0, 1, 6, 7, 12, 13, 18, 19);
const tower = ring(8, 9, 10, 11);
const [frontA, frontB] = [points[9], points[10]];
const towerFront = wallFace(frontA, frontB);
const towardsRear = towerFront.normal.map(n => -n);
const center = towerFront.P(towerFront.length / 2, 0, -4.55).filter((_, i) => i !== 1);
const axis = towerFront.along;
const site = (u, v) => [u * axis[0] + v * -towardsRear[0], u * axis[1] + v * -towardsRear[1]];
const walls = outline => outline.map((a, i) => wallFace(a, outline[(i + 1) % outline.length]));
const body = (out, slot, outline, low, high, tint) => extrude(withFootprintCaps(out), slot, outline, low, high, tint);
const offset = (outline, distance) => outline.map((point, i) => {
  const n = wallFace(outline[(i + outline.length - 1) % outline.length], point).normal;
  const m = wallFace(point, outline[(i + 1) % outline.length]).normal;
  const scale = distance / (1 + n[0] * m[0] + n[1] * m[1]);
  return point.map((x, axis) => x + (n[axis] + m[axis]) * scale);
});
const p3 = ([x, z], y) => [x, y, z];

function pitchedBand(out, slot, bottom, top, low, high, tint) {
  for (let i = 0; i < bottom.length; i++) {
    const j = (i + 1) % bottom.length;
    quad4(out, slot, p3(bottom[i], low), p3(bottom[j], low), p3(top[j], high), p3(top[i], high), tint);
  }
}

function hippedRoof(out, outline, y, height, neckScale, lod) {
  const middle = outline.reduce(([x,z], [e,s]) => [x + e / outline.length, z + s / outline.length], [0,0]);
  const skirt = offset(outline, .29);
  const narrow = (point, width, length) => {
    const [x,z] = point.map((n,i) => n - middle[i]);
    const u = x * axis[0] + z * axis[1], v = -(x * towardsRear[0] + z * towardsRear[1]);
    return site(u * width, v * length).map((n, i) => n + middle[i]);
  };
  const shoulder = skirt.map(point => narrow(point, neckScale, .89));
  const ridge = skirt.map(point => narrow(point, .020, .72));
  pitchedBand(out, 'roof', skirt, shoulder, y, y + height * .62, shingle);
  pitchedBand(out, 'roof', shoulder, ridge, y + height * .62, y + height, shingle);
  if (lod > 0) {
    pitchedBand(out, 'joinery', offset(skirt, .03), skirt, y - .14, y + .02, wine);
    pitchedBand(out, 'joinery', offset(shoulder, .026), shoulder, y + height * .62 - .105, y + height * .62 + .05, wine);
  }
  body(out, 'roof', ridge, y + height - .03, y + height, shingle);
}

function gabledWing(out, outline, eave, ridge, lod, firstSlope) {
  const overhang = offset(outline, .24);
  const e = overhang.map((_, i) => overhang[(i + firstSlope) % 4]);
  const gable = i => e[i].map((v, a) => (v + e[(i + 1) % e.length][a]) * .5);
  const [rear, front] = [gable(1), gable(3)];
  quad4(out, 'roof', p3(e[0], eave), p3(e[1], eave), p3(rear, ridge), p3(front, ridge), shingle);
  tri(out, 'wall', p3(e[1], eave), p3(e[2], eave), p3(rear, ridge), plaster);
  quad4(out, 'roof', p3(e[2], eave), p3(e[3], eave), p3(front, ridge), p3(rear, ridge), shingle);
  tri(out, 'wall', p3(e[3], eave), p3(e[0], eave), p3(front, ridge), plaster);
  if (lod > 0) for (const i of [0, 2]) {
    const face = wallFace(e[i], e[i+1]);
    fbox(out, 'joinery', face, 0, face.length, eave - .15, eave + .03, -.1, .035, wine);
  }
}

function window(out, face, at, y, w, h, lod, head = 'flat', frame = pale) {
  opening(out, face, at, y, w, h, { head, glassSlot: 'accent', frameSlot: 'joinery', glass, frame,
    d: .024, frameWidth: lod ? .113 : 0, frameDepth: .09, sill: lod > 0, mullions: lod >= 2 ? 2 : 0,
    transoms: lod === 3 ? (head === 'flat' ? 6 : 2) : 0, mullionColor: frame });
}

function masonryCorner(out, face, low, high, lod, towerFace = false) {
  const width = towerFace ? .73 : .42;
  const lanes = [[0,1],[face.length,-1]];
  for (const [edge, dir] of lanes) {
    const strip = (y0,y1,w) => {
      const [u0,u1] = [edge,edge + dir * w].sort((a,b) => a - b);
      fbox(out, 'stone', face, u0, u1, y0, y1, -.035, .07, trim);
    };
    if (lod < 2 || towerFace) strip(low, high, width);
    else for (let course = 0, y = low; y < high - .08; y += .92, course++)
      strip(y, Math.min(y + .915, high), width * (course % 2 === 0 ? 1.43 : .82));
  }
}

function clock(out, face, u, y, lod) {
  const [black, chalk] = [rgb('272c2b'), rgb('ece4cf')];
  fbox(out, 'stone', face, u - 1.16, u + 1.16, y - 1.10, y + 1.10, -.005, .16, trim);
  const sides = lod < 2 ? 12 : 24;
  const dial = (radius, depth, tint) => fan(out, 'accent', Array.from({length:sides}, (_, i) => {
    const a = 2 * Math.PI * i / sides;
    return face.P(u + radius * Math.cos(a), y + radius * Math.sin(a), depth);
  }), tint);
  dial(.87, .175, chalk);
  dial(.69, .18, black);
  if (lod === 0) return;
  for (let i = 0; i < 12; i++) {
    const a = 2 * Math.PI * i / 12;
    const point = (r,d) => face.P(u + r * Math.cos(a + d), y + r * Math.sin(a + d), .186);
    quad4(out, 'accent', point(.65,-.028), point(.81,-.028), point(.81,.028), point(.65,.028), chalk);
  }
  const hand = (a, l) => {
    const tip = face.P(u + Math.cos(a) * l, y + Math.sin(a) * l, .206);
    tri(out, 'accent', face.P(u + .05 * Math.sin(a), y - .05 * Math.cos(a), .206), tip,
      face.P(u - .05 * Math.sin(a), y + .05 * Math.cos(a), .206), chalk);
  };
  hand(.63, .67);
  hand(2.2, .49);
}

function bellTower(out, lod) {
  body(out, 'wall', tower, -5, 34.6, plaster);
  for (const face of walls(tower)) {
    const mid = face.length * .5;
    for (const [y, thickness] of [[11.2,.39],[25.45,.44],[33.68,.40],[34.45,.48]])
      fbox(out, 'stone', face, -.15, face.length + .15, y, y + thickness, -.12, .29, trim);
    if (lod > 0) masonryCorner(out, face, .4, 11.18, lod);
    masonryCorner(out, face, 11.59, 34.45, lod, true);
    const options = { head: 'round', frameSlot: 'stone', glassSlot: 'accent', glass: rgb('292a27'), frame: trim,
      frameWidth: .27, frameDepth: .31, d: .078, mullions: 1, sill: true };
    opening(out, face, mid, 19.6, 2.47, 4.5,
      lod ? options : { ...options, frameWidth: 0, mullions: 0, sill: false });
    if (lod >= 1) opening(out, face, mid, 28.05, face.length - 2.25, 5.13, {
      ...options, head:'tudor', rise: 1.46, frameWidth: .29, d: .046, glassSlot:'wall', glass:plaster, sill:false, mullions:0,
    });
  }
  const u = towerFront.length / 2;
  clock(out, towerFront, u, 28.63, lod);
  if (lod > 0) {
    for (const d of [-1.75,1.75]) {
      window(out, towerFront, u+d, 28.35, .35, .98, lod);
      window(out, towerFront, u+d*.48, 15.45, .38, 1.19, lod);
    }
    const minersEmblem = (sign) => {
      const F = towerFront;
      const p = (x,y) => F.P(u + sign*x,y,.158 + (sign+1)*.003);
      const polygon = (points) => fan(out, 'accent', (sign === 1 ? points : points.slice().reverse()).map(([x,y]) => p(x,y)), trim);
      polygon([[-.57,30.88],[-.48,30.79],[.43,31.75],[.34,31.84]]);
      polygon([[.19,31.86],[.37,32.04],[.73,31.71],[.69,31.55]]);
    };
    minersEmblem(-1);
    minersEmblem(1);
    fbox(out, 'accent', towerFront, u - .47, u + .47, 7.5, 9.41, -.02, .135, gild);
    for (const d of [-1.38,1.38]) fbox(out, 'stone', towerFront, u+d-.17, u+d+.17, .0, 4.70, -.07, .43, trim);
    fbox(out, 'stone', towerFront, u - 1.63, u + 1.63, 4.62, 4.82, -.08, .43, trim);
    tri(out, 'stone', towerFront.P(u-1.73,4.83,.48), towerFront.P(u+1.73,4.83,.48), towerFront.P(u,5.63,.48), trim);
    tri(out, 'wall', towerFront.P(u-1.19,4.87,.491), towerFront.P(u+1.19,4.87,.491), towerFront.P(u,5.42,.491), plaster);
  }
  opening(out, towerFront, u, .03, 1.92, 4.27, {head:'round', frameSlot:'stone', glassSlot:'joinery', glass:rgb('504338'),
    frame:trim, frameWidth:.21, frameDepth:.31, d:.045, sill:false, mullions:lod>1?1:0});
  const e = offset(tower, .41);
  const inner = e.map(p => p.map((v,i) => center[i] + (v - center[i]) * .51));
  const top = e.map(p => p.map((v,i) => center[i] + (v - center[i]) * .24));
  pitchedBand(out, 'copper', e, inner, 34.88, 37.34, copper);
  pitchedBand(out, 'copper', inner, top, 37.34, 38.13, copper);
  const rotation = Math.atan2(towerFront.along[1], towerFront.along[0]);
  lathe(out, 'stone', center, [[37.94,1.75,1.75],[38.28,1.70,1.70]],8,trim,{rotation});
  for (let i = 0; i < 8; i++) {
    const a = rotation + i * Math.PI / 4;
    const [x,z] = [Math.cos(a),Math.sin(a)];
    const F = facade([center[0] + 1.38*x, center[1] + 1.38*z], [z,-x]);
    fbox(out, 'wall', F, -.16,.16,38.26,41.05,-.16,.16,plaster);
    fbox(out, 'stone', F, -.20,.20,40.8,41.06,-.20,.19,trim);
  }
  if (lod > 1) lathe(out,'accent',center,[[38.54,.66,.66],[38.76,.56,.56],[39.23,.38,.38],[39.42,.21,.21]],
    lod===3?12:8,gild,{capBottom:true});
  lathe(out, 'roof', center, [[40.94,1.82,1.82],[41.35,1.42,1.42],[42.04,.78,.78],[45.67,.32,.32],[48.33,.055,.055]],8,shingle,{rotation});
  lathe(out, 'accent', center, [[48.28,.06,.06],[49.69,.045,.045]],6,gild);
  if (lod > 0) {
    lathe(out, 'accent', center, [[48.48,.10,.10],[48.64,.18,.18],[48.80,.10,.10]],8,gild);
    const vane = facade(center, towerFront.along);
    fbox(out, 'accent', vane, -.77,.77,49.45,49.52,-.025,.025,gild);
    tri(out, 'accent', vane.P(.49,49.34,.024), vane.P(.87,49.48,.024), vane.P(.49,49.64,.024), gild);
  }
}

function build(out, lod) {
  body(out,'stone',nave,-4.3,.50,base);
  body(out,'wall',nave,.50,11.74,plaster);
  hippedRoof(out,nave,11.74,14.77,.59,lod);
  for (const face of walls(nave)) {
    if (face.length < 7.1 || Math.abs(face.normal[0]*towardsRear[0]+face.normal[1]*towardsRear[1])>.97) continue;
    fbox(out,'stone',face,0,face.length,11.49,11.74,-.11,.10,trim);
    if(lod > 0) masonryCorner(out,face,.50,11.48,lod);
    const stations = face.length > 12 ? [.23,.77] : [.50];
    for (const t of stations) {
      window(out,face,face.length*t,2.1,2.00,4.63,lod);
      window(out,face,face.length*t,8.46,1.90,1.74,lod,'round');
    }
    if (lod > 1 && face.length > 12) {
      for (const t of [.21,.77]) {
        const u = face.length*t, depth = -2.03, eave = 17.92, ridge = 18.73;
        const frame = rgb('995247');
        fbox(out,'joinery',face,u-.61,u+.61,14.9,eave,depth-1.78,depth,frame);
        tri(out,'joinery',face.P(u-.66,eave,depth+.02),face.P(u+.66,eave,depth+.02),face.P(u,ridge-.03,depth+.02),frame);
        quad4(out,'roof',face.P(u+.72,eave-.01,depth+.21),face.P(u+.72,eave-.01,depth-1.97),
          face.P(u,ridge,depth-1.97),face.P(u,ridge,depth+.21),shingle);
        quad4(out,'roof',face.P(u-.72,eave-.01,depth-1.97),face.P(u-.72,eave-.01,depth+.21),
          face.P(u,ridge,depth+.21),face.P(u,ridge,depth-1.97),shingle);
        window(out,facade(face.P(u,0,depth).filter((_,i)=>i!==1),face.along),0,16.52,.63,1.13,lod,'round');
      }
    }
  }
  for (const [outline,eave,ridge,firstSlope] of [[ring(0,19,20,25),10.52,21.3,1],[ring(21,22,23,24),6.31,12.33,0],
    [ring(2,3,4,5),6.28,9.46,0],[ring(14,15,16,17),6.28,9.46,0]]) {
    body(out,'wall',outline,-4,eave,plaster);
    gabledWing(out,outline,eave,ridge,lod,firstSlope);
    if (lod > 0) for (const face of walls(outline)) {
      if (face.length > 3.6 && face.length < 10) window(out,face,face.length*.5,2.01,.98,2.11,lod);
    }
  }
  // The rear side wing carries the buff-red chimney visible from the hillside.
  const chimney = facade(points[24], axis);
  fbox(out,'joinery',chimney,-.38,.60,7.5,14.04,.45,1.32,wine);
  fbox(out,'stone',chimney,-.42,.65,13.91,14.11,.40,1.37,trim);
  bellTower(out,lod);
}

export const buildSkyline = out => build(out,0);
export const buildDistrict = out => build(out,1);
export const buildStreet = out => build(out,2);
export const buildCloseup = out => build(out,3);
export const buildMaster = buildCloseup;
