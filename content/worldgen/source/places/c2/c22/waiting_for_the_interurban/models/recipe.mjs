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
  "id": "waiting_for_the_interurban",
  "title": "Waiting for the Interurban",
  "description": "Six abstract cast-aluminum commuters and a small dog beneath an open timber canopy.",
  "anchor": [
    -122.34949338,
    47.64945508
  ],
  "heading": -20,
  "estimates": [
    "Offset from the story by -37 m east and 5 m south using the mapped reference. Local X heads -20 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/waiting-for-the-interurban-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Waiting for the Interurban article coordinate -122.349,47.6495. Fremont artwork with six commuters and a dog. Original standing figures at the sculpture and pergola POIs."
    },
    {
      "url": "https://en.wikipedia.org/?curid=5278731",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Waiting for the Interurban."
    },
    {
      "url": "https://www.openstreetmap.org/node/1322649036",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17593508693452, Waiting for the Interurban bounds -36, 5, -36, 5 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/node/3211770251",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17595397814667, Pergola At Waiting For The Interurban bounds -39, 4, -39, 4 m in local east and south offsets from story."
    }
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('7d8080'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('4d5559'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

const person=(x,y,z,h,c,pose='drape')=>{
 const v=(a,b,c)=>[x+a*h,y+b*h,z+c*h],point=(a,b,c,r,w)=>l(x+a*h,z+c*h,[[y+(b-w)*h,r*h*.63],[y+b*h,r*h],[y+(b+w)*h,.69*r*h]],C0,'steel',[5,7,10,14][d]);
 const C0=c,bars=(a,r,b)=>beam(out,'steel',v(...a),v(...b),h*r,h*r,c);
 if(!d){b(x,y,z,.28*h,.82*h,.22*h,c);b(x,y+.81*h,z,.16*h,.19*h,.16*h,c);for(let s of sides)bars([s*.11,.72,0],.11,[s*.153,.46,.09]);return}
 if(pose==='drape')l(x,z,[[y,.17*h],[y+h*.37,.12*h],[y+h*.7,.169*h],[y+h*.81,.08*h]],c,'steel',[6,9,13,18][d]);
 else for(let s of sides){let k=pose==='kick'?s*.26:s*.074;bars([s*.057,.46,0],.096,[k,.04,.04*s]);b(x+k*h,y,z+.04*s*h+.03*h,.12*h,.067*h,.18*h,c,'steel')}
 b(x,y+.4*h,z,.243*h,.4*h,.162*h,c,'steel');
 b(x,y+.777*h,z,.072*h,.09*h,.08*h,c);
 point(0,.91,.02,.079,.09);
 for(let s of sides){let kick=pose==='kick',outward=pose==='open',x0=s*(outward?.31:kick?.21:.158),y0=outward?.76:.51;
 bars([s*.092,.75,0],.087,[x0,y0,.045]);
 bars([x0,y0,.045],.078,[s*(outward?.5:kick?.23:.06),outward?.8:kick?.77:.51,kick?.26:.14]);
 if(d>1)point(s*(outward?.5:kick?.23:.06),outward?.8:kick?.77:.51,kick?.26:.14,.049,.05);
 }
 if(d===3&&pose==='drape')for(let i=-2;i<=2;i++)bars([i*.052,.04,.113],[.032][0],[i*.034,.55,.123]);
};
b(0,-.17,0,6.6,.34,2.34,S);for(let s of sides)for(let t of sides)b(3*s,.06,.86*t,.18,2.71,.18,T);for(let s of sides)b(0,2.57,.83*s,6.61,.23,.21,T);for(let j=-5;j<=5;j++)b(j*.61,2.75,0,.13,.19,2.64,T);for(let i=0;i<6;i++)person(i*.88-2.21,.169,.15*cos(i),1.72+.12*sin(i),A,i===3?'drape':'work');b(.64,.43,.82,.62,.27,.22,A);b(.97,.54,.82,.24,.33,.25,A);for(let s of sides)for(let t of sides)b(.64+.23*s,.15,.82+t*.09,.06,.34,.08,A)
  function exteriorDetails(){
    if(d)for(let i of [0,1,3,5]){
 let h=1.72+.12*sin(i),x=i*.88-2.21,z=.15*cos(i);
 l(x,z,[[.132+h,.184],[.169+h,.173],[.24+h,.109]],S,'steel',11);
 b(x,.124+h,z+.131,.31,.053,.19,I);
}
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
