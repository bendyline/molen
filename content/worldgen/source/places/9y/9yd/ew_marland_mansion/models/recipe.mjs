import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "ew_marland_mansion",
  "title": "E. W. Marland Mansion",
  "anchor": [
    -97.0607129,
    36.7170069
  ],
  "heading": -4,
  "footprint": [
    52,
    33
  ],
  "description": "Ponca City's pale limestone mansion, arranged around a shallow north court with red tiled roofs, an arched western porte-cochère and south terrace.",
  "estimates": [
    "Mapped footprint used in preference to the story's overall 184 foot measure. Wing heights, court openings, terrace depth, limestone relief and chimneys are estimates."
  ],
  "sources": [
    {
      "url": "https://qualla.com/e-w-marland-mansion/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Roughly U-shaped three-level home with local limestone, tile roofs, arched west approach and south terrace."
    },
    {
      "url": "https://www.openstreetmap.org/way/677107402",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "About 49 by 28 m including west porch, shallow opening to north. Long elevation four degrees north of east. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_limestone",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "tile_ceramic",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "stone_ashlar",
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

  const stone=rgb('a48762'),frame=rgb('ddc9a1'),glass=rgb('364651'),tile=rgb('9f543c'),wood=rgb('5f4738');
  for(const [x,z,w,b,h,dirs] of [[-10.81,.14,7.84,13.94,12.85,[0,1,3]],[17.04,2.53,6.82,11.38,11.78,[0,1,2]],[3.51,3.51,6.83,8.07,13.41,[0,1]]]){
    box('wall',x,z,w,b,0,h,stone);
    box('foundation',x,z,w+.23,b+.19,0,1.57,frame);
    box('trim',x,z,w+.4,b+.35,h-.46,h,frame);
    hip(out,'roof',x,z,h,3.57,w+.71,b+.68,.21,b-3,tile);
    if(!d)continue;
    for(const k of dirs){
      const [F,a]=walls(x,z,w,b)[k],n=Math.ceil(a/2.3);
      for(let i=0;i<n;i++){
        const u=a*((i+.5)*2/n-1);
        if(k===3&&Math.abs(u)<4.91)continue;
        for(const y of [1.82,5.69,9.34])sash(F,u,y,.89,y>9?1.88:2.86,y<3);
        if(d>=2){band('trim',F,u,1.17,8.51,8.88,frame,.32);if(d===3){band('trim',F,u,1.071,9.759,9.857,frame,.481);for(let j=-3;j<=3;j++)band('trim',F,u+j*.308,.052,8.79,9.789,frame,.446,.251)}}
      }
    }
  }
  const west=facade([-18.65,1.94],[0,1]);
  arch(west,0,.05,2.08,4.01,wood,'door',.28);
  for(const x of [-24.21,-19.14])for(const z of [-1.45,5.34])box('wall',x,z,.51,.48,0,4.69,stone);
  box('trim',-21.69,1.94,3.43,4.03,4.23,5.17,frame);
  hip(out,'roof',-21.69,1.94,5.11,1.56,3.66,4.25,.1,2.15,tile);
  box('foundation',3,13.71,8.43,2.68,0,1.49,stone);
  if(d){
    for(let i=0;i<8;i++)box('trim',3,16.41+i*.29,3.42,.16,0,1.48-.18*i,frame);
    for(const x of [-12.41,1.82,15.72])for(const z of [-1.97,9.11]){
      box('wall',x,z,.61,.88,12.41,17.82,stone);
      box('trim',x,z,.79,1.01,17.46,17.91,frame);
    }
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
