import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "siak_sri_indrapura_palace",
  "title": "Siak Sri Indrapura Palace",
  "anchor": [
    102.049012,
    0.794819
  ],
  "heading": 44,
  "footprint": [
    40,
    40
  ],
  "description": "Two-storey Malay palace at Siak with staggered cream parapets, pointed archways, six eagle finials and a projecting southwest entry pavilion.",
  "estimates": [
    "The narrow southwest arm is interpreted as the principal approach. Parapet silhouettes, finials and dragon bands are stylized. Height inferred from storey count."
  ],
  "sources": [
    {
      "url": "https://qualla.com/siak-sri-indrapura-palace/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Moorish arches on a two-storey Malay structure, dragon ornamented pillars and six eagle sculptures."
    },
    {
      "url": "https://www.openstreetmap.org/way/467354053",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Cruciform footprint across about 40 m, including a narrower 8 m southwest arm and a 16 m northeast wing. Axis rotated 44 degrees clockwise. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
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


export function build(out,d){
  const mesh=out;
  let faces=0;
  const stockLimit=[1000,4000,16000,64000][d];
  const emit=name=>(slot,ref,p,...rest)=>{faces+=p.length-2;return mesh[name](slot,ref,p,...rest)};
  out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')};
  const room=cost=>faces+cost<=stockLimit;
  const gold=rgb('e0b061'),frame=rgb('f6d48b'),glass=rgb('384541'),roof=rgb('635954'),ochre=rgb('ba8449'),door=rgb('623c28');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
  const cyl=(slot,x,z,y,h,r,c,n=10,R=r)=>lathe(out,slot,[x,z],[[y,r,r],[h,R,R]],n,c,{capBottom:true});
  // Solid relief aperture. Both caps and each jamb are wound for one-sided rendering.
  function arch(F,u,y,w,h,c,slot='window',offset=.13,rise=Math.min(w,h*.45)){
    const loop=[[u-w,y],[u+w,y]],n=[4,4,6,10][d];
    for(let j=0;j<=n;j++){
      const a=j*Math.PI/n;
      loop.push([u+Math.cos(a)*w,y+h-rise+rise*(1-Math.abs(Math.cos(a))**1.42)]);
    }
    const ring=z=>loop.map(([x,b])=>F.P(x,b,z)),a=ring(offset),b=ring(-.12);
    fan(out,slot,a,c);
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      quad4(out,slot,a[i],b[i],b[j],a[j],c);
    }
    fan(out,slot,b.reverse(),c);
  }

  for(const [x,z,w,b,h,mask] of [[0,0,19.67,9.05,11.42,[0,1,2,3]],[0,-14.12,8.04,5.92,10.49,[1,2,3]],[0,14.17,4.24,5.83,11.88,[0,2,3]]]){
    box('foundation',x,z,w+.17,b+.17,0,.94,ochre);
    box('wall',x,z,w,b,.86,h,gold);
    for(const y of [5.49,h-.76])box('trim',x,z,w+.28,b+.28,y,y+.43,frame);
    hip(out,'roof',x,z,h-.31,1.85,w-.42,b-.37,Math.max(.11,w-5),.1,roof);
    for(const k of mask){
      const [F,a]=walls(x,z,w,b)[k];
      const n=a>12?11:a>7?5:3;
      if(!d)continue;
      for(let j=0;j<n;j++){
        const u=a*((j+.5)*2/n-1),m=a/n*.63;
        if(!z&&((!k&&Math.abs(u)<4.51)||(k===1&&Math.abs(u)<8.02)))continue;
        for(const y of [.92,6.15]){
          const entry=z>0&&!k&&y<2;
          if(d>=2)arch(F,u,y-.13,m+.19,4.35,frame,'trim',.19,1.42);
          arch(F,u,entry?.1:y,m,entry?4.95:4.11,entry?door:glass,entry?'door':'window',.27,1.34);
          if(d>=2){
            band('trim',F,u,.064,y,y+3.58,frame,.36);
            band('trim',F,u,m+.13,y-.19,y+.08,ochre,.38);
          }
        }
        if(d>=2)band('trim',F,u,m*.65,h-.11,h+.64,frame,.24,-.32);
      }
    }
  }

  for(const s of [-1,1]){
    for(const [a,z,h] of [[19.13,-8.64,11.42],[19.13,8.64,11.42],[3.92,19.76,11.88]]){
      const x=s*a;
      box('trim',x,z,.64,.62,0,h+1.07,frame);
      box('wall',x,z,.82,.8,h+.96,h+1.58,gold);
      cyl('trim',x,z,h+1.47,h+3.74,.74,frame,6,.19);
      cyl('door',x,z,h+3.68,h+4.63,.34,roof,6,.19);
      if(d){
        for(const i of [-1,1]){
          box('door',x+i*.47,z,.48,.17,h+4.04,h+4.26,roof);
          box('door',x+i*.89,z,.12,.19,h+4.11,h+4.64,roof);
        }
      }
      if(d>=2&&z>15)for(let j=0;j<12;j++){
        const a=j*Math.PI/3;
        cyl('trim',x+.68*Math.cos(a),z+.68*Math.sin(a),j*.76+1,j*.76+1.92,.29,ochre,6);
      }
    }
    if(d>=2)for(let j=0;j<5;j++)box('trim',s*3.92,19.72,.68,.66,12.35+j*.31,12.59+j*.31,frame);
  }
  function exteriorDetails(){
  if(d)for(let s of [-1,1])for(let [x,z,h] of [[19.13,-8.64,11.42],[19.13,8.64,11.42],[3.92,19.76,11.88]])if(room(48)){
   box('wall',s*x,z,.63,.64,.01,h+.22,gold);
   box('trim',s*x,z,.76,.77,h-.62,h-.36,frame);
   box('trim',s*x,z,.87,.88,h-.33,h+.05,frame);
   box('trim',s*x,z,.79,.78,h+.07,h+.48,frame);
 }
  }
  exteriorDetails();

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
