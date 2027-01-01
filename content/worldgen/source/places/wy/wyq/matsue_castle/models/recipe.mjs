import { abox, rgb, facade, fbox, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "matsue_castle",
  "title": "Matsue Castle",
  "anchor": [
    133.050765,
    35.47514
  ],
  "heading": 0,
  "footprint": [
    28,
    33
  ],
  "description": "Black timber keep on a battered stone plinth with projecting southern entrance, five roof tiers, white plaster bands and an open lookout.",
  "estimates": [
    "Approximate stone plinth and five visible levels within the reported 30 m envelope. Decorative gables, tile ridges, openings and guardrail spacing are interpretive."
  ],
  "sources": [
    {
      "url": "https://qualla.com/matsue-castle/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "matsue-castle-wp reports a 30 m keep with black walls, a hidden floor and five apparent stories."
    },
    {
      "url": "https://www.openstreetmap.org/way/299654325",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "A 28 by 24 m north-aligned main block centered 19 m east and 18 m north of the story point, plus a 12 by 9 m projection to the south. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "wood_shou_sugi_ban",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "tile_ceramic",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "plaster_lime",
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
  const mesh=out;
  let faces=0;
  const stockLimit=[1000,4000,16000,64000][d];
  const emit=name=>(slot,ref,p,...rest)=>{faces+=p.length-2;return mesh[name](slot,ref,p,...rest)};
  out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')};
  const room=cost=>faces+cost<=stockLimit;
  const black=rgb('2f2b29'), tile=rgb('515e69'), crest=rgb('778591'), white=rgb('ece3da'), shade=rgb('171f22');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  hip(out,'foundation',0,0,.18,4.55,14,12,12,10,rgb('938978'),.18);
  hip(out,'foundation',0,14,.14,2.5,6,7,5.5,6.5,rgb('898374'),.14);
  box('wall',0,14,5.37,6.31,2.46,7.12,black);
  hip(out,'roof',0,15,7,2.77,6.15,6.27,.16,6.27,tile,.26);
  box('trim',0,20.36,4.93,.09,6.08,7.1,white);
  box('door',0,20.35,2.12,.08,2.6,5.97,shade);
  const spans=[[11.9,9.9,4.7,8.2],[10,8.2,8.52,12.45],[8.7,6.94,12.8,16.52],[6.09,5.16,17,21.14],[5.27,4.47,21.72,25.77]];
  for(const [level,[w,b,y,h]] of spans.entries()) {
    const last=level===4;
    box('wall',0,0,w,b,y-.28,h,black);
    box('trim',0,0,w+.047,b+.047,h-(last?2.8:1.21),h+.08,white);
    // Break each skirt into two pitches around a low outer sweep.
    hip(out,'roof',0,0,h,.64,w+1.86,b+1.86,w+.32,b+.32,tile,.24);
    hip(out,'roof',0,0,h+.64,last?2.9:1.5,w+.32,b+.32,last?4.06:w-2.85,last?.12:b-2.85,tile,.07);
    if(level===2 || last) {
      const a=last?4:5.75, top=last?29.31:21.35;
      for(const sign of [-1,1]) {
        const z=sign*(b+.62);
        hip(out,'trim',0,z,h+.38,top-h-.53,a,1.15,.13,1.15,white);
        hip(out,'roof',0,z,h+.63,top-h-.47,a+.47,1.32,.18,1.32,tile,.09);
        if(d)hip(out,'wall',0,z+sign*1.19,h+.81,top-h-1.74,a-1.31,.048,.12,.048,black);
      }
    }
    if(!d)continue;
    for(const [F,a] of walls(0,0,w,b)){
      const n=Math.max(3,Math.floor(a/1.53));
      for(let j=0;j<n;j++){
        const u=(j+.5)*2*a/n-a, width=last?a/n-.18:.58;
        fbox(out,'window',F,u-width,u+width,h-(last?2.68:2),h-.43,-.07,.105,shade,{bottom:true});
        if(d>=2)for(let k=-2;k<=2;k++)
          fbox(out,'wall',F,u+k*width*.415-.044,u+k*width*.415+.044,h-(last?2.7:2.04),h-.4,.08,.19,black,{bottom:true});
      }
      fbox(out,'trim',F,-a-1.86,a+1.86,h-.25,h-.13,1.75,1.91,white,{bottom:true});
      if(last) {
        fbox(out,'wall',F,-a-.67,a+.67,y+.39,y+.77,-.1,.95,black,{bottom:true});
        fbox(out,'wall',F,-a-.74,a+.74,y+1.52,y+1.64,.7,.89,black,{bottom:true});
        for(let i=-6;i<=6;i++)fbox(out,'wall',F,a*i/6-.07,a*i/6+.07,y+.72,y+1.58,.69,.85,black,{bottom:true});
      }
      if(d>=2)for(let i=-a;i<a;i+=.76)
        fbox(out,'wall',F,i,i+.14,h-.5,h-.21,-.06,1.68,black,{bottom:true});
      if(d===3)for(let i=-a+1;i<a;i+=.38)
        fbox(out,'wall',F,i,i+.05,y+.35,h-1.21,-.04,.04,rgb('514038'),{bottom:true});
    }
  }
  box('roof',0,0,4.37,.23,29.22,29.62,crest);
  for(const s of [-1,1]) box('roof',4.21*s,0,.16,.21,29.18,30,tile);
  if(d)for(let i=0;i<14;i++)
    box('foundation',0,21.15+i*.33,2.88,.24,0,2.65-i*.188,rgb('a99d87'));
  function exteriorDetails(){
  if(d&&room(52)){
   hip(out,'wall',0,5.45,21.04,3.41,3.66,1.64,.08,1.22,white);
   hip(out,'roof',0,5.39,21.15,3.69,4.02,1.55,.16,1.55,tile);
   box('trim',0,7.09,.084,.086,21.12,24.21,black);
 }
  }
  exteriorDetails();

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
