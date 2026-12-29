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
  "id": "bojjannakonda",
  "title": "Bojjannakonda",
  "description": "Bojjannakonda hilltop brick stupa and smaller rock-cut stupas",
  "anchor": [
    83.01608114,
    17.71027848
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by -2 m east and -31 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/bojjannakonda-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Bojjannakonda article coordinate 83.0161,17.71. Eastern mound bears the main brick stupa, surrounded by smaller brick and stone shrines. Model focuses on the summit group. Individual heights and reconstructed profiles indicative."
    },
    {
      "url": "https://en.wikipedia.org/?curid=30766135",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Bojjannakonda."
    },
    {
      "url": "https://www.openstreetmap.org/way/456834442",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184828923274, Bojjannakonda Sankaram Monastery bounds -2, -31, -2, -31 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/node/13950488555",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17606136532971, Sankaram Buddhist Archaeological Site bounds -38, -26, -38, -26 m in local east and south offsets from story."
    }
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
const stupa=(x,z,r,h,c,n)=>{
 let rows=[[-.18,r],[h*.14,r],[h*.17,.86*r],[h*.43,.86*r],[h*.52,.786*r],[h*.63,.77*r]];
 for(let i=1;i<=[2,4,7,15][d];i++){let a=1.34*i/[2,4,7,15][d];rows.push([h*(.63+.37*sin(a)),r*.77*cos(a)])}
 l(x,z,rows,c,'stone',n);
 for(let [y,R]of [[.12,1.04],[.42,.91],[.49,.86],[.58,.79]])defer(2,n*4,()=>l(x,z,[[y*h,R*r],[(y+.032)*h,R*r]],shade(c,1.12),'stone',n))
 };
 stupa(0,0,9.8,7.3,C('a96249'),[12,25,45,96][d]);
 for(let j=0;j<13;j++){
 let a=tau*j/13;
 stupa((13+sin(8*j))*cos(a),(13+cos(j))*sin(a),1.21+.48*sin(j*2.73),1.48+.58*cos(j*8),j%3?C('69605b'):B,[4,8,14,26][d]);
 }
 for(let i=0;i<13;i++)for(let j of sides)defer(1,48,()=>b(i*1.9-11.4,-.22,j*15,1.84,.82,1.4,A,'stone'));
 
  function exteriorDetails(){
    if(d)for(let j=0;j<13;j++){
      let a=tau*j/13,x=(13+sin(8*j))*cos(a),z=(13+cos(j))*sin(a),h=1.48+.58*cos(j*8),r=1.21+.48*sin(j*2.73)
      b(x,h*.963,z,.58*r,.116*h,.58*r,S,'stone')
      b(x,h*1.064,z,.434*r,.089*h,.434*r,S,'stone')
    }
  }
  exteriorDetails();
  fill();phases.forEach(p=>p.length=0);
 clad(.2,.93,()=>9.8,0,'stone',()=>B,7,132);clad(1.35,2.98,()=>8.43,0,'stone',()=>russet,19,134);clad(4.7,7.11,y=>7.55*Math.sqrt(1-((y-4.599)/2.701)**2),0,'stone',()=>B,36,150)
 fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
