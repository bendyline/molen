import { abox, lathe, rgb, facade, fbox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "bents_old_fort",
  "title": "Bent's Old Fort National Historic Site",
  "anchor": [
    -103.4296085,
    38.0405229
  ],
  "heading": 29,
  "footprint": [
    43,
    57
  ],
  "description": "Reconstructed adobe trading post around an open placita with two round bastions, heavy timber gates, covered walkways and projecting vigas.",
  "estimates": [
    "The stories disagree about round versus faceted bastions and corner names. The curved projections and their orientation follow the mapped reconstruction. Interior ranges, gate placement, timber spacing, lookout and chimney heights are schematic. The adjacent animal enclosure is omitted."
  ],
  "sources": [
    {
      "url": "https://qualla.com/bents-old-fort/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The restored post has adobe curtains, two round bastions and cottonwood roof beams."
    },
    {
      "url": "https://qualla.com/bent-s-old-fort-national-historic-site/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Historical dimensions around 180 by 135 feet, with 15-foot curtains about four feet thick."
    },
    {
      "url": "https://www.openstreetmap.org/relation/15948513",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "The mapped enclosure lies about 255 m west and 125 m north of the story point. Its shorter axis is 29 degrees clockwise from east, with opposite projecting bastions. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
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
  "trim": {
    "slot": "trim",
    "graph": "wood_plain",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "plaster_lime",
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


export function build(out,d){
  const mesh=out;
  let faces=0;
  const stockLimit=[1000,4000,16000,64000][d];
  const emit=name=>(slot,ref,p,...rest)=>{faces+=p.length-2;return mesh[name](slot,ref,p,...rest)};
  out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')};
  const room=cost=>faces+cost<=stockLimit;
  const adobe=rgb('c6a880'),shade=rgb('94644a'),sand=rgb('e3b884'),beam=rgb('59412d'),dark=rgb('33231f');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});

  const w=20.5,b=27.43,h=4.572;
  // Slim curtains and low parapets around an unroofed placita.
  box('wall',0,b,w+.6,.61,0,h,adobe);
  for(const s of [-1,1]){
    box('wall',w*s,0,.61,b,0,h+.05,adobe);
    box('wall',11.23*s,-b,9.28,.61,0,h,adobe);
    box('wall',16.93*s,-.25,3,26.7,.01,3.68,adobe);
    box('roof',16.34*s,-.25,3.8,26.76,3.56,3.94,sand);
    box('wall',0,23.6*s,13.93,3.3,.02,3.72,adobe);
    box('roof',0,23.63*s,14,3.65,3.56,3.88,sand);
    const x=s*20.8,z=-s*27.7,n=[10,14,18,24][d];
    lathe(out,'wall',[x,z],[[0,3.86,3.86],[6.34,3.51,3.51]],n,adobe);
    lathe(out,'roof',[x,z],[[6.25,3.56,3.56],[6.58,3.56,3.56]],n,sand,{capBottom:true});
    if(d)for(let j=0;j<10;j++){
      const a=j*Math.PI/5,K=Math.cos(a),S=Math.sin(a);
      band('window',facade([x+K*3.58,z+S*3.58],[S,-K]),0,.12,4.9,5.53,dark,.09,-.19);
    }
    box('door',s*.986,-27.86,.975,.21,.03,3.82,beam);
    if(d)for(let y of [.58,2.91])box('trim',s*.97,-28.12,.92,.1,y,y+.19,shade);
  }
  box('trim',0,-27.52,2.54,.72,3.69,4.05,beam);
  box('wall',0,-27.44,2.26,.58,4.01,5.41,adobe);
  box('wall',14,-11,5.74,8.4,3.1,6.48,adobe);
  box('roof',14,-11,6.01,8.66,6.41,6.82,sand);
  box('trim',-7,-26.45,.088,.088,3.66,12.2,beam);
  for(const [x,z] of [[-17,-17],[-17,8],[17,14],[6,24],[-9,-24]])
    box('wall',x,z,.55,.58,3.5,5.73,shade);
  if(!d)return;
  for(const [F,a] of walls(0,0,w+.61,b+.61)){
    const side=F.normal[0]!==0;
    const v=side?7.19:7.74;
    const inside=facade([F.normal[0]*(w+.61-v),F.normal[1]*(b+.61-v)],F.along.map(t=>-t));
    const room=side?19.5:12.5;
    band('roof',inside,0,room,3.12,3.37,shade,2.52,-.88);
    for(let u=-room+.3;u<room;u+=3.14)band('trim',inside,u,.12,0,3.19,beam,2.25,2.02);
    for(let u=-room+1.5;u<room;u+=5.41)band('door',inside,u,.61,.05,2.48,beam,.21,-.72);
    for(let u=-a+3;u<a-2;u+=3.4) {
      if(Math.abs(u)<2.8)continue;
      band('window',F,u,.106,2.56,3.04,dark,.07,-.11);
    }
    if(d>=2)for(let u=-a+2;u<a-1;u+=1.16){
      if(Math.abs(u)<2.8)continue;
      band('trim',F,u,.108,3.5,3.76,beam,.41,-.11);
      if(d===3)band('trim',F,u,.08,3.55,3.73,shade,.47,.36);
    }
  }
  function exteriorDetails(){
  if(!d)return;
 if(room(216))for(let i=0;i<18;i++)box('trim',-10,14.38+i*.326,.87,.19,i*.212-.073,.208+i*.212,beam);
 if(d>1)for(let i=-12;i<=12&&room(24);i++){
   box('trim',i,20.03,.099,.38,3.26,3.51,beam);
   box('trim',i,27.92,.103,.42,3.38,3.64,beam);
 }
  }
  exteriorDetails();

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
