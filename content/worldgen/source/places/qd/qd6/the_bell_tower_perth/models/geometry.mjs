import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {box,quad} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import controls from './site-controls.json' with {type:'json'};

export const surfaces={
 stone:{slot:'foundation',graph:'stone_granite',roughness:.91},
 concrete:{slot:'wall',graph:'concrete_plain',roughness:.89},
 copper:{slot:'wall',graph:'metal_copper',roughness:.66,metallic:.28},
 steel:{slot:'trim',graph:'metal_stainless_beadblasted',roughness:.54,metallic:.32},
 support:{slot:'trim',graph:'metal_painted',roughness:.67,metallic:.23},
 window:{slot:'window',graph:'window_grid',roughness:.42,metallic:.12},
 glass:{slot:'window',localRef:'palette:#8abbb5',name:'Cool tinted spire glass',roughness:.26,metallic:.10},
};
const c=Object.fromEntries(Object.entries({
 foundation:'a79982',stone:'cac4b7',light:'e5dec9',wall:'c4bfae',steel:'d3dcda',bright:'e2e7e4',dark:'74858a',
 window:'7799a2',spire:'76afa9',glass:'adc4c6',copper:'856653',brown:'806050',patina:'aa8569',rust:'875d45',
}).map(([key,value])=>[key,rgb(value)]));
const {outline,edge,entry,deck,footing,tip}=controls;
const top=deck-.12,lerp=(a,b,t)=>a+(b-a)*t,mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const point=([x,z],y)=>[x,y,z],up=[0,1,0];

function oriented(points,direction){
 const n=normalFor(points[0],points[1],points[2]);
 return n.reduce((sum,v,i)=>sum+v*direction[i],0)>=0?n:n.map(v=>-v);
}
function face(out,slot,points,color,direction){
 quad(out,slot,points,oriented(points,direction),color);
}
function triangle(out,slot,points,color,direction){
 out.addTriangle(slot,'architectural-plane',points,oriented(points,direction),[[0,0],[1,0],[1,1]],color);
}
function beam(out,slot,start,finish,width,color){
 const [dx,dy,dz]=finish.map((v,i)=>v-start[i]);
 const span=Math.hypot(dx,dy,dz),h=Math.hypot(dx,dz);
 const u=h>1e-9?[-dz/h,0,dx/h]:[1,0,0];
 const v=[(dy*u[2]-dz*u[1])/span,(dz*u[0]-dx*u[2])/span,(dx*u[1]-dy*u[0])/span];
 const signs=[[-1,-1],[1,-1],[1,1],[-1,1]];
 const border=p=>signs.map(([a,b])=>p.map((n,i)=>n+width*(u[i]*a+v[i]*b)));
 const l=border(start),r=border(finish);
 for(let i=0;i<4;i++){
  const j=(i+1)%4,points=[l[i],l[j],r[j],r[i]];
  quad(out,slot,points,normalFor(points[0],points[1],points[2]),color);
 }
}

const fill=earcut(outline.flat());
function podium(out,tier){
 const vertices=tier>=2?edge:edge.filter((_,i)=>i%2===0);
 for(let i=0;i<vertices.length;i++){
  const [x,g,z]=vertices[i],[a,h,b]=vertices[(i+1)%vertices.length];
  const n=[b-z,0,x-a];
  const low=Math.min(top-.12,Math.max(g+.05,-.52)),next=Math.min(top-.12,Math.max(h+.05,-.52));
  face(out,'stone',[[x,footing,z],[a,footing,b],[a,next,b],[x,low,z]],c.foundation,n);
  face(out,'stone',[[x,low,z],[a,next,b],[a,top,b],[x,top,z]],c.stone,n);
 }
 for(let i=0;i<fill.length;i+=3)
  triangle(out,'stone',fill.slice(i,i+3).map(key=>point(outline[key],top)),c.light,up);
 for(let i=0;i<entry.length-1;i++){
  const a=entry[i],b=entry[i+1];
  const q=a=>[a[0],top+.009,a[2]-.85];
  face(out,'stone',[a,b,q(b),q(a)],c.light,up);
 }
}
function chamber(out,tier){
 const floors=[top,5.4,9.7,14.05,18.1,22.2,27.85];
 const half=[3.86,3.84,3.76,3.70,3.55,3.23,2.88];
 const city=[-3.85,-4.0,-4.17,-4.35,-4.52,-4.80,-4.95];
 const river=[7.58,6.53,5.49,4.94,4.04,3.18,2.25];
 const ring=i=>[[-half[i],city[i]],[half[i],city[i]],[half[i],river[i]],[-half[i],river[i]]];
 for(let i=0;i<floors.length-1;i++){
  const a=ring(i),b=ring(i+1);
  for(let j=0;j<4;j++){
   const k=(j+1)%4,n=point(mix(a[j],a[k],.5),0);
   const corners=[point(a[j],floors[i]),point(a[k],floors[i]),point(b[k],floors[i+1]),point(b[j],floors[i+1])];
   const glass=j===2||(j!==0&&i<2);
   face(out,glass?'window':'concrete',corners,glass?c.window:c.wall,n);
   if(tier>=2&&glass){
    const push=p=>[p[0]+Math.sign(n[0])*.031,p[1],p[2]+Math.sign(n[2])*.031];
    const columns=j===2?5:3;
    for(let k=0;k<=columns;k++){
     const t=k/columns;
     beam(out,'steel',push(mix(corners[0],corners[1],t)),push(mix(corners[3],corners[2],t)),.043,c.steel);
    }
    beam(out,'support',push(corners[0]),push(corners[1]),.049,c.dark);
   }
  }
 }
 face(out,'steel',ring(floors.length-1).map(p=>point(p,floors.at(-1))),c.bright,up);
 if(tier>=1){
  for(const x of [-2.04,-.73,.59,1.91])
   box(out,'window',[x,top+.025,7.10],[x+1.18,4.94,7.62],c.window);
  box(out,'steel',[-3.01,4.96,7.23],[3.01,5.12,7.72],c.bright);
 }
}
function sails(out,tier){
 const sides=[2,4,8,12][tier];
 const rows=[
   [top-.09,3.0,11.85,2.7,5.70],[4.6,4.58,10.35,2.55,5.7],
   [9.1,5.57,9.05,2.37,5.48],[14.1,5.61,7.85,2.45,4.7],
   [19.9,5.07,6.54,2.52,3.68],[24.8,4.66,5.48,2.75,2.8],
   [28.6,3.86,4.65,3.16,2.95],[30.85,3.45,4.16,3.36,3.75],
 ];
 for(const side of [-1,1])for(const end of [-1,1]){
  const front=end>0,depth=front?.86:.32;
  const resolve=([y,outerX,outerZ,innerX,innerZ],t)=>{
   const curve=Math.sin(Math.PI*t);
   return [side*.89*(lerp(innerX,outerX,t)+.92*curve),y,end*depth*(lerp(innerZ,outerZ,t)+.54*curve)];
  };
  const n=[side,.06,end*.42];
  for(let i=0;i<rows.length-1;i++){
   const a=rows[i],b=rows[i+1];
   for(let j=0;j<sides;j++){
    const lo=j/sides,hi=(j+1)/sides;
    const points=[resolve(a,lo),resolve(a,hi),resolve(b,hi),resolve(b,lo)];
    const tone=[c.copper,c.patina,c.brown,c.copper,c.patina][(i*11+j*7+(side+1)*3+(end+1)*2)%5];
    triangle(out,'copper',[points[0],points[1],points[2]],tone,n);
    triangle(out,'copper',[points[0],points[2],points[3]],tone,n);
    if(tier>=2){
     const back=points.map(([x,y,z])=>[x-side*.10,y-.05,z-end*.08]);
     const inside=n.map(v=>-v);
     triangle(out,'copper',[back[0],back[1],back[2]],c.rust,inside);
     triangle(out,'copper',[back[0],back[2],back[3]],c.rust,inside);
    }
   }
   if(tier>=1)beam(out,'copper',resolve(a,1),resolve(b,1),tier===3?.10:.066,c.patina);
  }
 }
}
function terraces(out,tier){
 const levels=[17.3,22.4,27.7,30.5],radii=[4.70,4.95,5.30,5.12],n=[10,16,24,32][tier];
 for(let i=0;i<levels.length;i++){
  const y=levels[i],r=radii[i];
  for(let k=0;k<n;k++){
   const a=k*Math.PI*2/n,b=(k+1)*Math.PI*2/n;
   const p=(theta,h,scale=1)=>[Math.cos(theta)*r*scale,h,-.72+Math.sin(theta)*r*.87*scale];
   face(out,'steel',[p(a,y-.25),p(b,y-.25),p(b,y+.04),p(a,y+.04)],c.bright,[Math.cos((a+b)*.5),0,Math.sin((a+b)*.5)]);
   if(tier>=1)face(out,'steel',[p(a,y+.04),p(b,y+.04),p(b,y+.04,.72),p(a,y+.04,.72)],c.steel,up);
   if(i===levels.length-1&&tier>=2){
    beam(out,'support',p(a,y+.07),p(a,y+1.04),.036,c.dark);
    beam(out,'steel',p(a,y+1.04),p(b,y+1.04),.038,c.steel);
   }
  }
 }
}
function spire(out,tier){
 const levels=[
  [top,1.78,-3.82,1.61],[9,1.86,-3.79,1.66],[18,1.89,-3.76,1.67],[30.42,1.90,-3.7,1.66],
  [37.5,1.82,-3.77,1.51],[45.2,1.52,-3.9,1.28],[52.4,1.18,-4.05,1.02],[58.2,.82,-4.19,.72],
  [65,.53,-4.28,.50],[72.2,.25,-4.59,.31],[78,.13,-4.83,.14],[tip,.028,-5.07,.028],
 ];
 const corners=([y,w,z,d])=>[[-w,y,z-d],[w,y,z-d],[w,y,z+d],[-w,y,z+d]];
 for(let i=0;i<levels.length-1;i++){
  const a=corners(levels[i]),b=corners(levels[i+1]);
  for(let j=0;j<4;j++){
   const k=(j+1)%4,v=mix(a[j],a[k],.5),n=[v[0],0,v[2]-levels[i][2]];
   face(out,i>8?'steel':'glass',[a[j],a[k],b[k],b[j]],i>8?c.bright:j===0?c.spire:c.glass,n);
   if(i<10&&tier>=1){
    const w=i<4?.088:.054;
    beam(out,'steel',a[j],b[j],w,c.bright);
    beam(out,'support',a[j],a[k],w*.62,c.dark);
    if(i>=3&&i<8&&tier>=2){
     const offset=u=>u.map((v,i)=>v+Math.sign(n[i])*.035);
     beam(out,'steel',offset(a[j]),offset(b[k]),w*.68,c.steel);
     if(tier===3)beam(out,'steel',offset(a[k]),offset(b[j]),w*.60,c.steel);
    }
   }
  }
 }
 for(const s of [-1,1]){
  const lower=[s*.62,47,-4.45],outer=[s*1.55,61.2,-4.42],tip=[s*.10,76.4,-4.92],middle=[0,67.5,-4.62];
  for(const n of [[0,0,1],[0,0,-1]]){
   triangle(out,'steel',[lower,outer,middle],c.steel,n);
   triangle(out,'steel',[outer,tip,middle],c.bright,n);
  }
 }
}
function build(out,tier){podium(out,tier);chamber(out,tier);sails(out,tier);terraces(out,tier);spire(out,tier);}
export const buildSkyline=outward(out=>build(out,0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict=outward(out=>build(out,1), { grade: -3, maxTriangles: 4000 });
export const buildStreet=outward(out=>build(out,2), { grade: -3, maxTriangles: 16000 });
export const buildCloseup=out=>build(out,3);
