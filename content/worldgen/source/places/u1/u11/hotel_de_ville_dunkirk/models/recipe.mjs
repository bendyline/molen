import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "hotel_de_ville_dunkirk",
  "title": "Hôtel de Ville, Dunkirk",
  "anchor": [
    2.3764121,
    51.0377249
  ],
  "heading": 12,
  "footprint": [
    61,
    57
  ],
  "description": "Flemish Revival town hall in Dunkirk. A red-brick courtyard block rises to a clock tower with a balcony, corner turrets and a hexagonal lantern and spire.",
  "estimates": [
    "The mapped courtyard and long street wall set the massing. The 75 m clock tower dimension is interpreted as the total height. The light stone relief, window spacing, balcony and ornamental spires are stylized."
  ],
  "sources": [
    {
      "url": "https://qualla.com/hotel-de-ville-dunkirk/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Eleven bays facing Place Charles Valentin, red brick and pale stone, central clock, balcony, corner bartizans and a six-sided belfry."
    },
    {
      "url": "https://www.openstreetmap.org/way/76397638",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Town hall frontage is approximately 60 m. The main elevation aligns 12 degrees clockwise from east on the long southern range, with a stepped rear court. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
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
    "graph": "slate",
    "roughness": 0.83,
    "metallic": 0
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
  const red=rgb('995945'),slate=rgb('404954'),frame=rgb('e4d4b8'),glass=rgb('384350'),gold=rgb('dca956');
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
  function roundel(F,u,y,r,depth,c,slot='trim'){
    const n=[8,12,20,28][d],ring=v=>Array.from({length:n},(_,i)=>{
      const a=i*2*Math.PI/n;
      return F.P(u+r*Math.cos(a),y+r*Math.sin(a),v);
    });
    const front=ring(depth),back=ring(-.04);
    fan(out,slot,front,c);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      quad4(out,slot,front[i],back[i],back[j],front[j],c);
    }
    fan(out,slot,back.reverse(),c);
  }

  for(const [x,z,w,b,h] of [[-1,22,29.2,6.21,18.61],[16.27,-.32,11.62,16.63,16.72],[-2.5,-22.3,30.36,6.66,16.34],[-23.5,3.6,6.53,12.81,14.14]]){
    box('wall',x,z,w,b,0,h,red);
    box('foundation',x,z,w+.15,b+.15,0,2.1,frame);
    box('trim',x,z,w+.31,b+.31,h-.5,h+.14,frame);
    hip(out,'roof',x,z,h,7.46,w+.5,b+.5,w>b?w-3:.17,w>b?.17:b-2.6,slate);
  }
  const X=-1,Z=24,F=facade([X,28.21],[1,0]),front=facade([X,30],[1,0]);
  box('wall',X,Z,5.81,6,0,47.37,red);
  for(const y of [6.3,14.71,24.19,36.12,46.3])box('trim',X,Z,6.08,6.23,y,y+.87,frame);
  cyl('roof',X,Z,47.21,52.92,6.89,slate,8,3.72);
  cyl('trim',X,Z,52.64,59.86,3.92,frame,6);
  cyl('roof',X,Z,59.42,72.76,4.47,slate,6,.14);
  cyl('trim',X,Z,72,75,.13,gold,6);
  if(d>1){for(let y of [53.28,54.016,58.132,59.061])cyl('trim',X,Z,y,y+.269,4.217,frame,6);for(let j=0;j<6;j++)cyl('wall',X+3.89*Math.cos(j*Math.PI/3),Z+3.89*Math.sin(j*Math.PI/3),54.14,58.24,.348,glass,6)}
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=X+s*5.65,z=Z+t*5.75;
    cyl('trim',x,z,27,34,.48,frame,6,1.28);
    cyl('wall',x,z,33.6,47.44,1.22,red,6);
    cyl('roof',x,z,47.33,53.2,1.64,slate,6,.11);
  }
  band('trim',front,0,4.82,6.88,7.54,frame,2.17);
  arch(front,0,.06,2.51,6.71,rgb('493528'),'door',.33);
  roundel(front,0,40.96,3.57,.36,frame);
  roundel(front,0,40.96,3.04,.49,rgb('242e39'));

  if(!d)return;
  for(const sy of [-1,1]){
    for(let j=1;j<=5;j++){
      const u=sy*(3.16+4.77*j);
      sash(F,u,2.41,1.15,3.71,1);
      sash(F,u,8.32,1.26,4.35,1);
      sash(F,u,14.3,.95,2.51);
      if(d>=2){
        band('trim',F,u+sy*1.95,.29,2,18.42,frame,.32);
        band('trim',F,u,1.48,17.4,17.89,frame,.27);
        box('wall',X+u,26.18,1.16,1.38,19.65,22.59,red);
        hip(out,'roof',X+u,26.18,22.51,2.32,1.43,1.55,.08,1.24,slate);
        sash(facade([X+u,27.56],[1,0]),0,20.23,.61,1.59,1);
      }
    }
  }
  for(const y of [6.54,13.27])band('trim',F,0,29.33,y,y+.43,frame,.37);
  band('trim',front,0,4.72,8.69,8.96,frame,2.19,1.79);
  for(let j=-6;j<=6;j++)band('trim',front,j*.73,.14,7.44,8.75,frame,2.13,1.84);
  for(const i of [-1,0,1])sash(front,i*2.64,7.62,1.04,5.82,1);
  for(const [side] of walls(X,Z,5.81,6)){
    for(const i of [-1,0,1])sash(side,i*2.81,26.6,.83,7.91,1);
    for(let j=-2;j<=2;j++)band('trim',side,j*2,.58,46.72,47.94,frame,.23);
  }
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    band('trim',front,2.62*Math.sin(a),.104,40.8+2.62*Math.cos(a),41.13+2.62*Math.cos(a),gold,.57);
  }
  band('trim',front,0,.148,40.82,43.13,gold,.68);
  band('trim',front,.81,.94,40.81,41.1,gold,.73);
  if(d>=2){
    for(const [x,z,w,b,c] of [[-2.5,-22.3,30.36,6.66,1],[16.27,-.32,11.62,16.63,2],[-23.5,3.6,6.53,12.81,3]]){
      const [side,a]=walls(x,z,w,b)[c],n=Math.floor(a/2);
      for(let i=0;i<n;i++)for(const y of [2.78,8.48])sash(side,a*((i+.5)*2/n-1),y,.93,3.64,1);
    }
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3;
      cyl('trim',X+Math.sin(a)*4,Z+Math.cos(a)*4,52.69,60.49,.31,gold,6);
    }
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
