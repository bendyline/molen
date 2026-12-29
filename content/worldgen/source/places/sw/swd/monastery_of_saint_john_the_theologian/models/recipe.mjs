import { abox, wallFace, facade, fbox, lathe, rgb, opening } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "monastery_of_saint_john_the_theologian",
  "title": "Monastery of Saint John the Theologian",
  "anchor": [
    26.5476464,
    37.3090812
  ],
  "heading": 0,
  "footprint": [
    68,
    45
  ],
  "description": "Dark battlements above Chora enclose pale monastic ranges, a domed church and a tiered bell screen overlooking the courtyard.",
  "estimates": [
    "The perimeter follows the mapped polygon. The courtyard plan, bell screen, dome radii and weathered masonry hues are indicative. The adjacent town and cave are separate sites."
  ],
  "sources": [
    {
      "url": "https://qualla.com/monastery-of-saint-john-the-theologian/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Dark defensive walls, towers, crenellations, katholikon and refectory."
    },
    {
      "url": "https://www.openstreetmap.org/way/219519550",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Irregular monastic enclosure about 68 by 45 m, with an east-west southern wall. Its center lies about 36 m west and 12 m south of the story pin. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://greekunescomonuments.s3.eu-central-1.amazonaws.com/wp-content/uploads/2025/05/15_%CE%A0%CE%91%CE%A4%CE%9C%CE%9F%CE%A3-en.pdf",
      "license": "Published facts only. No images or text reproduced.",
      "facts": "Greek heritage reference for the church domes and bell screen above the battlements."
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
  "trim": {
    "slot": "trim",
    "graph": "stone_granite",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "stone_limestone",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_punched",
    "roughness": 0.26,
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


export function build(out,d) {
  const stone=rgb('93857a'),cap=rgb('aa9c90'),dark=rgb('282729'),plaster=rgb('d8c9ad'),chalk=rgb('ece1c8');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
  const arc=(F,u,y,w,h,c)=>fbox(out,'window',F,u-w,u+w,y,y+h,-.13,.13,c,{bottom:true});
  function curtain(path,H,t,step=2.46){
    for(let j=0;j<path.length;j++){
      const F=wallFace(path[(j+1)%path.length],path[j]),L=F.length;
      const rail=(slot,a,b,y,h,c,v)=>fbox(out,slot,F,a,b,y,h,-v,v,c,{bottom:true});
      rail('wall',-.68,L+.68,0,H,stone,t);
      if(!d)continue;
      rail('trim',-.48,L+.48,H-.56,H-.17,cap,t+.16);
      const n=Math.max(1,Math.round(L/(step*(d===1?1.68:1))));
      for(let i=0;i<n;i++){
        const u=L*(i+.5)/n,r=L*.25/n;
        rail('wall',u-r,u+r,H-.12,H+1.07,stone,t-.064);
        if(d>=2 && i%3===1)fbox(out,'window',F,u-.16,u+.16,H-2.31,H-1.26,t-.18,t+.08,dark,{bottom:true});
      }
    }
  }
  function square(x,z,w,b,h){
    box('wall',x,z,w,b,0,h,stone);
    box('trim',x,z,w+.21,b+.21,h-.6,h-.18,cap);
    if(!d)return;
    for(const [F,a] of walls(x,z,w,b)){
      arc(F,0,h-3.39,.26,1.4,dark);
      const n=d===1?2:4;
      for(let i=0;i<n;i++){
        const u=((i+.5)*2/n-1)*a;
        band('wall',F,u,a*.63/n,h-.13,h+1.27,stone,.068,-.87);
        if(d>=3)band('trim',F,u,a*.69/n,h+1.18,h+1.36,cap,.147,-.95);
      }
    }
  }

  const path=[[-31,-3],[-13,-6],[-10,-13],[4,-14],[9,-19],[24,-14],[32,-7],[29,9],[24,21],[-16,21],[-29,16]];
  curtain(path,14.12,1.26,2.34);
  for(const [x,z,h] of [[-29,1,16.2],[-19,20,15.5],[28,12,16.6],[10,-18,16.3]])
    square(x,z,3.24,3.55,h);
  for(const [x,z,w,b,h] of [[-21,6,5.76,10.12,13.7],[-3,15.4,13.11,4.67,14.7],[20,3,6.71,14.6,13.1],[4,-8,12.5,4.44,13.3]]){
    box('roof',x,z,w,b,0,h,plaster);
    box('roof',x,z,w+.15,b+.14,h-.44,h+.12,chalk);
    if(d>=2)for(const [F,a] of walls(x,z,w,b)){
      for(let u=-a+1.74;u<a-1;u+=3.35){
        opening(out,F,u,h-3.42,1.44,2.57,{head:'round',glassSlot:'window',glass:dark,frame:chalk,frameWidth:.17,frameDepth:.26,d:.12});
        if(d===3)arc(F,u,h-7.05,.56,1.62,dark);
      }
    }
  }
  // Drum and stepped half-dome of the katholikon.
  const n=8+d*4;
  for(const [x,z,r,y] of [[9,9,4.11,17.9],[20,-5,2.64,16.42]]){
    lathe(out,'roof',[x,z],[[0,r,r],[y,r,r]],n,plaster);
    lathe(out,'roof',[x,z],[[y-.2,r*1.08,r*1.08],[y+.82,r,r],[y+r*.72,r*.67,r*.67],[y+r*.91,.33,.33]],n,cap,{capBottom:true});
    const top=y+r*.91;
    box('trim',x,z,.09,.09,top-.1,top+1.29,stone);
    box('trim',x,z,.43,.13,top+.67,top+.84,stone);
    if(d)for(let j=0;j<8;j++){
      const a=j*Math.PI/4,X=Math.cos(a),Z=Math.sin(a);
      band('window',facade([x+r*X,z+r*Z],[Z,-X]),0,.23,y-2.15,y-.64,dark,.06,-.24);
    }
  }
  // Two-stage open belfry, with discrete hanging bells at street scale.
  box('wall',-4,-11.3,5.94,2.69,0,15.76,stone);
  for(const [y,count] of [[15.72,4],[19.37,3]]) {
    const width=count*1.34;
    box('roof',-4,-11.3,width+.44,.98,y+3.14,y+3.81,plaster);
    for(let i=0;i<=count;i++){
      const x=-4-width+i*2.68;
      box('trim',x,-11.3,.34,.73,y,y+3.21,cap);
      if(d&&i<count)lathe(out,'trim',[x+1.34,-11.3],[[y+.84,.77,.77],[y+1.24,.57,.57],[y+2.3,.47,.47],[y+3.22,.17,.17]],8,dark,{capBottom:true});
    }
  }
  box('trim',-4,-11.3,.1,.13,23.1,24.93,stone);
  box('trim',-4,-11.3,.54,.16,24.14,24.32,stone);
  box('door',-3,-14.68,1.38,1.14,0,4.3,dark);


if(d)for(let j=0;j<15;j++){
       const a=(j+.5)*Math.PI/15;
       box('trim',-3+1.443*Math.cos(a),-15.953,.163,.305,3.146+1.412*Math.sin(a),3.569+1.417*Math.sin(a),cap);
    }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
