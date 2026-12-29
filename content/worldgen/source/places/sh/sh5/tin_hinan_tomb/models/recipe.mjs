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
  "id": "tin_hinan_tomb",
  "title": "Tin Hinan Tomb",
  "description": "Low desert funerary enclosure at the Abalessa monument with an oval perimeter and exposed chambers.",
  "anchor": [
    4.8680805,
    22.88553647
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by -2 m east and -505 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/tin-hinan-tomb-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Tin Hinan Tomb article coordinate 4.8681,22.881. monumental tomb"
    },
    {
      "url": "https://en.wikipedia.org/?curid=35976350",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Tin Hinan Tomb."
    },
    {
      "url": "https://www.openstreetmap.org/way/570396428",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184942485260, ضريح تين هينان bounds -2, -505, -2, -505 m in local east and south offsets from story."
    }
  ]
};
const form={};
export function build(out,d){
  const mesh=out;
  let faces=0;
  const stockLimit=[1000,4000,16000,64000][d];
  const emit=name=>(slot,ref,p,...rest)=>{faces+=p.length-2;return mesh[name](slot,ref,p,...rest)};
  out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')};
  const room=cost=>faces+cost<=stockLimit;
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('967353'),B=C('875243'),U=C('697656'),P=C('b38e69'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 const stone=(x,z,w,h,t,a,c=P,y=0)=>{
 const r=w*.5,v=t*.5;
 l(x,z,[[y-h*.12,r*1.04,v],[y+h*.59,r,v*.86],[y+h*.9,r*.8,v*.84],[y+h,r*.47,v*.63]],c,'stone',5+Math.min(2,d),a);
 };
 const boulders=(x,z,Rx,Rz,count,h,y=0)=>{for(let i=0;i<count;i++){
 let a=tau*i/count,scale=h*(.85+.37*sin(i*4.31));
 stone(x+Rx*cos(a),z+Rz*sin(a),scale*1.32,scale,scale,a,i%3?A:Q,y)
 }};
l(0,0,[[-.61,14.75,12.6],[1.7,13.95,11.4]],T,'base',d?24:14);let n=d?28:14;for(let i=0;i<n;i++){let a=tau*i/n,c=tau*(i+1)/n;f(13.6*cos(a),2.03,11.03*sin(a),13.6*cos(c),2.03,11.03*sin(c),1.17,1.31+.41*cos(i),P,'stone')}for(let s of sides){b(s*4,1.63,0,1,1.31,20,A);b(0,1.51,s*4,25,1.31,1,A)}b(-7,1.51,0,12,1.31,.94,T);if(d)boulders(0,0,13.71,11.09,39,.76,2.39);if(d>1)boulders(0,0,14.24,12.25,92,.63,1.43)
  function exteriorDetails(){
    l(0,0,[[1.56,13.41,11.36],[2.51,11.71,9.14],[3.21,6.55,4.39],[3.51,2.41,2.11]],T,'stone',d?24:12);
 if(d>1)for(let i=0;i<3&&room(1550);i++)boulders(0,0,3.38+i*3,2.72+i*3,27,.63,3.39-.31*i);
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
