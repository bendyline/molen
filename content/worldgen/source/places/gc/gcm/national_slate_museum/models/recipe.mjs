import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "national_slate_museum",
  "title": "National Slate Museum",
  "anchor": [
    -4.1152199,
    53.1209629
  ],
  "heading": -2,
  "footprint": [
    69,
    120
  ],
  "description": "Dinorwig quarry workshops at Llanberis, arranged as stone ranges and slate ridges around an open yard with a gatehouse, cottages and a large iron waterwheel.",
  "estimates": [
    "Heights, clerestory spacing, inner court and entrance dimensions estimated. Wheel shown exposed at the western projection for interpretation. The race, pit and enclosing wheel house are omitted."
  ],
  "sources": [
    {
      "url": "https://qualla.com/national-slate-museum/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Stone workshops roofed with slate. Wheel diameter 50 feet, width 5 feet, axle 12 inches."
    },
    {
      "url": "https://www.openstreetmap.org/relation/2904837",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Long side walls run 2 degrees west of the north axis. The main workshop rectangle spans about 61 by 95 m, with a south gate projection, elongated southwest range and a western wheel enclosure. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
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
  "door": {
    "slot": "door",
    "graph": "wood_vertical",
    "roughness": 0.83,
    "metallic": 0
  },
  "foundation": {
    "slot": "foundation",
    "graph": "metal_painted",
    "roughness": 0.49,
    "metallic": 0.36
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
  const stone=rgb('747473'),frame=rgb('b8ae9e'),slate=rgb('39404b'),glass=rgb('273744'),iron=rgb('914b38'),wood=rgb('344449');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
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
    const front=ring(depth),back=ring(slot==='foundation'?-depth:-.04);
    fan(out,slot,front,c);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      quad4(out,slot,front[i],back[i],back[j],front[j],c);
    }
    fan(out,slot,back.reverse(),c);
  }

  // North sheds, two long sides, and divided south face keep the gateway open.
  for(const [x,z,w,b,h,i,n] of [[1,-40.3,30.58,6.72,6.8,1,12],[1,-28.37,28.3,5.66,6.01,0,11],
    [24.31,5.41,7.71,31.51,7.44,2,13],[-20.18,6.11,6.74,33,6.56,2,12],
    [-8.94,41.86,10.55,6.22,7.17,0,4],[20.06,41.86,11.94,6.22,7.17,0,5],
    [-25.32,47.21,5.46,25.42,6.36,3,10],[-14.78,68.94,5.64,4.05,6.55,0,3],[-31.48,-32.49,5.79,5.6,6.08,3,2]]){
    box('wall',x,z,w,b,0,h,stone);
    hip(out,'roof',x,z,h,3.56,w+.25,b+.25,w>b?w:.12,w>b?.12:b,slate);
    if(!d)continue;
    for(const k of d===1?[i]:[i,i^1]){
      const [side,a]=walls(x,z,w,b)[k];
      if(k===3&&x===-20.18)continue;
      band('trim',side,0,a,h-.45,h-.21,frame,.17);
      for(let j=0;j<n;j++){
        const u=a*(2*(j+.5)/n-1);
        if(x===-25.32||z===68.94){
          if(j%2===0)band('door',side,u,.61,0,2.54,wood);
          else sash(side,u,1,.75,1.37);
          sash(side,u,3.68,.72,1.6);
        }else if(j%4===2)arch(side,u,.03,1.59,h-.85,rgb('8f453d'),'door');
        else sash(side,u,1.44,1.08,h-2.66,d>=2);
      }
    }
  }
  for(const x of [-.53,10.02])box('wall',x,49.18,2.18,4.73,0,11.3,stone);
  box('wall',4.73,49.22,7.45,4.65,5.58,11.59,stone);
  hip(out,'roof',4.73,49.22,11.52,3.36,7.84,5.12,7.6,.11,slate);
  const entry=facade([4.73,53.87],[1,0]);
  roundel(entry,0,9.33,1.13,.23,frame);
  const wheel=facade([-31,8],[0,1]);
  roundel(wheel,0,7.69,7.62,.76,iron,'foundation');
  roundel(wheel,0,7.69,6.58,.85,glass,'foundation');
  // The 12-inch spindle crosses the gap to the workshop and a masonry bearing.
  roundel(wheel,0,7.69,.1524,2.45,frame,'foundation');
  box('foundation',-28.07,8,1.38,.164,7.53,7.85,iron);
  box('wall',-28.26,8,1.56,1.27,0,7.66,stone);
  box('trim',-28.31,8,1.59,1.33,7.31,7.73,frame);
  hip(out,'wall',-32.87,8,0.18,7.45,.82,1.8,.39,.65,stone);
  box('trim',-32.87,8,.48,.72,7.27,7.65,frame);

  if(!d)return;
  for(const x of [-4.96,4.96]){
    sash(entry,x,7.25,1.03,2.91,1);
    arch(entry,x,.08,1.43,4.79,wood,'door',.22);
  }
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    // Spokes extruded in the vertical wheel plane.
    const ring=v=>[[.22,-.114],[7.48,-.159],[7.48,.159],[.22,.114]].map(([x,y])=>wheel.P(x*Math.cos(a)-y*Math.sin(a),7.69+x*Math.sin(a)+y*Math.cos(a),v));
    const front=ring(.94),back=ring(.65);
    quad4(out,'foundation',...front,iron);
    for(let j=0;j<4;j++)quad4(out,'foundation',front[j],back[j],back[(j+1)%4],front[(j+1)%4],iron);
    quad4(out,'foundation',...back.reverse(),iron);
  }
  if(d>=2){
    for(let i=0;i<40;i++){
      const a=i*Math.PI/20;
      band('foundation',wheel,7.42*Math.cos(a),.14,7.55+7.42*Math.sin(a),7.83+7.42*Math.sin(a),stone,.99,-.81);
    }
    for(let i=0;i<5;i++)box('wall',-25.31,27+9*i,.57,.94,8.27,11.84,stone);
  }
  if(d>1)for(let j=-13;j<=13;j++)band('trim',entry,j*.546,.085,10.97,11.47,frame,.208)
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
