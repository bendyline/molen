import { abox, lathe, rgb, quad4, tri, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "aggersborg_ring_fortress",
  "title": "Aggersborg",
  "anchor": [
    9.25488778,
    56.99543757
  ],
  "heading": -6.9,
  "camera": [
    0.51,
    1.04
  ],
  "description": "Grass-covered Aggersborg ring bank with four breaks, a cross of worn paths, timber steps and a small stone at the crossing.",
  "estimates": [
    "Center between the two mapped side stair paths. Their axis runs 6.9° north of east through the stone. Fit the north gate to the third stair at approximately (−16,−106) m relative to the story.",
    "Model the contemporary grass bank at an estimated 2.7 m instead of reconstructing the original 4 m wall or the vanished buildings. Gate widths, treads, path surfacing and stone detail are illustrative. A level local pasture datum simplifies the underlying slope."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/aggersborg-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "240 m inner diameter and cruciform road layout. The original longhouses no longer stand.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=4204730",
      "license": "Wikipedia contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Aggersborg.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/77767709",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/17226/10039. Element revision not encoded in vector tiles. Aggersborg Vikingeborg point near article coordinate.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/1057585018",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/17226/10039. Element revision not encoded in vector tiles. Steps at (−125,34), (123,4) and (−16,−106) m east and south from the story coordinate.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/node/9717780354",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/17226/10039. Element revision not encoded in vector tiles. Stone at (−2,19) m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://aggersborg.com/en/the-ring-fortress/",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "9 m rampart width and four gates in the historic wall.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.opdagdanmark.dk/en/place/aggersborg/",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Current green earthworks and crossing of the historic street axes.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "grass": {
    "slot": "foundation",
    "graph": "earth_rammed",
    "roughness": 0.99,
    "metallic": 0
  },
  "path": {
    "slot": "foundation",
    "graph": "gravel",
    "roughness": 0.98,
    "metallic": 0
  },
  "steps": {
    "slot": "trim",
    "graph": "wood_plain",
    "roughness": 0.92,
    "metallic": 0
  },
  "stone": {
    "slot": "wall",
    "graph": "stone_ashlar",
    "roughness": 0.95,
    "metallic": 0
  }
};

// Closed sections through a curved earth bank. The cross section goes up the
// inward face and down the outward side, then underneath to return.
function bank(out,start,end,steps,profile,point,colors){
 const ring=i=>profile.map(([r,y])=>point(start+(end-start)*i/steps,r,y));
 for(let i=0;i<steps;i++){
  const a=ring(i),b=ring(i+1);
  for(let j=0;j<a.length;j++){
   const k=(j+1)%a.length,c=colors[Math.min(j,colors.length-1)];
   tri(out,'grass',a[j],b[j],b[k],c);
   tri(out,'grass',a[j],b[k],a[k],c);
  }
  if(i===0)fan(out,'grass',a,colors[0]);
  if(i===steps-1)fan(out,'grass',b.reverse(),colors[0]);
 }
}
// Closed rectangular section with its long axis along the line from A to B.
function beam(out,slot,A,B,w,h,c){
 const [dx,dy,dz]=B.map((v,i)=>v-A[i]), length=Math.hypot(dx,dy,dz),t=Math.atan2(dz,dx);
 const a=[-Math.sin(t),0,Math.cos(t)],b=[dy*Math.cos(t)/length,-Math.hypot(dx,dz)/length,dy*Math.sin(t)/length];
 const loop=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>p.map((v,i)=>v+.5*(s*w*a[i]+t*h*b[i])));
 const L=loop(A),R=loop(B);
 for(let i=0;i<4;i++){const j=(i+1)%4;quad4(out,slot,L[i],L[j],R[j],R[i],c)}
 quad4(out,slot,...L.reverse(),c);quad4(out,slot,...R,c);
}

export function build(out,d){
 const field=rgb('8d985c'),turf=rgb('818b4d'),top=rgb('a2a65e'),shade=rgb('687c43'),track=rgb('b6aa7a'),earth=rgb('817956'),oak=rgb('83694e');
 const N=[9,21,47,92][d],stages=[5,8,13,23][d];
 const p=(a,r,y)=>[r*Math.cos(a),y,r*Math.sin(a)];
 lathe(out,'grass',[0,0],[[-1.6,122,122],[-.21,121,121],[.09,119.9,119.9]],4*N,field,{capBottom:true});
 for(let q=0;q<4;q++){
  const a=q*Math.PI/2;
  const gap=.024;
  const profile=Array.from({length:stages+1},(_,i)=>{
   const f=i/stages;
   return [120+9*f,2.56*Math.sin(Math.PI*f)**.89-.11];
  }).concat([[129,-1.7],[120,-1.7]]);
  const colors=profile.map((_,i)=>i<stages*.35?turf:i<stages*.62?top:shade);
  const bankPoint=(t,r,y)=>p(t,r,y<0?y:y*(1+.03*Math.cos(7*t)+.027*Math.sin(15*t)+.023*Math.cos(19*t)));
  bank(out,a+gap,a+Math.PI/2-gap,N,profile,bankPoint,colors);
  if(d){
   beam(out,'path',p(a,2.01,.051),p(a,132,.051),4,.24,track);
   for(const side of [-1,1]){
    const u=a+.031*side;
    beam(out,'steps',p(u,120,.07),p(u,123.8,2.69),1.63,.23,earth);
    const count=[0,5,11,15][d];
    for(let i=0;i<count;i++){
     const f=(i+.5)/count;
     beam(out,'steps',p(u,120+3.95*i/count,.28+f*2.55),p(u,120+3.95*(i+1)/count,.28+f*2.55),1.68,.17,oak);
    }
    if(d>1){
     for(const r of [120,121.8,123.6]){
      const t=u+.0061*side,y=(r-120)*.68;
      beam(out,'steps',p(t,r,y-.03),p(t,r,y+1.31),.13,.13,oak);
     }
     beam(out,'steps',p(u+.0061*side,119.9,1.28),p(u+.0061*side,123.8,3.86),.111,.122,oak);
    }
   }
   if(d>1)for(const side of [-1,1]){
    const offset=side*1.84;
    const t=r=>[r*Math.cos(a)-offset*Math.sin(a),.167,r*Math.sin(a)+offset*Math.cos(a)];
    beam(out,'path',t(4),t(118),.19,.032,earth);
   }
  }else beam(out,'path',p(a,2.01,.035),p(a,132,.035),4,.24,track);
 }
 abox(out,'path',[-2.025,-.13,-2.025],[2.025,.18,2.025],track);
 lathe(out,'stone',[-.87,0],[[.11,.91,.68],[1.13,.78,.62],[1.67,.36,.42]],[5,8,11,16][d],rgb('8c8876'),{capBottom:true});
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
