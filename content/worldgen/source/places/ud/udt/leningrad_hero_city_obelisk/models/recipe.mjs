import {abox,lathe,rgb,quad4,tri,fan} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces={
 stone:{slot:'wall',graph:'stone_ashlar',roughness:.92,metallic:0},
 base:{slot:'foundation',graph:'concrete_plain',roughness:.92,metallic:0},
 steel:{slot:'trim',graph:'metal_painted',roughness:.57,metallic:.25},
 glass:{slot:'window',graph:'window_grid',roughness:.28,metallic:.21},
 roof:{slot:'roof',graph:'metal_painted',roughness:.66,metallic:.21},
 wall:{slot:'wall',graph:'concrete_plain',roughness:.91,metallic:0}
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


export const site={
  "id": "leningrad_hero_city_obelisk",
  "title": "Leningrad Hero City Obelisk",
  "description": "Five-sided polished granite column with bronze relief drum, laurel and gilt star",
  "anchor": [
    30.3618745,
    59.9309461
  ],
  "heading": -9,
  "estimates": [
    "Offset from the story by -7 m east and 6 m south using the mapped reference. Local X heads -9 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/leningrad-hero-city-obelisk-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Leningrad Hero City Obelisk article coordinate 30.362,59.931. The 36 m polished pentahedral monolith carries a bronze wreath, low reliefs and a 1.8 m gold-colored steel star. Mapped height and pentagonal base agree."
    },
    {
      "url": "https://en.wikipedia.org/?curid=26709096",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Leningrad Hero City Obelisk."
    },
    {
      "url": "https://www.openstreetmap.org/way/1214651508",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185586740340, building bounds -15, -2, 1, 14 m in local east and south offsets from story. Height 36 m."
    }
  ],
  "footprint": [
    15,
    15
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 // Measure generated triangles while choosing the number of real fittings at each distance.
 let used=0;const writer=out;
 const count=name=>(slot,ref,pts,...args)=>{used+=pts.length-2;writer[name](slot,ref,pts,...args)};
 out={addQuad:count('addQuad'),addTriangle:count('addTriangle'),addConvexPolygon:count('addConvexPolygon')};
 const limit=[990,3970,15950,63800][d],room=n=>limit-used>=n;
 
 // House elements keep useful features at a distance. Complete groups of smaller details
 // enter with the remaining budget, in the order skyline trim, bays, roof and masonry.
 const phases=Array.from({length:8},()=>[]),defer=(p,n,f)=>phases[p].push([n,f]);
 const fill=()=>{for(let list of phases)for(let [cost,put] of list)if(room(cost))put()};
 const shade=(color,a)=>color.map(v=>a*v);
 const blue=C('46697e'),ash=C('a99886'),oak=C('78513a'),dusk=C('364248'),cream=C('e3cb9e'),russet=C('a34e32'),mint=C('78a794');

 // Tapered cladding blocks. Separate faces leave recessed mortar joints between adjacent courses.
 const clad=(y0,y1,R,F,material,palette,maxRows=99,maxCols=72,cap=limit)=>{
 const target=Math.min(cap,limit)-used;if(target<12*12)return;
 const height=y1-y0,rf=F||12,run=tau*R((y0+y1)*.5)
 const rows=Math.min(maxRows,Math.floor(Math.sqrt(target*height/(6*run))));
 if(rows<2)return;
 let cols=Math.min(Math.floor(target/12/rows),maxCols);
 if(F)cols=F*Math.floor(cols/F)
 if(cols<rf)return;
 const point=(i,y,dep)=>{let a=tau*i/cols+(F?Math.PI/F:0),w=F?tau/F:1;
 const j=(i*F/cols)%1;
 const r=(F?R(y)*cos(w/2)/cos((j-.5)*w):R(y))+dep;
 return [r*cos(a),y,r*sin(a)]};
 const emit=(a,b,c,d,C)=>quad4(out,material,a,b,c,d,C);
 const rise=height/rows,thick=Math.min(.057,.12*rise),gap=Math.min(.018,.027*rise);
 for(let k=0;k<rows;k++){
 let low=y0+k*rise+gap,high=low+rise-gap*2;
 let tone=palette((low+high)/2);
 for(let j=0;j<cols;j++){
 let u=j+(F?0:k%2*.5)+.012,v=u+.976;
 let outY=thick*(.95+.12*cos(j*1.83+k*17)),inner=-thick-.042;
 let A=point(u,low,outY),B=point(v,low,outY),C=point(v,high,outY),D=point(u,high,outY);
 let E=point(u,low,inner),F0=point(v,low,inner),G=point(v,high,inner),I=point(u,high,inner);
 const c=tone.map(t=>t*(.956+.038*sin(k*68+j*5.85)));
 emit(A,D,C,B,c);emit(E,F0,G,I,c);emit(E,A,B,F0,c);emit(I,G,C,D,c);emit(E,I,D,A,c);emit(B,C,G,F0,c)
 }
 }
 }
const granite=C('827169'),patina=C('47392e');
 l(0,0,[[-.2,8.42],[.39,8.42],[.46,7.24],[.83,7.17],[.95,5.26],[1.54,5.17],[1.68,3.35],[6.17,3.28],[6.32,2.48],[34.26,1.04]],granite,'stone',5,Math.PI/5);
 for(let i=0;i<5;i++){
 let a=i*tau/5,u=cos(a),v=sin(a),p=(x,y,z)=>[u*z-v*x,y,v*z+u*x];
 f(...p(-1.78,3.53,2.68),...p(1.78,3.53,2.68),.157,2.68,patina,'steel');
 for(let k=0;k<17;k++){
 let x=(k-8)*.196,z=2.769,y=3.91+.454*cos(k*27+i);
 defer(1,36,()=>{f(...p(x,2.31,z),...p(x+.079,y,z),.129,.178,shade(patina,1.53));f(...p(x,y-.38,z),...p(x+.362,y+.216,z),.093,.108,patina);f(...p(x+.078,y,z),...p(x+.081,y+.276,z),.196,.173,shade(patina,1.67))})
 }
 }
 for(let k=0;k<10;k++){
 let a=k*tau/10;
 const star=k=>[sin(k*tau/10)*(k%2?.382:.99),35.17+cos(k*tau/10)*(k%2?.382:.99),0];
 tri(out,'steel',[0,35.17,.24],star(k+1),star(k),Y);
 tri(out,'steel',[0,35.17,-.24],star(k),star(k+1),Y)
 }
 b(0,34,0,.143,1.23,.145,Y,'steel');
 l(0,0,[[5.39,3.41],[5.63,3.49],[6.07,3.41]],patina,'steel',[13,26,48,87][d]);
 for(let k=0;k<70;k++)for(let s of sides){
 let a=k*tau/70;
 defer(1,12,()=>f(3.44*cos(a),5.71,3.44*sin(a),3.57*cos(a+.087),5.69+s*.301,3.57*sin(a+.087),.14,.14,Y))
 }
 
  function exteriorDetails(){
    if(room(52))l(0,0,[[34.04,.117],[34.18,.239],[34.39,.241],[34.54,.098]],Y,'steel',7);
  }
  exteriorDetails();
  fill();phases.forEach(p=>p.length=0);
 clad(6.45,34.11,y=>2.48-(y-6.32)*1.44/27.94,5,'stone',()=>granite,105,65)
 fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
