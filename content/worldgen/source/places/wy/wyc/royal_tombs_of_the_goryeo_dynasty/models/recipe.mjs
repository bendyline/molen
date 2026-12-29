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
  "id": "royal_tombs_of_the_goryeo_dynasty",
  "title": "Royal Tombs of the Goryeo Dynasty",
  "description": "One representative royal grass tumulus at the mapped Wang Geon reference, ringed with a stone retaining course and paired stelae.",
  "anchor": [
    126.50564249,
    37.98511678
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by 32 m east and -13 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/royal-tombs-of-the-goryeo-dynasty-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Royal Tombs of the Goryeo Dynasty article coordinate 126.50527777777778,37.985. Royal Tombs of the Goryeo Dynasty"
    },
    {
      "url": "https://en.wikipedia.org/?curid=28755221",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Royal Tombs of the Goryeo Dynasty."
    },
    {
      "url": "https://www.openstreetmap.org/way/697511986",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35185069600818, 왕건릉 bounds 32, -13, 32, -13 m in local east and south offsets from story."
    }
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('aa9f8c'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('a49d6f'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 const stone=(x,z,w,h,t,a,c=P,y=0)=>{
 const r=w*.5,v=t*.5;
 l(x,z,[[y-h*.12,r*1.04,v],[y+h*.59,r,v*.86],[y+h*.9,r*.8,v*.84],[y+h,r*.47,v*.63]],c,'stone',d?7:5,a);
 };
 const boulders=(x,z,Rx,Rz,count,h,y=0)=>{for(let i=0;i<count;i++){
 let a=tau*i/count,scale=h*(.85+.37*sin(i*4.31));
 stone(x+Rx*cos(a),z+Rz*sin(a),scale*1.32,scale,scale,a,i%3?A:Q,y)
 }};
l(0,0,[[-.49,12.2],[1.8,12.2]],A,'base',12);l(0,0,[[1.65,12],[5.39,10],[8.06,7.06],[9.29,2.23]],U);for(let s of sides)for(let i=0;i<3;i++){let x=s*7.6,z=12.7+i*4;b(x,0,z,1.54,.55,1.43,P);stone(x,z,1.02,2.58,1,.53,A,.42)}b(0,0,14,6,1.23,2.35,P);if(d)boulders(0,0,12.43,12.4,32,1.28);if(d)for(let i=0;i<24;i++)b(0,-.44,17+i*.33,6.45,1.2-.031*i,.34,A)
  function exteriorDetails(){
    if(d)for(let j=0;j<3;j++)l(0,0,[[.27+j*.54,12.26],[.48+j*.54,12.28]],P,'stone',18);
if(d)for(let s of sides){
 let x=4.42*s;
 b(x,.57,12.1,.84,.93,1.74,A,'stone');
 for(let a of sides)for(let v of sides)b(x+a*.28,.01,12.13+v*.56,.19,.71,.25,P,'stone');
 l(x,12.98,[[1.14,.29],[1.64,.41],[1.91,.26]],P,'stone',8);
}
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
