import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

import site from './site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  body: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.88, metallic: 0 },
  terrace: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.66, metallic: 0.22 },
  glass: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.35, metallic: 0.17 },
  greenery: { localRef: 'palette:#ffffff', slot: 'wall', roughness: 0.91, metallic: 0 },
};
const concrete = [0.73, 0.7, 0.63];
const pale = [0.83, 0.8, 0.72];
const floor = [0.62, 0.61, 0.55];
const glass = [0.26, 0.33, 0.34];
const iron = [0.47, 0.5, 0.47];
const green = [0.36, 0.45, 0.28];
const darkGreen = [0.29, 0.36, 0.22];
function planRing(origin, width, depth, angle, y) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return [
    [-width, depth],
    [width, depth],
    [width, -depth],
    [-width, -depth],
  ].map(([x, z]) => [origin[0] + x * c + z * s, y, origin[1] - x * s + z * c]);
}

function surface(out, slot, points, shade, top = false) {
  if (top && normalFor(points[0], points[1], points[2])[1] < 0) points = [...points].reverse();
  const normal = normalFor(points[0], points[1], points[2]);
  if (points.length === 4) quad(out, slot, points, normal, shade);
  else out.addTriangle(slot, 'palette:#ffffff', points, normal, [[0, 0], [1, 0], [0, 1]], shade);
}

function shell(out, outline, y0, y1, slot, shade, subdivide = false) {
  const point = ([x,z],y) => [x,y,z];
  for (const [i,a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    surface(out, slot, [point(a,y0),point(a,y1),point(b,y1),point(b,y0)], shade);
    if (!subdivide) continue;
    const n = Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5.1);
    for (let j=0;j<n;j++) {
      const t = i === 6 && j/n > .524 && j/n < .598 ? .514 : j/n;
      const x=a[0]+(b[0]-a[0])*t;
      const z=a[1]+(b[1]-a[1])*t;
      box(out,'body',[x-.18,y0,z-.19],[x+.18,y1,z+.19],pale);
    }
  }
}

function cap(out, outline, y, upper) {
  const faces=earcut(outline.flat());
  for(let i=0;i<faces.length;i+=3){
    const p=faces.slice(i,i+3).map(k=>[outline[k][0],y,outline[k][1]]);
    if(normalFor(...p)[1]>0!==upper)p.reverse();
    surface(out,'terrace',p,floor);
  }
}

function arcadeFloor(out, detail) {
  const under = p => [p[0],p[1]-.43,p[2]];
  const section = detail === 0
    ? site.floor.filter(([p],i) => i === 0 || i === site.floor.length-1 || site.arcadeOuter.some(([x,z])=>p[0]===x&&p[2]===z))
    : site.floor;
  for(const [i,a] of section.slice(0,-1).entries()){
    const b=section[i+1];
    surface(out,'terrace',[a[0],a[1],b[0]],floor,true);
    surface(out,'terrace',[a[1],b[1],b[0]],floor,true);
    surface(out,'terrace',[a[0],b[0],under(b[0]),under(a[0])],concrete);
    surface(out,'terrace',[b[1],a[1],under(a[1]),under(b[1])],concrete);
  }
  for (const k of [0,site.floor.length-1]){
    const [a,b]=site.floor[k];
    const front=[a,b,under(b),under(a)];
    surface(out,'terrace',k===0?front:front.reverse(),concrete);
  }
  const positions=site.arcadeOuter;
  for (const [i,a] of positions.slice(0,-1).entries()){
    const b=positions[i+1];
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/(detail===0 ? 15 : 9));
    for(let j=0;j<n;j++){
      const t=(j+.6)/n;
      const x=a[0]+(b[0]-a[0])*t-.34;
      const z=a[1]+(b[1]-a[1])*t;
      const bottom=site.floor.reduce((best,v)=>
        Math.abs(v[0][2]-z)<Math.abs(best[0][2]-z)?v:best)[0][1]-.44;
      box(out,'body',[x-.25,bottom,z-.25],[x+.25,5.45,z+.25],concrete);
    }
  }
}

function podium(out, detail) {
  const walls=site.occupied;
  const full=site.outline;
  const contour=detail===0 ? site.foundation.filter(([x,z])=>walls.some(([u,v])=>x===u&&z===v)) : site.foundation;
  for(const [i,a] of contour.entries()){
    const b=contour[(i+1)%contour.length];
    surface(out,'terrace',[[a[0],a[2],a[1]],[a[0],.04,a[1]],[b[0],.04,b[1]],[b[0],b[2],b[1]]],floor);
  }
  shell(out,walls,0,.63,'terrace',floor);
  shell(out,walls,.63,5.4,'glass',glass,detail>0);
  shell(out,full,5.40,6.24,'body',pale);
  shell(out,full,6.24,9.43,'body',concrete);
  cap(out,full,5.40,false);
  cap(out,full,9.43,true);
  arcadeFloor(out,detail);
  if (detail===2) {
    // Paired doors parallel to the inner arcade wall.
    const a=walls[6],b=walls[7];
    const point=(t,y,d)=>[a[0]+t*(b[0]-a[0])+d,y,a[1]+t*(b[1]-a[1])+d*.236];
    const panel=(u,v,lo,hi,d,slot,tint)=>surface(out,slot,[point(u,lo,d),point(u,hi,d),point(v,hi,d),point(v,lo,d)],tint);
    const lo=site.floor[10][1][1];
    panel(.53,.591,lo-.04,lo+3.23,.06,'metal',iron);
    for (const t of [.532,.561]) {
      panel(t,t+.028,lo+.025,lo+3.08,.084,'glass',[.18,.26,.29]);
      panel(t+.012,t+.014,lo+.90,lo+1.47,.117,'body',pale);
    }
    panel(.524,.598,lo+3.22,lo+3.4,.16,'body',pale);
  }
}

function core(out, detail) {
  const profile = [
    [-15.51, 21.4],
    [-15.51, site.rearCoreZ],
    [10.73, site.rearCoreZ],
    [12.13, 7.8],
    [11.18, 17.23],
    [6.31, 23.23],
    [-2.4, 25.4],
    [-12.5, 25.4],
  ].reverse();
  const a = profile.map(([x, z]) => [x, 9.42, z]);
  const b = profile.map(([x, z]) => [x, 132.63, z]);
  const c = profile.map(([x, z]) => [x * 0.999, 133, z * 0.999]);
  loft(out, 'glass', [a, b], glass);
  loft(out, 'body', [b, c], pale);
  const count = detail === 2 ? 32 : detail === 1 ? 16 : 5;
  for (let i = 0; i < count; i++) {
    const y = 9.53 + i * (123 / count);
    for (const [x0, x1, z] of [
      [-15.63, -12.4, site.rearCoreZ - .05],
      [-7.7, -4.9, site.rearCoreZ - .05],
      [0.94, 3.7, site.rearCoreZ - .05],
      [8.2, 10.74, site.rearCoreZ - .05],
    ]) {
      box(out, 'body', [x0, y, z - 0.11], [x1, y + 0.72, z + 0.04], i % 5 === 0 ? pale : concrete);
    }
    if (detail > 0) {
      const y1 = y + 0.28;
      box(out, 'body', [-15.54, y, site.rearCoreZ - .15], [10.8, y1, site.rearCoreZ + .09], pale);
      if (detail === 2) {
        for (const x of [-11.1, -8.2, -5.2, -2.2, 0.7, 3.7, 9.5]) {
          box(out, 'metal', [x - 0.036, y1, site.rearCoreZ - .10], [x + 0.036, y + 3.49, site.rearCoreZ + .05], iron);
        }
      }
    }
  }
}

function balcony(out, floorNumber, y, detail) {
  const range = detail === 0 ? 3 : 5;
  for (let i = 0; i < range; i++) {
    const x = -16.45 + i * (detail === 0 ? 9.4 : 6.1);
    const wave = Math.sin(floorNumber * 0.39 + i * 0.99);
    const twist = 0.16 * wave + (i > range * 0.6 ? 0.23 : 0.07);
    const z = 25.55 - 0.024 * (x + 3.7) * (x + 3.7) + 1.91 * wave;
    const width = detail === 0 ? 4.8 : 3.14;
    const hull = (level, w, d) => planRing([x, z], w, d, twist, level);
    loft(out, 'terrace', [hull(y, width, 3.48), hull(y + 0.67, width, 3.61)], pale);
    const far = hull(y + 1.46, width, 3.59);
    const bottom = hull(y + 0.67, width, 3.62);
    const points = [bottom[0], bottom[1], far[1], far[0]];
    quad(out, 'body', points, normalFor(...points.slice(0, 3)), concrete);
    if (detail > 0) {
      const inner = hull(y + 0.68, width, 3.58);
      const top = hull(y + 3.15, width, 3.58);
      for (const j of [0, 1]) {
        const k = j === 0 ? 3 : 2;
        const panel = [inner[j], inner[k], top[k], top[j]];
        if (j === 0) panel.reverse();
        quad(out, 'body', panel, normalFor(...panel.slice(0, 3)), pale);
      }
      if (detail === 2 && (i + floorNumber) % 2 === 0) {
        const cx = x + width * 0.54;
        const cz = z + 2.31;
        box(
          out,
          'terrace',
          [cx - 0.78, y + 0.69, cz - 0.7],
          [cx + 0.78, y + 0.99, cz + 0.65],
          floor,
        );
        const top = 1.52 + 0.26 * (i % 3);
        loft(
          out,
          'greenery',
          [
            planRing([cx, cz], 0.56, 0.49, 0.12, y + 0.98),
            planRing([cx, cz], 0.43, 0.4, 0.12, y + top),
          ],
          i % 2 ? green : darkGreen,
        );
      }
    }
  }
}

function wrapCorner(out, id, y, detail) {
  const origin = [10.6 + Math.sin(id * 0.37) * 1.04, 12.9 + Math.cos(id * 0.24) * 1.8];
  const angle = Math.PI / 2 + 0.17 * Math.sin(id * 0.34);
  const plan = (level) => planRing(origin, 2.95, 3.35, angle, level);
  loft(out, 'terrace', [plan(y), plan(y + 0.72)], pale);
  const a = plan(y + 0.72);
  const b = plan(y + 1.51);
  const p = [a[0], a[1], b[1], b[0]];
  quad(out, 'body', p, normalFor(...p.slice(0, 3)), concrete);
  if (detail === 2 && id % 3 === 1) {
    const [x, z] = origin;
    box(out, 'greenery', [x + 1.4, y + 0.75, z - 0.61], [x + 2.52, y + 1.32, z + 0.66], green);
  }
}

function residence(out, detail) {
  podium(out, detail);
  core(out, detail);
  const stride = [5, 2, 1][detail];
  for (let i = 1; i < 32; i += stride) {
    const y = 9.77 + (i - 1) * 3.84;
    balcony(out, i, y, detail);
    wrapCorner(out, i, y, detail);
  }
  if (detail > 0) {
    box(out, 'body', [-5.19, 129.64, -5.70], [4.23, 132.42, -1.98], concrete);
    box(out, 'terrace', [-13.14, 131.07, 11.41], [-5.33, 132.2, 19.14], floor);
  }
}

export const buildSkyline = outward((out) => residence(out, 0));
export const buildDistrict = outward((out) => residence(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => residence(out, 2));
