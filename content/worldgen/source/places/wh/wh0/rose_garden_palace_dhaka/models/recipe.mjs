import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "rose_garden_palace_dhaka",
  "title": "Rose Garden Palace",
  "anchor": [
    90.4264015,
    23.7183529
  ],
  "heading": -4,
  "footprint": [
    17,
    28
  ],
  "description": "Rose Garden Palace in Dhaka, a two-storey garden pavilion with an eastern triple arcade, ornate parapets and a central dance-hall dome.",
  "estimates": [
    "Dimensions interpret the mapped pavilion and the 45-foot hall. Dome profiles, color, window counts, stair and relief are estimated. Garden structures excluded."
  ],
  "sources": [
    {
      "url": "https://qualla.com/rose-garden-palace/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Two levels, a domed 45 by 15 foot dance hall, glass skylights and triple-arched east porch."
    },
    {
      "url": "https://www.openstreetmap.org/way/439770540",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Stepped plan about 16 by 28 m, with short side projections and a long axis about four degrees west of north. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "plaster_lime",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "metal_painted",
    "roughness": 0.49,
    "metallic": 0.36
  },
  "trim": {
    "slot": "trim",
    "graph": "plaster_lime",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
    "metallic": 0
  },
  "foundation": {
    "slot": "foundation",
    "graph": "stone_limestone",
    "roughness": 0.83,
    "metallic": 0
  },
  "door": {
    "slot": "door",
    "graph": "wood_vertical",
    "roughness": 0.83,
    "metallic": 0
  }
};

// Short vertical fascia beneath a four-sided sloping roof. Half spans in metres.
function hip(out, slot, x, z, y, h, w, b, a, c, color, lip = .13) {
  const ring = (Y, X, Z) => [[x-X,Y,z-Z],[x+X,Y,z-Z],[x+X,Y,z+Z],[x-X,Y,z+Z]];
  const low=ring(y-lip,w,b), mid=ring(y,w,b), high=ring(y+h,a,c);
  quad4(out,slot,...low,color);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    quad4(out,slot,low[i],mid[i],mid[j],low[j],color);
    quad4(out,slot,mid[i],high[i],high[j],mid[j],color);
  }
  quad4(out,slot,...high.reverse(),color);
}

function walls(x,z,w,b) {
  return [ [facade([x,z+b],[1,0]),w], [facade([x,z-b],[-1,0]),w],
    [facade([x+w,z],[0,-1]),b], [facade([x-w,z],[0,1]),b] ];
}

export function build(out,d){
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
  const cyl=(slot,x,z,y,h,r,c,n=10,R=r)=>lathe(out,slot,[x,z],[[y,r,r],[h,R,R]],n,c,{capBottom:true});
  // Solid relief aperture. Both caps and each jamb are wound for one-sided rendering.
  function arch(F,u,y,w,h,c,slot='window',offset=.13,rise=Math.min(w,h*.45)){
    const loop=[[u-w,y],[u+w,y]],n=[3,4,6,10][d];
    for(let j=0;j<=n;j++){
      const a=j*Math.PI/n;
      loop.push([u+Math.cos(a)*w,y+h-rise+rise*Math.sin(a)]);
    }
    const ring=z=>loop.map(([x,b])=>F.P(x,b,z)),a=ring(offset),b=ring(-.12);
    fan(out,slot,a,c);
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      quad4(out,slot,a[i],b[i],b[j],a[j],c);
    }
    fan(out,slot,b.reverse(),c);
  }
  function sash(F,u,y,w,h,style=0){
    if(style)arch(F,u,y,w,h,glass);
    else band('window',F,u,w,y,y+h,glass);
    if(d>=2){
      band('trim',F,u,w+.14,y-.14,y+.03,frame,.25);
      band('trim',F,u,.043,y,y+h-.07,frame,.19);
      if(d===3)band('trim',F,u,w+.03,y+h*.52,y+h*.52+.083,frame,.21);
    }
  }

  const frame=rgb('f6f4eb'),salmon=rgb('e1ded0'),glass=rgb('645f55'),dark=rgb('763d38'),green=rgb('57968b');
  for(const [x,z,w,b,h] of [[0,-.86,4.18,13.69,11.33],[.14,-.44,7.35,7.32,11.89]]){
    box('wall',x,z,w,b,0,h,salmon);
    box('foundation',x,z,w+.11,b+.12,0,.89,frame);
    for(const y of [5.35,h-.46])box('trim',x,z,w+.26,b+.32,y,y+.49,frame);
    if(!d)continue;
    for(const [k,[F,a]] of walls(x,z,w,b).entries()){
      if((!x&&k>=2)||(x&&k<2))continue;
      for(const u of [-1,0,1]){
        const v=u*a*.61;
        for(const y of [.94,6.07]){
          arch(F,v,y,a*.211,4.16,frame,'trim',.23);
          arch(F,v,y,a*.177,3.83,y<2&&k===2?dark:glass,y<2&&k===2?'door':'window',.34);
          if(d>=2)band('trim',F,v,.065,y,y+3.62,frame,.39);
        }
      }
      for(let i=-1.5;i<2;i++){
        const u=i*a*.61;
        band('trim',F,u,.27,.72,h+.38,frame,.46);
        if(d>=2)for(const y of [4.73,10.44])band('trim',F,u,.42,y,y+.54,frame,.56);
      }
      if(d>=2)for(let j=-8;j<=8;j++)band('trim',F,j*a/9,.132,h,h+.683,frame,.14,-.19);
    }
  }

  const n=[8,12,20,32][d];
  cyl('wall',0,0,11.85,13.52,4.36,salmon,n);
  cyl('trim',0,0,13.19,13.66,4.52,frame,n);
  lathe(out,'roof',[0,0],[[13.57,4.27,4.27],[15.41,3.97,3.97],[16.89,2.91,2.91],[18.67,.31,.31]],n,green,{capBottom:true});
  cyl('trim',0,0,18.44,19.87,.19,frame,6,.027);
  for(const s of [-1,1]){
    hip(out,'window',0,-.84+s*10.45,11.41,1.32,2.42,1.84,1.26,.62,glass);
    for(const t of [-1,1]){
      cyl('trim',6.84*t,s*6.73-.44,11.81,13.78,.64,frame,8);
      cyl('roof',6.84*t,s*6.73-.44,13.65,15.31,.72,green,8,.03);
    }
  }
  if(d)for(let i=0;i<6;i++)box('foundation',7.77+i*.29,-.44,.16,5.89,0,.93-i*.154,frame);
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
