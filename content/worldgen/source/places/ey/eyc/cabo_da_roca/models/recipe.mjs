import { quad4, tri, rgb, abox, lathe } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site={id:'cabo_da_roca',title:'Cabo da Roca',anchor:[-9.49885011,38.78049439],heading:0,elevation:0,
description:'The Atlantic face of Cabo da Roca, with jointed pink granite buttresses and a low green shelf carrying the stone viewpoint cross.',
estimates:['The mapped monument establishes plan origin. Sea surface establishes height datum. The stone cross stands on an approximately 140 m high shelf. Geometry spans the cliff immediately west of the viewpoint. The separate lighthouse lies inland outside this area.','Interpolate between coastal points at sea level and the mapped clifftop line. Ledges, erosion, talus, groundcover, end slopes and relief are representative estimates. The inland end should meet regional terrain.','The pebble plinth, cross, pale plaque, stone lookout and path are approximate in proportion and finish. No inscription reproduced.'],
sources:[{"url":"https://qualla.com/cabo-da-roca/","license":"Factual measurements and subject descriptions only, from the local Qualla story overlay. No images or prose reproduced.","facts":"Granite cliffs with pale pink rock, low groundcover and a lighthouse on the promontory.","date":"2026-12-27"},{"url":"https://en.wikipedia.org/?curid=864359","license":"Creative Commons Attribution-ShareAlike. Citation from Qualla, facts only.","facts":"Source identified by the Qualla overlay for this landmark. No media used.","date":"2026-12-27"},{"url":"https://www.openstreetmap.org/node/5151570737","license":"OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright","facts":"Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/15519/12548. Element revision not encoded in vector tiles. Cabo da Roca memorial [-9.49885011,38.78049439], with the named viewpoint 15 m to the west.","date":"2026-12-27"},{"url":"https://www.openstreetmap.org/way/634206619","license":"OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright","facts":"Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/15519/12548. Element revision not encoded in vector tiles. Mapped cliff rim runs from 34 m east and 59 m north of the memorial to 26 m west near the cross, turning 9 m east at 94 m south. The tile shoreline is between 132 m and 151 m west.","date":"2026-12-27"},{"url":"https://paisagemcultural.sintra.pt/patrimonio/zona-especial-de-protecao/arquitetura-publica/cruzeiro-do-cabo-da-roca.html","license":"Reference for measurements and factual attributes only. No graphics, designs or text copied.","facts":"Municipal record of a stone cross on a pebble-clad base at roughly 140 m elevation. Marble plaque and adjoining stone lookout.","date":"2026-12-27"}]};
export const surfaces={
 rock:{slot:'foundation',graph:'stone_granite',roughness:.97,metallic:0},
 cover:{slot:'roof',graph:'gravel',roughness:.98,metallic:0},
 trim:{slot:'trim',graph:'stone_limestone',roughness:.84,metallic:0},
 stone:{slot:'wall',graph:'stone_drywall',roughness:.94,metallic:0}
};
// Irregular skirt with a broad shoulder, fractured faces and a pinched crown.
function outcrop(out,x,z,rx,rz,y,h,n,seed,colors,lean=0){
 const p=(i,level)=>{
  i=(i+n)%n;
  const a=2*Math.PI*i/n, f=1+.091*Math.sin(3*a+seed)+.085*Math.cos(5*a-seed)+.082*Math.sin(8.47*i+seed);
  const r=f*[1,.82,.61][level];
  return [x+rx*(Math.cos(a)*r+level*lean),y+h*([0,.56,1][level]+[0,.095,.043][level]*Math.sin(42*i+seed)),z+rz*Math.sin(a)*r];
 };
 for(let i=0;i<n;i++){
  for(let j=0;j<2;j++){
   const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),e=p(i,j+1);
   tri(out,'rock',b,a,e,colors[(i+seed+j)%colors.length]);
   tri(out,'rock',b,e,c,colors[(i*3+seed+j)%colors.length]);
  }
  tri(out,'rock',p(i+1,2),p(i,2),[x+2*rx*lean,y+1.05*h,z],colors[(i%2)+1]);
 }
}

export function build(out,d){
 const rock=['82675d','987c6b','b49a82','ae8872','775f54','967965','c69f81'].map(c=>rgb(c));
 const grass=['808442','929354','6f7d40','8a874a'].map(c=>rgb(c));
 const cream=rgb('e9dfc8'),sand=rgb('b8a185');
 const rim=[[36,-91],[34,-59],[14,-49],[3,-40],[-4,-38],[-5,-24],[-15,-21],[-21,-9],[-26,2],[-21,16],[-8,31],[-10,41],[-7,46],[-8,53],[-3,59],[0,82],[9,90],[9,94]];
 const base=[[-139,-91],[-141,-71],[-151,-50],[-146,-16],[-132,4],[-139,84],[-136,94]];
 function line(points,z){
  const i=points.findIndex(p=>p[1]>=z);
  if(i<=0)return points[i<0?points.length-1:0][0];
  const [x,y]=points[i-1],[u,v]=points[i];
  return x+(u-x)*(z-y)/(v-y);
 }
 const N=[15,32,66,114][d],M=[5,10,19,32][d];
 const pt=(i,j)=>{
  const z=-91+185*i/N,r=line(rim,z),b=line(base,z),t=j/M;
  const top=140-Math.max(0,Math.abs(z)-15)*.18;
  const amp=Math.sin(Math.PI*t),noise=amp*(Math.sin(i*1.47+j*1.1)*2.4+Math.sin(i*3.12-j*.35)*2);
  return [b+(r-b)*t**.69+amp*(8*Math.sin(z*.24+1)+7*Math.cos(3*t))+noise,-5+(top+5)*t+noise*.45,z];
 };
 for(let i=0;i<N;i++){
  for(let j=0;j<M;j++){
   const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),e=pt(i,j+1);
   tri(out,'rock',a,b,c,rock[(i+j)%7]);
   tri(out,'rock',a,c,e,rock[(i+j+3)%7]);
   if(i===0||i===N-1){
    const [u,v]=i===0?[a,e]:[c,b];
    quad4(out,'rock',u,v,[44,v[1],v[2]],[44,u[1],u[2]],rock[2]);
   }
  }
  const a=pt(i,M),b=pt(i+1,M),u=[44,a[1],a[2]],v=[44,b[1],b[2]];
  quad4(out,'cover',a,b,v,u,grass[i%4]);
  quad4(out,'rock',u,v,[44,-5,v[2]],[44,-5,u[2]],rock[0]);
 }
 for(let j=0;j<[8,24,66,161][d];j++){
  const z=-74+(j*.618034%1)*152,t=.09+.73*(.5+.5*Math.sin(3.5*j)),r=line(rim,z),b=line(base,z),x=b+(r-b)*t**.69;
  const w=(d>1?6:10)+3*Math.cos(j);
  outcrop(out,x,z,w*1.4,w,-4,10+139*t,[6,9,11,16][d],j,rock,.21);
 }
 const box=(slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
 box('stone',0,139.85,0,3.05,.53,3.05,rock[1]);
 const n=[4,8,12,16][d];
 lathe(out,'stone',[0,0],[[140.34,1.63,1.63],[144.41,1,1]],4,rock[0],{rotation:Math.PI/4});
 box('trim',0,144.36,0,1.73,.24,1.73,sand);
 box('trim',0,144.57,0,.31,1.99,.31,cream);
 box('trim',0,145.78,0,1.37,.32,.32,cream);
 box('trim',1.063,140.59,0,.23,1.38,1.31,cream);
 if(d>0){
  box('stone',-9,139.37,0,19,.75,8,sand);
  box('stone',-18,139.49,0,.48,1.48,8,rock[2]);
  for(const z of [-4,4])box('stone',-14,139.49,z,8,1.48,.46,rock[2]);
  if(d>1)for(let j=0;j<n;j++){
   const y=140.46+j*3.85/n,r=1.146-j*.444/n;
   box('stone',0,y,0,r*2,.105,r*2,rock[(j+1)%5]);
  }
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
