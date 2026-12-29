import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "fernbank_museum_atlanta",
  "title": "Fernbank Museum of Natural History",
  "anchor": [
    -84.3278327,
    33.773929
  ],
  "heading": 32,
  "footprint": [
    90,
    77
  ],
  "description": "Atlanta's Fernbank Museum. A low formal entrance opens to taller galleries beside a glass-roofed great hall and an irregular forest elevation.",
  "estimates": [
    "Roof heights, corner rotunda, bay spacing and skylight dimensions estimated. Different roof elevations indicate the changes in level on the sloping site. No ravine geometry included."
  ],
  "sources": [
    {
      "url": "https://qualla.com/fernbank-museum-of-natural-history/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Museum atrium glazed toward the forest."
    },
    {
      "url": "https://www.openstreetmap.org/way/28912748",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Approximately 90 by 77 m on local axes. Front wall trends 32 degrees south of east, offset blocks to the north, rounded southeast end. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.gundpartnership.com/projects/fernbank-museum-of-natural-history",
      "license": "Published facts only. No images or text reproduced.",
      "facts": "Architect's account of the low formal approach, three-level great hall and irregular taller elevation toward the woods."
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "brick",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "metal_standing_seam",
    "roughness": 0.49,
    "metallic": 0.36
  },
  "trim": {
    "slot": "trim",
    "graph": "stone_limestone",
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
  function ribbon(F,u,w,y,h,n){
    band('window',F,u,w,y,h,glass,.115);
    if(!d)return;
    for(const q of [y,h])band('trim',F,u,w+.11,q-.09,q+.08,frame,.26);
    if(d>=2)for(let i=0;i<=n;i++){
      const x=u-w+i*2*w/n;
      band('trim',F,x,.064,y,h,frame,.21);
      if(d===3&&i<n)band('trim',F,x+w/n,.034,y,h,frame,.17);
    }
  }

  const brick=rgb('b49173'),frame=rgb('e6d6b7'),glass=rgb('417180'),roof=rgb('737876');
  for(const [x,z,w,b,h]of [[-15.38,-12.51,12.43,31.64,15.78],[-6.76,-35.58,7.27,13.22,18.11],[6.14,-4.72,12.73,20.14,18.96],[34.43,3.07,19.51,18.81,11.58],[8.63,18.81,36.49,3.66,7.61]]){
    box('wall',x,z,w,b,0,h,brick);
    box('foundation',x,z,w+.16,b+.13,0,1.81,frame);
    box('trim',x,z,w+.47,b+.53,h-.96,h+.11,frame);
    box('roof',x,z,w-.14,b-.11,h-.19,h+.35,roof);
    if(!d)continue;
    if(x===6.14)ribbon(facade([x,z-b],[-1,0]),0,w-.71,2,17.36,13);
    if(d>=2)for(const k of x===8.63?[0]:[1,2,3]){
      const [F,a]=walls(x,z,w,b)[k];
      const n=Math.floor(a/2.85);
      for(let i=0;i<n;i++){
        const u=a*((i+.5)*2/n-1);
        if(k===0&&Math.abs(u)<11||x===6.14&&k===1)continue;
        for(let y=2.54;y<h-2.91;y+=4.64)sash(F,u,y,1.18,2.47);
      }
    }
  }
  hip(out,'window',6.14,-4.72,19.38,6.88,11.27,13.87,.29,1.71,glass);
  cyl('wall',53.11,15.89,0,12.97,8.96,brick,[8,12,18,24][d]);
  cyl('roof',53.11,15.89,12.86,15.51,9.44,roof,[8,12,18,24][d],.31);
  box('trim',8.63,19.89,10.21,4.76,0,10.15,frame);
  const F=facade([8.63,24.65],[1,0]);
  arch(F,0,.05,6.72,9.31,glass);
  hip(out,'roof',8.63,19.89,10.13,2.77,10.55,5.17,.11,5.14,roof);
  if(d)for(let i=-3;i<=3;i++)band('trim',F,i*1.72,.12,0,9.32-i*i*.36,frame,.29);
  if(d>1)for(let i=-3;i<=3;i++){const x=8.63+i*2.615;box('wall',x,23.94,.917,.574,10.289,11.723,brick);box('window',x,24.533,.617,.098,10.537,11.58,glass);hip(out,'roof',x,23.94,11.676,.79,1.031,.729,.139,.57,roof)}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
