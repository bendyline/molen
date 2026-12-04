/** Curved Shaoxing grandstands, membrane roofs and open baseball and softball diamonds. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  membrane: { graph: 'metal_painted', slot: 'roof', metallic: 0.03, roughness: 0.76 },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.24, roughness: 0.68 },
  screen: { graph: 'metal_painted', slot: 'trim', metallic: 0.36, roughness: 0.66 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  turf: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.97 },
  clay: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.95 },
};
const linen=[0.84,0.86,0.82], steel=[0.67,0.70,0.67], stone=[0.52,0.54,0.51];
const turf=[0.32,0.44,0.23], clay=[0.64,0.35,0.22], seats=[0.60,0.50,0.32], gold=[0.68,0.54,0.35];
const roofSides=1.67;
const tint=(rgb,f)=>rgb.map(v=>v*f);
const plots=[
  {x:-110,z:-112,r:107,s:1,a:-0.09,h:16},
  {x:-117,z:57,r:92,s:0.80,a:0.19,h:13},
  {x:108,z:-112,r:84,s:0.77,a:0.15,h:12},
  {x:120,z:69,r:74,s:0.62,a:-0.06,h:9.5},
];

function surface(out,key,points,dir,color){
  const normal=normalFor(...points.slice(0,3));
  const oriented=normal.reduce((sum,n,i)=>sum+n*dir[i],0)>=0?points:[...points].reverse();
  if(oriented.length===3) out.addTriangle(key,'palette:#ffffff',oriented,normalFor(...oriented),[[0,0],[1,0],[1,1]],color);
  else quad(out,key,oriented,normalFor(...oriented.slice(0,3)),color);
}

function point(field,x,y,z){
  const {a}=field;
  const c=Math.cos(a),s=Math.sin(a);
  return [field.x+c*x+s*z,y,field.z-s*x+c*z];
}
function arc(field,a,r,y,behind=false){
  return point(field,Math.sin(a)*r,y,Math.cos(a)*r*(behind?-1:1));
}
function flat(out,key,field,corners,y,color){
  surface(out,key,corners.map(([x,z])=>point(field,x,y,z)),[0,1,0],color);
}

function pitch(out,field,steps,tier){
  const angle=Math.PI/4;
  const grassline=field.r-4.3;
  const home=point(field,0,0.31,0);
  const back=point(field,0,0.31,-13*field.s);
  for(let i=0;i<steps;i++){
    const a=-angle+2*angle*i/steps,b=-angle+2*angle*(i+1)/steps;
    const patch=arc(field,a,grassline,0.31),nextPatch=arc(field,b,grassline,0.31);
    const outer=arc(field,a,field.r,0.31),nextOuter=arc(field,b,field.r,0.31);
    surface(out,'turf',[home,patch,nextPatch],[0,1,0],tint(turf,0.93+0.08*(i%2)));
    surface(out,'clay',[patch,outer,nextOuter,nextPatch],[0,1,0],tint(clay,0.92));
    if(tier>0){
      const rim=[outer,nextOuter,arc(field,b,field.r,2.85),arc(field,a,field.r,2.85)];
      surface(out,'frame',rim,[Math.sin((a+b)/2+field.a),0,Math.cos((a+b)/2+field.a)],[0.28,0.40,0.33]);
    }
  }
  surface(out,'clay',[back,arc(field,-angle,grassline,0.316),home],[0,1,0],tint(turf,0.8));
  surface(out,'clay',[home,arc(field,angle,grassline,0.316),back],[0,1,0],tint(turf,0.8));
  const baseline=field.r>90?27.4:18.3;
  const side=baseline*Math.SQRT1_2;
  flat(out,'clay',field,[[0,-1.8],[-side-2,side],[0,2*side+2],[side+2,side]],0.34,clay);
  flat(out,'turf',field,[[0,4.8],[-side+4.5,side],[0,2*side-4.5],[side-4.5,side]],0.37,tint(turf,1.08));
  const edge=(grassline-0.3)*Math.SQRT1_2;
  flat(out,'frame',field,[[0,0.2],[0.55,0.2],[edge+0.55,edge],[edge,edge]],0.403,linen);
  flat(out,'frame',field,[[0,0.2],[-0.55,0.2],[-edge-0.55,edge],[-edge,edge]],0.401,linen);
  flat(out,'clay',field,[[-2,side-1.8],[1.8,side-1.8],[1.8,side+1.8],[-2,side+1.8]],0.403,clay);
  for(const [x,z] of [[0,0],[side,side],[0,2*side],[-side,side]]){
    flat(out,'frame',field,[[x-0.54,z],[x,z-0.54],[x+0.54,z],[x,z+0.54]],0.423,linen);
  }
}

function grandstand(out,field,segments,rows,tier){
  const [inner,outer]=[22*field.s,56*field.s];
  const at=(a,r,y)=>arc(field,a,r,y,true);
  for(let i=0;i<segments;i++){
    const a=-roofSides+2*roofSides*i/segments,b=-roofSides+2*roofSides*(i+1)/segments;
    const mid=(a+b)/2;
    const dir=[Math.sin(mid-field.a),0,-Math.cos(mid-field.a)];
    surface(out,'concrete',[at(a,outer,0),at(b,outer,0),at(b,outer,field.h*0.58),at(a,outer,field.h*0.58)],dir,stone);
    for(let row=0;row<rows;row++){
      const r=inner+(outer-inner)*row/rows,next=inner+(outer-inner)*(row+1)/rows;
      const y=0.65+field.h*0.58*(row+1)/rows;
      surface(out,'concrete',[at(a,r,y),at(b,r,y),at(b,next,y),at(a,next,y)],[0,1,0],tint(seats,0.85+0.055*((i+row)%4)));
      const below=y-field.h*0.58/rows;
      surface(out,'concrete',[at(a,r,below),at(b,r,below),at(b,r,y),at(a,r,y)],dir.map(n=>-n),tint(stone,0.8));
    }
    const y0=field.h*0.25,y1=field.h*0.62;
    const outside=outer+0.23;
    const screenAt=(t,y)=>at(t,outside+0.9*Math.sin((y-y0)*0.55+mid*3),y);
    if(tier===0){
      surface(out,'screen',[screenAt(a,y0),screenAt(b,y0),screenAt(b,y1),screenAt(a,y1)],dir,gold);
      continue;
    }
    const smallGap=(b-a)*0.82;
    for(let j=0;j<3;j++){
      const y=y0+(y1-y0)*j/3,top=y+(y1-y0)/3;
      const delta=(b-a)*(j%2===0?0.17:-0.09);
      surface(out,'screen',[screenAt(a,y),screenAt(a+smallGap,y),screenAt(a+smallGap+delta,top-0.13),screenAt(a+delta,top-0.13)],dir,tint(gold,0.86+0.065*((i+j)%4)));
    }
  }
}

function membrane(out,field,segments,rings,tier){
  const profile=(a,r)=>{
    const swell=Math.sin(4.2*a+0.4);
    const span=(27+3.8*swell)*field.s;
    const radius=(36*field.s)+span*r;
    const rise=(4.73+1.48*swell)*Math.sin(Math.PI*r);
    return arc(field,a,radius,field.h+1.65+(rise-0.92*Math.cos(a*2))*field.s,true);
  };
  const lower=([x,y,z])=>[x,y-0.55,z];
  for(let i=0;i<segments;i++){
    const a=-roofSides+2*roofSides*i/segments,b=-roofSides+2*roofSides*(i+1)/segments;
    const mid=(a+b)/2;
    const dir=[Math.sin(mid-field.a),0,-Math.cos(mid-field.a)];
    for(let row=0;row<rings;row++){
      const r=row/rings,next=(row+1)/rings;
      const p=profile(a,r),q=profile(b,r),u=profile(b,next),v=profile(a,next);
      surface(out,'membrane',[p,q,u,v],[0,1,0],tint(linen,0.978+0.005*(row%4)));
      if(tier>0) surface(out,'membrane',[lower(p),lower(q),lower(u),lower(v)],[0,-1,0],tint(steel,0.9));
      if(row===0) surface(out,'frame',[p,q,lower(q),lower(p)],dir.map(n=>-n),steel);
      if(row===rings-1) surface(out,'frame',[v,u,lower(u),lower(v)],dir,steel);
    }
    if(i%[3,3,4][tier]===0){
      const top=lower(profile(mid,0.65));
      tube(out,'frame',[top[0],field.h*0.50,top[2]],top,0.40*field.s,linen,5);
    }
  }
}

function circulation(out,tier){
  box(out,'concrete',[-220,0,-176],[-11,0.26,178],stone);
  box(out,'concrete',[15,0,-170],[213,0.26,163],tint(stone,0.94));
  box(out,'concrete',[-18,0,-158],[22,0.32,155],tint(stone,1.08));
  box(out,'concrete',[-185,5.5,-2],[181,6.3,9],stone);
  box(out,'concrete',[-13,5.5,-126],[-3,6.3,122],tint(stone,1.07));
  box(out,'frame',[-183,6.3,8.35],[179,7.12,8.63],steel);
  box(out,'frame',[-183,6.3,-1.95],[179,7.12,-1.67],steel);
  for(const x of tier===0?[-136,-39,34,138]:[-178,-146,-110,-75,-41,28,65,101,140,173]){
    box(out,'frame',[x-0.71,0.24,3.3],[x+0.71,5.5,4.71],steel);
  }
  for(const z of tier===0?[]:[-111,-81,-51,-21,21,51,81,111]){
    box(out,'frame',[-8.7,0.28,z-0.7],[-7.3,5.5,z+0.7],steel);
  }
}

function build(out,tier){
  circulation(out,tier);
  for(const field of plots){
    pitch(out,field,[7,13,30][tier],tier);
    grandstand(out,field,[5,13,30][tier],[1,5,12][tier],tier);
    membrane(out,field,[6,14,34][tier],[2,4,8][tier],tier);
  }
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildMaster=out=>build(out,2);
