import { abox, lathe, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "groom_texas_cross",
  "title": "Groom’s Cross",
  "anchor": [
    -101.123499,
    35.209807
  ],
  "heading": 0,
  "footprint": [
    6,
    6
  ],
  "description": "White corrugated steel cross at the center of the circular plaza outside Groom, Texas.",
  "estimates": [
    "The broad faces are assumed to point north and south. The member depths, arm elevation, base steps and plate joints are illustrative."
  ],
  "sources": [
    {
      "url": "https://qualla.com/groom-texas-cross/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "groom-texas-cross-wk describes a white steel cross 190 feet high and 110 feet across."
    },
    {
      "url": "https://www.openstreetmap.org/way/946721667",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Cross ministry site west of Groom. The story point falls well outside this site. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/946721658",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Anchor inferred from the center of the circular path on the ministry site, about 10 m east and 12 m south of the mapped ministry label. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "metal_corrugated",
    "roughness": 0.49,
    "metallic": 0.36
  },
  "trim": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.49,
    "metallic": 0.36
  },
  "foundation": {
    "slot": "foundation",
    "graph": "concrete_plain",
    "roughness": 0.83,
    "metallic": 0
  }
};


export function build(out, d) {
  const shell = rgb('f9f8f5'), rib = rgb('fcfcf7'), edge = rgb('c8cfd2');
  const plinth = rgb('b6aaa0'), width = 110 * .3048, height = 190 * .3048;
  const bottom = 38.6, top = 43, half = 2.2;
  for (let i = 0; i < 3; i++) {
    const r = 4.4 - .74 * i;
    lathe(out,'foundation',[0,0],[[i*.18,r,r],[i*.18+.18,r,r]],12+8*d,plinth);
  }
  abox(out,'wall',[-half,.51,-1.98],[half,height-.1,1.98],shell);
  abox(out,'trim',[-half-.06,height-.23,-2.04],[half+.06,height,2.04],edge);
  for (const sign of [-1,1]) {
    const x = sign*width/2;
    const arm = (u,v,y0,y1,z,c) => abox(out,'wall',[Math.min(u,v),y0,-z],[Math.max(u,v),y1,z],c);
    arm(sign*2.1,x-sign*.08,bottom,top,1.94,shell);
    arm(x-sign*.16,x,bottom-.06,top+.06,2.01,edge);
    if (!d) continue;
    for (const sx of [-1,1]) {
      abox(out,'trim',[sx*2.16-.06,.54,sign*1.99-.08],[sx*2.16+.06,height-.2,sign*1.99+.08],rib);
      for(const y of [bottom,top]) {
        const start = sx*half, end = sx*(width/2-.1);
        abox(out,'trim',[Math.min(start,end),y-.07,sign*1.95-.08],[Math.max(start,end),y+.07,sign*1.95+.08],rib);
      }
    }
    for(let y=3.9; y<height-.5; y+=3.9)
      abox(out,'trim',[-half,y-.032,sign*1.98-.04],[half,y+.032,sign*1.98+.04],edge);
    if(d<2) continue;
    const n = d===2?14:26;
    for(let i=1;i<n;i++) {
      const x0 = -half+2*half*i/n, z0 = x0*.87;
      abox(out,'trim',[x0-.027,.55,sign*2.02-.035],[x0+.027,height-.22,sign*2.02+.035],rib);
      for(const [a,b] of [[.56,bottom],[top,height-.23]])
        abox(out,'trim',[sign*half-.06,a,z0-.026],[sign*half+.06,b,z0+.026],rib);
    }
    const nArm = d===2?45:88;
    for(let i=1;i<nArm;i++) {
      const x1=sign*(half+(width/2-half)*i/nArm);
      abox(out,'trim',[x1-.03,bottom+.04,-2],[x1+.03,top-.04,2],i%10===0?edge:rib);
    }
  }
  function exteriorDetails(){
    if(d)for(let s of [-1,1]){
 abox(out,'trim',[s*16.42-.17,38.45,-2.09],[s*16.42+.17,43.21,2.09],rib);
 abox(out,'trim',[s*8.95-6.71,38.44,-2.02],[s*8.95+6.71,38.67,2.02],edge);
}
lathe(out,'trim',[0,0],[[height-.04,2.98,2.89],[height+.71,.22,.21]],4,rib,{rotation:Math.PI/4});
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
