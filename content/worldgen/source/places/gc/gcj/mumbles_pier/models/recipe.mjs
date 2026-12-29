import { abox, lathe, rgb, quad4, tri, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "mumbles_pier",
  "title": "Mumbles Pier",
  "anchor": [
    -3.97527944,
    51.56939457
  ],
  "heading": -27.8,
  "elevation": 0,
  "footprint": [
    228,
    165
  ],
  "buildingCutout": {
    "outline": [
      [
        -2,
        -76
      ],
      [
        27,
        -76
      ],
      [
        27,
        -14
      ],
      [
        119,
        -14
      ],
      [
        119,
        12
      ],
      [
        -120,
        12
      ],
      [
        -120,
        -8
      ],
      [
        -2,
        -8
      ]
    ],
    "minimumCoverage": 0.58,
    "basis": "Replace only the two pier boathouses and substantially overlapping decking."
  },
  "camera": [
    0.43,
    0.42
  ],
  "description": "The Swansea Bay pier with a long timber walk on open cross-braced trestles, a widened head, a curved-roof lifeboat station and its older off-axis boathouse.",
  "estimates": [
    "Use mapped pier geometry over the story pin west of the actual pier. The pier runs northeast at 27.8° north of east. Model roughly 232 m from the mapped shore edge to the pier head. The historical length includes additional frontage.",
    "Estimate the deck 7.8 m above mean sea level. Post spacing, offshoot access, slipways, glazing, cladding and roof sections are schematic. Piles extend under water."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/mumbles-pier-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "Victorian pleasure pier with cast iron lattice and timber decking, historically 835 feet long.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=6398389",
      "license": "Wikimedia project contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Mumbles Pier.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/8285768",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/16022/10887. Element revision not encoded in vector tiles. Pier footprint stem (242,86) m relative to story to tip (451,−14), typical width 9 m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/458121817",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/16022/10887. Element revision not encoded in vector tiles. New boathouse footprint about 27 by 17 m centered (429,−14) m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/108157533",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/16022/10887. Element revision not encoded in vector tiles. Older platform 18 by 9 m centered at (327,−33) m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://archwilio.org.uk/her/chi3/report/page.php?watprn=GGAT03095w",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Clapboard boathouse to north of pier and slipway.",
      "date": "2026-12-27"
    },
    {
      "url": "https://herald.wales/west-wales/swansea/mumbles-lifeboat-station-remains-closed-after-two-years/",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "New curved-roof station at seaward end.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "deck": {
    "slot": "trim",
    "graph": "wood_plain",
    "roughness": 0.92,
    "metallic": 0
  },
  "iron": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.57,
    "metallic": 0.28
  },
  "wall": {
    "slot": "wall",
    "graph": "metal_painted",
    "roughness": 0.59,
    "metallic": 0.25
  },
  "roof": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.9,
    "metallic": 0
  },
  "glass": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.28,
    "metallic": 0.22
  }
};

// Local vertical cross section swept along plan stations in east/south metres.
// Start at the left edge in plan view looking back down the line, travel
// along the underside and return around the top. End faces close the shell.
function sweep(out,path,section,slot,colors){
 const rings=path.map(([x,y,z],i)=>{
  const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=Math.atan2(b[2]-a[2],b[0]-a[0]);
  return section.map(([r,h])=>[x-Math.sin(t)*r,y+h,z+Math.cos(t)*r]);
 });
 for(let i=1;i<rings.length;i++)for(let j=0;j<section.length;j++){
  const a=rings[i-1],b=rings[i],k=(j+1)%a.length,c=colors[j%colors.length];
  tri(out,slot,a[j],a[k],b[k],c);tri(out,slot,a[j],b[k],b[j],c);
 }
 fan(out,slot,rings[0].slice().reverse(),colors[0]);
 fan(out,slot,rings.at(-1),colors[0]);
}
function roof(out,x,y,z,w,l,rise,c,inset=0,ridgeX=true){
 const a=(w+.57)/2,b=(l+.57)/2;
 const ring=(x1,z1,h)=>[[-x1,-z1],[-x1,z1],[x1,z1],[x1,-z1]].map(([u,v])=>[x+u,y+h,z+v]);
 const B=ring(a,b,0),A=ring(a,b,.17),T=ring(ridgeX?a-inset:.078,ridgeX?.078:b-inset,rise);
 for(let j=0;j<4;j++){
  const k=(j+1)%4;
  quad4(out,'roof',B[j],B[k],A[k],A[j],c);
  quad4(out,'roof',A[j],A[k],T[k],T[j],c);
 }
 quad4(out,'roof',...B.reverse(),c);quad4(out,'roof',...T,c);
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
const block=(out,slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
const turn=(out,slot,x,z,rows,n,c)=>lathe(out,slot,[x,z],rows.map(([y,r,s=r])=>[y,r,s]),n,c,{capBottom:true});

export function build(out,d){
 const cream=rgb('e1dbcb'),iron=rgb('43494c'),gray=rgb('7c8588'),wood=rgb('ad8561'),blue=rgb('29507f'),red=rgb('a84f3e'),slate=rgb('b83e35');
 const b=(...a)=>block(out,...a),bar=(a,c,w,color=iron)=>beam(out,'iron',a,c,w,w,color);
 b('deck',-17.47,7.23,0,198.21,.57,8.91,wood);
 b('deck',98.22,7.16,-1.12,36,.651,23.83,wood);
 b('deck',5.89,7.3,-35.04,2.22,.45,61.61,wood);
 b('deck',14.68,7.21,-68.17,19.66,.599,10.76,gray);
 const N=[10,18,26,32][d];
 for(let i=0;i<=N;i++){
  const x=-115.62+230.42*i/N,w=x>80?8.51:3.68;
  for(const s of [-1,1])b('iron',x,-6,s*w,.51,13.41,.51,iron);
  b('iron',x,6.82,0,.47,.55,2*w+1.62,iron);
  if(d){
   bar([x,.97,-w],[x,6.99,w],.23);bar([x,.97,w],[x,6.99,-w],.23);
   if(i>0&&d>1)for(const s of [-1,1]){
    const X=x-230.42/N,W=X>80?8.51:3.68;
    bar([X,.94,s*W],[x,7.03,s*w],.19);bar([X,7.03,s*W],[x,.94,s*w],.19);
   }
  }
 }
 for(const x of [6.1,22.74])for(const z of [-72.2,-64])b('iron',x,-5.7,z,.53,13.07,.53,iron);
 for(let j=1;j<6;j++)b('iron',5.89,-5.7,-4.3-j*10.11,.56,13.23,.65,iron);
 b('wall',96.32,7.79,-3.49,27.3,8.11,16.84,cream);
 const arc=Array.from({length:[6,12,21,32][d]},(_,i)=>{
  const f=i/([6,12,21,32][d]-1);
  return [-8.93+17.86*f,.31+2.91*Math.sin(Math.PI*f)];
 });
 sweep(out,[[82.17,15.79,-3.49],[110.5,15.79,-3.49]],[[8.93,0],[-8.93,0],...arc],'roof',[rgb("4d5459")]);
 b('glass',110.02,7.74,-3.49,.27,7.84,8.39,blue);
 b('wall',14.4,7.73,-68.17,17.92,5.57,8.81,cream);
 roof(out,14.4,13.19,-68.17,18.11,9.02,2.68,slate);
 b('wall',23.42,7.77,-68.17,.27,4.69,5.26,red);
 for(const [x,z,l,w] of [[110.3,-3.51,45.49,7.86],[23.57,-68.17,42.78,5.41]]){
  beam(out,'deck',[x,7.66,z],[x+l,-1.34,z],w,.7,gray);
  if(d)for(const s of [-1,1]){
   bar([x,8.12,z+s*w*.41],[x+l,-1,z+s*w*.41],.21);
   for(let i=1;i<=6;i++)b('iron',x+i*l/7,-5,z+s*w*.39,.46,12.66-9*i/7,.49,iron);
  }
 }
 if(!d)return;
 for(const s of [-1,1]){
  const z=s*4.33;
  b('iron',-18.22,8.79,z,196.4,.13,.14,cream);
  const m=[0,27,73,119][d];
  for(let i=0;i<=m;i++)b('iron',-116.3+196.31*i/m,7.72,z,.112,1.16,.123,iron);
  b('iron',5.89+s*1.02,8.62,-33.12,.13,.17,57.66,cream);
  for(let j=0;j<9;j++)b('iron',5.89+s*1.02,7.72,-5-j*6.97,.12,1.02,.12,iron);
  for(let j=0;j<8;j++)b('glass',84+j*3.5,11.33,-3.49+s*8.44,2.72,2.42,.13,blue);
  for(let i=0;i<6;i++)b('glass',7.32+i*2.79,9.67,-68.17+s*4.42,1.34,1.72,.13,slate);
 }
 if(d>1){
  for(let i=0;i<8;i++)b('iron',110.19,8.16+i*.96,-3.51,.15,.084,8.43,cream);
  for(let j=0;j<7;j++){
   const x=-111+28*j;
   b('iron',x,7.72,4.21,.159,3.81,.159,iron);
   b('wall',x,11.46,4.21,.46,.57,.46,cream);
  }
  const num=d===2?82:311;
  for(let i=0;i<num;i++)b('deck',-116.16+196.1*i/num,7.791,0,.084,.024,8.74,rgb('8c6d55'));
 }
  function exteriorDetails(){
    if(d>1)for(let j=0;j<8;j++){
      let x=83.31+3.641*j
      for(let k=0;k<12;k++){
        let p=i=>[x,16.12+2.91*Math.sin(Math.PI*i/12),-12.42+17.86*i/12]
        bar(p(k),p(k+1),.113,gray)
      }
    }
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
