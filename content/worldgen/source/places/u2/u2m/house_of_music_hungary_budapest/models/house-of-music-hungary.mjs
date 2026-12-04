import {abox,extrude,fbox,lathe,outwardRing,quad4,rgb,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {loft} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {withFootprintCaps} from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {canopyPlan} from './site-geometry.mjs';

export const surfaces={
 slate:{slot:'foundation',graph:'stone_granite',roughness:.89},
 cement:{slot:'wall',graph:'concrete_panel',roughness:.83},
 roof:{slot:'roof',localRef:'palette:#ffffff',name:'warm grey roofing',roughness:.89,metallic:.08},
 rim:{slot:'trim',graph:'metal_standing_seam',roughness:.78},
 metal:{slot:'trim',graph:'metal_painted',roughness:.70},
 wood:{slot:'wall',graph:'wood_vertical',roughness:.77},
 gold:{slot:'trim',localRef:'palette:#fff4ba',name:'gold anodised leaf',roughness:.54,metallic:.33},
 glass:{slot:'window',localRef:'palette:#cbe3df',name:'transparent park glazing',
  roughness:.35,alphaMode:'BLEND',baseColorFactor:[.84,.91,.92,.40],doubleSided:true},
};
const roofColor=rgb('b9b7ad');
const rimColor=rgb('b5ac83');
const ceiling=rgb('a88a58');
const leaf=['c9a565','ccae6b','b79758','d0b472','b48c4f'].map(rgb);
const dark=rgb('5f6250');
const floor=rgb('b7b2a1');
const timber=rgb('aa865c');
const glassColor=rgb('b7c7bc');
const outer=outwardRing(canopyPlan);
const foundation=-2.18;

function nearEdge(p){
 let minimum=Infinity;
 let inside=false;
 for(let i=0;i<outer.length;i++){
  const [a,b]=[outer[i],outer[(i+1)%outer.length]];
  const dx=b[0]-a[0],dz=b[1]-a[1];
  if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<a[0]+dx*(p[1]-a[1])/dz)inside=!inside;
  const t=Math.min(1,Math.max(0,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz)));
  minimum=Math.min(minimum,Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t));
 }
 return inside?minimum:-minimum;
}
const roofTop=([x,z])=>11.58+1.04*Math.cos((x+9.5)/12.5)+.96*Math.sin((z-4.3)/11.5)+.49*Math.cos((x+z)/9.4);
const roofBottom=([x,z])=>roofTop([x,z])-(.44+1.50*Math.max(0,1-Math.hypot(x,z)/43));
const lift=(p, height)=>[p[0],height(p),p[1]];

const prominent=[
 [-9.0,27.0,4.9,3.6,.22],[23.0,13.0,4.4,3.3,.76],[-22.2,12.8,3.4,3.5,.38],
 [8.0,19.1,3.35,2.6,.8],[19.0,-19.0,4.6,2.9,-.43],[-21.0,-19.8,3.33,2.57,.72],
 [-5.0,-11.6,3.18,2.42,-.22],[1.85,5.6,2.75,2.40,.25],[11.5,-7.4,2.7,2.1,.98],
 [3.55,-24.0,2.66,2.39,.21],[28.7,-2.3,2.9,2.38,.48],[-28.5,-2.6,2.66,1.94,.8],
];
function findOpenings(){
 const holes=[];
 const add=hole=>{
  const [x,z,r,s]=hole;
  const wide=Math.max(r,s);
  if(nearEdge([x,z])<wide+.51)return false;
  if(holes.some(([a,b,r0,r1])=>Math.hypot(a-x,b-z)<Math.max(r0,r1)+wide+.62))return false;
  holes.push(hole);
  return true;
 };
 for(const h of prominent)if(!add(h))throw new Error('Perforation does not fit: '+h.join(', '));
 let seed=77819463;
 const roll=()=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/4294967296;
 };
 for(let i=0;holes.length<99&&i<15000;i++){
  const x=roll()*74-37,z=roll()*74-37;
  const r=.56+1.14*roll(),s=r*(.63+.42*roll());
  add([x,z,r,s,roll()*Math.PI]);
 }
 if(holes.length!==99)throw new Error('Unable to place all roof openings.');
 return holes;
}
const openings=findOpenings();
function perforation([x,z,r,s,rotation], sides){
 const c=Math.cos(rotation),v=Math.sin(rotation);
 return Array.from({length:sides},(_,i)=>{
  const phase=i*Math.PI*2/sides;
  const distortion=1+.075*Math.sin(3*phase+.45);
  const a=r*Math.cos(phase)*distortion,b=s*Math.sin(phase)*distortion;
  return [x+c*a-v*b,z+v*a+c*b];
 });
}

function curvedCap(out,slot,holes,height,up,color,span){
 const bound=span*span;
 const edgeLength=(a,b)=>(a[0]-b[0])**2+(a[2]-b[2])**2;
 function panel(a,b,c){
  const edges=[edgeLength(a,b),edgeLength(b,c),edgeLength(c,a)];
  const edge=edges.indexOf(Math.max(...edges));
  if(edges[edge]<=bound){
   tri(out,slot,a,b,c,color);
   return;
  }
  const points=[a,b,c];
  const [first,second,opposite]=[0,1,2].map(i=>points[(i+edge)%3]);
  const x=(first[0]+second[0])*.5,z=(first[2]+second[2])*.5;
  const middle=[x,height([x,z]),z];
  panel(first,middle,opposite);
  panel(middle,second,opposite);
 }
 const tracer=withFootprintCaps({addTriangle(_slot,_ref,points){panel(...points);}});
 if(!tracer.addCap(slot,'palette:#ffffff',outer,holes,height,[0,up,0],p=>p,color)){
  throw new Error('Canopy cap triangulation failed.');
 }
}

function canopy(out, detail){
 const modeled=detail===0?openings.slice(0,12):detail===1?openings.slice(0,37):openings;
 const holes=modeled.map((p,i)=>perforation(p,detail===2?(i<12?12:7):detail===1?7:6));
 const span=detail===2?8.5:detail===1?24:Infinity;
 curvedCap(out,'roof',holes,roofTop,1,roofColor,span);
 curvedCap(out,'metal',holes,roofBottom,-1,ceiling,span);
 const walls=(ring,shade)=>{
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length];
    quad4(out,'rim',lift(a,roofBottom),lift(b,roofBottom),lift(b,roofTop),lift(a,roofTop),shade);
  }
 };
 walls(outer,rimColor);
 for(const loop of holes)walls(outwardRing(loop).reverse(),ceiling);
 if(detail===0)return;
 const step=detail===2?2.16:3.8;
 for(let row=0,z=-38;z<=39;row++,z+=step){
  for(let col=0,x=-39+(row%2)*step*.5;x<=40;x+=step,col++){
   const p=[x,z];
   if(nearEdge(p)<1.1||modeled.some(([a,b,r,s])=>Math.hypot(a-x,b-z)<Math.max(r,s)+.68))continue;
   const phase=((row*17+col*11)%24)*Math.PI/12;
   const u=Math.cos(phase)*.55,v=Math.sin(phase)*.55;
   const c=roofBottom(p)-.06;
   const a=[x-u,c-.03,z-v],b=[x+v*.44,c-.13,z-u*.44];
   const d=[x-v*.44,c-.15,z+u*.44],e=[x+u,c-.06,z+v];
   const m=[x+.04,c-.28,z+.03];
   const tint=leaf[(row*19+col*7)%leaf.length];
   tri(out,'gold',a,b,m,tint);
   tri(out,'gold',b,e,m,tint);
   tri(out,'gold',e,d,m,tint);
   tri(out,'gold',d,a,m,tint);
  }
 }
}

function enclosure(samples){
 return Array.from({length:samples},(_,i)=>{
   const angle=i*Math.PI*2/samples;
   const r=1+.06*Math.cos(angle*3-.6)+.055*Math.sin(angle*2+.8);
   return [-5.6+25.0*r*Math.cos(angle),.45+27.0*r*Math.sin(angle)];
 });
}

const terraceY=x=>.384+.0236*x;
const enclosureFloor=([x,z])=>.52+.018*x+.0025*z;
const terraceToe=x=>36-(x+.42)/10.84;
const pathApronPlan=[[2.96,39.70],[5.99,39.7],[7.98,terraceToe(7.98)],[1.1,terraceToe(1.1)]];
function groundSlab(out,ring){
 const outline=outwardRing(ring);
 const bottom=outline.map(([x,z])=>[x,foundation,z]);
 const top=outline.map(p=>lift(p,enclosureFloor));
 loft(out,'slate',[bottom,top],floor,{cap:false});
 if(!out.addCap('cement','palette:#ffffff',outline,[],enclosureFloor,[0,1,0],p=>p,floor)){
  throw new Error('Curved glazed floor cap did not triangulate.');
 }
}
function glazing(out,ring,detail){
 const facadeFaces=outwardRing(ring);
 for(let i=0;i<facadeFaces.length;i++){
  const a=facadeFaces[i],b=facadeFaces[(i+1)%facadeFaces.length];
  const F=wallFace(a,b);
  const height=[roofBottom(a)-.075,roofBottom(b)-.075];
  const portal=Math.abs((a[0]+b[0])/2-4.8)<5.1&&Math.min(a[1],b[1])>23;
  const entryY=p=>enclosureFloor(p)-.064;
  const profile=[F.P(.012,entryY(a)),F.P(F.length-.012,entryY(b)),
    F.P(F.length-.012,height[1]),F.P(.012,height[0])];
  quad4(out,'glass',...profile,glassColor);
  if(detail===0)continue;
  fbox(out,'metal',F,.008,.036,entryY(a),Math.min(...height),-.044,.055,dark);
  if(detail===2&&portal){
   const u=F.length/2;
   fbox(out,'metal',F,u-.041,u+.041,entryY(a)+.075,3.05,-.02,.069,dark);
   fbox(out,'metal',F,.04,F.length-.041,3.19,3.28,-.031,.067,dark);
  }
 }
}
function exteriorGround(out, ring, detail){
 groundSlab(out,ring);
 if(detail>0){
  const top=[
    [-.42,terraceY(-.42),36.0],[10.42,terraceY(10.42),35.0],
    [10.15,enclosureFloor([10.15,24.8]),24.8],[-1.15,enclosureFloor([-1.15,24.8]),24.8],
  ];
  loft(out,'slate',[top.map(([x,,z])=>[x,-1.35,z]),top],floor);
  const apron=pathApronPlan.map(([x,z],i)=>[x,i<2?.39+(x-3)*.022:terraceY(x),z]);
  loft(out,'slate',[apron.map(([x,,z])=>[x,-1.35,z]),apron],floor);
  const stage=[[19.35,-17.1],[31.3,-13.9],[34.5,-8.3],[31.7,6.1],[22.3,7.1]];
  extrude(out,'cement',stage,-1.45,1.13,floor,{topSlot:'wood',topColor:timber});
  abox(out,'wood',[20.0,1.10,-15.8],[21.2,4.0,4.7],timber);
 }
}
function columns(out,detail){
 const count=detail===2?30:detail===1?22:10;
 for(let i=0;i<count;i++){
  const a=(i+.37)*Math.PI*2/count;
  const r=i%3===0?31.1:27.15;
  const p=[r*Math.cos(a),r*Math.sin(a)];
  if(nearEdge(p)<1.0||openings.some(([a,b,r,s])=>Math.hypot(p[0]-a,p[1]-b)<Math.max(r,s)+.40))continue;
  const thickness=i%4===0?.27:.19;
  const y=roofBottom(p)+.30;
  lathe(out,'metal',p,[[foundation,thickness,thickness],[y,thickness*.83,thickness*.83]],detail===2?10:6,dark,{capTop:false});
 }
}
function architecture(out,detail){
 const auditorium=[[-22.8,-17.07],[-7.9,-21.6],[6.4,-17.9],[10.15,-9.45],[7.8,-2.35],
  [1.3,3.9],[-8.28,6.78],[-17.7,4.55],[-23.7,-1.4],[-25.2,-9.1]];
 extrude(out,'wood',auditorium,.15,7.1,timber);
 const visitor=[[-18.9,9.5],[-13.5,7.3],[-8.5,10.6],[-5.71,14.1],[-7.6,17.35],[-12.7,18.7],[-17.45,16.88]];
 extrude(out,'cement',visitor,.15,3.7,floor,{topSlot:'wood',topColor:timber});
 if(detail===2){
  const wall=outwardRing(auditorium);
  for(let i=0;i<wall.length;i++){
   const F=wallFace(wall[i],wall[(i+1)%wall.length]);
   for(let k=.28;k<F.length-.15;k+=.58){
    fbox(out,'wood',F,k-.04,k+.04,1.10,6.80,.013,.131,timber);
   }
  }
 }
}
function build(sink,detail){
 const out=withFootprintCaps(sink);
 const ring=enclosure(detail===2?94:detail===1?46:23);
 canopy(out,detail);
 exteriorGround(out,ring,detail);
 glazing(out,ring,detail);
 columns(out,detail);
 if(detail>0)architecture(out,detail);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildMaster=out=>build(out,2);
export const masterOpeningCount=()=>openings.length;
