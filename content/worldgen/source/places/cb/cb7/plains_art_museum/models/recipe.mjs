import { abox, facade, fbox, rgb, quad4, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "plains_art_museum",
  "title": "Plains Art Museum",
  "anchor": [
    -96.7918433,
    46.8768949
  ],
  "heading": 12,
  "footprint": [
    33,
    39
  ],
  "description": "Reused tan-brick International Harvester warehouse in Fargo. A gridded industrial frontage contrasts with arched west windows, a projecting cornice and a glazed connection across the alley.",
  "estimates": [
    "Storey divisions, lettering, canopy, window spacing and roof plant are approximate. Includes the skybridge to its neighboring landing. The separate western annex is excluded."
  ],
  "sources": [
    {
      "url": "https://qualla.com/plains-art-museum/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Fargo museum established in the former International Harvester warehouse."
    },
    {
      "url": "https://www.openstreetmap.org/way/98249907",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Named main building about 33 by 39 m and 11 m tall. The north frontage follows First Avenue North about twelve degrees clockwise from east. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/316313109",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Bradley J. Burgum Skybridge extends west from the museum near the north corner. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://sah-archipedia.org/buildings/ND-01-CS7",
      "license": "Published facts only. No images or text reproduced.",
      "facts": "Industrial cornice and three-level atrium. West openings have brick arches, while the street openings have flat lintels."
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
    "graph": "wood_plain",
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
  const brick=rgb('cdb28a'),frame=rgb('614b3a'),glass=rgb('476681'),stone=rgb('dfc69f'),roof=rgb('585552');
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

  box('foundation',0,0,16.47,19.33,0,.63,stone);
  box('wall',0,0,16.3,19.2,.5,10.74,brick);
  box('roof',0,0,16.45,19.38,10.59,11.14,roof);
  box('foundation',0,0,16.68,19.56,10.45,10.72,stone);
  box('wall',-5.83,4.66,3.67,5.1,11.01,12.37,brick);
  box('roof',-5.83,4.66,3.85,5.28,12.26,12.59,roof);
  box('window',-23.04,-12.04,6.97,1.7,4,7.46,glass);
  for(let h of [3.96,7.35])box('roof',-23.04,-12.04,7,1.86,h,h+.31,roof);
  box('door',5.48,-19.22,2.55,.22,.03,3.5,glass);
  box('roof',5.48,-20.81,5.931,1.87,3.33,3.67,frame);
  for(const s of [-1,1])box('trim',5.48+s*5.523,-22,.093,.1,0,3.41,frame);
  for(const [F,a] of walls(0,0,16.3,19.2)){
    const n=a>17?10:8,step=2*a/n;
    for(const h of [3.77,7.04])band('foundation',F,0,a+.03,h,h+.24,stone,.14);
    if(!d)continue;
    for(let j=0;j<n;j++){
      const u=step*(j+.5)-a;
      band('wall',F,u-step/2,.24,.6,10.49,brick,.29);
      for(let k=0;k<3;k++){
        if(F.normal[1]===-1&&k===0&&Math.abs(u+5.48)<3.35)continue;
        sash(F,u,.84+k*3.25,k===0?1.42:1.13,k===0?2.49:2.26,F.normal[0]===-1);
      }
    }
  }
  if(d){
    for(let u=-29;u<-16;u+=1.74)box('trim',u,-12.04,.062,1.77,4.2,7.43,frame);
    box('roof',0,-18.97,11.04,.24,11.05,12.84,roof);
  }
  if(d>=2){
    const north=facade([0,-19.21],[-1,0]);
    const glyphs={P:[30,17,17,30,16,16,16],L:[16,16,16,16,16,16,31],A:[14,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],N:[17,25,25,21,19,19,17],S:[15,16,16,14,1,1,30],R:[30,17,17,30,20,18,17],T:[31,4,4,4,4,4,4],M:[17,27,21,21,17,17,17],U:[17,17,17,17,17,17,14],E:[31,16,16,30,16,16,31]};
    const label='PLAINS ART MUSEUM';
    for(let i=0;i<label.length;i++){
      const glyph=glyphs[label[i]];
      if(!glyph)continue;
      for(let row=0;row<7;row++)for(let col=0;col<5;col++){
        if(!(glyph[row]&(16>>col)))continue;
        const u=(i-8)*1.24+(col-2)*.201,y=12.54-.201*row;
        band('foundation',north,u,.1005,y-.1005,y+.1005,stone,.088,-.051);
      }
    }
  }
  if(d>1)for(let i=-8;i<=8;i++)box('trim',5.48+i*.671,-22.64,.062,.118,3.221,3.67,frame)
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
