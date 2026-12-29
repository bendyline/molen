import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "alchevsky_mansion_kharkiv",
  "title": "Alchevsky Mansion",
  "anchor": [
    36.2399599,
    49.9991448
  ],
  "heading": 14,
  "footprint": [
    62,
    40
  ],
  "description": "Alchevsky Mansion and its extended wings. Pale cornices frame two levels of classical bays with slender pilasters and stylized caryatid relief.",
  "estimates": [
    "The projecting southern range is treated as the decorative front. Later work grouped by footprint. Figures reduced to tapered relief and capitals, with roof profiles inferred above the mapped eight metre height."
  ],
  "sources": [
    {
      "url": "https://qualla.com/alchevsky-mansion/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Italianate mansion, classical cornices, upper-level caryatids with Ionic capitals and a substantially rebuilt courtyard facade."
    },
    {
      "url": "https://www.openstreetmap.org/way/182033638",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Current building footprint, eight metre mapped height. The long 62 m wing runs 14 degrees south of east and the central wing projects about 19 m. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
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
    "graph": "metal_standing_seam",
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

  const frame=rgb('f6ead6'),buff=rgb('d1c4b2'),glass=rgb('3b535e'),roof=rgb('53635f');
  for(const [x,z,w,b,h,mask] of [[-2,-8.76,31.02,8.22,8.08,[1,2,3]],[-20.42,-.36,12.49,4.07,7.58,[0]],[-3,10.19,11.92,11.87,8.66,[0,2,3]],[15,1,6.78,5,7.19,[0]]]){
    box('wall',x,z,w,b,0,h,buff);
    box('foundation',x,z,w+.12,b+.12,0,.82,frame);
    hip(out,'roof',x,z,h,2.23,w+.34,b+.34,Math.max(.19,w-b),Math.max(.19,b-w),roof);
    for(const y of [3.74,h-.45])box('trim',x,z,w+.22,b+.22,y,y+.32,frame);
    if(!d)continue;
    for(const k of mask){
      const [F,a]=walls(x,z,w,b)[k],front=x===-3&&k===0,n=front?7:Math.ceil(a/1.97);
      for(let i=0;i<n;i++){
        const u=a*((i+.5)*2/n-1);
        if(front&&i===3)arch(F,u,.04,1.02,3.56,rgb('6d4332'),'door');
        else sash(F,u,.97,.78,2.25,1);
        const head=Math.min(7.38,h-.79);
        sash(F,u,4.85,.77,head-4.85);
        if(d>=2)band('trim',F,u,1.01,head+.06,head+.29,frame,.32);
      }
      if(front)for(let j=-3.5;j<4;j++){
        const u=3.18*j;
        band('trim',F,u,.19,.81,8.31,frame,.23);
        if(d>=2){
          cyl('trim',x+u,22.38,4.42,6.32,.31,frame,8,.16);
          cyl('trim',x+u,22.38,6.23,7.37,.18,frame,8,.31);
          cyl('trim',x+u,22.38,7.31,7.78,.21,frame,8);
          band('trim',F,u,.48,7.74,8.12,frame,.75);
        }
      }
    }
  }
  if(d)for(let i=0;i<4;i++)box('foundation',-3,22.34+i*.31,2.31,.17,0,.64-i*.15,frame);
  if(d){box('trim',-3,22.731,2.464,1.224,3.92,4.218,frame);for(let s of [-1,1]){box('trim',-3+2.09*s,23.41,.178,.182,.382,4.006,frame);box('foundation',-3+2.09*s,23.41,.246,.251,.147,1.058,rgb('73584f'))}}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
