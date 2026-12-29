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
  "id": "quiver_tree_forest",
  "title": "Quiver Tree Forest",
  "description": "Namibian aloe grove with thick pale trunks, paired forked boughs, angular rosettes and scattered ochre stones.",
  "anchor": [
    18.237002,
    -26.480012
  ],
  "heading": 0,
  "estimates": [
    "Use the public story point as the approximate center. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/quiver-tree-forest-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Quiver Tree Forest article coordinate 18.237002,-26.480012. Representative quiver trees with forked branches among rocks. Individual tree positions are interpretive."
    },
    {
      "url": "https://en.wikipedia.org/?curid=29385054",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Quiver Tree Forest."
    }
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('60603a'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
for(let i=0;i<7;i++){let x=8*sin(2.36*i),z=i*4-12,h=3.12+.72*cos(i),c=C('946b4d');l(x,z,[[-.41,.7],[h,.34]],c,'wall',[5,9,12,20][d]);for(let j=0;j<3;j++){let a=tau*j/3+i,u=x+1.62*cos(a),v=z+1.62*sin(a);f(x,h-.26,z,u,h+1.74,v,.49,.44,c);l(u,v,[[h+1.52,.28],[h+2.33,d?1.09:1.57],[h+(d?2.5:3.62),d?.51:1.12]],U,'wall',[4,7,10,14][d]);if(d)for(let s of sides){let m=u+s*.8*sin(a),p=v+s*.8*cos(a);f(u,h+1.53,v,m,h+2.82,p,.22,.21,c);l(m,p,[[h+2.69,.21],[h+3.41,.89],[h+3.65,.1]],C('778940'),'wall',[4,4,7,9][d]);if(d>1)for(let k=0;k<7;k++)f(m,h+3.06,p,m+cos(k),h+3.76,p+sin(k),.19,.09,U)}}for(let j=0;j<(d?3:1);j++)l(x+2*cos(j*2),z+2*sin(j*2),[[-.24,1.12],[1.19,.75]],T,'stone',d?5:4)}
  function exteriorDetails(){
    if(d>1)for(let i=0;i<7;i++)for(let j=0;j<3;j++){
 let x=8*sin(2.36*i),z=i*4-12,h=3.12+.72*cos(i),a=tau*j/3+i;
 for(let k=0;k<8;k++)f(x+1.62*cos(a),h+2.23,z+1.62*sin(a),x+1.62*cos(a)+.61*sin(k),h+2.83+.19*cos(k),z+1.62*sin(a)+.63*cos(k),.11,.17,U,'wall');
}
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
