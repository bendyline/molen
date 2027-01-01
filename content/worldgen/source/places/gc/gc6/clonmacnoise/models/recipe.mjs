import { abox, lathe, facade, fbox, rgb, opening, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "clonmacnoise",
  "title": "Clonmacnoise",
  "anchor": [
    -7.9861629,
    53.3265929
  ],
  "heading": 0,
  "footprint": [
    80,
    105
  ],
  "description": "Monastic ruins on the Shannon with the tall flat-topped O’Rourke round tower, the smaller conical belfry of Temple Finghin, roofless churches and three ringed high crosses.",
  "estimates": [
    "The mapped core lies about 445 m northeast of the story pin. Wall breaks, tombstones, windows and the shorter tower height are illustrative. The outlying castle, visitor centre, modern cemetery and distant churches are excluded."
  ],
  "sources": [
    {
      "url": "https://qualla.com/clonmacnoise/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Monastic ruins with a cathedral, two round towers and three high crosses."
    },
    {
      "url": "https://qualla.com/clonmacnoise/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The shortened O’Rourke tower stands 19.3 m high and the smaller tower adjoins a church."
    },
    {
      "url": "https://www.openstreetmap.org/way/71996235",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "West freestanding round tower about 5.5 m across. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/71996309",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Northeastern round tower adjoins the rectangular church on 71996237. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/71996252",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Approximately 20 by 11 m cathedral ruins, with smaller remains on ways 71996299, 71996259, 71996277 and 71996234. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/node/855669927",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Cross of the Scriptures marker. South and north crosses follow nodes 855669882 and 855669843. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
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
    "graph": "slate",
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


export function build(out,d) {
  const stone=rgb('827c73'),grey=rgb('706e65'),cap=rgb('b8b09d'),dark=rgb('373932');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});

  function tower(x,z,h,r,cone) {
    const n=[10,16,22,32][d],R=r*.81;
    lathe(out,'wall',[x,z],[[0,r,r],[h-.08,R,R]],n,stone);
    if(cone)lathe(out,'roof',[x,z],[[h-.05,R+.21,R+.21],[h+3.87,.09,.09]],n,grey,{capBottom:true});
    else {
      lathe(out,'trim',[x,z],[[h-.21,R+.11,R+.11],[h,R+.11,R+.11]],n,grey,{capBottom:true});
      lathe(out,'window',[x,z],[[h-.11,R-.38,R-.38],[h+.02,R-.38,R-.38]],n,dark);
    }
    if(!d)return;
    for(let j=0;j<8;j++){
      const a=Math.PI*j/4,X=Math.cos(a),Z=Math.sin(a);
      const F=facade([x+R*X,z+R*Z],[Z,-X]);
      if(j%2===0)band('window',F,0,.28,h-3.1,h-1.6,dark,.17,-.19);
      if(j===2||j===5)band('window',F,0,.17,h*.56,h*.56+1.13,dark,r-R,-.12);
    }
    opening(out,facade([x,z+r-.05],[1,0]),0,3.12,1.02,2.05,{head:'round',glassSlot:'window',glass:dark,frame:cap,frameDepth:.23,d:.12});
  }
  tower(-31.5,14,19.3,2.84,false);
  tower(29,-47,11.9,2.17,true);
  function ruin(x,z,w,b,h,peak) {
    for(const s of [-1,1]){
      box('wall',x,z+b*s,w,.46,0,h+(s===1?-.78:.09),stone);
      box('wall',x+s*w,z,.5,b+.34,0,h+.56,grey);
      if(peak)hip(out,'wall',x+s*w,z,h+.51,b*.73,.55,b+.35,.55,.16,stone);
      if(d){
        const F=facade([x+s*(w+.5),z],[0,-s]);
        opening(out,F,0,s<0?.06:h*.38,Math.min(1.8,b*.7),h*.72,{head:'round',glassSlot:'window',glass:dark,frame:cap,frameDepth:.28,d:.14,frameWidth:d>1?.26:0});
        if(d>=2)for(let u=-w+.61;u<w-.62;u+=1.1)
          box('trim',x+u,z+s*b,.48,.49,h+(s===1?-1:0),h+(s===1?-.59:.46)+.34*Math.sin(u),grey);
      }
    }
  }
  ruin(23.5,-48.6,4.53,2.39,3.71,true);
  ruin(10.1,26.8,10,5.25,5,true);
  ruin(18,43.7,8.7,2.43,2.92,true);
  ruin(35.5,33.1,6.45,3.26,4.11,true);
  ruin(36,14.53,2.1,1.53,2.51,false);
  for(const [x,z,h] of [[-13,30,4.27],[7,48,3.6],[3,13,2.8]]) {
    box('trim',x,z,.64,.62,0,.56,grey);
    box('wall',x,z,.21,.2,.5,h,stone);
    box('wall',x,z,.97,.18,h-1.24,h-.89,cap);
    if(d){
      const P=(a,r,Z)=>[x+r*Math.cos(a),h-1.065+r*Math.sin(a),z+Z];
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6,b=a+Math.PI/6;
        for(const s of [-1,1]){
          const pts=[P(a,.46,s*.16),P(a,.69,s*.16),P(b,.69,s*.16),P(b,.46,s*.16)];
          quad4(out,'trim',...(s===1?pts:pts.reverse()),grey);
        }
        quad4(out,'trim',P(a,.69,-.16),P(b,.69,-.16),P(b,.69,.16),P(a,.69,.16),grey);
        quad4(out,'trim',P(a,.46,.16),P(b,.46,.16),P(b,.46,-.16),P(a,.46,-.16),grey);
      }
    }
  }
  if(d>=2)for(let j=0;j<7;j++)for(let k=0;k<6;k++){
    const x=-24+j*3.4+Math.sin(j+k),z=-17+k*4.1;
    box('trim',x,z,.36,.16,0,.96+.29*Math.cos(k*j),k%2===0?cap:stone);
  }


if(d>1){
    const F=facade([10.1,32.51],[1,0]);
    for(let j=-2;j<=2;j++){
      const x=10.1+2.17*j;
      lathe(out,'wall',[x,32.46],[[.16,.364,.364],[.441,.366,.366],[.537,.234,.234],[1.933,.25,.25],[2.037,.367,.367],[2.181,.383,.383]],12,cap,{capBottom:true});
      if(j!==2)for(let k=0;k<16;k++){
        let t=(k+.5)*Math.PI/16,Y=2.08+1.064*Math.sin(t);
        band('trim',F,2.17*j+1.082+1.086*Math.cos(t),.127,Y,Y+.192,cap,.231,-.267);
      }
    }
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
