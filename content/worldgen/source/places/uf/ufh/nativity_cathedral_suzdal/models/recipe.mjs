import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "nativity_cathedral_suzdal",
  "title": "Cathedral of the Nativity of the Theotokos, Suzdal",
  "anchor": [
    40.4428735,
    56.4167119
  ],
  "heading": -33,
  "footprint": [
    38,
    34
  ],
  "description": "White cathedral of Suzdal with triple apses and five blue, gold-dotted onion cupolas above cylindrical drums.",
  "estimates": [
    "The upper curves and cross heights above the mapped drums are proportional estimates. Stars rendered as gold bosses. Lower carving and arches simplified."
  ],
  "sources": [
    {
      "url": "https://qualla.com/cathedral-of-the-nativity-of-the-theotokos-suzdal/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "White tufa and limestone, upper brickwork and blue domes with gold stars."
    },
    {
      "url": "https://www.openstreetmap.org/way/99645864",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Main east axis 33 degrees north of east, three rounded apses and three entrance projections. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/249507173",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Main roof datum about 14 m. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/249507152",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Center drum about 9.6 m diameter rising to 20 m. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/249507154",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Corner drums about 5 m diameter, also reaching 20 m. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_limestone",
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

  const frame=rgb('f3efdf'),white=rgb('e3dfd3'),slate=rgb('596472'),blue=rgb('1e5583'),gold=rgb('f6c549'),glass=rgb('424855');
  const n=[6,10,20,32][d];
  box('wall',-1.35,0,13.44,10.72,0,14,white);
  hip(out,'roof',-1.35,0,13.82,1.91,13.67,10.97,3.17,.18,slate);
  for(const [x,z,r] of [[1.08,0,4.78],[-5.4,-7.32,2.57],[-5.4,7.32,2.57],[6.97,-7.32,2.57],[6.97,7.32,2.57]]){
    cyl('wall',x,z,13.82,20,r,frame,n);
    lathe(out,'roof',[x,z],[[20,r*.84],[20+r*.45,r*1.15],[20+r*.91,r*1.21],[20+r*1.26,r],[20+r*1.57,r*.57],[20+r*2,.12]].map(([y,a])=>[y,a,a]),n,blue,{capBottom:true});
    const y=20+2*r;
    box('trim',x,z,.089,.089,y-.23,y+2.31,gold);
    box('trim',x,z,.101,.85,y+1.38,y+1.57,gold);
    if(!d)continue;
    cyl('trim',x,z,19.41,20.12,r+.23,white,n);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,s=Math.sin(a),c=Math.cos(a);
      if(!j&&d)cyl('trim',x,z,19.943,20.107,.879*r,gold,n);
      const F=facade([x+s*r,z+c*r],[c,-s]);
      arch(F,0,16.11,r*.151,2.88,glass);
      if(d>=2)for(const [k,u] of [[.53,1.16],[.95,1.19],[1.31,.94]]){
        const px=x+r*u*s,pz=z+r*u*c;
        box('trim',px,pz,.109,.109,20+r*k-.167,20+r*k+.167,gold);
          box('trim',px,pz,.17,.17,20+r*k-.049,20+r*k+.049,gold);
      }
    }
  }

  for(const z of [-7.43,0,7.43]){
    const r=z?3.31:4.35,h=z?9.31:11.06;
    cyl('wall',12.73,z,0,h,r,white,n);
    cyl('roof',12.73,z,h-.13,h+1.81,r+.27,slate,n,.27);
  }
  for(const [x,z,w,b,k] of [[-16.63,0,3.25,4.31,3],[1.32,-13.03,4.86,3.61,1],[1.93,13.31,4.77,3.47,0]]){
    box('wall',x,z,w,b,0,7.81,white);
    hip(out,'roof',x,z,7.74,2.33,w+.24,b+.25,k===3?w:.1,k===3?.1:b,slate);
    if(!d)continue;
    const [P]=walls(x,z,w,b)[k];
    arch(P,0,.08,2.88,6.72,frame,'trim',.31);
    arch(P,0,.13,1.94,5.86,rgb('653826'),'door',.43);
  }
  if(d>=2)for(const [F,a]of walls(-1.35,0,13.44,10.72)){
    for(const y of [6.21,8.76,12.9])band('trim',F,0,a+.12,y,y+.27,frame,.26);
    for(let j=-2;j<=2;j++){
      const u=j*a*.38;
      sash(F,u,9.55,.49,2.67,1);
      if(j!==0)band('trim',F,u-1.14,.35,0,13.63,frame,.4);
    }
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
