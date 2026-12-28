import { abox, lathe, rgb, facade, fbox, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "borgund_stave_church",
  "title": "Borgund Stave Church",
  "anchor": [
    7.812295,
    61.047201
  ],
  "heading": -9,
  "footprint": [
    16,
    10.3
  ],
  "description": "Tarred timber nave rising from a wraparound gallery with an eastern apse, crossed ridge ornaments, carved dragon silhouettes and a tiered central roof turret.",
  "estimates": [
    "The OSM outline sets scale and eastward axis. Roof pitches, relative heights, dragon profiles, arcade spacing and stave accents are stylized. The separate bell tower to the south is excluded."
  ],
  "sources": [
    {
      "url": "https://qualla.com/borgund-stave-church/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "borgund-stave-church-wp describes the stone sill, vertical planks, tar weatherproofing and steep roof."
    },
    {
      "url": "https://www.openstreetmap.org/way/557505485",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Church footprint spans about 16 by 10 m, with a tapered east end and west porch. Center lies about 3 m east and 4 m south of the story point. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "wood_vertical",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "wood_painted_shingle",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "wood_plain",
    "roughness": 0.83,
    "metallic": 0
  },
  "foundation": {
    "slot": "foundation",
    "graph": "stone_granite",
    "roughness": 0.83,
    "metallic": 0
  },
  "door": {
    "slot": "door",
    "graph": "wood_plain",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_punched",
    "roughness": 0.26,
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


export function build(out,d) {
  const post=rgb('855030'), timber=rgb('62402c'), tar=rgb('322725'), shingle=rgb('47312a'), dark=rgb('211d1a');
  const box=(slot,x,z,w,b,y,h,c)=>abox(out,slot,[x-w,y,z-b],[x+w,h,z+b],c);
  function ridge(x,w,y,dragon){
    box('trim',x,0,w,.125,y-.15,y+.13,post);
    for(const s of [-1,1]){
      const u=x+s*w;
      if(dragon) {
        for(let i=0;i<4;i++)
          box('trim',u+s*.115*i,0,.104,.102,y+i*.195-.125,y+i*.195+.14,post);
        box('trim',u+s*.49,0,.24,.116,y+.5,y+.68,timber);
        if(d) {
          box('trim',u+s*.26,0,.061,.072,y+.64,y+.92,post);
          box('trim',u+s*.61,0,.14,.076,y+.33,y+.43,post);
        }
      } else {
        box('trim',u,0,.06,.065,y,y+.8,post);
        box('trim',u,0,.064,.3,y+.43,y+.56,post);
      }
      if(d>=2) for(let j=1;j<w*5;j++)box('trim',x+s*j/5,0,.052,.065,y+.075,y+.245,timber);
    }
  }
  function tier(x,w,b,y,h,a,c,finish) {
    hip(out,'roof',x,0,y,h,w,b,a,c,finish);
    if(!d)return;
    for(const [F,k] of walls(x,0,w,b)) fbox(out,'trim',F,-k,k,y-.17,y-.035,-.07,.035,post,{bottom:true});
    if(d===3) for(let i=.26;i<h-.13;i+=.24){
      const f=i/h;
      hip(out,'roof',x,0,y+i,.07,w+(a-w)*f+.047,b+(c-b)*f+.047,w+(a-w)*f-.08,b+(c-b)*f-.08,tar,.04);
    }
  }
  box('foundation',-2.5,0,5.07,4.97,0,.45,rgb('807468'));
  box('wall',-2.5,0,5,4.9,.39,2.8,timber);
  box('wall',-2.5,0,3.79,3.64,1,5.4,timber);
  box('wall',-2.5,0,2.6,2.38,4,8.7,timber);
  box('wall',4.04,0,1.92,3.2,0,3.05,timber);
  box('wall',3.86,0,1.73,2.06,2.6,5.3,timber);
  tier(-2.5,5.39,5.22,2.52,1.98,3.57,3.44,tar);
  tier(-2.5,4.17,4.07,5.15,2.25,2.51,2.29,shingle);
  tier(-2.5,3.12,2.89,8.4,3.63,3.12,.07,tar);
  ridge(-2.5,3.33,12.04,true);
  tier(3.91,2.45,3.56,2.7,1.88,1.62,1.94,tar);
  tier(3.8,2.31,2.56,5.13,3.62,2.31,.08,shingle);
  ridge(3.8,2.45,8.78,true);
  lathe(out,'wall',[5.5,0],[[0,2.54,2.54],[3.05,2.54,2.54]],12,timber);
  lathe(out,'roof',[5.5,0],[[2.91,2.82,2.82],[6.56,.22,.22]],12,tar,{capBottom:true});
  box('wall',-2.5,0,1.15,1.14,10,13.17,timber);
  tier(-2.5,1.52,1.48,13.06,1.52,.82,.74,shingle);
  box('wall',-2.5,0,.88,.8,14.17,15.23,timber);
  tier(-2.5,1.18,1.15,15.2,1.78,1.18,.06,tar);
  ridge(-2.5,1.22,17,false);
  if(!d)return;
  for(const [F,w] of walls(-2.5,0,5,4.9)) {
    const west=F.normal[0]===-1, entrance=west||F.normal[1]===1;
    fbox(out,'trim',F,-w,w,.51,.72,-.06,.14,post,{bottom:true});
    for(let i=-5;i<=5;i++){
      const u=i*w/5;
      if(i===0&&entrance){
        fbox(out,'door',F,-.56,.56,.3,2.31,-.1,.18,dark,{bottom:true});
        fbox(out,'trim',F,-.77,.77,2.21,2.41,-.1,.3,post,{bottom:true});
        continue;
      }
      fbox(out,'trim',F,u-.09,u+.09,.46,2.5,-.09,.15,post,{bottom:true});
      if(i<5)fbox(out,'window',F,u+.07,u+w/5-.07,1.41,2.36,-.05,.055,dark,{bottom:true});
      if(d>=2 && i<5)for(const j of [1,2,3])fbox(out,'trim',F,u+.22*j,u+.22*j+.054,.66,1.4,-.04,.065,tar,{bottom:true});
    }
  }
  for(const [F,w] of walls(-2.5,0,2.6,2.38))for(let i=-2;i<=2;i++){
    const u=i*w/2.6;
    fbox(out,'window',F,u-.17,u+.17,7.76,8.1,-.09,.085,dark,{bottom:true});
    if(d>=2)fbox(out,'trim',F,u+.35,u+.49,7.18,8.33,-.04,.12,post,{bottom:true});
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
