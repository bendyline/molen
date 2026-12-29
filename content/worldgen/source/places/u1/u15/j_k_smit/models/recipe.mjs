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
  "id": "j_k_smit",
  "title": "J. & K. Smit Shipyard",
  "description": "Smit yard frontage, brick works absorbed between ribbed fabrication halls and a projecting blue gable.",
  "anchor": [
    4.62863398,
    51.88293656
  ],
  "heading": 1,
  "estimates": [
    "Offset from the story by 56 m east and 62.5 m south using the mapped reference. Local X heads 1 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/j-k-smit-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "J. & K. Smit Shipyard article coordinate 4.627819,51.883498. The article describes older brick ranges now surrounded by larger halls."
    },
    {
      "url": "https://en.wikipedia.org/?curid=67226772",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for J. & K. Smit Shipyard."
    },
    {
      "url": "https://www.openstreetmap.org/way/267410534",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184639499366, building bounds -15, 13, 127, 112 m in local east and south offsets from story."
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
 const hall=(x,z,w,t,e,levels=2,c=B,top=I,rise=Math.min(2.9,.25*Math.min(w,t)),opt='')=>{
 const metal=opt.includes('metal'),hip=opt.includes('hip'),plain=opt.includes('plain'),gable=!hip&&rise>0;
 const off=rise?.28:.12,axis=w>=t,W0=axis?w:t,T0=axis?t:w;
 const slot=opt.includes('stone')?'stone':metal?'steel':'wall',edge=c===W?A:c===B?P:c===K?S:W;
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

 // Decorative folded metal siding. These are generalized exterior studies.
 const jacket=(x,z,w,t,y,h,c,accent=W,step=4.5)=>{
 const horiz=(y0,size,a,mat)=>{for(let s of sides){b(x,y0,z+s*(t/2+.039),w+.41,size,a,mat,'steel');b(x+s*(w/2+.057),y0,z,a,size,t+.55,mat,'steel')}};
 defer(0,96,()=>{horiz(y+h*.81,h*.138,.46,accent);horiz(y+h*.129,.61,.36,accent)})
 for(let k=0;k<2;k++){
 let length=k?t:w,dep=k?w:t;
 for(let s of sides){
 const strip=(u,y0,q,a,v,r,col)=>k?b(x+s*(dep/2+q),y0,z+u,r,v,a,col,'steel'):b(x+u,y0,z+s*(dep/2+q),a,v,r,col,'steel')
 let n=Math.max(2,Math.round(length/step)),dx=length/n;
 for(let i=1;i<n;i++)defer(2,12,()=>strip(-length/2+dx*i,y+.22,.213,.28,h-.39,.28,shade(c,.83)))
 if(d>1)for(let j=1;j<h/3.25;j++)defer(3,12,()=>strip(0,y+3.25*j,.123,length,.113,.142,shade(c,.72)))
 if(d>1)for(let j=0;j<n;j++){
 const v=d===3?8:3;
 defer(4,12*(v-1),()=>{for(let i=1;i<v;i++)strip(-length/2+dx*(j+i/v),y+.26,.097,.083,h-.58,.095,shade(c,1-.19*sin(i*17+j*3)))})
 }
 }
 }
 };
 
  function exteriorDetails(){
    {
   const rings=[[[-70.994,-24.418],[-71.857,-95.002],[-29.105,-95.749],[-29.41,-113.255],[-7.662,-113.45],[-13,-186.906],[-19.259,-186.429],[-19.737,-192.688],[-17.16,-192.917],[-17.829,-199.541],[16.04,-202.344],[15.517,-211.183],[56.382,-214.477],[57.079,-206.194],[60.949,-206.262],[60.988,-204.051],[57.118,-203.983],[57.809,-196.069],[65.361,-196.385],[65.464,-190.488],[62.331,-190.433],[62.58,-186.751],[66.262,-187],[67.215,-174.666],[60.041,-173.803],[64.155,-117.653],[71.717,-117.417],[72.325,-50.883],[65.138,-50.757],[65.283,-42.465],[70.258,-42.552],[70.264,-31.676],[65.288,-31.589],[65.394,-25.508],[56.733,-25.357],[56.778,-22.777],[46.824,-22.787],[46.779,-25.367],[10.832,-25.477],[11.949,27.96],[10.552,32.408],[8.709,32.441],[9.002,49.21],[-68.401,50.192],[-69.322,-23.709],[-70.981,-23.681]]],faces=[44,45,0,44,0,1,44,1,2,2,3,4,5,6,7,5,7,8,5,8,9,5,9,10,10,11,12,10,12,13,10,13,14,14,15,16,17,18,19,17,19,20,17,20,21,21,22,23,21,23,24,25,26,27,25,27,28,29,30,31,29,31,32,32,33,34,34,35,36,34,36,37,34,37,38,38,39,40,38,40,41,41,42,43,41,43,44,41,44,2,41,2,4,41,4,5,41,5,10,10,14,16,10,16,17,10,17,21,10,21,24,10,24,25,10,25,28,10,28,29,10,29,32,10,32,34,10,34,38,10,38,41],pts=rings.flat()
   const H=22,floors=2,wall=S,top=C("617381"),cell=5.75,at=(k,y)=>[pts[k][0],y,pts[k][1]]
   for(let j=0;j<faces.length;j+=3){
     const [a,u,v]=faces.slice(j,j+3)
     tri(out,'base',at(a,-.564),at(u,-.564),at(v,-.564),wall)
     tri(out,'roof',at(a,H),at(v,H),at(u,H),top)
   }
   let j=0
   for(let ring of rings){
    const first=j
    for(let a=0;a<ring.length;a++,j++){
      const k=a+1===ring.length?first:j+1
      quad4(out,'wall',at(j,-.564),at(j,H),at(k,H),at(k,-.564),wall)
      const [x,z]=pts[j],[u,v]=pts[k],w=Math.hypot(u-x,v-z)
      if(w<1.48)continue
      const count=Math.max(1,Math.round(w/cell)),pitch=w/count
      const plane=(t,Y,h,Z,W,paint,offset=.079,slot='steel',thick=.214)=>{const dx=(u-x)/w,dz=(v-z)/w,X=x+dx*t+dz*offset,Q=z+dz*t-dx*offset;f(X-dx*W/2,Y,Q-dz*W/2,X+dx*W/2,Y,Q+dz*W/2,thick,h,paint,slot)}
      defer(0,12,()=>plane(w/2,H-.072,.389,0,w,A,.085,'steel',.288))
      for(let a=0;a<floors;a++){
        const y=H*(a+.496)/floors,ht=(H/floors)*0.312
        defer(1,12,()=>plane(w/2,y,ht,0,w-.226,G,.073,'glass'))
        defer(2,24,()=>{for(let s of sides)plane(w/2,y+s*ht/2,.126,0,w-.162,W,.127)})
        if(d)for(let k=0;k<count;k++){
          const x=(k+.5)*pitch
          defer(2,12,()=>plane(x,y,ht+.19,0,.132,S,.161))
          if(d>1)for(let k=-1;k<=1;k+=2)defer(4,12,()=>plane(x+.295*pitch*k,y,ht+.079,0,.074,A,.18))
        }
      }
      if(d>0)for(let k=0;k<count;k++){
         const u=(k+.5)*pitch
         defer(3,12,()=>plane(u,H/2,H-.394,0,.106,top,.039))
         if(d>1)for(let n=0;n<10;n++)defer(5,12,()=>plane(u+pitch*((n+.5)/10-.5),H/2,H-.572,0,.047,shade(wall,.79),.018,'steel',.043))
      }
    }
   }
  }
for(let [x,z,w,t] of [[-32,9,69,77],[-48,-59,38,65],[25,-152,61,69],[32,-71,54,82]])roof(out,x,21.937,z,w,t,3.073,w>40?S:blue,.26,w>t)
  }
  exteriorDetails();
  fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
