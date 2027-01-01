import { abox, lathe, rgb, quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "dallas_cotton_bowl",
  "title": "Cotton Bowl Stadium",
  "anchor": [
    -96.75959379,
    32.77961468
  ],
  "heading": 45.7,
  "footprint": [
    273,
    193
  ],
  "camera": [
    0.91,
    0.93
  ],
  "description": "Dallas’s open two-tier Cotton Bowl, with white perimeter ribs, a broad western press gallery, high banks of lights and a striped gridiron in the center.",
  "estimates": [
    "The playing surface runs 45.7° south of east using the mapped 110 × 49 m pitch. Fit the exterior to a 264 × 182 m superellipse, adding the west projection and southeast end structure. Sink the support wall into terrain grade.",
    "The representation simplifies deck heights, concrete dividers, exterior ribbons, broadcast structures and lights. The field has neutral markings. No event-specific lettering or branding. The broad west projection follows the mapped envelope rather than surveying ongoing changes."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/cotton-bowl-stadium-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "The white oval superstructure is surrounded by the fairgrounds in southeast Dallas.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=603142",
      "license": "Wikipedia contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Cotton Bowl Stadium.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/relation/1640835",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/7576/13222. Element revision not encoded in vector tiles. Building ring. After rotation the main wall reaches ±132 and ±91 m, the west projection +99 m, and southeast end projection +152 m. Inner cutout extents ±76 by ±40 m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/104503023",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/7576/13222. Element revision not encoded in vector tiles. Field polygon corners (−44,−41), (−9,−76), (68,3), (33,37) m relative to article pin.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/27112448",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/7576/13222. Element revision not encoded in vector tiles. Named stadium point (+11,−19) m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.cambridgearchitectural.com/project/cotton-bowl-stadium/",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "End-zone facades have light reflective metal strips.",
      "date": "2026-12-27"
    },
    {
      "url": "https://jedunn.com/projects/cotton-bowl-stadium/",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Expanded upper west concourse.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.wfaa.com/article/news/local/state-fair/dallas-fair-park-first-gift-carona-plaza-cotton-bowl/287-34d685b3-3b01-4a3b-98e1-0b19a16ac08a",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Views of a large green playing field and banks of lights above the outer edge.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "skin": {
    "slot": "wall",
    "graph": "concrete_plain",
    "roughness": 0.87,
    "metallic": 0
  },
  "seats": {
    "slot": "wall",
    "graph": "metal_painted",
    "roughness": 0.59,
    "metallic": 0.25
  },
  "field": {
    "slot": "foundation",
    "graph": "earth_rammed",
    "roughness": 0.99,
    "metallic": 0
  },
  "frame": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.57,
    "metallic": 0.28
  },
  "screen": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.28,
    "metallic": 0.22
  },
  "base": {
    "slot": "foundation",
    "graph": "concrete_plain",
    "roughness": 0.94,
    "metallic": 0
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
 const white=rgb('eae8df'),silver=rgb('d8d4c9'),shaded=rgb('878a87'),dark=rgb('494e50'),gray=rgb('abaeab'),blue=rgb('3d5562'),grass=rgb('4c853e'),green=rgb('598f48'),seats=rgb('bfc1bd');
 const b=(...a)=>block(out,...a),N=[24,56,96,160][d],tau=2*Math.PI;
 // Interpolate between the squarer bowl opening and a rounder outer wall.
 const power=(x,n)=>Math.sign(x)*Math.abs(x)**n;
 const point=(a,r,y)=>{
  const f=(v,x,X)=>x*power(v,.55)*(1-r)+X*power(v,.88)*r;
  return [f(Math.cos(a),76,132),y,f(Math.sin(a),39,91)];
 };
 const profile=[[0,-1.6,shaded],[0,2.24,silver]];
 function rake(a,h,z,t,rows){
  for(let j=1;j<=rows;j++){
   const r=a+(z-a)*j/rows,y=h+(t-h)*j/rows;
   if(rows>1)profile.push([r,y-(t-h)/rows,shaded]);
   profile.push([r,y,seats]);
  }
 }
 const rows=[1,2,7,24][d];
 rake(0,2.24,.54,17.5,rows);
 profile.push([.62,17.5,dark],[.62,20.61,shaded],[.55,21.4,white]);
 rake(.55,21.4,.992,37.4,rows);
 profile.push([1.01,37.71,white],[1.018,32.7,gray],[.988,19,shaded],[.99,16.33,white],[.91,5,shaded],[.84,-1.6,gray]);
 for(let i=0;i<N;i++){
  const A=profile.map(([r,y])=>point(i*tau/N,r,y)),B=profile.map(([r,y])=>point((i+1)*tau/N,r,y));
  for(let j=0;j<A.length;j++){
   const k=(j+1)%A.length;
   const tint=profile[j][2],c=tint===seats&&(i%[8,7,6,8][d]===0)?white:tint;
   tri(out,'skin',A[j],B[j],B[k],c);
   tri(out,'skin',A[j],B[k],A[k],c);
  }
 }
 turn(out,'field',0,0,[[-.82,95,57],[.11,94,56]],N,grass);
 // Neutral gridiron on the open playing surface.
 b('field',0,.092,0,110,.092,49,green);
 b('base',1,-1.12,92.97,56,23.23,11.07,silver);
 b('screen',1,34.92,91.82,55,7.04,11.08,blue);
 b('skin',1,41.85,91.82,56.13,.94,12.53,white);
 b('base',139,-1.21,0,23.78,19.1,24.36,silver);
 b('skin',139,17.81,0,24.51,.94,25.51,white);
 b('screen',126,36.41,0,3.76,13.3,29.04,dark);
 for(const s of [-1,1])for(const t of [-1,1]){
  b('frame',s*77,29.7,t*77,1.64,19.74,1.67,shaded);
  b('frame',s*77,49.22,t*77,21.18,4.94,1.37,white);
 }
 if(!d)return;
 for(const t of [-1,1]){
  b('frame',0,.151,t*24.41,110,.095,.21,white);
  b('frame',t*50.3,.188,0,9.08,.037,48.6,grass);
  b('frame',t*55.2,.14,0,.18,3.12,.18,rgb('e7bb3f'));
  b('frame',t*54.8,3.14,0,.19,.19,5.67,rgb('e7bb3f'));
  b('frame',t*55,3.11,0,.91,.19,.19,rgb('e7bb3f'));
  for(const s of [-1,1])b('frame',t*54.8,3.19,s*2.74,.146,6.73,.146,rgb('e7bb3f'));
 }
 for(let j=-10;j<=10;j++)b('frame',4.572*j,.181,0,.16,.066,48.68,white);
 const count=[0,39,76,124][d];
 for(let j=0;j<count;j++){
  const a=tau*j/count;
  beam(out,'skin',point(a,.89,-.56),point(a,1.015,36.82),1.63,1.88,white);
  if(d>1){
   const next=tau*(j+1)/count;
   for(const [r,y] of [[.95,16.51],[.999,33.18],[.995,37.61]])beam(out,'skin',point(a,r,y),point(next,r,y),1.56,.82,white);
   if(j%4===1)beam(out,'screen',point(a,.62,19.12),point(next,.62,19.12),.82,2.14,blue);
  }
 }
 for(let i=0;i<9;i++)b('skin',-25+i*6.5,20.6,94.51,1.7,20.95,4.19,white);
 if(d>1){
  b('screen',123.97,37.63,0,.49,10.92,26.74,blue);
  for(const s of [-1,1])for(const t of [-1,1])for(let j=0;j<10;j++){
   b('frame',s*77+j*2.06-9.26,49.6,t*76.22,1.68,3.98,.56,gray);
   if(d===3)for(let k=0;k<4;k++)b('frame',s*77+j*2.06-9.26,49.79+k*.97,t*75.9,1.55,.82,.12,white);
  }
  for(const t of [-1,1])for(let i=-50;i<51;i++)if(i%5)b('frame',i*.9144,.182,6.1*t,.119,.05,.65,white);
  for(let i=0;i<6;i++)b('screen',151.021,.51,-9.98+3.94*i,.31,8.37,3.33,dark);
 }
  if(d){b('skin',1,20.863,96.731,25.26,3.699,3.889,white);b('screen',1,4.836,98.567,13.117,15.18,.468,blue);for(let j=-2;j<=2;j++)b('skin',1+j*3.238,4.661,98.789,.319,15.678,.383,white);for(let j=0;j<7;j++)b('skin',1,4.901+2.481*j,98.835,13.62,.319,.246,white)}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
