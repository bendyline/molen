import { abox, lathe, rgb, quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "virgen_de_la_paz_trujillo",
  "title": "Monumento a la Virgen de la Paz",
  "anchor": [
    -70.46196084,
    9.34835644
  ],
  "heading": 26,
  "camera": [
    0.38,
    0.3
  ],
  "description": "Trujillo’s hilltop Virgin in pale faceted concrete. A long pleated mantle rises from the stairs around a veiled face, with an open left hand and a dove above the right.",
  "estimates": [
    "Use the mapped monument, 213 m east and 33 m north of the article pin. Face toward the mapped approach steps to the southwest, estimated 26° west of south. Bed the lowest stair in summit grade.",
    "An original architectural interpretation of the statue, with approximate fold positions, proportions, lookout slots, facial planes, bird, platform and approach. No chapel, interior, lettering, figurative ornament or bell tower is modeled."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/monumento-a-la-virgen-de-la-paz-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "Height 46.72 m, width 16 m, base depth 18 m. Hollow figure with viewing points at knees, waist, hands and eyes.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=64080299",
      "license": "Wikipedia contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Monumento a la Virgen de la Paz.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/node/2522677370",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/9970/15529. Element revision not encoded in vector tiles. Named monument point (+213,−33) m relative to the story.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/245004794",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/9970/15529. Element revision not encoded in vector tiles. Vereda y escaleras marker at (+191,12) m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://sacyr.com/-/los-secretos-del-monumento-a-la-virgen-de-la-paz",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Angular drapery, upward presenting arms, dove held in the right hand and two different hand viewpoints.",
      "date": "2026-12-27"
    },
    {
      "url": "https://publ.icomos.org/publicomos/jlbSai?base=technica&file=1864.pdf&html=Bur&path=twentieth_century_historic_thematic_framework.pdf#page=170",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Dove on viewer’s left, opposite palm open.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "gown": {
    "slot": "wall",
    "graph": "concrete_plain",
    "roughness": 0.87,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "concrete_plain",
    "roughness": 0.92,
    "metallic": 0
  },
  "veil": {
    "slot": "wall",
    "graph": "stone_limestone",
    "roughness": 0.91,
    "metallic": 0
  },
  "base": {
    "slot": "foundation",
    "graph": "concrete_plain",
    "roughness": 0.94,
    "metallic": 0
  },
  "view": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.28,
    "metallic": 0.22
  }
};

// Horizontal sections [height, east, south, half width, half depth] in the
// figure frame. Use ridges for the drapery and plain profiles for the face.
function carve(out,slot,rows,n,color,fold=0){
 const bands=rows.map(([y,x,z,r,h],j)=>Array.from({length:n},(_,i)=>{
  const a=2*Math.PI*i/n, k=1+fold*(.74*Math.cos(8*a+.22*j)+.23*Math.sin(5*a-.11*j));
  return [x+r*k*Math.cos(a),y,z+h*k*Math.sin(a)];
 }));
 for(let i=0;i<n;i++){
  const k=(i+1)%n;
  for(let j=1;j<rows.length;j++){
   const A=bands[j-1],B=bands[j];
   tri(out,slot,A[i],B[i],B[k],color);tri(out,slot,A[i],B[k],A[k],color);
  }
  const base=bands[0],top=bands.at(-1),c=rows[0],u=rows.at(-1);
  tri(out,slot,[c[1],c[0],c[2]],base[i],base[k],color);
  tri(out,slot,[u[1],u[0],u[2]],top[k],top[i],color);
 }
}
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
 const robe=rgb('b4b8ba'),light=rgb('f0ede3'),veil=rgb('9da4a9'),limestone=rgb('c6cbcb'),base=rgb('aea99d'),glass=rgb('4a5151'),pale=rgb('f5f4ec');
 const b=(...a)=>block(out,...a),N=[8,16,28,44][d];
 const form=(rows,c,n=N,k=0,slot='gown')=>carve(out,slot,rows,n,c,k);
 form([[-.74,0,0,8.05,9],[.69,0,0,8.03,9],[1.15,0,0,7.83,8.76]],base,N,0,'base');
 form([[.94,0,0,7.04,7.99],[3.44,.21,-.24,7.07,7.66],[9.8,.39,-.46,6.29,6.85],[17.8,.41,-.3,5.74,5.51],[23.6,.12,-.17,4.59,4.31],[27.64,-.19,-.26,3.92,3.89],[32,-.1,-.35,4.84,4.29],[35.71,0,-.62,4.56,3.44],[37.31,0,-.42,2.45,2.35]],robe,[12,24,40,64][d],.092);
 // The broad veil falls almost to the ground. Forward cheeks frame the face.
 form([[1.02,0,-3.28,7.74,4.62],[9.32,.11,-3.46,6.84,4.26],[26.77,.04,-2.51,5.55,3.37],[35.24,0,-1.86,5.29,3.03],[41.75,0,-.34,3.83,2.84],[45.1,0,.45,3.21,3.07],[46.56,-.08,.39,1.61,1.87],[46.72,-.09,.37,.47,.58]],veil,N,.031,'veil');
 form([[35,0,.32,2.04,1.97],[38,0,.73,1.89,2.04],[39.07,0,2,1.04,1.48],[40.68,0,1.55,1.81,2.1],[43.76,0,1.13,2.36,2.32],[45.12,0,.99,1.93,1.68]],limestone);
 for(const s of [-1,1]){
  const y=s<0?26:22;
  form([[y-4.78,4.13*s,.22,1.42,2.07],[y-2.88,5.32*s,1.28,2.28,3.57],[y-.86,5.71*s,2.6,2.16,3.61],[y+.49,5.49*s,2.24,2.13,3.53],[31.83,s*4.4,-.57,2.21,2.33],[35.57,s*3.4,-.84,1.59,1.73]],robe,[6,14,23,34][d],.061);
  form([[y-.42,s*5.44,5.03,.85,1.44],[y+.46,s*5.45,6.2,1.31,2.14],[y+1.05,s*5.61,6.15,1.04,1.68]],light,[5,9,16,25][d]);
  if(d){
   form([[26.1,s*3.98,1.87,.58,.65],[34.72,s*3.37,1.98,1.63,1.44],[39.21,s*2.69,1.41,1.14,1.73],[43.87,s*2.48,1.14,.93,1.68],[45.41,s*1.68,1.64,.79,.93]],light,N,.037,'veil');
   for(let j=0;j<4;j++){
    const x=s*(4.83+.43*j);
    beam(out,'trim',[x,y+.56,6.73],[x+.075*s,y+1.24+.11*Math.cos(j),8.54-.17*Math.abs(j-1)],.43,.52,light);
   }
   beam(out,'trim',[s*4.88,y+.21,5.62],[s*4.21,y+1.43,6.81],.58,.61,light);
   beam(out,'view',[s*.47,43.46,3.411],[s*1.49,43.53,2.98],.25,.188,glass);
   beam(out,'trim',[s*.3,43.91,3.466],[s*1.63,43.86,2.84],.299,.24,robe);
   b('view',s*5.24,y-.33,5.93,1.11,.339,.68,glass);
  }
 }
 // Small white dove, wings lifted.
 form([[26.84,-5.61,6.37,.38,.5],[27.72,-5.32,6.27,.84,1.37],[28.51,-5.03,6.04,.52,.72]],pale,[5,9,16,24][d]);
 form([[28.28,-5.16,6.24,.44,.41],[29.14,-4.66,6.13,.52,.51],[29.56,-4.64,6.1,.28,.29]],pale,[5,9,16,24][d]);
 for(const s of [-1,1]){
  beam(out,'trim',[-5.61,27.57,6.19+s*.44],[-6.78,30.24,6.26+1.51*s],.47,1.01,pale);
  if(d)beam(out,'trim',[-6.61,30.01,6.18+s*1.5],[-7.46,31.59,6.23+s*1.86],.31,.63,pale);
 }
 for(let j=0;j<(d?8:3);j++){
  const step=d?8:3;
  b('base',0,-.37,11.61-j*3.44/step,5.56,.49+1.08*(j+1)/step,3.51/step,base);
 }
 if(d){
  form([[41.43,0,3.53,.49,.39],[41.67,0,3.72,.38,.58],[43.72,0,3.32,.27,.19]],limestone,8);
  b('trim',0,40.57,3.66,1.01,.169,.19,veil);
  b('view',.32,27.21,3.3,1.81,.48,.68,glass);
  b('view',1.19,17.93,4.99,1.61,.54,.83,glass);
  b('view',0,1.11,7.79,1.92,2.63,.57,glass);
  for(const s of [-1,1]){
   beam(out,'trim',[s*2.69,1.12,11.92],[s*2.69,2.27,8.24],.117,.134,light);
   for(let i=0;i<5;i++)b('trim',2.69*s,.23+i*.25,11.79-.85*i,.092,1.01,.096,light);
  }
 }
 if(d>1){
  for(let i=-3;i<=3;i++){
   const x=i*1.72;
   const p=[[1.17,x,Math.sqrt(1-(x/7.8)**2)*7.72,.72,.91],[8,x*.91,Math.sqrt(1-(x/7.96)**2)*6.51,.57,.89],[17.61,x*.74,Math.sqrt(1-(x/7.8)**2)*4.84,.62,.93],[26.54,x*.54,Math.sqrt(1-(x/8.1)**2)*3.36,.24,.41]];
   form(p,i%2?robe:limestone,d===2?7:13,.012);
  }
  for(const s of [-1,1])for(let i=0;i<(d===2?4:9);i++){
   const f=i/(d===2?4:9);
   beam(out,'trim',[-5.55-.66*f,28.16,6.19+s*.71],[-6.62-.79*f,31.13-.71*f,6.22+s*1.73],.196,.26,pale);
  }
 }
  function exteriorDetails(){
    if(d>1)for(let s of [-1,1])beam(out,'trim',[s*2.17,44.36,2.28],[s*3.93,31.47,2.74],.34,.39,veil);
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
