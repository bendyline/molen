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
  "id": "will_rogers_shrine_of_the_sun",
  "title": "Will Rogers Shrine of the Sun",
  "description": "Will Rogers Memorial tower in rose granite with chime openings, terraces and stepped crown.",
  "anchor": [
    -104.86263702,
    38.77238392
  ],
  "heading": 54,
  "estimates": [
    "Offset from the story by -36 m east and -18 m south using the mapped reference. Local X heads 54 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/will-rogers-shrine-of-the-sun-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Will Rogers Shrine of the Sun article coordinate -104.86222222222221,38.77222222222222. commemorative tower and chapel in Colorado Springs, Colorado"
    },
    {
      "url": "https://en.wikipedia.org/?curid=5098993",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Will Rogers Shrine of the Sun."
    },
    {
      "url": "https://www.openstreetmap.org/way/218012420",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184590101252, Will Rogers - Shrine of the Sun bounds -36, -18, -36, -18 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/218012420",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184590101252, building bounds -40, -23, -31, -13 m in local east and south offsets from story. Height 20 m."
    }
  ],
  "footprint": [
    10,
    8
  ]
};
const form={};
export function build(out,d){
 const writer=out;let used=0;
 const count=name=>(slot,ref,pts,...args)=>{used+=pts.length-2;writer[name](slot,ref,pts,...args)};
 out={addQuad:count('addQuad'),addTriangle:count('addTriangle'),addConvexPolygon:count('addConvexPolygon')};
 const limit=[985,3980,15950,63950][d],ornaments=[[],[],[],[]],orn=(p,n,fn)=>ornaments[p].push([n,fn]);
 
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 // Individual hall blocks, trim and glazing follow the bay rhythm on all four elevations.
 
 const skin=C('b0916f'),fascia=C('9c8160'),reveal=skin.map(a=>a*.75),stoneBand=skin.map(a=>a*.63+.32);
 const hall=(x,z,w,t,h,n,c,cap=I,rise=0,y=0,bays=Math.max(3,Math.min(20,Math.round(w/4))))=>{
 
 c=c.map((a,i)=>skin[i]*.79+a*.21);
 cap=cap.map((a,i)=>fascia[i]*.73+a*.27);
 b(x,y-.24,z,w,h+.24,t,c);
 orn(0,12,()=>b(x,y+h-.34,z,w+.284,.159,t+.284,reveal,'stone'));
 if(d)orn(0,24,()=>{b(x,y+h-.179,z,w+.381,.134,t+.381,stoneBand,'stone');b(x,y-.102,z,w+.229,.55,t+.229,reveal,'stone')});
 
 if(rise)roof(out,x,y+h-.07,z,w,t,rise,cap,rise<2?0:Math.min(t*.27,w*.33));
 else b(x,y+h-.15,z,w+.5,.54,t+.5,cap,'roof');
 if(d===0)return;
 for(let k=0;k<2;k++)for(let s of sides){
 const span=k?t:w,q=k?w:t,N=k?Math.max(2,Math.round(t*bays/w)):bays,dx=span/N;
 const box=(u,v,W,H,T,C0,S0='glass')=>b(x+(k?s*q/2:u),y+v,z+(k?u:s*q/2),k?T:W,H,k?W:T,C0,S0);
 
 const edge=(u,v,a,H,proj,C0)=>b(x+(k?s*(q/2+proj):u),y+v,z+(k?u:s*(q/2+proj)),k?.085:a,H,k?a:.085,C0,'wall');
 if(d>1){
 for(let i=0;i<=N;i++)orn(2,24,()=>{let u=dx*i-span*.5;edge(u,h-.572,.39,.211,.168,stoneBand);edge(u,.141,.462,.48,.159,reveal)});
 }
 for(let j=0;j<n;j++){
 if(n===4&&k===0&&s>0&&j===3)continue;
 let v=(j+.27)*h/n;
 if(d===1)box(0,v,span*.91,h/n*.53,.14,G);
 else for(let i=0;i<N;i++){
 let u=dx*(i+.5)-span/2;
 box(u,v,dx*.59,h/n*.56,.15,G);
 
 orn(1,36,()=>{for(let a of sides)edge(u+a*(dx*.295+.044),v,.099,h/n*.56,.093,stoneBand);edge(u,v+h/n*.56,dx*.68,.132,.112,stoneBand)});
 if(d===3){
 orn(2,24,()=>{edge(u,v+h/n*.361,dx*.592,.068,.087,fascia);edge(u,v+h/n*.56+.146,dx*.73,.06,.176,reveal)});
 for(let a of sides)orn(3,12,()=>edge(u+a*dx*.143,v,.041,h/n*.55,.082,fascia));
 }
 if(d===3){box(u,v-.15,dx*.72,.15,.31,P,'wall');box(u,v,.084,h/n*.55,.19,I,'steel')}
 }
 }
 if(d>1)for(let i=0;i<=N;i++)box(i*dx-span/2,0,.22,h,.32,c,'stone')
 }
 };
 const stack=(x,z,r,h,c)=>{l(x,z,[[-.73,r*1.2],[h*.74,r*.81],[h,r*.68]],c,'stone',d===0?8:18);if(d)for(let j of [.54,.78,.96])l(x,z,[[h*j,r*(1.23-.46*j)],[h*j+.39,r*(1.23-.46*j)]],I,'steel',d>1?22:12)};
 const tank=(x,z,r,h,c=A)=>{l(x,z,[[-.34,r],[h,r],[h+r*.39,r*.22]],c,'steel',d?18:8);if(d>1)for(let j of [.27,.63,.96])l(x,z,[[h*j,r+.087],[h*j+.17,r+.087]],I,'steel',d===2?20:32)};
const pink=C('bb9681');hall(0,0,8.6,6.42,18.2,4,pink,A);hall(-3,2,6.33,5,6,2,pink);hall(1,0,6,5,3,1,pink,S,1.3,18.52);for(let s of sides){b(4*s,0,3,1,20,1,P);b(s*1.4,14.1,3.3,1.48,3.5,.3,K)}if(d>1)for(const s of sides){b(1.4*s,13.92,3.37,1.76,.21,.45,P);b(1.4*s,17.55,3.37,1.75,.21,.45,P);if(d===3)for(let j=0;j<9;j++)b(1.4*s,14.32+j*.35,3.464,1.37,.084,.078,I,'steel')}if(d)for(let i=0;i<19;i++)b(1.5,0,6-i*.16,2.6,.18+i*.12,.19,P);if(d===3)for(let j=0;j<34;j++)for(let s of sides)b(4*s,j*.54,3,.99,.49,1.07,j%3?pink:P)
 
 for(const group of ornaments)for(const [n,put] of group)if(limit-used>=n)put();
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
