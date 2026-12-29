import { abox, lathe, rgb, quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "paris_texas_cowboy_tower",
  "title": "Paris, Texas — cowboy hat tower",
  "anchor": [
    -95.52386894,
    33.63986898
  ],
  "heading": 0,
  "camera": [
    0.45,
    0.22
  ],
  "description": "An open steel tower with four flared legs, bowed arches, stacked lattice panels and a bright red cowboy hat with a curled brim and indented crown.",
  "estimates": [
    "Locate the tower at its own mapped attraction beside Love Civic Center, away from the generic town coordinate. Align the four feet with the cardinal paths and set them into a local brick apron.",
    "Scale the original interpretation to approximately 65 feet overall. The spread, tier elevations, arch curves, steel details and cowboy hat shape are estimates."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/paris-texas-eiffel-tower-wk",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "Lattice landmark in Paris, Texas topped with an oversized red cowboy hat.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikivoyage.org/?curid=30039",
      "license": "Wikimedia project contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for The Paris, Texas Eiffel Tower.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/node/3880146677",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/7689/13129. Element revision not encoded in vector tiles. Mapped Eiffel Tower with street number 2025, 14 m east and 1 m north of 33.63986, −95.52402.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/349479478",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/7689/13129. Element revision not encoded in vector tiles. Straight walkway approaching from west.",
      "date": "2026-12-27"
    },
    {
      "url": "https://selectparistexas.com/quality-of-life/eiffel-tower/",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "65 ft landmark at 2025 S Collegiate Dr near Love Civic Center.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "frame": {
    "slot": "wall",
    "graph": "metal_painted",
    "roughness": 0.59,
    "metallic": 0.25
  },
  "iron": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.57,
    "metallic": 0.28
  },
  "hat": {
    "slot": "wall",
    "graph": "metal_painted",
    "roughness": 0.59,
    "metallic": 0.25
  },
  "apron": {
    "slot": "wall",
    "graph": "brick",
    "roughness": 0.91,
    "metallic": 0
  },
  "foot": {
    "slot": "foundation",
    "graph": "concrete_plain",
    "roughness": 0.94,
    "metallic": 0
  }
};

const block=(out,slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
const turn=(out,slot,x,z,rows,n,c)=>lathe(out,slot,[x,z],rows.map(([y,r,s=r])=>[y,r,s]),n,c,{capBottom:true});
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
 const iron=rgb('47535d'),dark=rgb('393f3c'),silver=rgb('77838c'),brick=rgb('8b8475'),base=rgb('b2a997'),red=rgb('cc2624'),shade=rgb('a21e21'),edge=rgb('e43e32');
 const b=(...a)=>block(out,...a),beamAt=(a,b,w,c=iron)=>beam(out,'frame',a,b,w,w,c);
 turn(out,'apron',0,0,[[-.39,6.01],[.096,5.99]],[8,20,35,56][d],brick);
 const levels=[[.18,3.82],[4.91,2.36],[8.54,1.44],[12.18,.92],[16.62,.46]];
 const faces=[(x,y,r)=>[x,y,r],(x,y,r)=>[-r,y,x],(x,y,r)=>[-x,y,-r],(x,y,r)=>[r,y,-x]];
 for(const side of faces){
  const [x,,z]=side(3.82,0,3.82);
  b('foot',x,-.13,z,.94,.69,.94,base);
  for(let j=1;j<levels.length;j++){
   const [y,r]=levels[j-1],[h,s]=levels[j],a=side(r,y,r),c=side(s,h,s);
   beamAt(a,c,d?.165:.28,iron);
   const m=d?[0,2,4,6][d]:1;
   if(j===1)continue;
   const point=(k,t)=>{const w=r+(s-r)*k/m;return side(t*w,y+(h-y)*k/m,w)};
   for(let i=0;i<m;i++){
    const start=j===1?.79:.99;
    beamAt(point(i,start),point(i+1,j===1?.98:-.99),d?.079:.14,silver);
    if(d){
     beamAt(point(i,-start),point(i+1,j===1?-.98:.99),.089,iron);
     beamAt(point(i,-1),point(i,1),.101,iron);
     if(d>1){
      for(const t of [-1,1]){
       const u=point(i,t);
       b('iron',u[0],u[1]-.139,u[2],.229,.27,.216,dark);
       if(d===3)for(const k of [-1,1])b('iron',u[0],u[1]+k*.076,u[2],.265,.048,.267,silver);
      }
     }
    }
   }
  }
  const n=[3,6,12,19][d],arc=i=>{const f=2*i/n-1;return side(3.49*f,.68+3.81*(1-f*f),3.68-1.19*(1-f*f))};
  for(let i=0;i<n;i++){
   beamAt(arc(i),arc(i+1),.173,iron);
   if(d&&i>0)beamAt(arc(i),side((2*i/n-1)*2.36,4.94,2.36),.095,silver);
  }
 }
 for(const [y,r] of [levels[1],levels[2],levels[4]]){
  b('iron',0,y-.18,0,r*2+.53,.37,r*2+.53,dark);
  if(d)b('frame',0,y+.07,0,r*2+.61,.16,r*2+.61,silver);
 }
 // The saddle-like brim curls toward each side. The crown folds in at its center.
 const count=[10,23,39,63][d];
 const hat=i=>{
  const t=i*2*Math.PI/count,x=Math.cos(t),z=Math.sin(t),y=18.08+.73*x*x-.07*z;
  return [[.97*x,18.01,1.14*z],[2.04*x,y,2.17*z],[2.04*x,y+.127,2.17*z],[.95*x,18.24,1.13*z],[.863*x,19.52+.29*x*x,1.02*z],[.61*x,19.57+.23*x*x,.8*z],[.32*x,19.41,.46*z]];
 };
 for(let i=0;i<count;i++){
  const a=hat(i),b=hat(i+1);
  for(let k=0;k<6;k++){
   const c=[shade,edge,red,red,edge,red][k];
   tri(out,'hat',a[k],a[k+1],b[k+1],c);
   tri(out,'hat',a[k],b[k+1],b[k],c);
  }
  tri(out,'hat',[0,18.01,0],a[0],b[0],shade);
  tri(out,'hat',[0,19.34,0],b[6],a[6],red);
 }
 if(d)turn(out,'iron',0,0,[[18.47,.964,1.139],[18.68,.957,1.129]],count,dark);
  function exteriorDetails(){
    b('iron',0,16.534,0,.469,1.562,.464,dark)
    if(d>1)for(let [y,r] of [levels[1],levels[2],levels[4]])for(let side of faces){
      beamAt(side(-r-.28,y+.789,r+.28),side(r+.28,y+.789,r+.28),.071,silver)
      let n=Math.round(r*5)
      for(let j=0;j<n;j++){
        let x=(r+.28)*(j*2/n-1)
        beamAt(side(x,y+.171,r+.28),side(x,y+.818,r+.28),.062,iron)
      }
    }
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
