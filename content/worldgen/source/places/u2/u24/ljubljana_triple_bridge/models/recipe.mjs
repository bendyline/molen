import { abox, lathe, rgb, quad4, tri, wallFace, fbox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "ljubljana_triple_bridge",
  "title": "Triple Bridge",
  "anchor": [
    14.50620492,
    46.05108212
  ],
  "heading": 0,
  "deck": [
    [
      -6,
      6.1,
      -19
    ],
    [
      0.5,
      6.1,
      -4.5
    ],
    [
      7,
      6.1,
      10
    ]
  ],
  "width": 29,
  "bridgeFeatureIds": [
    453076138,
    583645308,
    35184825164970,
    35184955734140
  ],
  "camera": [
    -0.45,
    0.76
  ],
  "description": "Ljubljana’s three diverging spans with grey stone vaults, paired stair landings, globe lamps and rows of light spindle balusters.",
  "estimates": [
    "Use the pedestrian centerline from the square to Stritarjeva ulica for the deck profile. The 29 m replacement corridor includes both footbridges. Each walk follows its own mapped angle in the east/south frame.",
    "Estimate the deck 6.1 m above river datum, with a 10.2 m central width, 3.9 m flanking walks and twin shallow arches on each alignment. The landing and stair connections to the lower quays are approximate.",
    "Rail spacing, carved profiles and lamp placement are representative. Six hundred and twenty-four spindles appear in the nearest level."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/triple-bridge-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "Two masonry arches on the old crossing, angled footbridges opening to the square, granite paving and over six hundred balusters.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=1630810",
      "license": "Wikipedia contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Triple Bridge.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/453076138",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/17704/11650. Element revision not encoded in vector tiles. Named pedestrian bridge. Local metre endpoint pairs, east then south relative to the article, are (−6,−19) to (7,10), (12,−18) to (16,5), (−16,−4) to (−1,15).",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/583645308",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/17704/11650. Element revision not encoded in vector tiles. Bridge footways and stairs near (−11,7) and (17,−7) m. Simplification merges segments.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.visitljubljana.com/en/poi/triple-bridge",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Stone balustrades and lamps on all three decks.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.ljubljana.si/assets/Uploads/Geoloski-sprehod-po-Ljubljani-ANG.pdf#page=7",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Grey Glinice limestone on center bridge, flanking concrete decks.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "stone": {
    "slot": "wall",
    "graph": "stone_limestone",
    "roughness": 0.91,
    "metallic": 0
  },
  "deck": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.9,
    "metallic": 0
  },
  "edge": {
    "slot": "trim",
    "graph": "concrete_plain",
    "roughness": 0.92,
    "metallic": 0
  },
  "iron": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.57,
    "metallic": 0.28
  },
  "lamp": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.28,
    "metallic": 0.22
  }
};

const block=(out,slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
const turn=(out,slot,x,z,rows,n,c)=>lathe(out,slot,[x,z],rows.map(([y,r,s=r])=>[y,r,s]),n,c,{capBottom:true});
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
 const stone=rgb('9b9791'),arch=rgb('cdcac4'),rail=rgb('ddd4c6'),pave=rgb('887e74'),iron=rgb('4d514b'),globe=rgb('fff1cc');
 for(const [a,b,c,e,w,outer] of [[-6,-19,7,10,5.1,0],[12,-18,16,5,1.95,-1],[-16,-4,-1,15,1.95,1]]){
  const F=wallFace([a,b],[c,e]),L=F.length,P=F.P;
  const box=(slot,x,y,z,len,h,wid,color)=>fbox(out,slot,F,x-len/2,x+len/2,y,y+h,z-wid/2,z+wid/2,color,{bottom:true});
  const post=(slot,u,v,rows,n,color)=>{const [x,,z]=P(u,0,v);turn(out,slot,x,z,rows,n,color)};
  const spring=outer?2.96:2.2, rise=5.16-spring;
  const halfPier=outer?.62:1.05;
  for(const x of [0,L/2,L]){
   box('stone',x,-2,0,2*halfPier,spring+2.18,w*2+.26,stone);
   if(x===L/2)for(let s of [-1,1]){
    const end=[[-.98,.04],[-.79,.77],[0,1.47],[.79,.77],[.98,.04]].map(([u,v])=>[x+u*halfPier,(w+v*halfPier)*s])
    if(s===-1)end.reverse()
    for(let k=0;k<(d===3?5:1);k++){
     const H=(spring+1.81)/(d===3?5:1),lo=-1.73+k*H,hi=lo+H-.016
     const ring=y=>end.map(([u,v])=>P(x+(u-x)*(k===4?1.064:1),y,v))
     const A=ring(lo),B=ring(hi),c=k%2?arch:stone
     for(let j=0;j<5;j++){let m=(j+1)%5;quad4(out,'stone',A[j],A[m],B[m],B[j],c)}
     for(let j=1;j<4;j++){tri(out,'stone',B[0],B[j],B[j+1],c);tri(out,'stone',A[0],A[j+1],A[j],c)}
    }
   }
   if(d>0)box('edge',x,spring-.29,0,2*halfPier+.38,.34,2*w+.47,arch);
  }
  // Longitudinal sections share the same intrados, including the arch soffit.
  const N=[6,11,20,32][d];
  for(const mid of [L*.25,L*.75]){
   const R=L/4-halfPier;
   for(let i=0;i<N;i++){
    const theta=k=>k*Math.PI/N,X=k=>mid-R*Math.cos(theta(k)),Y=k=>spring+rise*Math.sin(theta(k));
    const x=X(i),y=Y(i),u=X(i+1),v=Y(i+1),upper=5.71;
    const panel=(x,y,u,v,h,g,z0,z1,slot,col,left,right)=>{
     const A=P(x,y,z1),B=P(u,v,z1),C=P(u,g,z1),D=P(x,h,z1),E=P(x,y,z0),G=P(u,v,z0),H=P(u,g,z0),I=P(x,h,z0);
     for(const face of [[A,B,C,D],[G,E,I,H],[D,C,H,I],[E,G,B,A],...(left?[[E,A,D,I]]:[]),...(right?[[B,G,H,C]]:[])])quad4(out,slot,...face,col);
    };
    panel(x,y,u,v,upper,upper,-w,w,'stone',outer?arch:stone,i===0,i===N-1);
    if(d>1)for(const s of [-1,1]){
     const z=s*(w+.033),gap=d===3?Math.min(.013,(u-x)*.2):0;
     panel(x+gap,y-.02,u-gap,v-.02,y+.38,v+.38,z-.06,z+.06,'edge',i%2?rail:arch,true,true);
    }
   }
  }
  for(const x of [0,L/2,L])box('stone',x,spring,0,2*halfPier,5.73-spring,w*2,outer?arch:stone);
  box('deck',L/2,5.67,0,L+halfPier*2,.43,w*2+.16,pave);
  for(const s of [-1,1]){
   const z=s*(w-.18);
   const flight=s===outer;
   const runs=flight?[[0,L/2-1.06],[L/2+1.06,L]]:[[0,L]];
   for(const [start,stop] of runs){
    const len=stop-start;
    box('edge',(start+stop)/2,6.015,z,len,d===0?.91:.29,.42,rail);
    if(d===0)continue;
    box('edge',(start+stop)/2,6.885,z,len,.2,.47,rail);
    const count=(outer?[0,20,48,96][d]:[0,28,66,120][d])/runs.length;
    for(let i=0;i<count;i++){
     const x=start+(i+.5)*len/count;
     if(d===1)box('edge',x,6.27,z,.22,.66,.22,arch);
     else post('edge',x,z,d===2?[[6.27,.11],[6.55,.081],[6.92,.116]]:[[6.27,.108],[6.4,.112],[6.53,.064],[6.73,.098],[6.82,.075],[6.92,.117]],d===2?5:7,rail);
    }
   }
   if(d>0)for(const x of [0,L/2,L]){
    if(flight&&x===L/2)continue;
    box('edge',x,6.04,z,.61,1.2,.61,arch);
    if(x!==L/2||d>1){
     post('iron',x,z,[[7.2,.107],[8.34,.066]],d>1?10:5,iron);
     post('lamp',x,z,[[8.28,.085],[8.52,.258],[8.79,.061]],d>1?12:5,globe);
    }
   }
   if(flight){
    box('stone',L/2,5.65,z+s*1.12,2.41,.46,2.18,arch);
    for(const side of [-1,1]){
     const m=[2,7,17,24][d],length=L/2-1.09;
     for(let j=0;j<m;j++){
      const x=L/2+side*(1.07+length*(j+.5)/m),y=6.1-(j+1)*4.44/m;
      box('stone',x,y-.52-4.44/m,z+s*1.44,length/m+.008,.52+4.44/m,1.92,stone);
     }
     if(d>0)beam(out,'edge',P(L/2+side*1.08,6.44,z+s*2.31),P(L/2+side*(length+1.08),2,z+s*2.31),.25,.87,rail);
    }
   }
  }
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
