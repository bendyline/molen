import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "ahsan_manzil",
  "title": "Ahsan Manzil",
  "anchor": [
    90.4060521,
    23.7085571
  ],
  "heading": 13,
  "footprint": [
    106,
    36
  ],
  "description": "Buriganga riverfront palace. A salmon-pink Rangmahal and Andarmahal rise on a low podium. The dome rises through a square hall and an octagonal drum to a lotus-bud crown.",
  "estimates": [
    "Mapped palace blocks take precedence over the story's longer 125 m overall extent. River stair width, reconstructed wood connection, pier profiles, windows and dome curvature are interpretive."
  ],
  "sources": [
    {
      "url": "https://qualla.com/ahsan-manzil/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "One metre plinth, five metre porticos, 27 m central dome, twin two-storey sections with raised wood bridge."
    },
    {
      "url": "https://www.openstreetmap.org/way/624025793",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Eastern domed Rangmahal block about 54 by 29 m with projecting end wings. Long riverfront axis follows 13 degrees clockwise from east. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/624025792",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Western companion building approximately 43 by 18 metres and 17 m high, with a short gap to the eastern block. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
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

function walls(x,z,w,b) {
  return [ [facade([x,z+b],[1,0]),w], [facade([x,z-b],[-1,0]),w],
    [facade([x+w,z],[0,-1]),b], [facade([x-w,z],[0,1]),b] ];
}


export function build(out,d){
  const pink=rgb('d98279'),frame=rgb('f7c5af'),deep=rgb('bd6f70'),glass=rgb('523939'),wood=rgb('764635');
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

  for(const [x,z,w,b,h,n] of [[-1,.44,26.43,7.79,15.3,13],[-55.51,5.16,21.51,5.76,15.85,11]]){
    const edge=x===-1?12.71:9.13;
    box('foundation',x,z,w+.42,edge+.43,0,1,deep);
    box('wall',x,z,w,b,.87,h,pink);
    for(const y of [7.41,h-.39])box('trim',x,z,w+.15,edge+.14,y,y+.65,frame);
    box('wall',x,z,w+.09,edge+.09,h+.2,h+1.14,pink);
    for(const s of [-1,1]){
      const xp=x+s*(w-3.98);
      box('wall',xp,z,4,edge+1.54,.95,h+1.55,pink);
      box('trim',xp,z,4.21,edge+1.74,h+1.31,h+1.69,frame);
      for(const t of [-1,1]){
        if(!d)continue;
        const face=facade([xp,z+t*(edge+1.54)],[t,0]);
        for(const u of [-1.85,1.85])for(const y of [1.42,8.49])sash(face,u,y,1.13,4.61,1);
      }
      const terrace=facade([x,z+s*edge],[s,0]),rear=facade([x,z+s*b],[s,0]),span=w-7.76,m=n-4;
      for(let j=0;j<=m;j++){
        const u=span*(2*j/m-1);
        
        band('wall',terrace,u,.52,1,h,pink,.16,-.91);
      if(d>=2&&j<m){band('trim',terrace,u+span/m,span/m+.045,h+.674,h+.837,deep,.178,-.379);for(let k=0;k<8;k++)band('trim',terrace,u+(k+.5)*span/(4*m),.105,h-.08,h+.761,pink,.132,-.204)}
        if(!d||j===m)continue;
        if(d>=2)for(const y of [1.04,6.69,8.03,14.13])band('trim',terrace,u,.76,y,y+.51,frame,.32,-1.1);
        for(const y of [1.24,8.18])arch(rear,u+span/m,y,1.24,5.11,glass);
      }
    }
  }

  box('door',-30.73,1.45,3.97,1.52,7.12,7.74,wood);
  for(const a of [-1,1])box('door',-30.73,1.45+a*1.37,3.94,.11,7.69,8.81,wood);
  const x=-1;
  box('wall',x,-1,5.22,14.38,1.12,18.12,pink);
  box('trim',x,-1,5.43,14.6,17.52,18.24,frame);
  cyl('wall',x,0,18.06,20.15,5.59,deep,8);
  cyl('trim',x,0,19.86,20.32,5.75,frame,8);
  lathe(out,'roof',[x,0],[[20.23,5.39,5.39],[21.53,5.01,5.01],[23.41,3.79,3.79],[25.72,.91,.91],[26.06,.33,.33]],[8,12,16,24][d],pink,{capBottom:true});
  cyl('trim',x,0,25.93,27,.21,frame,8,.03);
  const count=[5,16,32,36][d];
  for(let i=0;i<count;i++){
    const z=23.24-i*9.97/count;
    box('trim',x,z,5.05,5.02/count,0,7.96*(i+1)/count,frame);
  }
  if(!d)return;
  for(const [side] of walls(x,-1,5.22,14.38).slice(0,2)){
    for(const i of [-1,0,1])arch(side,i*2.87,8.26,1.14,5.21,glass,'door');
    for(const i of [-1.5,-.5,.5,1.5])band('trim',side,i*2.87,.26,7.9,17.62,frame,.31);
  }
  if(d>=2){
    for(const [side] of walls(x,.44,26.45,14.25).slice(2)){
      for(let i=-2;i<=2;i++)for(const y of [1.63,8.41])sash(side,i*4.53,y,1.21,4.48,1);
    }
    for(const i of [-1,1])for(let j=0;j<count;j++)box('wall',x+i*5.15,23.24-j*9.97/count,.24,5.02/count,.06,7.96*(j+1)/count+1.13,pink);
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
