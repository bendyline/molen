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
  "id": "de_huinsermolen",
  "title": "De Huinsermolen",
  "description": "Frisian ground-sail mill with thatched octagonal smock on a short masonry base.",
  "anchor": [
    5.65702098,
    53.15557673
  ],
  "heading": 13,
  "estimates": [
    "Offset from the story by 1 m east and -16 m south using the mapped reference. Local X heads 13 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/de-huinsermolen-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "De Huinsermolen article coordinate 5.657006,53.155433. 1829 octagonal smock and four patent sails with a 21.8 m span. Round mapped footprint of matching diameter just north of the pin."
    },
    {
      "url": "https://en.wikipedia.org/?curid=26876260",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for De Huinsermolen."
    },
    {
      "url": "https://www.openstreetmap.org/way/292899294",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184664988126, building bounds -3, -20, 5, -12 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/77919977",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184450008809, grass bounds -22, -27, 59, 89 m in local east and south offsets from story."
    }
  ]
};
const form={"r":4.38,"h":11.56,"c":"564337","k":"smock","count":4,"N":8,"reach":10.9,"g":0,"phase":0.12};
export function build(out,d){
let cost=0
const baseMesh=out
out={addConvexPolygon(...p){cost+=p[2].length-2;baseMesh.addConvexPolygon(...p)},addQuad(...p){cost+=2;baseMesh.addQuad(...p)},addTriangle(...p){cost++;baseMesh.addTriangle(...p)}}
const room=(n=12)=>cost+n<=[1000,4000,16000,64000][d]

 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

const {r,h,c,k,count,N,reach,g,phase}=form;
const q=r*.67,shade=C(c),rot=Math.PI/N,n=N===8?8:[9,16,22,36][d],e=r+.72;
const drum=(rows,t,slot='stone')=>l(0,0,rows,t,slot,n,rot);
drum([[-.53,r*1.07],[.78,r*1.06],[h,r*.68]],shade);
drum([[-.57,r*1.1],[k==='smock'?2.68:.91,r*1.07]],k==='smock'?B:A,'base');
drum([[h-.22,q*1.09],[h+.51,q*1.13],[h+1.54,q*.91],[h+2.05,q*.43],[h+2.72,.21]],k==='smock'?T:k==='derelict'?I:W,'roof');
if(count){
 const center=h+.38;
 b(0,center-.36,e/2,.72,.72,e+.86,k==='smock'?U:K);
 for(let i=0;i<count;i++){
 const a=tau*i/count+phase,axis=(v,u=0,z=e)=>[v*cos(a)-u*sin(a),center+v*sin(a)+u*cos(a),z];
 const spar=(r,t,j,w,c)=>beam(out,'steel',axis(r,j),axis(t,j),w,w,c);
 spar(.12,reach,0,.23,C('c4c0a3'));spar(1.8,reach,1.43,.116,C('c4c0a3'));
 for(let j=0;j<(d?4:2);j++)spar(1.82,reach,(j+.55)*1.43/(d?4:2),d?.085:.31,C('c4c0a3'));
 
 const M=[3,10,19,31][d];
 if(d>=2){
  for(let j=0;j<M-1;j++){
   let v=1.91+(j+.5)*(reach-1.91)/(M-1)
   beam(out,'steel',axis(v,.04,e+.04),axis(v,1.43,e+.04),.068,(reach-1.91)/(M-1)*.58,C('c4c0a3'))
  }
  for(let k=0;k<3;k++){const v=.6+.48*k;beam(out,'steel',axis(v,-.23,e+.131),axis(v,.23,e+.131),.22,.091,I)}
 }
 
 for(let j=0;j<M;j++){let y=1.91+j*(reach-1.91)/(M-1);beam(out,'steel',axis(y,-.19,e+.1),axis(y,1.57,e+.1),.12,.09,K)}
 }
 if(k!=='smock'){
 b(0,h+.29,-e*.56,.21,.21,e*1.21,T);
 if(d)for(let i=0;i<8;i++){let a=tau*i/8;f(0,h+.37,-e*1.12,1.65*cos(a),h+.37+1.65*sin(a),-e*1.12,.28,.24,R)}
 }
}
if(g){
 const radius=r+1.13;
 drum([[g-.24,radius],[g+.05,radius]],T);
 if(d)for(let i=0;i<16;i++){const a=tau*i/16,u=tau*(i+1)/16,v=radius*.94,x=v*cos(a),z=v*sin(a);b(x,g,z,.08,1.09,.08,W);f(x,g+1,z,v*cos(u),g+1,v*sin(u),.1,.1,W);if(d>1)f(x,g,z,x*.61,g-2,z*.61,.19,.21,I)}
}
b(0,.01,r*.962,1.15,2.27,.46,K);
if(d)for(let s of sides)for(let i=0;i<h-2;i+=3.06){if(s===1&&!i)continue;let u=(1.04-(i+1.22)*.36/h)*r*(n===8?.927:1);b(0,i+.79,s*u,.83,1.3,.34,G,'glass');if(d>1){b(0,i+.75,s*u,1.03,.1,.41,W);b(0,i+.74,s*u,.073,1.26,.39,W)}}



if(room(68))l(0,e,[[h-.02,.59],[h+.75,.56]],U,'steel',15)
for(let i=0;i<count;i++){
 const a=tau*i/count+phase,at=(v,u,z)=>[v*cos(a)-u*sin(a),h+.38+v*sin(a)+u*cos(a),e+z]
 for(let j=0;j<[1,6,18,31][d];j++)for(let k=0;k<[1,2,4,6][d]&&room(24);k++){
 const y=1.91+j*(reach-1.91)/[1,6,18,31][d],u=k*1.43/[1,2,4,6][d]
 beam(out,'steel',at(y-.064,u,.142),at(y+.065,u,.142),.092,.08,B)
 beam(out,'steel',at(y,u-.047,.159),at(y,u+.047,.159),.061,.095,A)
 }
}
if(d){
 for(let s of sides)if(room(36)){
 f(s*q*.79,h+.8,-1.2,0,1,-r*1.68,.2,.18,T)
 f(s*q*.92,h-.55,.22,0,1,-r*1.68,.14,.16,T)
 if(s===1)f(0,h+1,-q,0,1,-r*1.68,.25,.26,T)
 }
}
const countRows=[1,5,14,48][d],units=[1,2,7,14][d]
for(let k=0;k<countRows;k++)for(let i=0;i<8;i++){
 const theta=i*Math.PI/4
 const low=2.72,high=h-.24
 const y=low+(high-low)*(k+.5)/countRows
 const R=r*(1.06-.38*(y-.78)/(h-.78))
 const tone=(k+i)%4?shade:C('695039')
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

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
