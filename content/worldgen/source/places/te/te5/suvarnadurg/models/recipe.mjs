import { abox, lathe, wallFace, fbox, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "suvarnadurg",
  "title": "Suvarnadurg",
  "anchor": [
    73.0841555,
    17.8169818
  ],
  "heading": 0,
  "footprint": [
    225,
    239
  ],
  "description": "Weathered sea fort on the island off Harnai. A bent perimeter with rounded bastions encloses low chambers and nine cisterns, with the principal gate on the east.",
  "estimates": [
    "The perimeter is an approximation within the Protomaps island outline. The archive marks the fort and access path but lacks surveyed wall geometry. Bastion count and spacing, masonry height and reservoir locations are interpretive. The coast and rock platform belong to terrain."
  ],
  "sources": [
    {
      "url": "https://qualla.com/suvarnadurg/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Island fort off the Konkan coast with broken bastions, water storage and ruins."
    },
    {
      "url": "https://www.openstreetmap.org/node/2398275923",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "The named fort sits near the center of the bend in the island. Local OSM land mask narrows at the southwest and has a northwestern rocky spur. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/1151898628",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Landing path runs from the east then turns southwest toward the interior. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://en.wikipedia.org/wiki/Suvarnadurg",
      "license": "Published facts only. No images or text reproduced.",
      "facts": "Approximately eight acres, eastern main gate, western secondary entrance, traces of palace plinths and nine water ponds."
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_basalt",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "stone_granite",
    "roughness": 0.83,
    "metallic": 0
  },
  "door": {
    "slot": "door",
    "graph": "wood_vertical",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_punched",
    "roughness": 0.26,
    "metallic": 0
  },
  "foundation": {
    "slot": "foundation",
    "graph": "stone_ashlar",
    "roughness": 0.83,
    "metallic": 0
  }
};


export function build(out,d) {
  const stone=rgb('6f6252'),cap=rgb('786948'),dark=rgb('332e27'),laterite=rgb('875540');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  function curtain(path,H,t,step=2.46){
    for(let j=0;j<path.length;j++){
      const F=wallFace(path[(j+1)%path.length],path[j]),L=F.length;
      const rail=(slot,a,b,y,h,c,v)=>fbox(out,slot,F,a,b,y,h,-v,v,c,{bottom:true});
      rail('wall',-.68,L+.68,0,H,stone,t);
      if(d>1)rail('wall',-.69,L+.69,.01,1.31,laterite,t+.84);
      if(!d)continue;
      rail('trim',-.48,L+.48,H-.56,H-.17,cap,t+.16);
      const n=Math.max(1,Math.round(L/(step*(d===1?1.68:1))));
      for(let i=0;i<n;i++){
        const u=L*(i+.5)/n,r=L*.25/n;
        rail('wall',u-r,u+r,H-.12,H+1.07,i%5===1?cap:stone,t-.064);
        if(d>=2 && i%3===1)fbox(out,'window',F,u-.16,u+.16,H-2.31,H-1.26,t-.18,t+.08,dark,{bottom:true});
      }
    }
  }

  const path=[[-121,-90],[-98,-117],[-47,-115],[-13,-93],[35,-65],[67,-37],[89,-14],[102,13],[89,44],[83,98],[65,122],[12,121],[-8,94],[-7,47],[-38,20],[-83,-9],[-118,-49]];
  curtain(path,7.85,2.35,4.68);
  for(const [j,[x,z]] of path.entries()){
    const n=[6,9,14,20][d],h=j===2||j===13?6.87:9.3+(j%3)*.48,r=6.47+(j%4)*.43;
    lathe(out,'wall',[x,z],[[0,r+.82,r+.82],[h,r,r]],n,j%3===0?laterite:stone);
    if(!d)continue;
    lathe(out,'trim',[x,z],[[h-.31,r+.33,r+.33],[h+.25,r+.33,r+.33]],n,cap,{capBottom:true});
    if(d>=2)for(let i=0;i<10;i++){
      const a=i*Math.PI/5,F=wallFace([x+r*Math.cos(a),z+r*Math.sin(a)],[x+r*Math.cos(a-.24),z+r*Math.sin(a-.24)]);
      if((i+j)%7!==0)fbox(out,'wall',F,0,1.68,h+.11,h+1.2,-1.16,.05,stone,{bottom:true});
      fbox(out,'window',F,.41,1.18,h-2.21,h-1.27,-.36,.52,dark,{bottom:true});
    }
  }
  box('wall',93,2,8.4,9,0,11.4,laterite);
  box('door',101.33,2,.24,2.15,.05,5.75,dark);
  box('trim',101.43,2,.38,2.71,5.53,6.27,cap);
  box('door',-105,-28,3.76,1.43,.1,3.78,dark);
  for(let i=0;i<9;i++){
    const x=i===8?-72:27+(i%2)*16,z=i===8?-69:33+Math.floor(i/2)*15;
    box('foundation',x,z,7.76,6.98,0,1.13,cap);
    box('foundation',x,z,6.66,5.92,1.04,1.27,rgb('4c6259'));
  }
  if(d){
    for(let i=0;i<6;i++)box('wall',-53+13*i,-39,1.07,16,0,1.51+i%3,stone);
    for(let i=0;i<3;i++)box('wall',-21,-54+14*i,33,.92,0,1.84,cap);
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
