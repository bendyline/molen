import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "ghibli_museum_mitaka",
  "title": "Ghibli Museum",
  "anchor": [
    139.5704531,
    35.6962689
  ],
  "heading": 6,
  "footprint": [
    52,
    47
  ],
  "description": "Mitaka museum exterior with softly rounded plaster wings, arched lights, rooftop planting, glazed lantern, garden stairs and canopy. No character sculptures reproduced.",
  "estimates": [
    "OSM part heights are upper controls, with lower terraces stepped down. Color placement, planting, glazing, roof lantern, staircase and rail details are interpretations."
  ],
  "sources": [
    {
      "url": "https://qualla.com/ghibli-museum/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Mediterranean hill-town inspiration, two principal exhibition levels, basement and rooftop garden."
    },
    {
      "url": "https://www.openstreetmap.org/way/1558848181",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "North projection and eastern wing of the museum complex. Envelope height 25.3 m, long central facade 6 degrees clockwise from east. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/155535768",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Main block height 17.9 m and projecting southeast round bay. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/1558848755",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Low south canopy, height 6.6 m. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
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
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.49,
    "metallic": 0.36
  },
  "foundation": {
    "slot": "foundation",
    "graph": "stone_granite",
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
  const buff=rgb('e1bd74'),red=rgb('bc7478'),blue=rgb('5e98a2'),leaf=rgb('628149'),frame=rgb('395651'),glass=rgb('426373'),rust=rgb('994d35');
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

  const n=[8,12,20,32][d];
  for(const [x,z,w,b,h,c,mask] of [[0,-1,17.63,9.05,14.48,buff,[0,3,1]],[7.5,-12.6,8.61,4.5,17.9,red,[1,2]],[23,-6.5,6.57,3.36,10.73,buff,[0,1]],[-12,5,5.92,5.84,12.8,red,[0,3]],[14.5,8.5,3.51,6.4,15.31,buff,[2,3]]]){
    box('wall',x,z,w,b,0,h,c);
    box('trim',x,z,w+.18,b+.18,h-.23,h+.12,frame);
    box('foundation',x,z,w-.22,b-.22,h+.05,h+.61,leaf);
    if(!d)continue;
    for(const side of mask){
      const [F,a]=walls(x,z,w,b)[side],n=Math.floor(a*.57);
      for(let i=0;i<n;i++){
        const u=a*(2*(i+.5)/n-1);
        if(!x&&((side===0&&(u<-6||u>10))||(side===1&&u<1)))continue;
        sash(F,u,1.23,1.12,3.91,1);
        sash(F,u,6.27,.96,3.52,1);if(d>=2)band('trim',F,u,1.138,9.594,9.723,blue,.353);
        if(d>=2&&h>13)sash(F,u,10.86,.74,2.32,1);
      }
    }
  }
  for(const [x,z,r,h,c] of [[14.54,14.81,3.51,15.4,buff],[-13.53,8.84,4.52,12.85,red],[29.25,-2.64,4.74,10.86,blue],[-12.61,-6.31,4.74,15.63,buff]]){
    cyl('wall',x,z,0,h,r,c,n);
    cyl('trim',x,z,h-.21,h+.17,r+.19,frame,n);
    cyl('roof',x,z,h+.09,h+1.21,r+.32,rust,n,.25);
    if(d>=2)for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      const F=facade([x+r*Math.sin(a),z+r*Math.cos(a)],[Math.cos(a),-Math.sin(a)]);
      for(const y of [1.3,6.46])sash(F,0,y,.64,3.43,1);
    }
  }

  lathe(out,'window',[4,-3],[[14.52,5.77,5.95],[16.62,5.25,5.41],[18.31,3.91,4.11],[19.47,.31,.39]],n,blue,{capBottom:true});
  cyl('trim',4,-3,18.91,20.44,.26,frame,n);
  cyl('wall',6.74,12.5,0,15.12,1.1,red,n);
  cyl('roof',5.25,27.5,5.25,6.6,5.11,frame,n,.43);
  box('roof',6.77,20,1.82,6.01,4.97,5.42,blue);
  for(const q of [-1,1])cyl('trim',5.26+3.74*q,27.41,0,5.35,.19,frame,6);
  if(!d)return;
  const m=[0,20,54,76][d];
  for(let i=0;i<m;i++){
    const a=i*5*Math.PI/m,h=14.98*(i+1)/m,x=Math.cos(a),z=Math.sin(a);
    const step=facade([6.74,12.5],[z,-x]);
    band('trim',step,0,d===1?1.47:.52,h-.14,h,frame,3.29,.83);
    if(d>=2)cyl('trim',6.74+3.18*x,12.5+3.18*z,h-.1,h+1.18,.056,rust,6);
  }
  for(let i=0;i<8;i++){
    const x=.31+2.02*i,h=i===4?25.3:20.85+Math.sin(i);
    cyl('door',x,-13,18.31,h-1.45,.19,rust,6);
    lathe(out,'foundation',[x,-13],[[h-2.45,.61,.57],[h-1.47,1.62,1.53],[h,.16,.14]],8,leaf,{capBottom:true});
  }
  if(d>=2)for(const z of [-10.11,8.12]){
    box('trim',0,z,17.68,.06,16.04,16.14,frame);
    for(let i=-17;i<=17;i++)box('trim',i,z,.068,.073,14.44,16.11,frame);
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
