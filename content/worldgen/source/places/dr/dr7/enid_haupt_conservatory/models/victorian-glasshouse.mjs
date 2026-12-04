/** The Haupt Conservatory's double-domed Palm House and ten attached galleries. */
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.56, metallic: 0.12 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.28,
    metallic: 0.14,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.72],
  },
};

import {facade,fan,fbox,quad4,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {entryGrades,foundation,houses} from './retained-plan.mjs';

const tau = 2 * Math.PI;
const ref = 'palette:#ffffff';
const limestone = [0.69, 0.665, 0.62];
const white = [0.88, 0.9, 0.87];
const glaze = [0.36, 0.53, 0.54];
const roofGlass = [0.51, 0.65, 0.636];
const tint = (color, amount) => color.map((v) => v * amount);

function panel(out, slot, points, rgb) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), rgb);
}

function dome(out, center, rings, sides, ribs) {
  function point(theta, layer, offset = 0) {
    const [y, radius] = rings[layer];
    return [
      center[0] + (radius + offset)*.955 * Math.cos(theta),
      y + offset * (layer > 4 ? 0.33 : 0),
      center[1] + (radius + offset)*.955 * Math.sin(theta),
    ];
  }
  const step = -tau / sides;
  for (let layer = 1; layer < rings.length; layer++) {
    const [, radius, slot] = rings[layer];
    const rgb =
      slot === 'stone' ? limestone : slot === 'frame' ? white : layer > 4 ? roofGlass : glaze;
    for (let i = 0; i < sides; i++) {
      const a = i * step;
      const b = a + step;
      panel(
        out,
        slot,
        [point(a, layer - 1), point(b, layer - 1), point(b, layer), point(a, layer)],
        tint(rgb, slot === 'glass' ? 0.91 + ((i * 17 + layer * 19) % 8) * 0.023 : 1),
      );
      if (!ribs || slot !== 'glass') continue;
      if (rings.length > 12 && (layer === 7 || layer === 15)) {
        const sill = (angle, raise) => {
          const [x, y, z] = point(angle, layer, 0.1);
          return [x, y + raise, z];
        };
        panel(out, 'frame', [sill(a, -0.06), sill(b, -0.06), sill(b, 0.06), sill(a, 0.06)], white);
      }
      const band = 0.045 / Math.max(1, radius);
      panel(
        out,
        'frame',
        [
          point(a + band, layer - 1, 0.07),
          point(a - band, layer - 1, 0.07),
          point(a - band, layer, 0.07),
          point(a + band, layer, 0.07),
        ],
        white,
      );
    }
  }
  const cap = Array.from({ length: sides }, (_, i) => point(i * step, rings.length - 1));
  out.addConvexPolygon('frame', ref, cap, [0, 1, 0], ([x, , z]) => [x, z], white);
}

function palmHouse(out, tier) {
  const sides = tier === 'master' ? 40 : tier === 'district' ? 24 : 16;
  const rings = [
    [0, 15.2, 'stone'],
    [0.92, 15.2, 'stone'],
    [1.2, 15.36, 'frame'],
    [5.54, 15.16, 'glass'],
    [5.9, 15.45, 'frame'],
    [6.15, 15.43, 'frame'],
    [9.45, 14.62, 'glass'],
    [12.7, 12.74, 'glass'],
    [15.3, 9.8, 'glass'],
    [16.82, 6.7, 'glass'],
    [17.03, 6.78, 'frame'],
    [19.95, 6.69, 'glass'],
    [20.26, 6.81, 'frame'],
    [22.64, 6.27, 'glass'],
    [24.3, 4.8, 'glass'],
    [25.41, 2.75, 'glass'],
    [25.86, 1.17, 'glass'],
    [26.3, 0.83, 'frame'],
  ];
  if (tier === 'skyline') {
    const keep = [0, 1, 3, 4, 7, 9, 10, 11, 12, 14, 17];
    dome(
      out,
      [0, 0],
      keep.map((i) => rings[i]),
      sides,
      false,
    );
  } else {
    dome(out, [0, 0], rings, sides, true);
  }
  profile(
    out,
    [
      [26.23, 0.45, 0.45, 'frame', white],
      [26.9, 0.29, 0.29, 'frame', white],
      [27.43, 0.07, 0.07, 'frame', white],
    ],
    8,
  );
}

function lowerWalls(out,tier){
  const stations=tier===0?foundation.filter((_,i)=>i%6===0):foundation;
  for(const [i,a] of stations.entries()){
    const b=stations[(i+1)%stations.length];
    const P=([x,y,z],dy)=>[x,y+dy,z];
    quad4(out,'stone',P(a,-.48),P(b,-.48),P(b,.63),P(a,.63),limestone);
  }
}
function heightAt(part,[x,z]){
  const {eaves,rise,extent:[wide,xx,zz],axis,center,roofType,roofCenter:[cx,cz]}=part;
  const limit=v=>Math.max(0,1-v*v);
  if(roofType==='dome'){
    const rSquared=((x-cx)/xx)**2+((z-cz)/zz)**2;
    return eaves+rise*Math.sqrt(Math.max(.055,1-rSquared));
  }
  const d=((axis==='x'?z:x)-center)/wide;
  return eaves+rise*Math.sqrt(limit(d));
}
const glassTint=[[.483,.611,.601],[.478,.595,.591],[.495,.617,.608],[.465,.589,.580]];
function mappedRoof(out,house,tier){
  const opaque=house.roofType==='service';
  for(const [i,triangle] of house.tiers[tier].entries()){
    const ps=triangle.map(p=>[p[0],heightAt(house,p),p[1]]);
    tri(out,opaque?'frame':'glass',...ps,opaque?[.592,.61,.58]:glassTint[Math.floor(i/[6,8,10,14][tier])%4]);
  }
  for(const ring of house.ring){
    for(const [i,a] of ring.entries()){
      const b=ring[(i+1)%ring.length];
      if(Math.hypot(b[0]-a[0],b[1]-a[1])<.055)continue;
      const highA=heightAt(house,a),highB=heightAt(house,b);
      quad4(out,opaque?'stone':'glass',[a[0],-1.43,a[1]],[b[0],-1.43,b[1]],[b[0],highB,b[1]],[a[0],highA,a[1]],opaque?limestone:glaze);
      if(tier===0||opaque)continue;
      const F=wallFace(a,b);
      if(tier===1&&F.length<1.8)continue;
      const lowA=Math.max(.74,house.eaves-3.25),lowB=Math.max(.74,house.eaves-2.36);
      quad4(out,'frame',F.P(0,lowA,.045),F.P(F.length,lowA,.045),F.P(F.length,lowA+.092,.045),F.P(0,lowA+.092,.045),white);
      quad4(out,'frame',F.P(0,highA-.12,.055),F.P(F.length,highB-.12,.055),F.P(F.length,highB+.045,.055),F.P(0,highA+.045,.055),white);
      const subdivisions=Math.max(1,Math.round(F.length/[100,4.4,2.66,1.93][tier]));
      for(let j=0;j<subdivisions;j++){
        const u=F.length*(j+.16)/subdivisions,w=.042;
        const h=highA+(highB-highA)*u/F.length;
        if(u+w>F.length)continue;
        quad4(out,'frame',F.P(u-w,lowA,.055),F.P(u+w,lowA,.055),F.P(u+w,h,.055),F.P(u-w,h,.055),white);
      }
      if(tier>=2)
        quad4(out,'frame',F.P(0,lowB,.051),F.P(F.length,lowB,.051),F.P(F.length,lowB+.069,.051),F.P(0,lowB+.069,.051),white);
      if(tier===3){
        const end=F.length;
        const intervals=Math.max(1,Math.round(end/2.3));
        for(let j=1;j<intervals;j++){
          const u=j*end/intervals;
          const eave=F.P(u,0,-.025);
          const center=[house.roofCenter[0],house.roofCenter[1]];
          const direction=house.axis==='x'?[0,center[1]-eave[2]]:[center[0]-eave[0],0];
          if(Math.hypot(...direction)<2.4)continue;
          const increment=[direction[0]*.22,direction[1]*.22];
          const start=[eave[0],eave[2]],finish=[start[0]+increment[0],start[1]+increment[1]];
          if(Math.hypot(...increment)<.69)continue;
          beam(out,'frame',[start[0],heightAt(house,start)+.12,start[1]],[finish[0],heightAt(house,finish)+.12,finish[1]],.059,.052,white);
        }
      }
    }
  }
}

function entry(out,tier){
  const f=facade([0,14.67],[1,0]);
  const threshold=entryGrades[0][1]+.155;
  fbox(out,'glass',f,-2.73,2.73,threshold,3.68,-.31,.80,glaze);
  fbox(out,'frame',f,-2.88,2.88,3.58,3.79,-.33,.88,white);
  fbox(out,'frame',f,-2.88,-2.70,threshold,3.62,-.33,.88,white);
  fbox(out,'frame',f,2.70,2.88,threshold,3.62,-.33,.88,white);
  if(tier>=1){
    for(const u of [-1.92,-.94,0,.94,1.92])fbox(out,'frame',f,u-.047,u+.047,threshold,3.61,.804,.862,white);
    fbox(out,'frame',f,-2.74,2.74,2.56,2.65,.804,.866,white);
  }
  if(tier>=2){
    const radius=2.74,arcRise=1.04,spring=3.68,segments=tier===3?13:8;
    const arc=Array.from({length:segments+1},(_,j)=>{
      const a=j*Math.PI/segments;
      return [radius*Math.cos(a),spring+arcRise*Math.sin(a)];
    });
    fan(out,'glass',arc.map(([u,y])=>f.P(u,y,.82)),glaze);
    for(let i=0;i<segments;i++){
      const [u,y]=arc[i],[v,h]=arc[i+1];
      beam(out,'frame',f.P(u,y,.87),f.P(v,h,.87),.094,.084,white);
    }
    for(let i=1;i<=5;i++){
      const u=-radius+2*radius*i/6;
      const h=spring+arcRise*Math.sqrt(1-(u/radius)**2);
      beam(out,'frame',f.P(u,spring,.87),f.P(u,h,.87),.068,.054,white);
    }
  }
  const [,,toeZ]=entryGrades[2];
  const toe=entryGrades[2][1]+.04;
  const gap=toeZ-14.67;
  quad4(out,'stone',f.P(-2.94,toe,gap),f.P(2.94,toe,gap),f.P(2.94,threshold,.54),f.P(-2.94,threshold,.54),limestone);
  quad4(out,'stone',f.P(-2.94,toe-.18,gap),f.P(2.94,toe-.18,gap),f.P(2.94,toe,gap),f.P(-2.94,toe,gap),limestone);
}

function complex(out,tier){
  lowerWalls(out,tier);
  palmHouse(out,['skyline','district','district','master'][tier]);
  for(const house of houses){
    mappedRoof(out,house,tier);
    if(tier===0||house.roofType!=='dome')continue;
    const floor=heightAt(house,house.roofCenter)-.63;
    const subordinate=[
      [floor,2.75,'glass'],[floor+.74,2.75,'glass'],[floor+.9,2.8,'frame'],
      [floor+1.56,2.26,'glass'],[floor+2.21,1.14,'glass'],[floor+2.34,.25,'frame'],
    ];
    const profile=tier===1?subordinate.filter((_,i)=>i!==1&&i!==4):subordinate;
    dome(out,house.roofCenter,profile,[0,8,12,16][tier],tier>=2);
  }
  entry(out,tier);
}
export const buildSkyline=out=>complex(out,0);
export const buildDistrict=out=>complex(out,1);
export const buildStreet=out=>complex(out,2);
export const buildMaster=out=>complex(out,3);
