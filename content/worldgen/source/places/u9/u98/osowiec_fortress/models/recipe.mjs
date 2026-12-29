import { abox, lathe, rgb, quad4, tri, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "osowiec_fortress",
  "title": "Osowiec Fortress",
  "anchor": [
    22.64388889,
    53.46861111
  ],
  "heading": 0,
  "camera": [
    0.44,
    0.47
  ],
  "description": "An interpretation of Osowiec’s historic earth-covered brick architecture. Rusticated plinths support reddish pilasters and pale cornices, with a central arched portal facing a shallow forecourt.",
  "estimates": [
    "Locate a representative historical facade at the Qualla fortress pin. The map identifies the wooded precinct but has no resolved heritage building here. The south-facing orientation, 66 m frontage, massing and bay rhythm are illustrative.",
    "Treat the outer bank as rising from local grade. Only architectural forms common to this historic group are shown. No claim of a survey or depiction of current use."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/osowiec-fortress-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "Historic late nineteenth-century fortress amid the low-lying Biebrza marshes.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=24726461",
      "license": "Wikimedia project contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Osowiec Fortress.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/relation/2144776",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/18445/10602 and 15/18445/10603. Element revision not encoded in vector tiles. Wooded precinct across the Qualla article point. No historic footprint resolved.",
      "date": "2026-12-27"
    },
    {
      "url": "https://zabytek.pl/en/obiekty/osowiec-twierdza-twierdza-osowiec",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Historic earth banks with red and yellow masonry, rustication, pilasters and cornices.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "brick": {
    "slot": "wall",
    "graph": "brick",
    "roughness": 0.91,
    "metallic": 0
  },
  "stone": {
    "slot": "wall",
    "graph": "stone_limestone",
    "roughness": 0.91,
    "metallic": 0
  },
  "grass": {
    "slot": "foundation",
    "graph": "earth_rammed",
    "roughness": 0.99,
    "metallic": 0
  },
  "door": {
    "slot": "trim",
    "graph": "wood_plain",
    "roughness": 0.92,
    "metallic": 0
  },
  "glass": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.28,
    "metallic": 0.22
  },
  "base": {
    "slot": "wall",
    "graph": "stone_ashlar",
    "roughness": 0.95,
    "metallic": 0
  }
};

const block=(out,slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
const turn=(out,slot,x,z,rows,n,c)=>lathe(out,slot,[x,z],rows.map(([y,r,s=r])=>[y,r,s]),n,c,{capBottom:true});
// Local vertical cross section swept along plan stations in east/south metres.
// Start at the left edge in plan view looking back down the line, travel
// along the underside and return around the top. End faces close the shell.
function sweep(out,path,section,slot,colors){
 const rings=path.map(([x,y,z],i)=>{
  const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=Math.atan2(b[2]-a[2],b[0]-a[0]);
  return section.map(([r,h])=>[x-Math.sin(t)*r,y+h,z+Math.cos(t)*r]);
 });
 for(let i=1;i<rings.length;i++)for(let j=0;j<section.length;j++){
  const a=rings[i-1],b=rings[i],k=(j+1)%a.length,c=colors[j%colors.length];
  tri(out,slot,a[j],a[k],b[k],c);tri(out,slot,a[j],b[k],b[j],c);
 }
 fan(out,slot,rings[0].slice().reverse(),colors[0]);
 fan(out,slot,rings.at(-1),colors[0]);
}
// Closed rectangular section with its long axis along the line from A to B.
function beam(out,slot,A,B,w,h,c){
 const [dx,dy,dz]=B.map((v,i)=>v-A[i]), length=Math.hypot(dx,dy,dz),t=Math.atan2(dz,dx);
 const a=[-Math.sin(t),0,Math.cos(t)],b=[dy*Math.cos(t)/length,-Math.hypot(dx,dz)/length,dy*Math.sin(t)/length];
 const loop=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>p.map((v,i)=>v+.5*(s*w*a[i]+t*h*b[i])));
 const L=loop(A),R=loop(B);
 for(let i=0;i<4;i++){const j=(i+1)%4;quad4(out,slot,L[i],L[j],R[j],R[i],c)}
 quad4(out,slot,...L.reverse(),c);quad4(out,slot,...R,c);
}

export function build(out,d){
  const mesh=out;
  let faces=0;
  const stockLimit=[1000,4000,16000,64000][d];
  const emit=name=>(slot,ref,p,...rest)=>{faces+=p.length-2;return mesh[name](slot,ref,p,...rest)};
  out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')};
  const room=cost=>faces+cost<=stockLimit;
 const red=rgb('887d72'),buff=rgb('ae9c82'),sand=rgb('b69577'),plinth=rgb('877568'),dark=rgb('302c26'),shade=rgb('553d31'),leaf=rgb('748148');
 const b=(...a)=>block(out,...a);
 sweep(out,[[-36,0,-1],[36,0,-1]],[[8,-.9],[-20,-.9],[-17,3.66],[-10,8.62],[-5,9.54],[3,9.41],[6,8.52]],'grass',[leaf,leaf,rgb('627241'),leaf,rgb('8c9352'),leaf,leaf]);
 b('base',0,-.47,4.52,64.6,1.61,6.58,plinth);
 b('brick',0,1,4.5,64,6.51,6.12,red);
 b('stone',0,7.38,4.21,64.7,.48,7.47,buff);
 b('brick',0,-.17,7.19,11.43,8.71,3.77,red);
 b('stone',0,8.42,7.14,11.83,.49,4.56,sand);
 b('door',0,.01,9.1,5.44,3.97,.24,dark);
 const voussoir=(x,y,z,r,a,n,slot,color)=>{
  // A narrow hood follows the arched head.
  const p=(t,h)=>[x+h*Math.cos(t),y+h*Math.sin(t),z];
  for(let i=0;i<n;i++){
   const t=Math.PI*i/n,u=Math.PI*(i+1)/n;
   beam(out,slot,p(t,r),p(u,r),.47,a,color);
  }
 };
 const arch=(x,y,z,r,n)=>{
  const face=i=>[x+r*Math.cos(Math.PI*i/n),y+r*Math.sin(Math.PI*i/n),z];
  const front=Array.from({length:n+1},(_,i)=>face(i)),rear=front.map(([u,v,w])=>[u,v,w-.27]);
  fan(out,'glass',front,dark);fan(out,'glass',rear.slice().reverse(),dark);
  for(let i=0;i<front.length;i++){const k=(i+1)%front.length;quad4(out,'glass',front[i],rear[i],rear[k],front[k],shade)}
 };
 arch(0,3.95,9.21,2.73,d?16:7);
 voussoir(0,3.95,9.27,2.94,.47,[7,15,23,31][d],'stone',buff);
 for(const s of [-1,1]){
  b('stone',s*2.94,.02,9.19,.48,4.08,.46,buff);
  for(let j=0;j<6;j++){
   const x=s*(7.83+j*4.37);
   b('glass',x,2.09,7.56,2.21,2.77,.22,dark);
   b('brick',x+s*2.16,.98,7.67,.62,6.51,.49,buff);
   if(!d)continue;
   arch(x,4.83,7.69,1.11,[0,6,10,15][d]);
   voussoir(x,4.84,7.7,1.23,.26,[0,6,10,15][d],'stone',sand);
   b('stone',x,1.88,7.73,2.76,.28,.55,buff);
   b('stone',x+s*2.16,6.96,7.72,.98,.41,.75,sand);
   if(d>1)for(let k=0;k<5;k++)b('door',x-.84+.42*k,2.13,7.692,.054,2.73,.096,sand);
  }
  if(d>0)for(let i=0;i<7;i++)b('base',s*4.95,i*.91+.71,9.06,1.32,.78,.54,plinth);
 }
 if(d>1){
  for(let i=0;i<82;i++)b('stone',-31.6+i*.78,7.11,7.69,.41,.32,.55,buff);
  for(let i=0;i<22;i++)b('door',-2.59+i*.247,.13,9.26,.215,3.77,.09,shade);
  if(d===3)for(let i=0;i<44;i++)for(let j=0;j<3;j++)b('base',-31.57+i*1.45+(j%2)*.49,.12+j*.35,7.862,1.38,.33,.21,sand);
 }
  function exteriorDetails(){
  if(d>1)for(let j=0;j<47&&room(12);j++)b('stone',-31.32+j*1.35,8.61,7.31,1.31,.33+.074*Math.cos(j*5.23),1+.071*Math.sin(j),j%4?buff:plinth);
  }
  exteriorDetails();

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
