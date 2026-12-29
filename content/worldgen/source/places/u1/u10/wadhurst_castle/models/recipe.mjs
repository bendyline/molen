import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "wadhurst_castle",
  "title": "Wadhurst Castle",
  "anchor": [
    0.331767,
    51.063937
  ],
  "heading": -27,
  "footprint": [
    40,
    20
  ],
  "description": "Wadhurst's castellated manor, with projecting turrets, a glazed winter garden, tracery and the stepped outlook over the south terrace.",
  "estimates": [
    "Main walls follow the mapped perimeter. Height, tower ornaments, spire profiles, winter garden treatment and terracing are proportional estimates."
  ],
  "sources": [
    {
      "url": "https://qualla.com/wadhurst-castle/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Gothic refacing, turrets, spires, tracery, winter garden and south-facing terraces."
    },
    {
      "url": "https://www.openstreetmap.org/way/699234863",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Main range runs about 27 degrees north of east. Projections mark the west extension and round bays near the corners of the central block. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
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
  const mesh=out;
  let faces=0;
  const stockLimit=[1000,4000,16000,64000][d];
  const emit=name=>(slot,ref,p,...rest)=>{faces+=p.length-2;return mesh[name](slot,ref,p,...rest)};
  out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')};
  const room=cost=>faces+cost<=stockLimit;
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

  const stone=rgb('ac936d'),frame=rgb('cab996'),slate=rgb('434b57'),glass=rgb('394f57');
  function turret(x,z,r,h){
    const n=[8,10,14,18][d];
    cyl('wall',x,z,0,h,r,stone,n);
    cyl('trim',x,z,h-.89,h+.26,r+.22,frame,n);
    cyl('roof',x,z,h+.21,h+.42,r-.34,slate,n);
    if(!d)return;
    for(let i=0;i<8;i++){
      const t=i*Math.PI/4,s=Math.sin(t),c=Math.cos(t);
      const F=facade([x+s*r,z+c*r],[c,-s]);
      band('wall',F,0,r*.19,h+.11,h+1.16,stone,.17,-.38);
      if(d>=2&&!(i%2)){
        for(let y=h-4.67;y>1;y-=4.87)sash(F,0,y,.43,2.18,1);
      }
    }
  }

  for(const [x,z,w,b,h]of [[-1.46,.96,8.13,7.17,11.63],[-14.61,2.03,5.44,6.73,8.44],[12.59,-3.09,5.74,5.93,9.35]]){
    box('wall',x,z,w,b,0,h,stone);
    box('trim',x,z,w+.24,b+.23,h-.54,h+.15,frame);
    hip(out,'roof',x,z,h-.12,1.77,w-.49,b-.41,w-.93,.13,slate);
    if(!d)continue;
    for(const [i,[F,a]] of walls(x,z,w,b).entries()){
      if(i>1&&(x===-1.46||i===2&&x<0||i===3&&x>0))continue;
      for(let j=-3;j<=3;j++)band('wall',F,j*a*.266,a*.073,h+.04,h+.82,stone,.15,-.33);
      const n=x===-1.46?4:3;
      for(let j=0;j<n;j++){
        const u=a*((j+.5)*2/n-1);
        for(const y of [1.01,4.82])sash(F,u,y,1.08,2.89,1);
        if(x===-1.46)sash(F,u,8.36,.73,2.19,1);
        if(d>=2)for(const s of [-1,1])band('trim',F,u+s*.51,.051,1.07,3.63,frame,.22);
      }
    }
  }

  turret(-8.86,-6.36,1.72,14.24);
  turret(6.3,7.6,1.49,14.13);
  turret(6.79,-7.43,1.73,13.12);
  for(const x of [-8.86,6.79]){
    const z=x>0?-7.43:-6.36,y=x>0?13.12:14.24;
    cyl('roof',x,z,y+.19,y+5.74,1.68,slate,8,.053);
    cyl('trim',x,z,y+5.54,y+6.77,.079,frame,6);
  }
  box('window',14.49,4.17,3.13,2.56,0,4.13,glass);
  hip(out,'window',14.49,4.17,4.07,1.41,3.34,2.74,2.31,.16,rgb('789aa0'));
  box('foundation',-4.56,8.91,14.57,1.77,0,.59,frame);
  if(d){
    for(let i=-4;i<=4;i++)box('trim',14.49+i*.75,6.73,.047,.08,0,4.24,frame);
    for(const x of [-16.58,-4.41,12.31])for(const s of [-1,1]){
      const y=x===-4.41?15.78:12.91;
      box('wall',x+s*.53,-2,.43,.64,7.88,y,stone);
      box('trim',x+s*.53,-2,.48,.71,y-.49,y-.16,frame);
    }
  }
  function exteriorDetails(){
  if(!room(24))return;
 box('wall',5.61,7.2,1.91,1.85,0,16.33,stone);
 box('trim',5.61,7.2,2.14,2.09,15.54,16.38,frame);
 if(d)for(let [F] of walls(5.61,7.2,1.91,1.85))if(room(60)){
   for(let j=-1;j<2;j++)band('wall',F,j*1.43,.37,16.31,17.34,stone,.22,-.47);
   for(let y of [9.33,12.75])band('window',F,0,.21,y,y+1.67,glass,.11,-.16);
 }
  }
  exteriorDetails();

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
