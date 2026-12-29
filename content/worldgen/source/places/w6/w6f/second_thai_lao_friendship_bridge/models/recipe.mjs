import { abox, lathe, rgb, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "second_thai_lao_friendship_bridge",
  "title": "Second Thai–Lao Friendship Bridge",
  "anchor": [
    104.74253563,
    16.60029365
  ],
  "heading": 0,
  "deck": [
    [
      -1052,
      13,
      -89
    ],
    [
      -1001.927,
      14.023,
      -84.573
    ],
    [
      -951.855,
      14.995,
      -80.147
    ],
    [
      -901.782,
      15.918,
      -75.72
    ],
    [
      -851.71,
      16.791,
      -71.293
    ],
    [
      -801.637,
      17.615,
      -66.866
    ],
    [
      -741.55,
      18.536,
      -61.554
    ],
    [
      -661.434,
      19.654,
      -54.472
    ],
    [
      -581.318,
      20.644,
      -47.389
    ],
    [
      -501.202,
      21.506,
      -40.306
    ],
    [
      -421.086,
      22.24,
      -33.224
    ],
    [
      -310.917,
      23.041,
      -24.096
    ],
    [
      -200.738,
      23.601,
      -15.676
    ],
    [
      -120.607,
      23.856,
      -9.552
    ],
    [
      -40.477,
      23.984,
      -3.428
    ],
    [
      39.653,
      23.982,
      2.695
    ],
    [
      119.783,
      23.842,
      8.819
    ],
    [
      199.914,
      23.56,
      14.943
    ],
    [
      310.305,
      22.943,
      22.892
    ],
    [
      420.894,
      22.06,
      30.402
    ],
    [
      501.323,
      21.25,
      35.863
    ],
    [
      581.751,
      20.3,
      41.325
    ],
    [
      662.179,
      19.208,
      46.787
    ],
    [
      742.608,
      17.976,
      52.249
    ],
    [
      802.929,
      16.96,
      56.345
    ],
    [
      853.197,
      16.053,
      59.759
    ],
    [
      903.465,
      15.09,
      63.173
    ],
    [
      953.732,
      14.072,
      66.586
    ],
    [
      1004,
      13,
      70
    ]
  ],
  "width": 12.6,
  "bridgeFeatureIds": [
    40535606,
    35184412624438
  ],
  "camera": [
    0.38,
    0.19
  ],
  "description": "Long pale prestressed box girders over the Mekong with two pairs of 110 m spans, solid sail stays, flood piers, raised pavements and a long string of lights.",
  "estimates": [
    "Follow the mapped AH16 line without a further rotation. Move the origin from the Thai bank approximately 715 m east and 91 m south to the center of the river bridge. Fit the 2050 m structural stationing to the roughly 2062 m mapped length including tie-ins.",
    "Use JICA design spans and approximate pier widths, haunch depths, central sail profiles, rail forms and pole spacing. The two sail towers are between the paired navigation spans. The lane crossover lies off the model.",
    "Fit the approaches at +13 m relative to a nominal river datum, with an estimated crown 11 m higher. Pier foundations extend below the nominal water plane. River stages and abutment grades are schematic."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/second-thai-lao-friendship-bridge-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "Mekong crossing from Mukdahan to Savannakhet with a 1600 m river segment.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=8574358",
      "license": "Wikipedia contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Second Thai–Lao Friendship Bridge.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/40535606",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/25916/14851, 15/25917/14851 and 15/25918/14851. Element revision not encoded in vector tiles. AH16 trunk bridge from (−337,2) m relative to story, through (353,63) and (968,110) to (1719,161) east and south.",
      "date": "2026-12-27"
    },
    {
      "url": "https://openjicareport.jica.go.jp/pdf/11584166.pdf#page=10",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Approach viaducts consist of five 50 m spans on Thai side and four on Lao side.",
      "date": "2026-12-27"
    },
    {
      "url": "https://openjicareport.jica.go.jp/pdf/11584166.pdf#page=30",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Main span arrangement in metres 60, four times 80, twice 110, five times 80, twice 110, four times 80, 60. Prestressed concrete sails.",
      "date": "2026-12-27"
    },
    {
      "url": "https://openjicareport.jica.go.jp/pdf/11584166.pdf#page=34",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "12 m clear deck width, 1.5 m footpaths, two 3.5 m lanes and asphalt surfacing.",
      "date": "2026-12-27"
    },
    {
      "url": "https://openjicareport.jica.go.jp/pdf/12384244_02.pdf#page=92",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "One-plane suspension with stays inside concrete slabs.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "girder": {
    "slot": "wall",
    "graph": "concrete_plain",
    "roughness": 0.87,
    "metallic": 0
  },
  "deck": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.9,
    "metallic": 0
  },
  "piers": {
    "slot": "foundation",
    "graph": "concrete_plain",
    "roughness": 0.94,
    "metallic": 0
  },
  "metal": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.57,
    "metallic": 0.28
  },
  "curb": {
    "slot": "trim",
    "graph": "concrete_plain",
    "roughness": 0.92,
    "metallic": 0
  }
};

// Metres along the structural station line, with the zero at the main bridge midpoint.
// The three linear plan segments preserve the OSM bend and its tie-ins.
const route=[[-1050,-337,2],[-361,353,63],[253,968,110],[1000,1719,161]];
function deckPoint(u,h=0,v=0){
 const k=u<-361?0:u<253?1:2;
 const [a,x,z]=route[k],[b,X,Z]=route[k+1],t=(u-a)/(b-a),y=24-11*(u/(u<0?1050:1000))**2;
 return [x+t*(X-x)-715-v*.077, y+h, z+t*(Z-z)-91+v*.997];
}
const piers=[-1050];
for(const length of [50,50,50,50,50,60,80,80,80,80,110,110,80,80,80,80,80,110,110,80,80,80,80,60,50,50,50,50])piers.push(piers.at(-1)+length);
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
 const P=deckPoint,gray=rgb('bdbab4'),shadow=rgb('99968e'),light=rgb('d9d3c5'),asphalt=rgb('595a5a'),white=rgb('e6e4d7'),yellow=rgb('edbe4e'),iron=rgb('777e7e');
 const bar=(slot,a,b,y,z,w,h,color)=>beam(out,slot,P(a,y,z),P(b,y,z),w,h,color);
 for(let i=0;i<piers.length;i++){
  const x=piers[i],sail=Math.abs(x)===310,abut=i===0||i===piers.length-1,river=Math.abs(x)<=800;
  const [X,Y,Z]=P(x),w=abut?7:sail?5.4:river?3.8:2.9,r=abut?13.9:sail?9.2:7.3;
  const col=(y,t,a,b,color)=>block(out,'piers',X,y,Z,a,t-y,b,color);
  col(-11,Y-2.6,w,r,gray);
  if(d>0){
   col(Y-5.32,Y-3.47,w+1.3,r+1.8,shadow);
   col(-6,1.32,w+5.7,r+4.7,rgb('906e56'));
   if(d>1)col(-.15,.32,w+5.81,r+4.81,rgb('786451'))
   if(d===3){
    col(1.55,1.84,w+.65,r+.67,rgb('986f4f'))
    for(let j=0;j<4;j++)col(1.78+j*.83,2.64+j*.83,w+.062-j*.008,r+.06-j*.008,rgb(['a57753','ab8060','af8969','bb987d'][j]))
   }
   if(d>1){
    col(.87,1.58,w+6.1,r+5.27,gray);
    for(const sign of [-1,1])block(out,'piers',X+sign*(w*.5),1.2,Z,.41,Y-6.4,r*.61,shadow);
   }
  }
  if(sail){
   // A single plane of concrete-encased stays occupies the median.
   col(Y-4,Y+19.6,3.7,1.19,light);
   for(const sign of [-1,1]){
    const a=P(x,16.35),b=P(x+sign*53,-.25);
    beam(out,'girder',a,b,.91,3.4,light);
    if(d>0)beam(out,'girder',P(x,18.35),P(x+sign*56,.24),1.01,.61,gray);
    if(d>1)beam(out,'girder',P(x,14.8),P(x+sign*49,-.5),1.08,.56,white);
   }
  }
  if(i===0)continue;
  const a=piers[i-1];
  // Sweep a closed box section with variable depth close to its bearings.
  function run(slot,z,w,hi,lo,color,depth=0){
   const m=depth&&d>0?[1,2,6,10][d]:1;
   const ring=j=>{
    const f=j/m,u=a+f*(x-a),base=lo-depth*(2*f-1)**2;
    return [P(u,base,z+w/2),P(u,base,z-w/2),P(u,hi,z-w/2),P(u,hi,z+w/2)];
   };
   for(let j=0;j<m;j++){
    const A=ring(j),B=ring(j+1);
    for(let k=0;k<4;k++){const v=(k+1)%4;quad4(out,slot,A[k],A[v],B[v],B[k],color)}
    if(!j&&(i===1||slot==='girder'&&d&&Math.abs(a)===800))quad4(out,slot,...A.reverse(),color);
    if(j+1===m&&(i===piers.length-1||slot==='girder'&&d&&Math.abs(x)===800))quad4(out,slot,...B,color);
   }
  }
  run('girder',0,7.39,-.8,-3.28,shadow,d&&x<=800&&x>-800?1.53:0);
  run('deck',0,12.71,0,-.92,d?asphalt:gray);
  if(!d)continue;
  for(const s of [-1,1]){
   run('curb',s*5.38,1.87,.19,-.12,gray);
   run('curb',s*6.21,.32,.61,-.76,light);
   bar('metal',a,x,1.13,s*6.18,.17,.14,iron);
   if(d>=2){
    bar('curb',a,x,.036,s*4.08,.14,.048,white);
    const count=Math.ceil((x-a)/(d===2?8:3.2));
    for(let k=0;k<count;k++){
     const u=a+(k+.5)*(x-a)/count;
     beam(out,'metal',P(u,.55,s*6.18),P(u,1.18,s*6.18),.13,.14,iron);
    }
   }
  }
  if(d>1)bar('curb',a,x,.018,0,.24,.05,yellow);
  if(d>1)for(let j=0;j<2;j++){
   const u=a+(x-a)*(.21+.5*j),s=j?1:-1;
   beam(out,'metal',P(u,.19,s*5.89),P(u,8.62,s*5.89),.16,.16,iron);
   beam(out,'metal',P(u,8.58,s*5.89),P(u,9.43,s*3.43),.17,.18,iron);
   if(d===3)beam(out,'metal',P(u,9.36,s*3.97),P(u,9.48,s*3.08),.32,.21,white);
  }
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
