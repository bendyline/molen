import { rgb, quad4, tri, fan, wallFace, fbox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "lower_crystal_springs_dam",
  "title": "Crystal Springs Dam",
  "anchor": [
    -122.36215426,
    37.52888889
  ],
  "heading": 0,
  "deck": [
    [
      -32,
      51.1,
      -85
    ],
    [
      -28,
      51.1,
      -62
    ],
    [
      -24,
      51.1,
      -40
    ],
    [
      -16,
      51.1,
      -17
    ],
    [
      -8,
      51.1,
      3
    ],
    [
      -1,
      51.1,
      15
    ],
    [
      7,
      51.1,
      27
    ],
    [
      15,
      51.1,
      37
    ],
    [
      28,
      51.1,
      52
    ],
    [
      37,
      51.1,
      65
    ],
    [
      48,
      51.1,
      85
    ]
  ],
  "width": 15.7,
  "bridgeFeatureIds": [
    24657282,
    35184396746114,
    666555991,
    35185038644823
  ],
  "camera": [
    2.02,
    0.25
  ],
  "description": "Lower Crystal Springs Dam with its sweeping concrete face, widened central spillway, open gap below the newer Skyline Boulevard deck and broad reservoir-side path.",
  "estimates": [
    "Follow the mapped Skyline Boulevard curve with a 15.7 m bridge on a 44.2 m high dam. Estimate the road surface 6.9 m above the old crest and fit grade to the road ends. Keep true geographic axes.",
    "The stepped downstream face, central flume and deck support spacing are schematic. The water surface and canyon sides belong to the surrounding terrain."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/crystal-springs-dam-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "Historic mass concrete impoundment crossing San Mateo Creek, 145 ft tall, with an approximately 600 ft crest.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=5849147",
      "license": "Wikimedia project contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Crystal Springs Dam.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/240347389",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5246/12693. Element revision not encoded in vector tiles. Mapped dam polygon from (−34,−73) to (62,82) relative to article, projecting to the northeast at midpoint.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/24657282",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5246/12693. Element revision not encoded in vector tiles. Skyline Boulevard bridge curve from (−26,−85) to (54,85). Packed id 35184396746114.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/666555991",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5246/12693. Element revision not encoded in vector tiles. Shared path to the southwest along the reservoir side. Packed id 35185038644823.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.smcgov.org/publicworks/crystal-springs-dam-bridge-replacement-project",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Modern bridge 626 by 51.5 feet, concrete box girders.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "dam": {
    "slot": "wall",
    "graph": "concrete_plain",
    "roughness": 0.87,
    "metallic": 0
  },
  "stone": {
    "slot": "wall",
    "graph": "stone_ashlar",
    "roughness": 0.95,
    "metallic": 0
  },
  "road": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.9,
    "metallic": 0
  },
  "rail": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.57,
    "metallic": 0.28
  },
  "base": {
    "slot": "foundation",
    "graph": "concrete_plain",
    "roughness": 0.94,
    "metallic": 0
  }
};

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
 const tan=rgb('80786e'),stone=rgb('68645d'),light=rgb('a4a199'),dark=rgb('68696a'),blue=rgb('415967'),gray=rgb('c6c1b7'),ochre=rgb('dfaa3b');
 const path=site.deck, wall=path.map(([x,,z])=>[x,0,z]);
 const bar=(slot,r,w,y,h,c)=>ribbon(out,path,slot,w,r,y,h,c);
 sweep(out,wall,[[7.01,-2.16],[-24,-2.16],[-23,.01],[-5,44.2],[6.95,44.2]],'dam',[stone,tan,gray,stone,tan,tan]);
 bar('road',0,15.7,-1.06,0,dark);
 bar('base',0,9.84,-2.03,-.95,gray);
 bar('base',5.17,5.41,-.11,.14,light);
 for(const r of [-7.61,7.61,2.56])bar('base',r,.37,-.13,.79,gray);
 // Downstream apron and two tapered wing walls.
 const F=wallFace([path[3][0],path[3][2]],[path[7][0],path[7][2]]);
 const slope=(x,w,h,c)=>beam(out,'stone',F.P(x,43.81,-4.81),F.P(x,.82,-37.5),w,h,c);
 slope(F.length/2,45,2.66,light);
 for(const s of [-1,1]){
  slope(F.length/2+s*22.22,1.28,5.67,gray);
  if(d&&s===1)fbox(out,'base',F,F.length/2-23,F.length/2+23,-2.11,.21,-45,-33.51,gray,{bottom:true});
 }
 const m=[1,2,4,6][d];
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],f=wallFace([a[0],a[2]],[b[0],b[2]]);
  const pier=(u,y,w,h,r,l,c)=>fbox(out,'base',f,u-w/2,u+w/2,y,y+h,r-l/2,r+l/2,c,{bottom:true});
  pier(0,43.71,1.57,5.62,0,8.23,gray);
  if(i===path.length-1)pier(f.length,43.71,1.58,5.62,0,8.29,gray);
  if(!d)continue;
  pier(.04,48.64,2.59,.56,0,10.44,tan);
  for(let k=0;k<m;k++){
   const u=f.length*(k+.5)/m;
   for(const r of [-7.62,7.62])pier(u,51.78,.127,.77,r,.142,blue);
   if(d>1){
    const t=(u,v,y)=>f.P(u,y,v);
    beam(out,'stone',t(u,-5.04,43.92),t(u,-22.91,.45),.222,.204,k%2?tan:stone);
    pier(u,44.02,.53,.43,6.38,1.21,light);
   }
  }
 }
 if(d){
  bar('rail',-2.08,.18,.011,.04,ochre);
  bar('rail',1.84,.12,.013,.039,light);
  for(const s of [-1,1]){
   bar('rail',7.62*s,.17,1.28,1.43,blue);
   if(d>1)bar('rail',7.62*s,.107,1.02,1.14,blue);
  }
 }
 if(d>1)for(let j=0;j<6;j++)slope(F.length/2-17.5+7*j,.21,2.82,tan);
 if(d===3)for(let i=0;i<17;i++){
  const y=2.29+i*2.44;
  ribbon(out,wall,'stone',.156,-23+18*y/44.2,y,y+.104,stone);
 }
  function exteriorDetails(){
    if(d>1)for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],f=wallFace([a[0],a[2]],[b[0],b[2]])
      for(let j=1;j<4;j++){
        let x=f.length*j/4
        fbox(out,'base',f,x-.337,x+.337,44.019,49.117,2.811,4.717,gray,{bottom:true})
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
