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
  "id": "niederfinow_boat_lift",
  "title": "Niederfinow Boat Lift",
  "description": "Historic Niederfinow lift with rows of riveted lattice frames flanking the canal trough under overhead girders.",
  "anchor": [
    13.94165287,
    52.84910661
  ],
  "heading": 14,
  "estimates": [
    "Offset from the story by 17 m east and -23 m south using the mapped reference. Local X heads 14 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/niederfinow-boat-lift-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Niederfinow Boat Lift article coordinate 13.9414,52.8489. hydraulic lift lock, architectural steel structure"
    },
    {
      "url": "https://en.wikipedia.org/?curid=11561140",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Niederfinow Boat Lift."
    },
    {
      "url": "https://www.openstreetmap.org/way/37112270",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184409201102, building bounds 5, -43, 68, 0 m in local east and south offsets from story. Height 60 m."
    },
    {
      "url": "https://www.openstreetmap.org/way/37112270",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184409201102, building bounds -33, -48, 28, -8 m in local east and south offsets from story. Height 60 m."
    }
  ],
  "footprint": [
    94,
    31
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('495362'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 // Individual hall blocks, trim and glazing follow the bay rhythm on all four elevations.
 const hall=(x,z,w,t,h,n,c,cap=I,rise=0,y=0,bays=Math.max(3,Math.min(20,Math.round(w/4))))=>{
 b(x,y-.24,z,w,h+.24,t,c);
 if(rise)roof(out,x,y+h-.07,z,w,t,rise,cap,rise<2?0:Math.min(t*.27,w*.33));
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
b(0,-1,0,94,2,31,A);b(0,14,0,91,4,15,C('5f7f8e'));for(let s of sides){b(0,54,s*12,94,5,6,G);b(0,17,s*8,94,3,1.62,G);for(let i=-4;i<=4;i++){let x=i*11;b(x,0,s*12,2.1,55,5,G);if(s>0)b(x,56,0,2,2,25,G);if(d&&i<4)for(let j=0;j<5;j++)for(let t of sides)f(x,j*10+2,s*12+t*1.5,x+11,j*10+12,s*12+t*1.5,.631,.67,A);if(d>1)for(let j=0;j<12;j++)b(x,1+4.5*j,s*12,3,.58,6,I)}}if(d)for(let i=-5;i<=5;i++)b(i*8,17,0,.37,40,.4,K)
  function exteriorDetails(){
    {
      b(0,59.021,0,95.16,.719,31.024,S)
      b(33.34,59.636,-10.27,8.87,3.841,5.122,A)
      b(33.34,61.411,-7.711,7.914,1.51,.201,G,'glass')
      for(let s of sides){
        b(0,58.432,15.016*s,94.6,.316,.638,A)
        if(d>1)for(let y of [43.36,58.67]){
          b(0,y,15.826*s,94.56,.188,1.712,S)
          b(0,y+1.123,16.59*s,94.44,.074,.091,A)
          let m=d===3?189:52
          for(let j=0;j<m;j++)b((j/(m-1)-.5)*94,y+.166,16.578*s,.065,.984,.065,A)
        }
        if(d>1)for(let i=0;i<28;i++)b(3.304*i-44.61,54.5,15.019*s,.18,4,.23,S)
        if(d)for(let i=-4;i<4;i++)for(let t of sides)f((i+.5)*11,54.2,s*14.371,(i+.5+.5*t)*11,43.51,s*14.371,.714,.747,W)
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
