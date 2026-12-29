import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "taymouth_castle",
  "title": "Taymouth Castle",
  "anchor": [
    -3.9813093,
    56.5947636
  ],
  "heading": -29,
  "footprint": [
    134,
    81
  ],
  "description": "Blue-grey Gothic castle with a four-storey central block, five-storey angle towers, staircase lantern, western apartments and a long courtyard wing.",
  "estimates": [
    "Centered at the named castle, well northeast of the story marker. Levels converted to estimated heights. Battlements, window counts, lantern section and roof pitches simplified."
  ],
  "sources": [
    {
      "url": "https://qualla.com/taymouth-castle/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Central stair, west wing, blue-grey masonry and central tower."
    },
    {
      "url": "https://www.openstreetmap.org/way/210552183",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Castle outline about 134 m across, aligned about 29 degrees north of east. Circular corner projections on a roughly 32 m square main block and an elongated east service court. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://britishlistedbuildings.co.uk/200344767-taymouth-castle-kenmore",
      "license": "Published facts only. No images or text reproduced.",
      "facts": "Historic Scotland listing LB12093. Battlemented four-storey house and round five-storey angle towers, central lantern and lower wings."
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

  const stone=rgb('86796f'),frame=rgb('b8a998'),slate=rgb('424955'),glass=rgb('32424a');
  function turret(x,z,r,h){
    const n=8;
    cyl('wall',x,z,0,h,r,stone,n);
    cyl('trim',x,z,h-.89,h+.26,r+.22,frame,n);
    if(d>1)for(let y of [.68,h*.31,h-1.34])cyl('trim',x,z,y,y+.26,r+.14,frame,n);
    cyl('roof',x,z,h+.21,h+.42,r-.34,slate,n);
    if(!d)return;
    for(let i=0;i<8;i++){
      const t=i*Math.PI/4,s=Math.sin(t),c=Math.cos(t);
      const F=facade([x+s*r,z+c*r],[c,-s]);
      band('wall',F,0,r*.19,h+.11,h+1.16,stone,.17,-.38);
      if(d>=2&&!(i%(d===2?4:2))){
        for(let y=h-4.67;y>1;y-=4.87)sash(F,0,y,.43,2.18,1);
      }
    }
  }

  for(const [x,z,w,b,h,N] of [[-16,14,15.92,15.96,19.87,4],[-44,30.46,8.39,14.14,14.82,3],[-45,22.83,14.42,5.18,10.87,2],[18.51,-1.54,23.44,5.61,10.17,2],[53.91,-.81,14.56,4.22,9.93,2],[14.17,-17.4,6.38,12.41,9.41,2],[39.81,-29.46,33.65,4.11,9.77,2],[70.48,-15.71,3.27,18.08,9.26,2]]){
    box('wall',x,z,w,b,0,h,stone);
    box('foundation',x,z,w+.15,b+.15,0,.87,frame);
    hip(out,'roof',x,z,h-.24,N*.96,w-.35,b-.36,Math.max(.16,w-b),Math.max(.16,b-w),slate);
    if(!d)continue;
    for(const [i,[F,a]] of walls(x,z,w,b).entries()){
      band('trim',F,0,a+.17,h-.73,h-.23,frame,.26);
      if(d===3||d>=2&&x===-16)for(let u=.75-a;u<a;u+=2.41)band('wall',F,u,.57,h-.15,h+.88,stone,.11,-.47);
      if((i>1&&d<3&&x!==-16)||(d===1&&x!==-16&&i===1))continue;
      const n=Math.max(1,Math.floor(a/2.18));
      for(let j=0;j<n;j++)for(let k=0;k<N;k++){
        const u=a*((j+.5)*2/n-1);
        if(x===-16&&i===0&&j===3&&k===0)arch(F,u,.05,1.67,4.65,rgb('453932'),'door',.32);
        else if(d>2||(j%2===0)||x===-16)sash(F,u,1.15+k*(h-.74)/N,.79,2.71,d>1&&k===N-1);
      }
    }
  }

  for(const [x,z] of [[-31,-2],[-5,-2],[-2,28],[-30,29]])turret(x,z,3.65,24.38);
  box('wall',-16,13.4,6.36,6.56,20.17,26.17,stone);
  box('trim',-16,13.4,6.54,6.74,25.47,26.4,frame);
  cyl('window',-16,13.4,26.27,29.86,5.73,glass,8);
  cyl('roof',-16,13.4,29.77,33.72,6.07,slate,8,.15);
  if(d)for(const [side] of walls(-16,13.4,6.36,6.56)){
    for(const u of [-4,0,4])sash(side,u,22.47,.81,2.6,1);
    if(d>=2)for(let i=-2;i<=2;i++)band('wall',side,i*2.47,.69,26.12,27.44,stone,.11,-.18);
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
