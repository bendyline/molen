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
  "id": "statue_of_bruce_lee_mostar",
  "title": "Statue of Bruce Lee, Mostar",
  "description": "A small bronze martial-arts tribute in a wide stance on a light stone block.",
  "anchor": [
    17.80439763,
    43.3428539
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by 16 m east and -6 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/statue-of-bruce-lee-mostar-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Statue of Bruce Lee, Mostar article coordinate 17.8042,43.3428. Original simplified park tribute at the mapped monument. Qualla gives 1.68 m figure height. No portrait details."
    },
    {
      "url": "https://en.wikipedia.org/?curid=13249859",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Statue of Bruce Lee, Mostar."
    },
    {
      "url": "https://www.openstreetmap.org/node/13718381702",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17605904426118, Bruce Lee Monument bounds 16, -6, 16, -6 m in local east and south offsets from story."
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

const person=(x,y,z,h,c,pose='drape')=>{
 const v=(a,b,c)=>[x+a*h,y+b*h,z+c*h],point=(a,b,c,r,w)=>l(x+a*h,z+c*h,[[y+(b-w)*h,r*h*.63],[y+b*h,r*h],[y+(b+w)*h,.69*r*h]],C0,'steel',[5,7,10,14][d]);
 const C0=c,bars=(a,r,b)=>beam(out,'steel',v(...a),v(...b),h*r,h*r,c);
 if(pose==='drape')l(x,z,[[y,.17*h],[y+h*.37,.12*h],[y+h*.7,.169*h],[y+h*.81,.08*h]],c,'steel',[6,9,13,18][d]);
 else for(let s of sides){let k=pose==='kick'?s*.26:s*.074;bars([s*.057,.46,0],.112,[s*.212,.257,s*.062]);bars([s*.212,.257,s*.062],.087,[k,.04,.04*s]);b(x+k*h,y,z+.04*s*h+.03*h,.12*h,.067*h,.18*h,c,'steel')}
 b(x,y+.4*h,z,.243*h,.4*h,.162*h,c,'steel');
 b(x,y+.777*h,z,.072*h,.09*h,.08*h,c);
 point(0,.91,.02,.079,.09);
 for(let s of sides){let kick=pose==='kick',outward=pose==='open',x0=s*(outward?.31:kick?.21:.158),y0=s===1?.63:.513;
 bars([s*.092,.75,0],.087,[x0,y0,.045]);
 bars([x0,y0,.045],.078,[s*(outward?.5:kick?(s===1?.278:.145):.06),outward?.8:kick?(s===1?.827:.64):.51,kick?(s===1?.33:.121):.14]);
 if(d>1)point(s*(outward?.5:kick?(s===1?.278:.145):.06),outward?.8:kick?(s===1?.827:.64):.51,kick?(s===1?.33:.121):.14,.049,.05);
 }
 if(d===3&&pose==='drape')for(let i=-2;i<=2;i++)bars([i*.052,.04,.113],[.032][0],[i*.034,.55,.123]);
};
b(0,-.17,0,1.86,.54,1.31,Q,'stone');b(0,.32,0,1.62,.16,1.12,I);b(0,.04,.67,.76,.24,.071,Y,'steel');person(0,.46,0,1.68,C("926032"),'kick');if(d)for(let s of sides)f(s*.11,1.43,.16,0,1.7,.16,.035,.056,K)
  function exteriorDetails(){
    if(d){
      let bronze=C('956235'),n=[5,9,15,28][d]
      l(0,0,[[1.069,.188,.132],[1.213,.206,.147],[1.503,.243,.158],[1.72,.264,.16],[1.8,.169,.127]],bronze,'steel',n)
      l(0,.019,[[2.031,.152,.155],[2.124,.14,.144],[2.173,.071,.109]],C('724721'),'steel',n)
      for(let s of sides){
        let x=s*.356
        l(x,s*.107,[[.79,.069],[.889,.105],[.974,.083]],bronze,'steel',n)
        l(s*.165,0,[[1.611,.108],[1.711,.143],[1.79,.076]],bronze,'steel',n)
        if(d>1)for(let j=0;j<4;j++)f(.027*s,1.241+j*.121,.151,.21*s,1.273+j*.127,.108,.022,.019,bronze)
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
