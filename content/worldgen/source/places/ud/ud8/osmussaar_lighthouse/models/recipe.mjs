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
  "id": "osmussaar_lighthouse",
  "title": "Osmussaar Lighthouse",
  "description": "Black and white banded concrete light with a flat-sided taper and inset lantern.",
  "anchor": [
    23.36113054,
    59.30361797
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by -3 m east and -2 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/osmussaar-lighthouse-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Osmussaar Lighthouse article coordinate 23.36118333,59.3036. 1954 replacement tower, 35 m high in black and white bands."
    },
    {
      "url": "https://en.wikipedia.org/?curid=46984894",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Osmussaar Lighthouse."
    },
    {
      "url": "https://www.openstreetmap.org/way/198264921",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184570353753, building bounds -8, -7, 2, 3 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/198264935",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184570353767, building bounds -18, 12, -2, 28 m in local east and south offsets from story."
    }
  ]
};
const form={"height":35,"radius":4.55,"neck":2.96,"paint":"wkwkw","lantern":"k","facets":8,"k":"","annex":null,"platform":0,"gallery":"k"};
export function build(out,d){
let cost=0
const baseMesh=out
out={addConvexPolygon(...p){cost+=p[2].length-2;baseMesh.addConvexPolygon(...p)},addQuad(...p){cost+=2;baseMesh.addQuad(...p)},addTriangle(...p){cost++;baseMesh.addTriangle(...p)}}
const room=(n=12)=>cost+n<=[1000,4000,15600,59300][d]

 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 const {height:H,radius:r,neck:q,paint,lantern,facets,k,house,annex,platform}=form;
 const colors={m:C('82968f'),a:C('645e54'),w:W,k:K,g:S,s:A,r:R,b:B,t:T,y:Y};
 const curb=colors[form.gallery],cap=colors[lantern],n=facets||[8,16,32,56][d],start=house?house[2]-.5:0;
 const h=H-Math.min(H*.25,5.8), y0=start-.48, R0=Math.min(2.06,q*.86),R1=q+.54;
 const a=(h-y0)/paint.length, radius=y=>r+(q-r)*(y-y0)/(h-y0);
 const rot=n===3?Math.PI/6:Math.PI/n;
 const ring=(y,r1,t,c,slot='steel')=>l(0,0,[[y,r1],[y+t,r1]],c,slot,y>=h?16:n,y>=h?0:rot);
 const hall=(x,z,w,t,e,c)=>{
 b(x,-.46,z,w,e+.46,t,c);
 roof(out,x,e-.05,z,w,t,Math.min(2,t*.27),k==='hut'?R:I,Math.min(t*.36,w*.31));
 if(d) for(const s of sides){
 for(let i=0;i<Math.floor(w/2.52);i++)for(let j=0;j<Math.max(1,Math.round(e/3));j++){
 const u=x+(i+.5)*w/Math.floor(w/2.52)-w/2,y=.71+3*j,v=z+s*t/2;
 b(u,y,v,1.09,1.46,.12,G,'glass');if(d>1){b(u,y-.09,v,1.24,.12,.25,W);b(u,y,v,.07,1.51,.17,W)}
 }
 if(s>0)b(x+w*.37,e,z,.65,2.25,.65,B);
 }
 };
 if(house)hall(0,0,...house,W);
 if(annex)hall(...annex,k==='stone'?B:W);
 if(platform){
 l(0,0,[[-2.6,platform*1.28],[.08,platform],[.31,platform*.85]],I,'base',d?16:9);
 if(d>1)for(let i=0;i<32;i++){let t=tau*i/32,v=platform*(.91+.08*cos(i*41));l(v*cos(t),v*sin(t),[[-1,1.27],[.41+.19*sin(i),.6]],i%3?A:I,'stone',6)}
 }
 for(let i=0;i<paint.length;i++){
 const y=y0+i*a;
 l(0,0,[[y,radius(y)],[y+a,radius(y+a)]],colors[paint[i]],'wall',n,rot);
 }
 if(!house)ring(-.24,r+.17,.52,colors[paint[0]],'base');
 if(k==='ruin'){
 for(const s of sides)for(const t of sides){
 b(8.3*s,-.3,t*4.2,13.7,4.07,.58,P,'stone');b(14.95*s,-.3,0,.53,4.12,8.41,P,'stone');
 if(d)for(let i=0;i<5;i++){let x=s*(3.6+i*2.4);b(x,.62,t*4.21,1.03,2.27,.64,I);b(x,2.88,t*4.21,1.44,.22,.77,W);if(d>1)b(x,3.74,t*4.2,1.88,.42+.32*cos(i),.56,Q,'stone')}
 }
 ring(h-.29,q+.21,.5,P,'stone');
 }else{
 l(0,0,[[h-.61,q-.07],[h,R1],[h+.21,R1]],curb,'steel',d?28:12);
 const span=H-h;
 ring(h+.12,R0,span*.28,curb);ring(h+.26*span,R0*.94,.42*span,C('678792'),'glass');
 l(0,0,[[h+span*.67,R0*1.11],[h+span*.73,R0*1.13],[h+span*.89,R0*.51],[H-.04,R0*.11]],cap,'roof',d?20:9);
 b(0,H-.13,0,.12,.39,.12,cap,'steel');
 if(d){
 const m=d===1?10:d===2?14:22;
 for(let i=0;i<m;i++){
 let t=tau*i/m,v=t+tau/m,x=cos(t),z=sin(t);
 b(x*R0*.92,h+.25*span,z*R0*.92,.097,span*.44,.097,cap,'steel');
 b(x*R1*.97,h+.14,z*R1*.97,.054,1.04,.054,cap,'steel');
 for(let j=0;j<(d>1?3:1);j++){
 let y=h+1.14-j*.32;
 f(x*R1*.97,y,z*R1*.97,cos(v)*R1*.97,y,sin(v)*R1*.97,.058,.058,cap)
 }
 if(d>1)f(x*R0*.91,h+span*.26,z*R0*.91,cos(v)*R0*.91,h+span*.67,sin(v)*R0*.91,.045,.045,cap);
 }
 if(k==='helipad'){
 ring(H+.67,6.36,.24,S);
 for(let i=0;i<8;i++)f(R0*cos(i*tau/8),h+.65,R0*sin(i*tau/8),5.39*cos(i*tau/8),H+.7,5.39*sin(i*tau/8),.21,.21,K)
 }
 }else if(k==='helipad'){ring(H+.67,6.36,.24,S);b(0,H-.1,0,1,.82,1,S)}
 }
 if(d){
 for(let j=0;j<Math.floor((h-start)/3.3);j++){
 const y=start+1.22+3.24*j,v=radius(y+.55)*cos(Math.PI/n);
 for(const s of sides){
 if((j===0&&s===1)||n===3||j===0&&annex)continue;
 const x=j%2?s*v:0,z=j%2?0:s*v;
 b(x,y,z,x?.33:.72,1.12,z?.33:.72,G,'glass');
 if(d>1){b(x,y-.1,z,x?.48:.9,.17,z?.48:.9,k==='ochre'?Y:A);b(x,y,z,x?.36:.052,1.16,z?.36:.052,K,'steel')}
 }
 }
 if(!house)b(0,.24,radius(1.3)*cos(Math.PI/n),1.09,2.14,.33,k==='black'?R:T);
 if(d===3)for(let j=2;j<(h-start)/1.12;j++){let y=start+j*1.12;ring(y,radius(y)+.024,.039,colors[paint[Math.min(paint.length-1,Math.floor((y-y0)/a))]])}
 }
 if(k==='storm')for(const s of sides)b(s*4.4,-.4,0,.83,3.44,10.93,W,'stone');
 if(k==='hook')ring(h-.35,q+.79,.41,W)
 if(k==='flared')l(0,0,[[-.4,r*1.24],[1,r*1.18],[4,r*.97]],R,'base',n);



if(d){
 const segments=[0,12,32,56][d]
 for(let i=0;i<segments;i++){
 const t=tau*i/segments
 if(room(36)){
 for(let Y of [h+.09,h+.34,h+.67])f(R1*cos(t),Y,R1*sin(t),R1*cos(t+tau/segments),Y,R1*sin(t+tau/segments),.045,.052,cap)
 }
 }
 for(let j=0;j<Math.floor(h/3.3);j++)for(let s of sides){
 if(j===0&&s===1)continue
 const y=1.22+3.24*j,v=radius(y+.55)*cos(Math.PI/n)
 for(let g of [-1,1])if(room()){
 b(j%2?s*v:g*.36,y,j%2?g*.36:s*v,j%2?.4:.067,1.12,j%2?.067:.4,A)
 }
 }
}
const countRows=[1,5,14,44][d],units=[1,2,7,14][d]
for(let k=0;k<countRows;k++)for(let i=0;i<8;i++){
 const theta=i*Math.PI/4
 const low=.1,high=h-.08
 const y=low+(high-low)*(k+.5)/countRows
 const R=radius(y)
 const tone=colors[paint[Math.min(paint.length-1,Math.floor((y-y0)/a))]]
 const pt=(t,off)=>[(R*.92388+off)*cos(theta)-t*R*.38268*sin(theta),y,(R*.92388+off)*sin(theta)+t*R*.38268*cos(theta)]
 if(room()){
 const p=pt(.987,.037)
 f(p[0],y-(high-low)/countRows/2,p[2],p[0],y+(high-low)/countRows/2,p[2],.052,.049,tone)
 }
 for(let j=0;j<units&&room();j++){
 const u=j*2/units-1
 beam(out,'stone',pt(u+.014/units,.003),pt(u+1.986/units,.003),.057,(high-low)/countRows*.962,tone)
 }
}

 // Struts under the balcony, a raised curb around the glass and a stepped roof vent.
 if(d>=2){
  const height=H-h;
  const posts=d===2?8:16;
  for(let i=0;i<posts;i++){
   const t=i*tau/posts,x=cos(t),z=sin(t),v=t+tau/posts;
   f(x*(q-.08),h-1.21,z*(q-.08),x*(R1-.06),h-.04,z*(R1-.06),.115,.127,curb);
   f(x*R0*1.09,h+height*.72,z*R0*1.09,x*R0*.12,H-.018,z*R0*.12,.057,.05,cap);
   for(const dy of [.28,.645])f(x*R0*.99,h+height*dy,z*R0*.99,cos(v)*R0*.99,h+height*dy,sin(v)*R0*.99,.062,.066,cap);
   if(d===3){
    l(x*R1*.955,z*R1*.955,[[h+.198,.106],[h+.237,.116],[h+.31,.063]],curb,'steel',9);
    f(x*(q-.05),h-.88,z*(q-.05),x*R1*.91,h-.11,z*R1*.91,.084,.093,curb);
   }
  }
  l(0,0,[[H-.12,.19],[H+.04,.21],[H+.19,.122],[H+.35,.045]],cap,'steel',d===2?10:20);
  ring(h-.66,q+.108,.142,curb);
  ring(h+.008,R1+.061,.081,curb);
  ring(h+.245*height,R0*1.053,.074,curb);
  // Reveals, divided lights and a header follow the taper exactly.
  for(let j=0;j<Math.floor((h-start)/3.3);j++){
   const y=start+1.22+j*3.24,v=radius(y+.55)*cos(Math.PI/n);
   if(j===0&&!house)continue;
   for(const s of sides){
    const trim=(u,dy,w,ht,offset,color)=>j%2?b(s*(v+offset),y+dy,u,.104,ht,w,color,'steel'):b(u,y+dy,s*(v+offset),w,ht,.104,color,'steel');
    const tone=colors[paint[Math.min(paint.length-1,Math.floor((y-y0)/a))]]
    for(let m of sides)trim(m*.406,-.02,.093,1.21,.136,tone);
    trim(0,1.13,1.035,.136,.135,tone);
    for(let dy of [.35,.74])trim(0,dy,.728,.058,.184,K);
    if(d===3)for(const u of [-.19,.19])trim(u,.04,.027,1.04,.143,K);
   }
  }
  if(d===3){
   for(let i=0;i<paint.length;i++){
    const y=y0+i*a;
    for(let j=1;j<Math.floor(a/.91);j++){
     const Y=y+j*a/Math.floor(a/.91);
     l(0,0,[[Y-.012,radius(Y)+.009],[Y+.012,radius(Y)+.006]],colors[paint[i]].map(c=>c*.92),'wall',n,Math.PI/n);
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
