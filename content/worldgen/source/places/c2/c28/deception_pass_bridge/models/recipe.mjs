import { abox, lathe, rgb, quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "deception_pass_bridge",
  "title": "Deception Pass Bridge",
  "anchor": [
    -122.645,
    48.40723187
  ],
  "heading": 0,
  "elevation": 0,
  "deck": [
    [
      -67,
      54.86,
      -245
    ],
    [
      -39,
      54.86,
      -202
    ],
    [
      1,
      54.86,
      -141
    ],
    [
      12,
      54.86,
      -122
    ],
    [
      18,
      54.86,
      -108
    ],
    [
      23,
      54.86,
      -96
    ],
    [
      27,
      54.86,
      -79
    ],
    [
      28.92,
      54.86,
      -49
    ],
    [
      29,
      54.86,
      -31
    ],
    [
      30,
      54.86,
      11
    ],
    [
      32,
      54.86,
      120
    ],
    [
      34,
      54.86,
      245
    ]
  ],
  "width": 8.91,
  "bridgeFeatureIds": [
    5906758,
    35184377995590,
    106177632,
    35184478266464,
    26131788,
    35184398220620,
    183785398,
    35184555874230,
    183785388,
    35184555874220
  ],
  "camera": [
    1.33,
    0.35
  ],
  "description": "SR 20’s twin green truss bridges across Canoe and Deception passes. The northern steel arch and southern anchored cantilevers meet at the curving roadway on Pass Island.",
  "estimates": [
    "Translate the origin 126 m north of the story coordinate. Keep geographic axes. Fit the highway stationing to the two mapped bridges, joined by a short curved section on the island. Endpoints from the generalized map are closer together than the historic construction lengths.",
    "Adopt 54.86 m road surface above mean sea level throughout. Scale the 350 ft arch, 175 ft cantilevers and 200 ft suspended truss proportionally within the map lengths. Web spacing, lower chords, arch rise and piers are estimates.",
    "Model a reduced rock shoulder under the connector only. The existing terrain provides the rest of the island and outer cliffs. The road between bridges is included geometrically without suppressing the long off-site highway by ID."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/deception-pass-bridge-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "Green steel pair separated by Pass Island, 180 ft above the tidal channel. South cantilevers carry a suspended central span.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=3706786",
      "license": "Wikimedia project contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Deception Pass Bridge.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/5906758",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5220/11335. Element revision not encoded in vector tiles. Packed road id 35184377995590. SR 20 mapped south endpoint (34,119) m from story.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/106177632",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5220/11334. Element revision not encoded in vector tiles. Packed road id 35184478266464. North end of Deception Pass crossing at (29,−157) m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/26131788",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5220/11334. Element revision not encoded in vector tiles. Canoe Pass segment (−67,−371) to (12,−248). Packed 35184398220620.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/22711288",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5220/11334. Element revision not encoded in vector tiles. Bend from the north bridge to the south via (23,−222) and (27,−205) relative to article. The tile coastline has a point at (−7,−284) and a west extremity near (−84,−213).",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/183785398",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5220/11335. Element revision not encoded in vector tiles. Flanking footpaths. Packed id 35184555874230.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/183785388",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5220/11334. Element revision not encoded in vector tiles. Flanking footpaths. Packed id 35184555874220.",
      "date": "2026-12-27"
    },
    {
      "url": "https://apps.wsdot.wa.gov/sites/default/files/2026-08/Env-CultRes-HistoricBridgeInventory.pdf#page=4",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Northern 350 foot arch and southern pairs of anchor and cantilever trusses with a central 200 foot section.",
      "date": "2026-12-27"
    },
    {
      "url": "https://npgallery.nps.gov/NRHP/GetAsset/NRHP/100004647_text#page=68",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Approach lengths and paired walks flanking 22 ft road.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "steel": {
    "slot": "wall",
    "graph": "metal_painted",
    "roughness": 0.59,
    "metallic": 0.25
  },
  "deck": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.9,
    "metallic": 0
  },
  "stone": {
    "slot": "wall",
    "graph": "stone_ashlar",
    "roughness": 0.95,
    "metallic": 0
  },
  "base": {
    "slot": "foundation",
    "graph": "concrete_plain",
    "roughness": 0.94,
    "metallic": 0
  },
  "rails": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.57,
    "metallic": 0.28
  },
  "sod": {
    "slot": "foundation",
    "graph": "earth_rammed",
    "roughness": 0.99,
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
// A sealed strip with bisected deck joints to prevent gaps at bends.
function ribbon(out,path,slot,w,z,lo,hi,c){
 const rings=path.map(([x,y,v],i)=>{
  const a=path[Math.max(i-1,0)],b=path[Math.min(path.length-1,i+1)];
  const t=Math.atan2(b[2]-a[2],b[0]-a[0]),P=(h,s)=>[x-s*Math.sin(t),h+y,v+s*Math.cos(t)];
  return [P(lo,z+w/2),P(lo,z-w/2),P(hi,z-w/2),P(hi,z+w/2)];
 });
 for(let i=1;i<rings.length;i++){
  const a=rings[i-1],b=rings[i];
  for(let j=0;j<4;j++){
   const k=(j+1)%4;
   tri(out,slot,a[j],a[k],b[k],c);tri(out,slot,a[j],b[k],b[j],c);
  }
 }
 quad4(out,slot,...rings[0].reverse(),c);quad4(out,slot,...rings.at(-1),c);
}

export function build(out,d){
 const green=rgb('486451'),deep=rgb('2f5c4e'),spring=rgb('859176'),rock=rgb('726654'),base=rgb('abae9f'),dark=rgb('616565'),line=rgb('e4b960');
 const bar=(a,b,w,h=w,c=green)=>beam(out,'steel',a,b,w,h,c);
 const deck=site.deck;
 ribbon(out,deck,'deck',8.91,0,-.83,0,dark);
 if(d)for(const s of [-1,1]){
  ribbon(out,deck,'base',1.13,s*3.9,-.05,.19,base);
  ribbon(out,deck,'rails',.153,s*4.33,.97,1.18,spring);
  if(d===1)ribbon(out,[deck[0],deck[3],deck[8],deck[11]],'rails',.089,s*4.33,.18,1.03,green);
  if(d>1){
   ribbon(out,deck,'rails',.09,s*4.33,.62,.73,green);
   ribbon(out,deck,'rails',.089,s*.11,.009,.026,line);
   ribbon(out,deck,'rails',.13,s*3.17,.006,.018,rgb('eceadf'));
   for(let i=3;i<8;i++){
    const [x,,z]=deck[i],[u,,v]=deck[i+1],a=Math.atan2(v-z,u-x);
    for(let k=0;k<(d===3?8:3);k++){
     const t=k/(d===3?8:3);
     block(out,'rails',x+t*(u-x)-s*4.33*Math.sin(a),54.92,z+t*(v-z)+s*4.33*Math.cos(a),.18,1.14,.18,green);
    }
   }
  }
 }
 const N=[8,19,28,46][d];
 // Split the two rock faces into uneven flanks around a shared central core.
 if(d>0)for(let s of [-1,1])for(let i=d===3?0:3;i<17;i+=d===1?6:d===2?4:1){
  const theta=-1.46+i*.182,u=Math.cos(theta)*s,v=Math.sin(theta),r=8+4*Math.sin(i*4.12+s),top=29+11*Math.cos(i*7.4)
  turn(out,'stone',15+u*46,-59+v*59,[[-2,r*1.2,r*1.41],[9,r*1.16,r*1.14],[top-2,r*.72,r*.85],[top,r*.47,r*.57]],d===3?7:4,rgb(['80735d','665d4d','8a7b62','736853'][i%4]))
 }
 turn(out,'stone',15,-59,[[-3,67,74],[9,63,71],[35,43,64],[52,23,52],[54.13,19,49]],N,rock);
 turn(out,'sod',17,-59,[[51.13,24,54],[54.16,19,49]],N,rgb('4f6138'));
 for(const north of [true,false]){
  const first=north?0:8,last=north?3:11,span=north?511:976;
  const map=(u,y,z)=>{
   const t=u/span*(north?146:276);
   let i=first,rem=t;
   while(i<last-1){
    const l=Math.hypot(deck[i+1][0]-deck[i][0],deck[i+1][2]-deck[i][2]);
    if(rem<=l)break;
    i++;rem-=l;
   }
   const [x,,v]=deck[i],X=deck[i+1][0]-x,V=deck[i+1][2]-v,l=Math.hypot(X,V);
   return [x+(X*rem-V*z)/l,y,v+(V*rem+X*z)/l];
  };
  const footings=north?[73,423]:[213,763];
  for(const u of [0,...footings,span]){
   const edge=u===0||u===span,[x,,z]=map(u,0,0),h=edge?54.15:north?23.23:21.04;
   block(out,'base',x,-3,z,edge?9.8:8.43,h+3,edge?5.03:6.54,base);
   if(d)block(out,'base',x,h-2.3,z,11,2.53,7.17,base);
  }
  const lower=u=>{
   if(north){const f=(u-248)/175;return Math.abs(f)<=1?47.6-24.81*f*f:22.79+.47*(Math.abs(u-248)-175)}
   const v=Math.abs(u-488);
   return v<=100?45.57:v<275?45.57-24.86*((v-100)/175)**1.79:20.71+26.2*(v-275)/175;
  };
  const sides=d===1?[-3.68,3.68]:d?[-3.46,3.46]:[0];
  const chunks=north?[[23,73,1],[73,423,5],[423,473,1]]:[[38,213,2],[213,388,2],[388,588,2],[588,763,2],[763,938,2]];
  let j=0;
  for(const [start,end,panels] of chunks){
   const m=panels*[1,2,4,6][d];
   for(let k=0;k<m;k++,j++){
    const x=start+(end-start)*k/m,X=start+(end-start)*(k+1)/m,y=lower(x),Y=lower(X);
    for(const z of sides){
     const a=map(x,y,z),b=map(X,Y,z),c=map(x,d?53.47:54.02,z),e=map(X,d?53.47:54.02,z);
     bar(a,b,d===1?1.37:d?.83:6.92,d===1?1.86:1.27,deep);
     bar(j%2?a:c,j%2?e:b,d===1?1.04:d?.45:1.06,d===1?.97:d?.49:.98,green);
     if(d){bar(c,e,.71,1.42);if(d>1||j%2===0)bar(a,c,.41,.51,spring)}
     if(d>1){
      bar(map(x,1.42+y,z),map(X,1.42+Y,z),.32,.41,spring);
      for(const t of d===2?[0]:[0,.5])bar(map(x+t*(X-x),54.93,z*1.25),map(x+t*(X-x),56.02,z*1.25),.121,.118,green);
      if(d===3){
       bar(j%2?c:a,j%2?b:e,.23,.24,deep);
       for(const h of [y+1.86,52.86])bar(map(x-.83,h,z),map(x+.83,h,z),1.01,.64,spring);
      }
     }
    }
    if(d>1){
     bar(map(x,y,-3.6),map(x,y,3.6),.52,.43);
     bar(map(x,y,-3.6),map(X,Y,3.6),.22,.29,deep);
     bar(map(x,53,-4.11),map(x,53,4.11),.65,.85);
    }
   }
  }
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
