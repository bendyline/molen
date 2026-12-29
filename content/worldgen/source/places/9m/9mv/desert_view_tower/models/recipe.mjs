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
  "id": "desert_view_tower",
  "title": "Desert View Tower",
  "description": "Low stone gallery wrapped around a five-level desert lookout capped by a projecting glazed lantern.",
  "anchor": [
    -116.09962581,
    32.65923886
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by -43 m east and -8 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/desert-view-tower-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Desert View Tower article coordinate -116.099167,32.659167. Five storeys of stone on a hillside. Landmark POI near Kumeyaay Highway is offset west of story pin."
    },
    {
      "url": "https://en.wikipedia.org/?curid=36537533",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Desert View Tower."
    },
    {
      "url": "https://www.openstreetmap.org/node/1052984197",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17593239028613, Desert View Tower bounds -43, -8, -43, -8 m in local east and south offsets from story."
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
l(0,0,[[-.7,10],[3.6,10],[4.18,9.5]],C('988575'),'stone',12);l(0,0,[[3,4.7],[14.62,3.11],[15,4.17],[15.38,4.17]],P,'stone');l(0,0,[[15.3,3.92],[17.31,3.89]],G,'glass');l(0,0,[[17.19,4.44],[18.41,1.1]],I,'roof');if(d)for(let i=0;i<12;i++){let a=i*tau/12;b(3.86*cos(a),15,3.86*sin(a),.26,2.41,.26,W);b(9.66*cos(a+.26),.83,9.66*sin(a+.26),1,1.88,.99,G,'glass')}if(d>1)for(let j=0;j<4;j++)b(0,5.11+2.37*j,4.42-j*.32,.82,1.21,.36,I)
if(d)for(let i=0;i<16;i++){let a=tau*i/16;
 f(3.1*cos(a),14.74,3.1*sin(a),4.83*cos(a),14.74,4.83*sin(a),.167,.219,I)
}
if(d>1)for(let i=0;i<(d===3?64:28);i++){
 let m=d===3?64:28,n=d===3?47:15;
 for(let j=0;j<n;j++){
 let t=tau*(i+.5*(j%2))/m,u=t+tau*.97/m,y=4.26+10.26*(j+.5)/n,r=4.71-.137*(y-3);
 f(r*cos(t),y,r*sin(t),r*cos(u),y,r*sin(u),.122+.058*cos(21*i+j),9.78/n,C(['887768','9c8e7d','827864'][(i+j*13)%3]),'stone')
 }
}

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
