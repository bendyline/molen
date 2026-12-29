import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "palpung_monastery",
  "title": "Palpung Monastery",
  "anchor": [
    98.7957873,
    31.6486793
  ],
  "heading": 57,
  "footprint": [
    80,
    41
  ],
  "description": "Palpung Monastery — crimson assembly block with pale flanking ranges and gilded rooftop sanctuary.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Approximate plan and orientation informed by the mapped outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/palpung-monastery-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The mother monastery of the Karma Kagyu school in Kham, founded in 1727, where Karmapas were enthroned and the Rime ecumenical movement took root - now sustained by 800 monks in Tibet and a thriving exile community in India."
    },
    {
      "url": "https://www.openstreetmap.org/way/512416939",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Building control, projected east/south limits -57, -81, 16, 5 m from story point. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ],
  "wikidata": "Q2068342"
};

export const surfaces = {
  "wall": {
    "slot": "wall",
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
  "roof": {
    "slot": "roof",
    "graph": "metal_painted",
    "roughness": 0.49,
    "metallic": 0.36
  },
  "trim": {
    "slot": "trim",
    "graph": "stone_limestone",
    "roughness": 0.83,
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
    "graph": "stone_granite",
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
  const shade=rgb('363434'),light=rgb('ebd9b4'),gold=rgb('e3ad45'),stone=rgb('baa487'),glass=rgb('3c5362'),slate=rgb('464e59'),tile=rgb('ad573c'),wood=rgb('5d392a'),ivory=rgb('eee4d2');
  const n=[6,10,16,24][d];
  function column(x,z,y,h,r,c=stone){
    cyl('wall',x,z,y,h,r,c,n,r*.86);
    if(d){
      cyl('trim',x,z,y,y+r*.56,r*1.22,c,n);
      cyl('trim',x,z,h-r*.76,h+.15*r,r*1.31,c,n);
    }
  }
  function cap(x,z,y,r,h,c){
    lathe(out,'roof',[x,z],[[y,r,r],[y+.5*h,r*.88,r*.88],[y+.82*h,r*.59,r*.59],[y+h,.07,.07]],n,c,{capBottom:true});
  }
  function windowBay(F,u,y,w,h,arched=true,c=light){
    if(arched)arch(F,u,y,w,h,glass);
    else band('window',F,u,w,y,y+h,glass);
    if(d>=2){
      band('trim',F,u,w+.11,y-.15,y+.03,c,.23);
      band('trim',F,u,.055,y,y+h-.11,c,.19);
      if(d===3)band('trim',F,u,w+.02,y+h*.45,y+h*.45+.086,c,.21);
    }
  }
  const radial=(x,z,r,a)=>facade([x+r*Math.sin(a),z+r*Math.cos(a)],[Math.cos(a),-Math.sin(a)]);

  const w=40,b=20.5,H=24,m=1,bays=13,color=rgb("a23a27");
  box('wall',0,0,w,b,0,H*.64,ivory);
  box('wall',0,0,w*.77,b*.79,H*.63,H,color);
  for(let j=0;j<m;j++){
    const x=(2*j+1-m)*w*.218;
    box('wall',x,0,5.2,5.2,H-.12,H+4,tile);
    hip(out,'roof',x,0,H+4,3.45,6.46,6.46,2.7,.12,gold);
  }
  for(let i of [0,1]){
    const X=i?w*.77:w,Z=i?b*.79:b,y=i?H*.64:0,E=i?H:H*.64;
    box('trim',0,0,X+.28,Z+.28,E-1.6,E+.05,rgb('792023'));
    if(d)for(const [F,U] of walls(0,0,X,Z)){
      for(let j=0;j<bays;j++){
        const u=(j*2+1-bays)*U/bays;
        for(let k=0;k<(i?1:2);k++){
          band('door',F,u,.95,y+k*5.1+1.8,y+k*5.1+4.67,shade);
          if(d>=2){
            band('trim',F,u,.13,y+k*5.1+1.8,y+k*5.1+4.67,light,.22);
            band('trim',F,u,1.19,y+k*5.1+4.62,y+k*5.1+5.07,wood,.32);
          }
        }
      }
    }
  }


if(d){
    for(let y of [5.71,10.826,15.137])box('trim',0,0,w+.341,b+.341,y,y+.207,rgb('a27638'));
    for(let j=-6;j<=6;j++)box('trim',j*w*.145,b+.286,1.45,.194,14.549,14.891,wood);
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
