import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { lathe, rgb, facade, fbox, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "broughty_castle",
  "title": "Broughty Castle",
  "anchor": [
    -2.869987,
    56.46284
  ],
  "heading": 0,
  "footprint": [
    56,
    70
  ],
  "description": "Promontory defenses enclosing a tower house with high parapets, a stair turret and observation room. Low shore batteries flank the courtyard.",
  "estimates": [
    "Building heights, windows, lookout, turret details and gun positions are illustrative. The courtyard follows a simplified shore perimeter."
  ],
  "sources": [
    {
      "url": "https://qualla.com/broughty-castle/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "broughty-castle-wp describes the tower house and later defensive gun positions, wings and southeastern caponier."
    },
    {
      "url": "https://www.openstreetmap.org/way/364820563",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Oblique footprint of the tower house on the west side of the enclosure. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/364820564",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Fort enclosure bounds, waterfront parapet alignment and projecting bastions. Southern and inner battery outlines from ways 364820565 and 364820566. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_sandstone",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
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
  "foundation": {
    "slot": "foundation",
    "graph": "stone_granite",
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
    "graph": "wood_plain",
    "roughness": 0.83,
    "metallic": 0
  }
};


export function build(out,d) {
  const mesh=out;
  let faces=0;
  const stockLimit=[1000,4000,16000,64000][d];
  const emit=name=>(slot,ref,p,...rest)=>{faces+=p.length-2;return mesh[name](slot,ref,p,...rest)};
  out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')};
  const room=cost=>faces+cost<=stockLimit;
  const wall=rgb('c28e60'), stone=rgb('897a66'), buff=rgb('e1bc84'), glass=rgb('344249'), lead=rgb('485361');
  const keep=facade([-16,-8],[.956,-.294]);
  const block=(slot,F,a,b,u,v,y,h,c)=>fbox(out,slot,F,a,b,y,h,u,v,c,{bottom:true});
  block('foundation',keep,-9.65,9.65,-8.08,8.08,0,2.21,stone);
  block('wall',keep,-9.25,9.25,-7.67,7.67,1.93,18.6,wall);
  block('trim',keep,-9.64,9.64,-8,8,16.75,17.38,buff);
  block('roof',keep,-9.02,9.02,-7.48,7.48,18.37,18.72,lead);
  // Observation room and corner stair head.
  block('wall',keep,-5.4,5.1,-5.5,3.75,18.46,20.89,stone);
  block('window',keep,-5.48,5.18,-5.58,3.83,20.62,22.45,glass);
  block('roof',keep,-5.83,5.53,-5.87,4.17,22.35,22.83,lead);
  const n=8+4*d;
  for(const [u,v,tall] of [[-8.75,7.18,true],[8.8,-7.2,false],[-8.75,-7.2,false]]) {
    const [x,,z]=keep.P(u,0,v);
    const h=tall?23.36:19.88, r=tall?2.12:1.43;
    lathe(out,'wall',[x,z],[[tall?0:13,.78,.78],[tall?3:16,r,r],[h,r,r]],n,wall);
    lathe(out,'trim',[x,z],[[h-.72,r+.16,r+.16],[h-.31,r+.16,r+.16]],n,buff,{capBottom:true});
    lathe(out,'roof',[x,z],[[h-.08,r+.25,r+.25],[h+(tall?4.6:2.74),0,0]],n,lead,{capBottom:true});
    if(d>=2)for(let j=0;j<6;j++){
      const a=Math.cos(Math.PI*j/3),b=Math.sin(Math.PI*j/3);
      const F=facade([x+a*r,z+b*r],[b,-a]);
      block('window',F,-.18,.18,-.19,.06,h-2.85,h-1.38,glass);
    }
  }
  const shore=[[-24,2],[-18,15],[-27,29],[-15,34],[20,18],[26,11],[23,9],[23,-27],[19,-34],[10,-29]];
  for(let i=1;i<shore.length;i++) {
    const F=wallFace(shore[i-1],shore[i]), L=F.length;
    const h=i===7?5.8:4.75;
    block('foundation',F,-.6,L+.6,-.4,2.25,0,h,stone);
    block('trim',F,-.5,L+.5,-.58,2.41,h-.33,h+.16,buff);
    if(d)for(let u=1.6;u<L-1;u+=3.7)block('window',F,u-.31,u+.31,-.5,-.21,h-1.84,h-.92,glass);
  }
  for(const [x,z,r] of [[-12,22,5.2],[4,12,4.7],[12,-25,3.7]]) {
    lathe(out,'wall',[x,z],[[0,r,r],[5,r,r]],n,wall);
    lathe(out,'trim',[x,z],[[4.87,r+.21,r+.21],[5.46,r+.21,r+.21]],n,buff,{capBottom:true});
    if(d)lathe(out,'roof',[x,z],[[5.4,r-.94,r-.94],[5.54,r-.94,r-.94]],n,lead);
  }
  block('wall',keep,6,21,-5.71,5.63,.2,8.24,stone);
  block('roof',keep,5.8,21.3,-6,5.92,8,8.73,lead);
  if(!d)return;
  const corners=[[-9.25,7.67],[9.25,7.67],[9.25,-7.67],[-9.25,-7.67]].map(([u,v])=>{
    const [x,,z]=keep.P(u,0,v);return [x,z];
  });
  for(let k=0;k<4;k++) {
    const F=wallFace(corners[k],corners[(k+1)%4]), L=F.length;
    for(let j=0;j<8;j++){
      const u=L*(j+.5)/8;
      block('wall',F,u-.71,u+.71,-.74,.08,18.54,19.62,wall);
      if(d>=2)block('trim',F,u-.42,u+.42,-.22,.4,16.24,16.83,buff);
    }
    for(const h of [3.54,8.21,12.78])for(let j=0;j<4;j++) {
      const u=L*(j+.5)/4;
      block('window',F,u-.62,u+.62,-.11,.09,h,h+2.25,glass);
      if(d>=2) {
        block('trim',F,u-.81,u+.81,-.14,.32,h-.19,h,buff);
        block('trim',F,u-.81,u+.81,-.12,.24,h+2.25,h+2.51,buff);
        block('trim',F,u-.06,u+.06,.07,.17,h,h+2.25,buff);
        block('trim',F,u-.64,u+.64,.06,.2,h+1.23,h+1.37,buff);
      }
    }
  }
  block('door',keep,-1.5,1.5,7.56,8.23,.1,3.63,rgb('503d31'));
  for(let u=-5;u<5;u+=1.22)block('trim',keep,u,u+.12,-5.67,3.96,20.62,22.46,buff);
  if(d===3)for(let j=0;j<13;j++)for(let i=0;i<4;i++) {
    const F=wallFace(corners[i],corners[(i+1)%4]);
    block('trim',F,.09,.88,-.08,.17,2.26+j*1.1,2.97+j*1.1,buff);
  }
  function exteriorDetails(){
  if(!d)return;
 const [x,,z]=keep.P(-8.75,0,7.18);
 if(room(32))lathe(out,'trim',[x,z],[[27.37,.083,.083],[31.32,.061,.061]],7,lead,{capBottom:true});
 for(let i=-7;i<=7&&room(24);i++){
   block('trim',keep,i*1.1-.22,i*1.1+.22,7.61,7.93,15.53,16.87,buff);
   block('trim',keep,i*1.1-.29,i*1.1+.29,7.57,8.08,16.23,16.77,buff);
 }
  }
  exteriorDetails();

}

export const skyline = outward((out)=>build(out,0),{maxTriangles:1000});
export const district = outward((out)=>build(out,1),{maxTriangles:4000});
export const street = outward((out)=>build(out,2),{maxTriangles:16000});
export const closeup = outward((out)=>build(out,3),{maxTriangles:64000});
export const buildMaster = closeup;
