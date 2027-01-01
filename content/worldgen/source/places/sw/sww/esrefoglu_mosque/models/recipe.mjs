import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "esrefoglu_mosque",
  "title": "Eşrefoğlu Mosque",
  "anchor": [
    31.718599,
    37.6834695
  ],
  "heading": -16,
  "footprint": [
    37,
    48
  ],
  "description": "A long limestone prayer hall with a clipped entrance corner, deep stone gateway, minaret, east tomb and raised snow well skylight.",
  "estimates": [
    "OSM plan scaled to the story dimensions. Exterior wall height allows for 7.5 m cedar columns. Roof pitches, minaret and dome proportions, tomb placement, clerestory and ornamental portal geometry are approximations."
  ],
  "sources": [
    {
      "url": "https://qualla.com/esrefoglu-mosque/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "32 by 47 m masonry enclosure, chamfered portal side, east tomb, high windows, small dome at the mihrab and snow collection opening."
    },
    {
      "url": "https://www.openstreetmap.org/way/312369311",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Clipped northeast corner and tall side walls constrain the 16 degree counterclockwise heading. The footprint center lies about 97 m west and 30 m north of the article marker. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_ashlar",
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


export function build(out,d){
  const stone=rgb('a59987'),frame=rgb('e2cfac'),glass=rgb('335164'),lead=rgb('68727c'),blue=rgb('746963'),wood=rgb('503428');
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
// Closed positive-order plan, optional inset crown.
  function plan(s,p,y,h,c,upper=p){
    const lo=p.map(([x,z])=>[x,y,z]),hi=upper.map(([x,z])=>[x,h,z]);
    fan(out,s,lo,c);
    for(let i=0;i<p.length;i++){
      const j=(i+1)%p.length;
      quad4(out,s,lo[i],hi[i],hi[j],lo[j],c);
    }
    fan(out,s,hi.reverse(),c);
  }

  const p=[[-16,-23.5],[0,-23.5],[16,-11],[16,23.5],[-16,23.5]];
  const scale=a=>p.map(([x,z])=>[x*a,z*a]);
  plan('wall',p,0,8.55,stone);
  plan('foundation',scale(1.01),0,.82,rgb('907d68'));
  plan('roof',scale(1.042),8.36,11.6,lead,scale(.144));
  box('window',0,0,2.04,2.72,11.18,12.38,glass);
  hip(out,'roof',0,0,12.35,1.04,2.22,2.91,.14,.85,lead);
  const F=facade([8,-17.25],[-16/Math.hypot(16,12.5),-12.5/Math.hypot(16,12.5)]);
  band('trim',F,0,4.52,0,11.54,frame,1.15,-1.34);
  arch(F,0,.06,3.21,9.72,rgb('73604a'),'wall',1.23,4.7);
  arch(F,0,.1,2.48,7.43,stone,'trim',1.32,3.47);
  arch(F,0,.12,1.72,4.87,wood,'door',1.44);
  const n=[8,12,16,24][d],x=-1.8,z=-23.1;
  box('wall',x,z,1.94,1.96,0,10.21,stone);
  cyl('wall',x,z,10.09,20.55,1.46,frame,n,1.05);
  cyl('trim',x,z,20.24,21.52,1.11,frame,n,1.84);
  cyl('trim',x,z,21.43,22.43,1.86,frame,n);
  cyl('wall',x,z,22.24,26.83,.86,stone,n);
  cyl('roof',x,z,26.67,33.6,1.1,lead,n,.04);
  cyl('wall',19,-3,0,8.28,4.37,stone,8);
  cyl('roof',19,-3,8.13,13.53,4.69,lead,8,.14);
  lathe(out,'roof',[0,17],[[8,4,4],[10.49,4,4],[12.06,3.55,3.55],[13.23,2.31,2.31],[14,.04,.04]],n,lead,{capBottom:true});

  if(!d)return;
  for(const [a,b,c,e,n] of [[-8,-23.5,-1,0,3],[16,6.25,0,-1,7],[0,23.5,1,0,7],[-16,0,0,1,10]]){
    const side=facade([a,b],[c,e]);
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*4.35;
      if(a===16&&u>5)continue;
      sash(side,u,5.24,.64,2.16,1);
    }
  }
  for(const s of [-1,1]){
    band('trim',F,s*3.9,.28,.14,11.76,stone,1.48,1.02);
    if(d>=2)for(let j=0;j<17;j++){
      band('trim',F,s*3.9,.21,j*.64+.5,j*.64+.86,blue,1.54,1.43);
    }
  }
  for(const h of [13.45,17.34,19.91,25.22])cyl('trim',x,z,h,h+.34,h>22?.95:1.43-(h-13)*.038,blue,n);
  if(d>=2){
    for(let j=0;j<9;j++)band('trim',F,.78*(j-4),.24,10.31,10.92,blue,1.32,1.12);
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8;
      cyl('trim',x+1.8*Math.sin(a),z+1.8*Math.cos(a),21.55,22.49,.12,stone,6);
    }
  }


if(d){
      for(let i=0;i<17;i++){
        const a=(i+.5)*Math.PI/17,y=3.163+1.889*Math.sin(a);
        band('trim',F,1.948*Math.cos(a),.204,y-.192,y+.296,i%2?frame:lead,1.538,.892);
      }
      if(d>1)for(let i=0;i<6;i++)for(let j=-5+i;j<=5-i;j++){
        const y=5.462+i*.468;
        band('trim',F,j*.413,.18,y,y+.361,(i+j)%2?stone:frame,1.557+.047*i,1.224);
      }
    }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
