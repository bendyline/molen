import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "basilica_of_saint_augustine_annaba",
  "title": "Basilica of Saint Augustine (Annaba)",
  "anchor": [
    7.7447366,
    36.8819224
  ],
  "heading": -90,
  "footprint": [
    29,
    48
  ],
  "description": "Hilltop basilica in Annaba. Twin square belfries frame a rose window and arched portal. A dome rises above a Latin-cross nave, lower aisles and transept.",
  "estimates": [
    "No detailed outer ring in the local map tile. East-facing portal and approximate length inferred from the open approach on the east, neighboring structures and road to the north. Heights apportioned within a 30 m envelope. The tracery, stone accents, capitals and dome curves are stylized."
  ],
  "sources": [
    {
      "url": "https://qualla.com/basilica-of-saint-augustine-annaba/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Mixed Roman, Byzantine and Moorish arch forms, stained glass windows and prominent hilltop setting."
    },
    {
      "url": "https://www.openstreetmap.org/way/1176925222",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Named church point used for the model center. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/291324182",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Access road runs around the north side of the hilltop and turns to the east of the church. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/1176925216",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "The next structure to the west limits the extent to roughly 27 m west of the church point. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.memoireonline.com/05/14/8885/m_Pour-une-reconnaissance-politique-et-sociale-des-valeurs-des-abords-du-patrimoine-bti-en-Algerie70.html",
      "license": "Published facts only. No images or text reproduced.",
      "facts": "Hocine Aouchal, Université de Constantine 3, 2013, section II.2.2. Latin cross, 30 m height, twin bell towers, central dome, rose windows and red marble columns."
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
    "graph": "plaster_lime",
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
  const stone=rgb('d0b58b'),frame=rgb('f3e5cb'),marble=rgb('e4b188'),glass=rgb('384d60'),wood=rgb('513629'),blue=rgb('438191');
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

  const n=[8,12,20,28][d];
  function dome(x,z,y,r,h){
    const profile=[[0,1],[.36,.93],[.72,.72],[.93,.4],[1,.07]].map(([v,w])=>[y+h*v,r*w,r*w]);
    lathe(out,'roof',[x,z],profile,n,frame,{capBottom:true});
    box('door',x,z,.098,.098,y+h-.31,y+h+1.67,wood);
    box('door',x,z,.68,.104,y+h+.97,y+h+1.16,wood);
  }
  box('wall',0,1.44,5.69,20.78,0,15.88,stone);
  hip(out,'roof',0,1.44,15.73,2.42,5.85,20.95,.11,20.5,marble);
  box('wall',0,.37,10.45,16.87,0,9.13,stone);
  box('trim',0,.37,10.64,17.03,8.76,9.52,frame);
  box('wall',0,-8.33,14.38,5.79,0,15.33,stone);
  hip(out,'roof',0,-8.33,15.2,2.31,14.62,6.11,14.3,.14,marble);
  cyl('wall',0,-18.34,0,12.44,5.63,stone,n);
  cyl('roof',0,-18.34,12.29,14.51,5.94,marble,n,.24);
  cyl('wall',0,-8.33,13.11,21.92,6.95,stone,8);
  cyl('trim',0,-8.33,21.56,22.34,7.18,frame,8);
  dome(0,-8.33,22.14,6.49,6.17);

  for(const s of [-1,1]){
    const x=7.94*s;
    box('wall',x,19,2.74,3.12,0,23.45,stone);
    box('trim',x,19,2.98,3.35,22.89,23.88,frame);
    dome(x,19,23.79,2.63,2.48);
    if(!d)continue;
    for(const y of [6.11,13.56,17.86])box('trim',x,19,2.89,3.25,y,y+.58,frame);
    for(const [F] of walls(x,19,2.74,3.12)){
      for(const u of [-.96,.96])sash(F,u,18.87,.63,3.49,1);
      if(d>=2){
        sash(F,0,14.61,.69,2.93,1);
        for(const u of [-1.94,1.94])band('trim',F,u,.17,1.17,17.84,frame,.28);
      }
    }
    for(const [w,y,h] of [[10.45,2.47,4.65],[5.69,10.68,3.71]]){
      const side=facade([s*w,6.78],[0,-s]);
      for(let j=-2;j<=2;j++)sash(side,j*3.36,y,1.03,h,1);
    }
    const arm=facade([s*14.38,-8.33],[0,-s]);
    roundel(arm,0,11.44,2.41,.27,glass,'window');
    for(const u of [-2.58,0,2.58])sash(arm,u,2.11,.78,5.72,1);
  }
  const main=facade([0,22.22],[1,0]);
  arch(main,0,.02,4.36,9.21,frame,'trim',.66);
  arch(main,0,.06,3.51,8.26,blue,'trim',.75);
  arch(main,0,.12,2.83,7.59,wood,'door',.85);
  roundel(main,0,12.26,2.56,.56,glass,'window');

  if(d>=2){
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      roundel(main,1.67*Math.cos(a),12.26+1.67*Math.sin(a),.54,.78,blue);
      const b=a+Math.PI/8;
      const drum=facade([6.43*Math.sin(b),-8.33+6.43*Math.cos(b)],[Math.cos(b),-Math.sin(b)]);
      for(const u of [-1.17,1.17])sash(drum,u,18.11,.71,3.05,1);
    }
    for(const s of [-1,1]){
      cyl('wall',s*3.73,23.04,0,5.19,.39,marble,8);
      cyl('trim',s*3.73,23.04,5.12,5.76,.57,frame,8);
    }
  }


if(d){
    for(let s of [-1,1]){
      for(let y of [10.72,14.23,18.471,22.713])box('trim',7.94*s,19,2.548,2.524,y,y+.246,frame);
      for(let i of [-1,1])box('trim',7.94*s+i*2.246,21.337,.194,.227,.265,22.952,frame);
    }
    if(d>=2)for(let j=0;j<16;j++)roundel(main,1.343*Math.cos(j*Math.PI/8),12.26+1.343*Math.sin(j*Math.PI/8),.164,.861,frame);
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
