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

// A sealed strip with bisected deck joints to prevent gaps at bends.
function ribbon(out,path,slot,w,z,lo,hi,c){
 const rings=path.map(([x,y,v],i)=>{
  const a=path[Math.max(i-1,0)],b=path[Math.min(path.length-1,i+1)];
  const t=Math.atan2(b[2]-a[2],b[0]-a[0]),P=(h,s)=>[x-s*Math.sin(t),h+y,v+s*Math.cos(t)];
  return [P(lo,z+w/2),P(lo,z-w/2),P(hi,z-w/2),P(hi,z+w/2)];
 });
 for(let i=1;i<rings.length;i++){
  const a=rings[i-1],b=rings[i];
  for(let j=0;j<4;j++){
   const k=(j+1)%4;
   tri(out,slot,a[j],a[k],b[k],c);tri(out,slot,a[j],b[k],b[j],c);
  }
 }
 quad4(out,slot,...rings[0].reverse(),c);quad4(out,slot,...rings.at(-1),c);
}


export const site={
  "id": "yongtong_bridge",
  "title": "Yongtong Bridge",
  "description": "Shallow hump over Yongtong's one large circular stone opening, with square balustrade posts and solid flank walls.",
  "anchor": [
    114.76100631,
    37.75399917
  ],
  "heading": 12.52881,
  "estimates": [
    "Offset from the story by 3 m east and -3 m south using the mapped reference. Local X heads 12.52881 degrees clockwise from east. Fit to the two terrain samples at the approaches.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/yongtong-bridge-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Yongtong Bridge article coordinate 114.76097222,37.75397222. The crossing is a single circular arch, with the path alignment taken from the mapped bridge. The modeled centreline runs between local east and south offsets [[-15,-7],[21,1]] m relative to the article."
    },
    {
      "url": "https://en.wikipedia.org/?curid=66975102",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Yongtong Bridge."
    },
    {
      "url": "https://www.openstreetmap.org/way/1089710780",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185461799612, 永通桥 bounds -15, -7, 21, 1 m in local east and south offsets from story."
    }
  ],
  "deck": [
    [
      -18.439,
      0,
      0
    ],
    [
      -8.196,
      1.21,
      -0.002
    ],
    [
      0,
      1.61,
      0
    ],
    [
      8.196,
      1.21,
      0.002
    ],
    [
      18.439,
      0,
      0
    ]
  ],
  "width": 6.73,
  "fitEndpoints": true,
  "bridgeFeatureIds": [
    35185461799612,
    1089710780
  ]
};
const form={"h":8.1,"g":0.92,"mode":"stone","paint":"d6c9bc"};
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

 const {deck:p,width:w}=site,{h,g,mode,paint}=form,ink=C(paint),half=p.at(-1)[0],L=2*half,v=w*.468;
 const at=(x,y=0,z=0)=>{
 let i=p.findIndex(pt=>pt[0]>=x-1e-7);
 if(i<0)i=p.length-1;
 let a=p[Math.max(0,i-1)],e=p[Math.max(1,i)],q=(x-a[0])/(e[0]-a[0]),t=Math.atan2(e[2]-a[2],e[0]-a[0]);
 return [x-z*sin(t),a[1]+q*(e[1]-a[1])+y,a[2]+q*(e[2]-a[2])+z*cos(t)]
 };
 const bar=(A,B,w,c=ink,s='steel',h=w)=>beam(out,s,A,B,w,h,c);
 const line=(w,z,y,height,c,s='steel')=>ribbon(out,p,s,w,z,y,y+height,c);
 const wood=mode==='wood',rail=mode==='rail',canal=mode==='water',stone=mode==='stone';
 line(w,0,-g,g,canal?G:wood?oak:stone?Q:S,'base')
 const pier=(x,dx,depth=w*.83,height=h,drop=g,stone=false)=>{
 let [u,y,z]=at(x),top=y-drop,slot=stone?'stone':'base';
 b(u,-height,z,dx,height+top+.09,depth,stone?ink:A,slot)
 let step=Math.min(1.36,dx*.31);
 defer(0,24,()=>{b(u,top-step,z,dx*1.26,step+.12,depth*1.16,stone?P:Q,slot);b(u,-height-.13,z,dx*1.34,step,depth*1.19,I,slot)})
 for(let s of sides){
 defer(2,12,()=>b(u,-height,z+s*depth*.496,dx*.66,height+top,.23,stone?P:S,slot))
 let M=Math.min(66,Math.ceil((height+top)/(stone?.51:1.38)));
 for(let j=0;j<M;j++)defer(5,12,()=>b(u,-height+(height+top)*(j+.37)/M,z+s*depth*.501,dx,.067,.21,stone?Q:shade(A,.87),slot))
 }
 };
 const fittings=()=>{
 let count=Math.max(5,Math.min([12,44,128,344][d],Math.round(L/1.55)));
 for(let s of sides){
 let z=s*(w*.5-(stone?.22:.12));
 let cost=8*(p.length-1)+4;
 if(stone)defer(0,cost,()=>line(.49,z,-.11,1.06,ink,'stone'));
 else defer(0,cost,()=>line(.164,z,.91,.135,ink));
 defer(1,cost,()=>line(.31,z,-.23,.43,ink));
 defer(2,cost,()=>line(.102,z,.49,.088,stone?P:ink));
 for(let j=0;j<count;j++){
 let x=L*((j+.5)/count-.5);
 if(stone){
 defer(2,12,()=>bar(at(x-L*.491/count,1.019,z),at(x+L*.491/count,1.019,z),.591,P,'stone',.169))
 for(let row=0;row<4;row++)defer(4,12,()=>bar(at(x-L*.493/count,.129+row*.226,z),at(x+L*.493/count,.129+row*.226,z),.524,shade(ink,.96+.093*sin(j*63+row*55)),'stone',.213))
 }else{
 defer(1,12,()=>b(...at(x,-.044,z),.123,1.05,.135,ink,'steel'))
 if(d>=2){
 defer(4,12,()=>b(...at(x,.008,z),.26,.22,.252,K,'steel'))
 for(let j=1;j<=6;j++)defer(6,12,()=>b(...at(x+(j-3.5)*L/count/7,.11,z),.055,.85,.057,ink,'steel'))
 }
 }
 if(d>0&&mode==='road'&&w>6&&j%12===5){
 let H=Math.max(4,Math.min(9,w*.46));
 defer(3,36,()=>{bar(at(x,0,z),at(x,H,z),.127,I);bar(at(x,H,z),at(x,H+.36,z-s*1.21),.113,I);b(...at(x,H+.21,z-s*1.19),.264,.23,.58,W,'steel')})
 }
 }
 }
 if(rail){
 let q=w>7?[-1.92,1.92]:[0];
 for(let z of q)for(let s of sides)defer(0,8*p.length-4,()=>line(.139,z+s*.721,.118,.183,K));
 let num=Math.min(501,Math.round(L/.686));
 for(let z of q)for(let i=0;i<num;i++)defer(3,12,()=>{let x=L*((i+.5)/num-.5);bar(at(x,.054,z-1.28),at(x,.054,z+1.28),.241,oak,'wall',.151)})
 }
 if(mode==='road'&&w>5){
 let n=Math.ceil(L/7);
 for(let i=0;i<n;i++){
 let x=L*((i+.5)/n-.5);
 defer(2,12,()=>bar(at(x-L*.238/n,.022),at(x+L*.238/n,.022),.126,W,'steel',.038))
 }
 }
 if(wood){
 let n=Math.min(712,Math.ceil(L/.22));
 for(let i=0;i<n;i++){let x=L*((i+.5)/n-.5);defer(3,12,()=>bar(at(x,.006,-v),at(x,.006,v),L*.965/n,shade(T,.87+.117*sin(i*11)),'wall',.083))}
 }
 };

 // Arch voussoirs are arranged along the exact soffit profiles of each bay.
 const arcade=(widths,rise,drop=g,depth=w,foot=h,pointed=0,heavy=.19,kind='stone')=>{
 let total=widths.reduce((a,b)=>a+b,0),start=-total/2;
 const big=widths.length>=5;
 let n=big?[5,11,21,35][d]:[8,16,29,47][d];
 for(let i=0;i<widths.length;i++){
 let dl=widths[i],x0=start,dh=Array.isArray(rise)?rise[i]:rise,t=dh+drop,pr=pointed===2&&i===1?1:pointed===1?.4:0;
 const edge=(i,j=0,s=1,u=0)=>{
 let v=i/n,q=2*v-1,y=-drop-.243-dh*(1-Math.sqrt(Math.max(0,1-q*q))*(1-pr*Math.abs(q)));
 return at(x0+dl*v,y+j,s*(depth*.5+u))
 };
 
 const vent=(j,s)=>{
   const q=Math.abs(2*j/n-1),height=edge(j)[1]-at(x0+dl*j/n)[1]
   const D=Math.min(Math.abs((q-.811)/.086),Math.abs((q-.582)/.085))
   const H=Math.max(0,-drop-height-.66)
   if(dl<20||d===0||D>=1||H<.37)return edge(j,0,s)
   return edge(j,.61+H*Math.sqrt(1-D*D),s)
 }
 const P=j=>[vent(j,1),vent(j,-1),at(x0+dl*j/n,-drop+.058,-depth*.5),at(x0+dl*j/n,-drop+.058,depth*.5)];
 for(let j=0;j<n;j++){
 let a=P(j),c=P(j+1);
 for(let u=0;u<4;u++){let k=(u+1)%4;tri(out,kind,a[u],a[k],c[k],ink);tri(out,kind,a[u],c[k],c[u],ink)}
 if(!j)quad4(out,kind,...a.reverse(),ink);
 if(j===n-1)quad4(out,kind,...c,ink);
 if(dl>20&&d){
    const opened=[j,j+1].some(k=>vent(k,1)[1]>edge(k)[1]+.17)
    if(opened){
      bar(edge(j,.257,0),edge(j+1,.257,0),depth,ink,kind,.768)
      for(let s of sides)defer(1,12,()=>bar(vent(j,s),vent(j+1,s),.206,shade(ink,1.12),kind,.26))
    }
   }
   for(let s of sides){
 let H=Math.min(.73,dl*.037+.117);
 defer(1,12,()=>bar(edge(j,H*.36,s,.041),edge(j+1,H*.36,s,.041),.214,shade(ink,1.24),kind,H))
 defer(3,12,()=>bar(edge(j,H*.91,s,.039),edge(j+1,H*.91,s,.039),.268,Q,kind,H*.157))
 if(d>1){
 let m=kind==='base'?2:3;
 for(let k=0;k<m;k++)defer(4,12,()=>bar(edge(j+(k+.024)/m,H*.36,s,.136),edge(j+(k+.963)/m,H*.36,s,.136),.108,shade(ink,1+.223*sin(i*19+j*12+k)),kind,H*.881))
 }
 }
 }
 if(d===3){
 let cols=Math.max(5,Math.ceil(depth/.48));
 for(let j=0;j<n;j++)for(let k=0;k<cols;k++){
 let a=edge(j+.021),q=edge(j+.978),r=edge(j+.021,0,-1),s=edge(j+.978,0,-1);
 const Pt=(a,b)=>a.map((v,i)=>v+(b[i]-v)*(k+.5)/cols);
 defer(6,12,()=>bar(Pt(a,r),Pt(q,s),depth/cols*.969,shade(ink,.86+.135*sin(j*67+k*13)),kind,.071))
 }
 }
 if(d>=2){
 let M=Math.max(4,Math.ceil(dh/(d===3?.241:.44))),a=Math.ceil(dl/(d===3?.51:.91));
 for(let j=0;j<a;j++){
 let u=(j+.5)/a;
 for(let k=0;k<M;k++){
 let level=-drop-(k+.51)*dh/M,y=edge(u*n)[1]-at(x0+u*dl)[1];
 if(y+.51>level||vent(u*n,1)[1]-at(x0+u*dl)[1]>level)continue;
 for(let s of sides)defer(6,12,()=>bar(at(x0+dl*(j+.016)/a,level,s*(depth*.5+.018)),at(x0+dl*(j+.984)/a,level,s*(depth*.5+.018)),.134,shade(ink,.88+.154*cos(k*21+j*71)),kind,dh*.941/M))
 }
 }
 }
 let thick=dl*heavy;
 pier(x0,thick,depth*1.039,foot,drop,kind==='stone')
 if(i>0)for(let s of sides){
 let [x,y,z]=at(x0,0,s*depth*.486);
 let low=-foot,high=Math.max(low+.411,y-drop-dh*.58);
 defer(1,28,()=>l(x,z,[[low-.125,thick*.62,thick*.78],[high,thick*.571,thick*.68],[high+.65,thick*.421,thick*.44]],shade(ink,.87),kind,5))
 }
 if(i===widths.length-1)pier(x0+dl,thick,depth*1.039,foot,drop,kind==='stone')
 start+=dl;
 }
 };
arcade([L*.682],7.22,g,w,h,0,.169);for(let s of sides){b(.428*L*s,-h,0,.17*L,h,w,ink,'stone');for(let i=0;i<16;i++)defer(0,24,()=>{let x=(i/15-.5)*L;b(...at(x,.21,v*s),.39,1.23,.41,P,'stone');b(...at(x,1.39,v*s),.47,.16,.49,W,'stone')})}
 
 // Photo-referenced detailing relative to the mapped deck alignment.
 {
 const flange=C('efe4d7'),primary=ink,depth0=g;
 const submit=(min,units,put)=>{if(d>=min) defer(Math.max(0,min-1),units*12,put)};
 const beamAt=(a,c,width,color=primary,height=width,slot='steel')=>bar(at(...a),at(...c),width,color,slot,height);
 const block=(x,y,z,dx,dy,dz,color=primary,slot='steel')=>b(...at(x,y,z),dx,dy,dz,color,slot);
 const edgeStrip=(stage,offset,y,width,height,color,slot='steel')=>{
   submit(stage,Math.ceil((p.length*8-4)*2/12),()=>{for(const s of sides)ribbon(out,p,slot,width,s*offset,y,y+height,color)})
 };
 
    edgeStrip(1,w*.488,-.56,.36,.224,flange,'stone')
    
    edgeStrip(1,v,1.129,.279,.206,flange,'stone')
    for(let i=0;i<=15;i++)submit(2,4,()=>{for(const s of sides){
      const x=(i/15-.5)*(L-.26)
      block(x,1.531,s*v,.315,.091,.323,flange,'stone')
      block(x,.993,s*v,.437,.135,.467,primary,'stone')
    }})
   
 }
 fittings();fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
