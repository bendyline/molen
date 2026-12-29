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
  "id": "gaarkeuken_lock",
  "title": "Gaarkeuken Lock",
  "description": "Long Dutch canal chamber, paired mitre gates, bollards and blue guard rails beneath a low control house.",
  "anchor": [
    6.31134894,
    53.24891909
  ],
  "heading": -10,
  "estimates": [
    "Offset from the story by 4 m east and -8 m south using the mapped reference. Local X heads -10 degrees clockwise from east. Origin height 0 m above sea datum.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/gaarkeuken-lock-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Gaarkeuken Lock article coordinate 6.3112888888889,53.248847222222. The article describes a 190 m concrete chamber with 16 m gates. Mapped banks give the axis."
    },
    {
      "url": "https://en.wikipedia.org/?curid=80210123",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Gaarkeuken Lock."
    },
    {
      "url": "https://www.openstreetmap.org/way/278972960",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184651061792, building bounds 1, 5, 10, 17 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/62310011",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184434398843, grass bounds -92, 7, -4, 34 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/669002269",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185041091101, grass bounds 11, -9, 104, 17 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/62309936",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184434398768, grass bounds -354, -57, 108, 30 m in local east and south offsets from story."
    }
  ],
  "elevation": 0
};
const form={"w":190,"t":16,"h":2.3};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 // Measure generated triangles while choosing the number of real fittings at each distance.
 let used=0;const writer=out;
 const count=name=>(slot,ref,pts,...args)=>{used+=pts.length-2;writer[name](slot,ref,pts,...args)};
 out={addQuad:count('addQuad'),addTriangle:count('addTriangle'),addConvexPolygon:count('addConvexPolygon')};
 const limit=[990,3970,15950,63800][d],room=n=>limit-used>=n;
 
 // House elements keep useful features at a distance. Complete groups of smaller details
 // enter with the remaining budget, in the order skyline trim, bays, roof and masonry.
 const phases=Array.from({length:8},()=>[]),defer=(p,n,f)=>phases[p].push([n,f]);
 const fill=()=>{for(let list of phases)for(let [cost,put] of list)if(room(cost))put()};
 const shade=(color,a)=>color.map(v=>a*v);
 const blue=C('46697e'),ash=C('a99886'),oak=C('78513a'),dusk=C('364248'),cream=C('e3cb9e'),russet=C('a34e32'),mint=C('78a794');
 
 const skin=C('8f8c79'),fascia=C('575954'),reveal=skin.map(a=>a*.75),stoneBand=skin.map(a=>a*.63+.32);
 const hall=(x,z,w,t,e,levels=2,c=B,top=I,rise=Math.min(2.9,.25*Math.min(w,t)),opt='')=>{
 const metal=opt.includes('metal'),hip=opt.includes('hip'),plain=opt.includes('plain'),gable=!hip&&rise>0;
 const off=rise?.28:.12,axis=w>=t,W0=axis?w:t,T0=axis?t:w;
 const slot=opt.includes('stone')?'stone':metal?'steel':'wall',edge=c===W?A:c===B?P:c===K?S:W;
 
 c=c.map((a,i)=>a*.217+skin[i]*.783);
 top=top.map((a,i)=>a*.293+fascia[i]*.707);
 b(x,-.28,z,w,e+.28,t,c,slot)
 if(!rise)b(x,e-.029,z,w+.3,.32,t+.3,top,'roof')
 else roof(out,x,e-.068,z,w,t,rise,top,hip?Math.min(W0*.41,T0*.42):0,axis)
 const wide=axis?x:z;
 const slope=(u,y,v,u1,y1,v1,a,h,c,slot='roof')=>axis?f(x+u,y,z+v,x+u1,y1,z+v1,a,h,c,slot):f(x+v,y,z+u,x+v1,y1,z+u1,a,h,c,slot)
 defer(0,24,()=>{b(x,-.26,z,w+.264,.73,t+.264,S,'base');b(x,e-.24,z,w+.21,.21,t+.21,edge,'steel')})
 const cw=levels>0?Math.min(4.2,e/levels):2.9;
 for(let side=0;side<2;side++){
 let dir=side===0,width=dir?w:t,dep=dir?t:w;
 let bays=plain?0:Math.max(1,Math.min(32,Math.round(width/(metal?6.78:3.34)))), story=e/Math.max(1,levels);
 const dx=width/bays;
 for(let sign of sides){
 const face=(u,y,q,a,h,v,c,slot='steel')=>dir?b(x+u,y,z+sign*(dep/2+q),a,h,v,c,slot):b(x+sign*(dep/2+q),y,z+u,v,h,a,c,slot)
 const brace=(u,y,v,u1,y1,v1,a,h,c,m='steel')=>dir?f(x+u,y,z+sign*(dep/2+v),x+u1,y1,z+sign*(dep/2+v1),a,h,c,m):f(x+sign*(dep/2+v),y,z+u,x+sign*(dep/2+v1),y1,z+u1,a,h,c,m)
 
 defer(0,12,()=>face(0,e-.46,.067,width,.094,.212,reveal));
 if(d)defer(1,24,()=>{face(0,e-.324,.093,width+.097,.08,.22,stoneBand);face(0,.383,.103,width+.21,.107,.109,reveal)});
 if(d>1){
 const ribs=Math.min(96,Math.ceil(width/1.13));for(let a=0;a<ribs;a++){
 const u=width*((a+.5)/ribs-.5);
 defer(3,12,()=>face(u,.51,.024,.048,e-.99,.079,stoneBand));
 }
 }
 if(!plain)for(let i=0;i<bays;i++){
 let u=-width/2+(i+.5)*dx,win=dx*(metal?.736:opt.includes('glass')?.899:.526),h=Math.min(story*.64,metal?4.7:2.81),door=dir&&i===Math.floor(bays/2)&&sign===1;
 for(let j=0;j<levels;j++){
 let y=j*story+Math.min(2,(story-h)*.51),entrance=door&&j===0;
 if(entrance){
 let D=Math.min(story*.84,5.1),dw=dx*(metal?.86:.67);
 defer(0,24,()=>{face(u,.033,.053,dw,D,.26,metal?S:oak);face(u,D,.141,dw+.41,.22,.61,edge)})
 defer(1,48,()=>{for(let s of sides)face(u+s*(dw*.5+.113),.12,.037,.19,D,.37,edge);face(u,.027,.45,dw+.79,.21,1.13,A);face(u,.076,.19,.087,D-.12,.094,K)})
 if(d>1)defer(5,144,()=>{for(let k=0;k<10;k++)face(u+(k-4.5)*dw*.094,.249,.195,dw*.083,D-.36,.048,metal?S:T);
 for(let s of sides)face(u+.24*s,1.04,.249,.067,.37,.089,Y)})
 continue;
 }
 if(!d){
  if(i===0)defer(1,12,()=>face(0,y,.021,width*.928,h,.157,G,'glass'))
  continue;
 }
 defer(1,12,()=>face(u,y,.039,win,h,.194,G,'glass'))
 if(d>1){
 
 defer(2,12,()=>face(u,y+h+.173,.097,win+.345,.085,.282,reveal));
 if(d===3)for(let k of sides)defer(4,12,()=>face(u+k*(win*.5+.166),y-.137,.048,.057,h+.307,.23,stoneBand));
 defer(2,24,()=>{face(u,y-.145,.06,win+.31,.145,.352,edge);face(u,y+h,.053,win+.25,.171,.347,edge)})
 defer(3,48,()=>{for(let k of sides)face(u+(win*.5+.068)*k,y,.048,.129,h,.304,edge);face(u,y,.147,.064,h,.068,edge);face(u,y+h*.54,.146,win,.064,.068,edge)})
 }
 if(d===3){
  defer(5,60,()=>{for(let k of sides){face(u+k*win*.24,y,.147,.032,h,.052,edge);face(u,y+h*(.506+k*.245),.145,win,.031,.053,edge)}face(u,y-.21,.039,win+.14,.081,.29,edge)})
  if(opt.includes('arch'))defer(5,96,()=>{for(let k=0;k<8;k++){
   let theta=tau*k/16,g=tau*(k+1)/16;
   brace(u+win*.53*cos(theta),y+h+.38*sin(theta),.165,u+win*.53*cos(g),y+h+.38*sin(g),.165,.138,.18,edge)
  }})
 }
 }
 if(d&&i>0)defer(3,12,()=>face(u-dx*.5,.25,.042,metal?.24:.196,e-.41,.27,shade(c,.828)))
 }
 if(d)for(let s of sides)defer(2,24,()=>{face(s*(width/2-.23),.27,.078,.38,e-.37,.213,edge);face(s*(width/2-.57),.19,.179,.113,e-.34,.125,I)})
 if(d>=2)for(let i=1;i<levels;i++)defer(3,12,()=>face(0,i*story,.026,width-.18,.141,.23,shade(edge,.92)))
 if(d===3){
 let nx=Math.ceil(width/(metal?.62:1.12)),ny=Math.ceil(e/(metal?1.02:.46));
 for(let j=0;j<ny;j++)defer(7,12*nx,()=>{for(let k=0;k<nx;k++)face((k+.5)*width/nx-width/2,j*e/ny+.02,.02,width/nx-.024,e/ny-.037,.062,shade(c,.92+.071*sin(k*30+j*13)),slot)})
 }
 }
 }
 if(d>=1){
 for(let s of sides){
 defer(2,12,()=>slope(-W0*.5-off,e+.018,s*(T0*.5+off),W0*.5+off,e+.018,s*(T0*.5+off),.12,.13,S,'steel'))
 if(rise){
 let cols=Math.ceil(W0/(d===1?1.64:d===2?.88:.43));
 for(let i=0;i<cols;i++){
 let u=(i+.5)*W0/cols-W0/2,end=hip?Math.min(1,(W0*.5+.24-Math.abs(u))/Math.min(W0*.41,T0*.42)):1;
 defer(4,12,()=>slope(u,e+.115,s*(T0*.5+.275),u,e+.113+(rise-.17)*end,s*((T0*.5+.275)*(1-end)+.074*end),.063,.081,shade(top,.82)))
 }
 if(d===3&&rise>.26){
 let rows=Math.ceil(T0/(metal?1.91:.75));
 for(let i=1;i<rows;i++){let u=i/rows,v=(T0*.5+.29)*(1-u)+.078*u,y=e+.119+(rise-.17)*u,r=W0*.5+.27-(hip?Math.min(W0*.41,T0*.42)*u:0);
 defer(4,12,()=>slope(-r,y,v*s,r,y,v*s,.054,.061,shade(top,1.12)))}
 }
 }else{
 defer(2,12,()=>slope(-W0*.5,e+.31,T0*.49*s,W0*.5,e+.31,T0*.49*s,.28,.266,edge))
 if(d>1)for(let k=0;k<Math.min(W0/2,44);k++)defer(4,12,()=>slope(k*2-W0*.5,e+.306,0,k*2-W0*.5,e+.306,s*T0*.48,.041,.049,shade(top,.86)))
 }
 }
 }
 };
 const stack=(x,z,h,r,c=B,a=.65)=>{
 let n=[8,14,24,40][d]
 l(x,z,[[-.49,r],[h-.4,r*a],[h,r*a*1.08]],c,'wall',n)
 defer(0,4*n,()=>l(x,z,[[h-.155,r*a*1.036],[h+.019,r*a*.97]],K,'steel',n))
 if(d){
 for(let i=0;i<5;i++){let t=(i+1)/5.25,r0=r*(1+(a-1)*t)+.065;defer(2,4*n,()=>l(x,z,[[h*t,r0],[h*t+.11,r0]],I,'steel',n))}
 defer(1,12,()=>b(x,-.36,z,r*2.28,h*.13,r*2.28,S,'base'))
 if(d===3)for(let j=1;j<h/.48;j++){let y=j*.48,r0=r*(1+(a-1)*y/h)+.026;defer(6,68,()=>l(x,z,[[y,r0],[y+.033,r0]],shade(c,.78),'wall',17))}
 }
 };
 const kiln=(x,z,h,w,c=I)=>{
 const r=w*.694;
 l(x,z,[[h-.34,r],[h+w*.35,r*.24],[h+w*.45,r*.25]],c,'roof',4,Math.PI/4);
 l(x,z,[[h+w*.43,r*.33],[h+w*.49,r*.33],[h+w*.62,.063]],c,'roof',4,Math.PI/4);
 if(d)for(let s of sides){defer(1,24,()=>{b(x+.13*w*s,h+w*.32,z,.16,w*.154,w*.31,W);b(x,h+w*.32,z+.13*w*s,w*.31,w*.154,.16,W)})
 if(d>1)for(let i=1;i<=6;i++){let u=i/7,y=h+w*.35*u-.34+.34*u,q=w*(.49-.37*u);defer(4,24,()=>{b(x+q*s,y,z,.17,.12,q*2,A);b(x,y,z+q*s,q*2,.12,.17,A)})}
 }
 };

 const {w,t,h}=form;
 for(let s of sides){
 let z=s*(t*.5+1.83);
 b(0,-.4,z,w+17,h+.4,3.66,A,'base');b(0,h-.16,z,w+17,.25,3.88,P,'stone');
 for(let i=-1;i<=1;i++)b((w*.5+1.5)*i,h+.96,z+s*1.52,i?14:w,.104,.132,blue,'steel')
 let n=Math.ceil(w/2.43);
 for(let i=0;i<=n;i++){
 let x=w*(i/n-.5);
 defer(1,12,()=>b(x,h,z+s*1.5,.114,1.12,.129,blue,'steel'))
 if(i%3===0)defer(2,48,()=>{l(x,z-s*.91,[[h,.23],[h+.61,.23],[h+.74,.36]],I,'steel',8)})
 if(d>=2)for(let j=0;j<4;j++)defer(3,12,()=>b(x,h+.21+j*.195,z+s*1.5,w/n,.061,.066,A,'steel'))
 if(d===3)for(let j=0;j<14;j++)defer(5,12,()=>b(x,h+.236,z+s*(1.25-j*.19),.17,.082,.136,S,'steel'))
 }
 for(let k of sides){
 let u=k*w/2;
 b(u,-.2,z+s*2.71,9,h+.71,4,A,'base');
 let gate=(v,y,dx=0)=>[u+k*(v*t*.138+dx),y,s*t*.5*(1-v)]
 beam(out,'steel',gate(0,h/2),gate(1,h/2),.61,h+.53,I)
 for(let i=0;i<6;i++)defer(0,12,()=>beam(out,'steel',gate(0,i*h*.19,.29),gate(1,i*h*.19,.29),.18,.097,blue))
 for(let j=0;j<12;j++)defer(2,12,()=>beam(out,'steel',gate(j/12,.08,.34),gate(j/12,h+.17,.34),.137,.145,K))
 }
 }
hall(-2,19,8.71,9.3,5.46,2,A,I,1.1,'glass')
 fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
