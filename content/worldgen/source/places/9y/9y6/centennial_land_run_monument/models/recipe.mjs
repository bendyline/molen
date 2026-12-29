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
  "id": "centennial_land_run_monument",
  "title": "Centennial Land Run Monument",
  "description": "A team of horses pulls a wagon beside two mounted riders. Bronze rims, open spokes, tilted hats and forward poses evoke the larger procession.",
  "anchor": [
    -97.50518697,
    35.46113197
  ],
  "heading": -36,
  "estimates": [
    "Offset from the story by 1 m east and -2 m south using the mapped reference. Local X heads -36 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/centennial-land-run-monument-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Centennial Land Run Monument article coordinate -97.505198,35.461114. The article identifies 45 bronze figures at 1.5 times life size. This is a representative original group on the mapped site."
    },
    {
      "url": "https://en.wikipedia.org/?curid=61130499",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Centennial Land Run Monument."
    },
    {
      "url": "https://www.openstreetmap.org/node/1289390105",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17593475434521, Centennial Land Run Monument bounds 1, -2, 1, -2 m in local east and south offsets from story."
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

const c=C('454443'),t=C('493d31'),p=C('544f49')
l(0,0,[[-.23,9,5.74],[.23,8.63,5.39]],A)
const horse=(x,z,j,ride)=>{
 const a=j*.17;
 b(x,1.53,z,2.19,.88,.83,c)
 f(x+.71,2.04,z,x+1.35,2.94-a,z,.57,.57,c)
 f(x+1.21,2.85-a,z,x+1.98,2.59-a,z,.39,.53,c)
 f(x-.95,2.24,z,x-1.92,1.4+a,z,.23,.34,t)
 for(let s of sides)for(let k of sides){
 let xx=x+k*.73+s*(.57-.12*j),yy=.87+.13*s*k
 if(!d){f(x+k*.75,1.84,z+s*.264,xx+.51*k,.22,z+s*.347,.236,.24,c);continue}
 f(x+k*.75,1.84,z+s*.264,xx,yy,z+s*.327,.236,.24,c)
 f(xx,yy,z+s*.327,xx+.51*k,.22,z+s*.347,.172,.19,t)
 if(d)b(xx+.51*k,.205,z+s*.347,.315,.19,.273,t)
 }
 if(ride){
 f(x,2.3,z,x+.22,3.33,z,.65,.52,c)
 l(x+.22,z,[[3.25,.18],[3.49,.21],[3.66,.154]],c,'steel',d?9:5)
 b(x+.22,3.6,z,.82,.074,.73,t);b(x+.22,3.66,z,.41,.215,.4,t)
 for(let s of sides){
 f(x+.11,3.17,z+s*.31,x+.86,2.67,z+s*.26,.17,.167,c)
 f(x,2.48,z+s*.34,x+.225,1.67,z+s*.54,.23,.237,t)
 if(d>1)f(x+.82,2.69,z+s*.26,x+1.71,2.61-a,z+s*.235,.049,.058,t)
 }
 }
 if(d)for(let s of sides)f(x+1.38,2.91-a,z+s*.173,x+1.26,3.29-a,z+s*.24,.114,.138,t)
}
horse(1.44,.91,1,false);horse(1.42,-.9,2,false)
horse(-.47,-3.26,0,true);horse(4.64,2.59,3,true)
b(-3.13,1.22,0,4.32,.78,2.42,c)
for(let s of sides){
 f(-1.39,1.37,.88*s,1.2,1.77,.47*s,.143,.163,c)
 for(let j=0;j<2;j++){
 let n=[5,11,18,28][d],r=j?.81:1.02,x=-4.67+3.07*j,z=s*1.31;
 b(x,r+.142,0,.21,.24,2.8,t)
 for(let k=0;k<n;k++){
 let a=tau*k/n,bb=tau*(k+1)/n,y=r+.23
 f(x+r*cos(a),y+r*sin(a),z,x+r*cos(bb),y+r*sin(bb),z,.152,.13,t)
 if(d&&k%2===0)f(x,y,z,x+r*cos(a),y+r*sin(a),z,.084,.083,p)
 }
 }
 if(d>1)for(let k=0;k<4;k++)b(-3.13,1.258+.21*k,1.21*s,4.31,.041,.051,p)
}

  function exteriorDetails(){
    if(d)for(let s of sides){
 f(-1.41,1.69,s*1.04,1.06,2.38,s*.67,.054,.064,p);
 for(let j=0;j<2;j++)b(-4.67+j*3.07,j?.91:1.06,s*1.28,.36,.28,.58,t);
}
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
