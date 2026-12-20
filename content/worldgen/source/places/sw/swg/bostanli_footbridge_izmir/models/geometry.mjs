import site from './exterior-fit.json' with { type: 'json' };
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wood: { graph: 'wood_plain', slot: 'roof', roughness: 0.87 },
  fascia: { graph: 'wood_plain', slot: 'trim', roughness: 0.83 },
  beam: { graph: 'metal_painted', slot: 'trim', roughness: 0.49, metallic: 0.24 },
  metal: { graph: 'metal_stainless', slot: 'trim', roughness: 0.55, metallic: 0.35 },
  footing: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.93 },
  ramp: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.86 },
};
const colors = {
  decking: [0.70,0.53,0.37], lightDeck: [0.75,0.58,0.42], fascia: [0.58,0.43,0.33],
  beam: [0.58,0.64,0.65], metal: [0.30,0.35,0.34], footing: [0.75,0.73,0.67], ramp: [0.67,0.66,0.61],
};
const bands = [0, 0.47, 0.625, 0.79, 1];
const lower = [0, .19, .39, .59];
const span = [-13.7,21.3];
const minY = -3.25;

function face(out, role, points, color, upward = false) {
  let vertices=points.filter((point,i)=>points.findIndex(other=>other.every((value,k)=>Math.abs(value-point[k])<1e-8))===i);
  if(vertices.length<3)return;
  let normal=normalFor(vertices[0],vertices[1],vertices[2]);
  if(upward&&normal[1]<0) {
    vertices=vertices.toReversed();
    normal=normalFor(vertices[0],vertices[1],vertices[2]);
  }
  if(vertices.length===3)out.addTriangle(role,'palette:#ffffff',vertices,normal,[[0,0],[1,0],[.5,1]],color);
  else quad(out,role,vertices,normal,color);
}
function section(x) {
  const rows=site.profile;
  const index=rows.findIndex(row=>row.x>=x);
  const next=index<0?rows.length-1:Math.max(1,index);
  const a=rows[next-1],b=rows[next];
  const t=(x-a.x)/(b.x-a.x);
  return {x,y:a.y+(b.y-a.y)*t,north:a.north+(b.north-a.north)*t,
    south:a.south+(b.south-a.south)*t,step:a.step+(b.step-a.step)*t};
}
function point(row, t, drop=0, shift=0) {
  return [row.x,row.y-drop*row.step+shift,row.north+(row.south-row.north)*t];
}
function deck(out, detail) {
  const count = [1, 2, 5, 8][detail];
  const rows=site.profile.flatMap((row,i)=>{
    const next=site.profile[i+1];
    if(!next)return [row];
    const divisions=next.x-row.x<.55?1:count;
    return Array.from({length:divisions},(_,part)=>section(row.x+(next.x-row.x)*part/divisions));
  });
  for(let i=1;i<rows.length;i++) {
    const a=rows[i-1], b=rows[i];
    const body=b.x>span[0]+.001&&a.x<span[1]-.001;
    const material=body?'wood':'ramp';
    for(let j=0;j<bands.length-1;j++) {
      const n=bands[j],s=bands[j+1],h=lower[j];
      const top=[point(a,n,h),point(a,s,h),point(b,s,h),point(b,n,h)];
      const color=body?(i%4===1?colors.lightDeck:colors.decking):colors.ramp;
      face(out,material,top,color,true);
      if(j>0&&(a.step>0||b.step>0)){
        face(out,'fascia',[point(a,n,h),point(b,n,h),point(b,n,lower[j-1]),point(a,n,lower[j-1])],colors.fascia);
      }
    }
    if(body){
      const bottomA=point(a,0,0,-.93),bottomB=point(b,0,0,-.93);
      for(const edge of [0,1]) {
        const step=edge===0?0:lower.at(-1);
        const side=[point(a,edge,step,-.13),point(b,edge,step,-.13),
          point(b,edge,0,-.93),point(a,edge,0,-.93)];
        face(out,'beam',edge===0?side:side.toReversed(),colors.beam);
      }
      if(detail>0)face(out,'beam',[bottomA,bottomB,point(b,1,0,-.93),point(a,1,0,-.93)],colors.beam);
    } else {
      for (const edge of [0,1]) {
        const step=edge===0?0:lower.at(-1);
        const [p,q]=[point(a,edge,step,-.04),point(b,edge,step,-.04)];
        const side=[p,q,[q[0],-.62,q[2]],[p[0],-.62,p[2]]];
        face(out,'footing',edge===0?side:side.toReversed(),colors.ramp);
      }
    }
  }
}
function seats(out,detail){
  if(detail===0)return;
  const count=[0,27,52,88][detail];
  for(let i=1;i<count;i++) {
    const x=span[0]+(span[1]-span[0])*i/count;
    const a=section(x), b=section(x+.024);
    for(let k=0;k<bands.length-1;k++) {
      const u=bands[k], v=bands[k+1],step=lower[k];
      const strip=[point(a,u,step,.012),point(a,v,step,.012),point(b,v,step,.012),point(b,u,step,.012)];
      face(out,'fascia',strip,colors.fascia,true);
    }
  }
}
function rail(out,detail){
  const n=[8,13,24,34][detail];
  const sides=[{edge:0,step:0},{edge:1,step:lower.at(-1)}];
  for(const {edge,step} of sides) {
    const at=(i)=>section(span[0]-2.3+(span[1]-span[0]+4.6)*i/n);
    const height=edge===0?1.10:1.01;
    for(let i=0;i<n;i++) {
      const a=at(i), b=at(i+1);
      tube(out,'metal',point(a,edge,step,height),point(b,edge,step,height),.047,colors.metal,detail>1?6:4);
      if(detail>0)tube(out,'metal',point(a,edge,step,.41),point(b,edge,step,.41),.025,colors.metal,5);
      tube(out,'metal',point(a,edge,step,.02),point(a,edge,step,height),.043,colors.metal,detail>1?6:4);
    }
  }
}
function support(out,x1,x2){
  const a=section(x1),b=section(x2);
  const top=site.profile.find(({x})=>x===x2)??b;
  const z0=Math.max(a.north,b.north)+.35;
  const z1=Math.min(a.south,b.south)-.35;
  box(out,'footing',[x1,minY,z0],[x2,Math.min(a.y,b.y)-.12,z1],colors.footing);
  box(out,'footing',[x1,minY+.06,z0+.26],[x2,Math.min(top.y,a.y)-.29,z1-.26],colors.ramp);
}
function bridge(out,detail){
  deck(out,detail);
  support(out,-15.4,-13.63);
  support(out,21.21,23.05);
  seats(out,detail);
  rail(out,detail);
}
export const buildSkyline = layered(outward(function buildSkyline(out){bridge(out,0);}));
export const buildDistrict = layered(outward(function buildDistrict(out){bridge(out,1);}));
export const buildStreet = layered(outward(function buildStreet(out){bridge(out,2);}));
export const buildCloseup = layered(outward(function buildCloseup(out){bridge(out,3);}));
