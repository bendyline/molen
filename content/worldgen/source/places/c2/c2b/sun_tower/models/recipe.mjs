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
  "id": "sun_tower",
  "title": "Sun Tower",
  "description": "Vancouver newspaper offices with an angled podium, rising hexagonal tower and domed copper roof.",
  "anchor": [
    -123.10806885,
    49.2808383
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by -5 m east and 18 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/sun-tower-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Sun Tower article coordinate -123.108,49.281. 82 m Beaux-Arts domed hexagonal tower above a mapped 33.9 m office range."
    },
    {
      "url": "https://en.wikipedia.org/?curid=2065091",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Sun Tower."
    },
    {
      "url": "https://www.openstreetmap.org/way/299782907",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184671871739, building bounds -30, -4, 15, 41 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/535102785",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184907191617, building_part bounds -7, -3, 15, 41 m in local east and south offsets from story. Height 33.9 m."
    }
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
 
 const skin=C('975941'),fascia=C('62867b'),reveal=skin.map(a=>a*.75),stoneBand=skin.map(a=>a*.63+.32);
 const hall=(x,z,w,t,h,n,c,cap=I,rise=0,y=0,bays=Math.max(3,Math.min(20,Math.round(w/4))))=>{
 
 c=c.map((a,i)=>skin[i]*.79+a*.21);
 cap=cap.map((a,i)=>fascia[i]*.73+a*.27);
 b(x,y-.24,z,w,h+.24,t,c);
 orn(0,12,()=>b(x,y+h-.34,z,w+.284,.159,t+.284,reveal,'stone'));
 if(d)orn(0,24,()=>{b(x,y+h-.179,z,w+.381,.134,t+.381,stoneBand,'stone');b(x,y-.102,z,w+.229,.55,t+.229,reveal,'stone')});
 
 if(rise)roof(out,x,y+h-.07,z,w,t,rise,cap,rise<2?0:Math.min(w,t)*.27,w>=t);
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
hall(8,0,22,41,34,8,B,I);hall(-11,4,16,29,31,8,Q);const copper=C('779686');l(2,-10,[[32,10],[63,10],[64,11.2],[65,10],[69,9.11]],Q,'stone',6,.524);l(2,-10,[[68,9.68],[72,9.34],[76,7.41],[79,4.36],[81.9,.47]],copper,'roof',d?24:10);for(let i=0;i<6;i++){let a=i*tau/6,x=cos(a),z=sin(a);f(2+8.68*x+3.4*z,55,-10+8.68*z-3.4*x,2+8.68*x-3.4*z,55,-10+8.68*z+3.4*x,.35,16.2,G,'glass');if(d)for(let j=0;j<7;j++)f(2+8.68*x+4*z,46.89+j*2.81,-10+8.68*z-4*x,2+8.68*x-4*z,46.89+j*2.81,-10+8.68*z+4*x,.6,.51,P)}
 
 for(const group of ornaments)for(const [n,put] of group)if(limit-used>=n)put();
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
