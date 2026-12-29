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
  "id": "national_monument_to_the_immigrant",
  "title": "National Monument to the Immigrant",
  "description": "A bronze family on a raised stone platform, backed by a tall, narrow commemorative slab.",
  "anchor": [
    -51.15815259,
    -29.16740898
  ],
  "heading": -25,
  "estimates": [
    "Offset from the story by -9 m east and 1 m south using the mapped reference. Local X heads -25 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/national-monument-to-the-immigrant-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "National Monument to the Immigrant article coordinate -51.15806,-29.1674. The bronze farming couple and child measure roughly 4.5 m. Center is the mapped Monumento ao Imigrante."
    },
    {
      "url": "https://en.wikipedia.org/?curid=73913922",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for National Monument to the Immigrant."
    },
    {
      "url": "https://www.openstreetmap.org/way/337594296",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184709683128, Monumento ao Imigrante bounds -9, 1, -9, 1 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/node/6319872106",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17598505916522, museum bounds -11, 2, -11, 2 m in local east and south offsets from story."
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
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('d6cfc6'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

const person=(x,y,z,h,c,pose='drape')=>{
 const v=(a,b,c)=>[x+a*h,y+b*h,z+c*h],point=(a,b,c,r,w)=>l(x+a*h,z+c*h,[[y+(b-w)*h,r*h*.63],[y+b*h,r*h],[y+(b+w)*h,.69*r*h]],C0,'steel',[5,7,10,14][d]);
 const C0=c,bars=(a,r,b)=>beam(out,'steel',v(...a),v(...b),h*r,h*r,c);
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
b(0,-.32,0,14,3.5,6.74,S,'stone');b(0,3,0,8.28,1.53,4.1,T,'stone');b(0,4.44,-1.5,2.34,11.74,.84,P);for(let i=0;i<7;i++)b(0,0,3.44+i*.38,10.51,3.16-i*.44,.41,A,'stone');let m=C('4d5349');person(-1.03,4.48,.25,4.5,m,'work');person(1.06,4.48,.25,4.12,m);person(.94,6.33,.92,1.22,m,'child');f(-1.75,4.51,1.11,-1.25,7.04,.86,.11,.14,m)
  function exteriorDetails(){
    if(room(12))b(0,16.11,-1.49,2.46,.29,1.12,A,'stone');
 if(d)for(let i=0;i<4;i++)b(0,7.41+2.04*i,-1.09,1.78,.91,.17,A,'stone');
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
