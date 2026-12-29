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
  "id": "point_lepreau_nuclear_generating_station",
  "title": "Point Lepreau Nuclear Generating Station",
  "description": "Generic coastal industrial silhouette with a low rounded roof, flat wings and pale blue trim. Scale and arrangement are artistic.",
  "anchor": [
    -66.45555556,
    45.06944444
  ],
  "heading": 0,
  "estimates": [
    "Use the public story point as the approximate center. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/point-lepreau-nuclear-generating-station-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Point Lepreau Nuclear Generating Station article coordinate -66.45555556,45.06944444. Nuclear power station in Musquash Parish, New Brunswick"
    },
    {
      "url": "https://en.wikipedia.org/?curid=937832",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Point Lepreau Nuclear Generating Station."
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

 // Individual hall blocks, trim and glazing follow the bay rhythm on all four elevations.
 const hall=(x,z,w,t,h,n,c,cap=I,rise=0,y=0,bays=Math.max(3,Math.min(20,Math.round(w/4))))=>{
 b(x,y-.24,z,w,h+.24,t,c);
 if(rise)roof(out,x,y+h-.07,z,w,t,rise,cap,rise<2?0:t*.27);
 else b(x,y+h-.15,z,w+.5,.54,t+.5,cap,'roof');
 if(d===0)return;
 for(let k=0;k<2;k++)for(let s of sides){
 const span=k?t:w,q=k?w:t,N=k?Math.max(2,Math.round(t*bays/w)):bays,dx=span/N;
 const box=(u,v,W,H,T,C0,S0='glass')=>b(x+(k?s*q/2:u),y+v,z+(k?u:s*q/2),k?T:W,H,k?W:T,C0,S0);
 for(let j=0;j<n;j++){
 let v=(j+.27)*h/n;
 if(d===1)box(0,v,span*.91,h/n*.53,.14,G);
 else for(let i=0;i<N;i++){
 let u=dx*(i+.5)-span/2;
 box(u,v,dx*.59,h/n*.56,.15,G);
 if(d===3){box(u,v-.15,dx*.72,.15,.31,P,'wall');box(u,v,.084,h/n*.55,.19,I,'steel')}
 }
 }
 if(d>1)for(let i=0;i<=N;i++)box(i*dx-span/2,0,.22,h,.32,c,'stone')
 }
 };
 const stack=(x,z,r,h,c)=>{l(x,z,[[-.73,r*1.2],[h*.74,r*.81],[h,r*.68]],c,'stone',d===0?8:18);if(d)for(let j of [.54,.78,.96])l(x,z,[[h*j,r*(1.23-.46*j)],[h*j+.39,r*(1.23-.46*j)]],I,'steel',d>1?22:12)};
 const tank=(x,z,r,h,c=A)=>{l(x,z,[[-.34,r],[h,r],[h+r*.39,r*.22]],c,'steel',d?18:8);if(d>1)for(let j of [.27,.63,.96])l(x,z,[[h*j,r+.087],[h*j+.17,r+.087]],I,'steel',d===2?20:32)};
hall(0,0,89,39,26,3,C("afb4b4"),S);hall(14,22,55,18,11,2,C("b8bfbb"));l(-18,-8,[[-.18,19],[30,19],[32,18.8],[34,17.91],[36,15.71],[38,11.8],[39.32,6.01],[39.93,1.28]],W,'roof',d?32:12);b(0,23,19.45,89,3,.85,C('6895a7'))
  function exteriorDetails(){
    for(let j=0;j<16;j++){
      let x=-42+j*5.56
      l(x,-22.4+.81*cos(j),[[-.83,1.866],[2.16,2.604],[5.87+1.55*sin(7*j),.496]],j%2?C('475943'):U,'wall',d?9:6,j)
    }
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
