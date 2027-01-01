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
  "id": "maglova_aqueduct",
  "title": "Mağlova Aqueduct",
  "description": "Mağlova's two tiers of eight stone arches, deep tapered buttresses and upper channel.",
  "anchor": [
    28.89337731019596,
    41.13594601851191
  ],
  "heading": -76.57644816868309,
  "estimates": [
    "Retain the full water channel and its two tiers of eight arches. Separate the pedestrian crossing from the roof in both the model and the transport controls.",
    "Use an estimated 43 m crown elevation above sea level and put the walk 13.35 m below. Retain the original arch dimensions. The tunnel steps on way 963345859 meet transverse paths at both ends. Portal clearances, tread counts, elevations and stone details are estimated.",
    "Allow two short treads on either side of each landing. Height differences to the four adjacent paths come from the installed Molen road mesh. These are simulated contacts and the actual side step dimensions are unknown."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/maglova-aqueduct-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Mağlova Aqueduct article coordinate 28.893436,41.1358902. The article describes 257 m length, 35 m height and eight arches per tier. The central arches are larger than the outer pairs. The modeled centreline runs between local east and south offsets [[-33,119],[25,-131]] m relative to the article."
    },
    {
      "url": "https://en.wikipedia.org/?curid=77512408",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Mağlova Aqueduct."
    },
    {
      "url": "https://www.openstreetmap.org/way/1033475879",
      "date": "2026-12-29",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Mapped path and intermediate connectors in Qualla world 2026-10. The vector tile does not supply the element revision."
    },
    {
      "url": "https://www.openstreetmap.org/way/1033475883",
      "date": "2026-12-29",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Mapped path and intermediate connectors in Qualla world 2026-10. The vector tile does not supply the element revision."
    },
    {
      "url": "https://www.openstreetmap.org/way/963345859",
      "date": "2026-12-29",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Mapped path and intermediate connectors in Qualla world 2026-10. The vector tile does not supply the element revision."
    },
    {
      "url": "https://www.openstreetmap.org/way/963345861",
      "date": "2026-12-29",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Mapped path and intermediate connectors in Qualla world 2026-10. The vector tile does not supply the element revision."
    },
    {
      "url": "https://islamansiklopedisi.org.tr/moglova-kemeri",
      "license": "Descriptive geographic facts only.",
      "facts": "The historic aqueduct has a pedestrian passage and small entry and exit openings. The dam reservoir covers the lower part."
    },
    {
      "url": "https://www.openstreetmap.org/way/588476266",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "date": "2026-12-29",
      "facts": "Four outer path contacts at the side exits of the passage. Endpoint elevations use Molen’s rendered terrain and road surfaces."
    }
  ],
  "deck": [
    [
      -128.32,
      0,
      0
    ],
    [
      128.32,
      0,
      0
    ]
  ],
  "width": 4.7,
  "fitEndpoints": false,
  "bridgeFeatureIds": [
    35185405564711,
    1033475879,
    35185405564710,
    1033475878
  ],
  "elevation": 43
};
const form={"h":35,"g":1.73,"mode":"stone","paint":"ae9271"};
function draw(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 // Measure generated triangles while choosing the number of real fittings at each distance.
 let used=0;const writer=out;
 // Remove only the stair interiors. The outer portals meet two transverse
 // paths at the ends of the mapped tunnel stairs. Cut the masonry along
 // the clear envelope of each run before adding the treads and jambs.
 const bores=[
  [-99,-13.6,-1.17,-87.8,-6.18,1.17],
  [-99,-8.96,-12,-96.44,-5.91,12],
  [86.3,-19.38,-1.17,104.67,-10.69,1.17],
  [102.1,-19.16,-12,104.67,-16.42,12]
 ];
 const clip=(ring,idx,axis,limit,sign)=>{
   const a=[],b=[];
   for(let i=0;i<ring.length;i++){
    const p=ring[i],q=ring[(i+1)%ring.length],v=(p[axis]-limit)*sign,w=(q[axis]-limit)*sign;
    if(v>=0)a.push(p);
    if(v<=0)b.push(p);
    if(v*w<0){
      const x=p.map((u,j)=>j===axis?limit:u+(q[j]-u)*v/(v-w));
      a.push(x);b.push(x)
    }
   }
   return [a,b]
 };
 const cut=(ring,hole)=>{
   if([0,1,2].some(i=>ring.every(p=>p[i]<hole[i])||ring.every(p=>p[i]>hole[i+3])))return [ring]
   let visible=[];
   for(let i=0;i<6&&ring.length>2;i++){
    let [inside,outside]=clip(ring,i,i%3,hole[i],i<3?1:-1);
    if(outside.length>2)visible.push(outside);
    ring=inside
   }
   return visible
 };
 const count=name=>(slot,ref,pts,n,uv,col)=>{
 
 
    if(open && d!==0){
    let polygons=[pts]
    for(let bore of bores)polygons=polygons.flatMap(ring=>cut(ring,bore))
    for(let ring of polygons){
      if(ring===pts){used+=pts.length-2;writer[name](slot,ref,pts,n,uv,col);continue}
      for(let i=2;i<ring.length;i++){
       const t=[ring[0],ring[i-1],ring[i]],a=t[1].map((x,j)=>x-t[0][j]),b=t[2].map((x,j)=>x-t[0][j]);
       if(Math.hypot(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])<.0001)continue;
       used++;writer.addTriangle(slot,ref,t,n,[[0,0],[1,0],[1,1]],col)
      }
    }
  }else{used+=pts.length-2;writer[name](slot,ref,pts,n,uv,col)}
 };
 let open=true;
 out={addQuad:count('addQuad'),addTriangle:count('addTriangle'),addConvexPolygon:count('addConvexPolygon')};
 const limit=[850,3740,15550,63200][d],room=n=>limit-used>=n;
 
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
 if(d>0 && drop===g && Math.abs(x)<115){
   // Stone jambs and lintel around the traversable opening. The deck rests
   // on the lower arcade so no solid wall intersects the pedestrian line.
   const throat=2.34,side=(depth-throat)/2
   for(const sign of sides)b(u,-height,z+sign*(throat+side)*.5,dx,3.62,side,ink,slot)
   b(u,-10.71,z,dx,10.71+top+.09,depth,ink,slot)
  }else b(u,-height,z,dx,height+top+.09,depth,stone?ink:A,slot)
 let step=Math.min(1.36,dx*.31);
 if(Math.abs(x)<96 || Math.abs(x)>115)defer(0,24,()=>{b(u,top-step,z,dx*1.26,step+.12,depth*1.16,stone?P:Q,slot);b(u,-height-.13,z,dx*1.34,drop===g?.48:step,depth*1.19,I,slot)})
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
 let n=big?[2,9,22,36][d]:[8,16,29,47][d];
 for(let i=0;i<widths.length;i++){
 let dl=widths[i],x0=start,dh=Array.isArray(rise)?rise[i]:rise,t=dh+drop,pr=pointed===2&&i===1?1:pointed===1?.4:0;
 const edge=(i,j=0,s=1,u=0)=>{
 let v=i/n,q=2*v-1,y=-drop-.243-dh*(1-Math.sqrt(Math.max(0,1-q*q))*(1-pr*Math.abs(q)));
 return at(x0+dl*v,y+j,s*(depth*.5+u))
 };
 const P=j=>[edge(j,0,1),edge(j,0,-1),at(x0+dl*j/n,-drop+.058,-depth*.5),at(x0+dl*j/n,-drop+.058,depth*.5)];
 for(let j=0;j<n;j++){
 let a=P(j),c=P(j+1);
 for(let u=0;u<4;u++){if(d===0&&u===2&&drop===g)continue;let k=(u+1)%4;tri(out,kind,a[u],a[k],c[k],ink);tri(out,kind,a[u],c[k],c[u],ink)}
 if(d>0&&!j)quad4(out,kind,...a.reverse(),ink);
 if(d>0&&j===n-1)quad4(out,kind,...c,ink);
 for(let s of sides){
 let H=Math.min(.73,dl*.037+.117);
 defer(3,12,()=>bar(edge(j,H*.36,s,.041),edge(j+1,H*.36,s,.041),.214,shade(ink,1.24),kind,H))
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
 if(y+.51>level)continue;
 for(let s of sides)defer(6,12,()=>bar(at(x0+dl*(j+.016)/a,level,s*(depth*.5+.018)),at(x0+dl*(j+.984)/a,level,s*(depth*.5+.018)),.134,shade(ink,.88+.154*cos(k*21+j*71)),kind,dh*.941/M))
 }
 }
 }
 let thick=dl*heavy;
 pier(x0,thick,depth*1.039,foot,drop,kind==='stone')
 if(i>0 && drop!==g)for(let s of sides){
 let [x,y,z]=at(x0,0,s*depth*.486);
 let low=-foot,high=Math.max(low+.411,y-drop-dh*.58);
 defer(1,28,()=>l(x,z,[[low-.125,thick*.62,thick*.78],[high,thick*.571,thick*.68],[high+.65,thick*.421,thick*.44]],shade(ink,.87),kind,5))
 }
 if(i===widths.length-1)pier(x0+dl,thick,depth*1.039,foot,drop,kind==='stone')
 start+=dl;
 }
 };
// In the skyline mesh the piers have hollow jambs around the walk.
 // Two solid masonry shoulders describe each arch, with short shoulders
 // and recessed buttresses on the two stair landings.
 const far=()=>{
   const bays=[28,29.8,34.6,36.1,36.1,34.6,29.8,28]
   const stone=(x,y,z,W,H,D,color=ink)=>b(x,y,z,W,H,D,color,'stone')
   const arch=(x,dx,y,H,t)=>{
     const side=z=>[[x,y,z],[x,y-H,z],[x+dx,y,z]]
     const a=side(-t),b=side(t)
     if(dx<0){a.reverse();b.reverse()}
     tri(out,'stone',a[2],a[1],a[0],ink)
     tri(out,'stone',b[0],b[1],b[2],ink)
     for(let i=0;i<3;i++){
       const j=(i+1)%3
       quad4(out,'stone',a[i],a[j],b[j],b[i],ink)
     }
   }
   let x=-128.5
   for(let i=0;i<=8;i++){
     if(i<8){
      const span=bays[i],rise=[6.8,7.4,8.2,8.5,8.5,8.2,7.4,6.8][i]
      arch(x,span/2,-1.7,i===1?3.5:rise,2.35)
      arch(x+span,-span/2,-1.7,rise,2.35)
      if(i<6){
        arch(x,span/2,-13.49,1.37*rise,2.77)
        arch(x+span,-span/2,-13.49,1.37*rise,2.77)
      }else if(i===6)arch(x,span/2,-13.49,10.5,2.77)
      else arch(x+span,-span/2,-13.49,9.1,2.77)
     }
     const outer=i===0||i===8,near=i===1||i===7
     const center=i===7?98.2:i===1?-103:x
     const H=i===7?15.6:21.5
     stone(center,-35,0,near?7.6:12,H,5.67)
     if(outer)stone(center,-13.6,0,11,12,5.02)
     else{
       const bottom=i===7?-19.6:-13.64
       for(const s of sides){
         stone(center,bottom,s*1.87,near?7.6:12,-1.68-bottom,1.27)
         bar(at(center,-h,s*6.11),at(center,-13.64,s*3.7),6.72,P,'stone',4.41)
       }
       stone(center,-9.78,0,near?7.6:12,8.1,2.56)
     }
     x+=bays[i]||0
   }
 }
 if(d===0){
  open=false
  far()
 }else{
let W0=[28,29.8,34.6,36.1,36.1,34.6,29.8,28];arcade(W0,[6.81,7.43,8.2,8.5,8.5,8.2,7.43,6.81],g,w,14.31,0,.39);arcade(W0,[9.1,8.84,11.8,12.25,12.25,11.8,8.84,9.1],13.56,w*1.18,h,0,.4);
 let u=-L/2;for(let i=0;i<7;i++){u+=W0[i];for(let s of sides){let x=i===0?-102.77:i===6?98.55:u;bar(at(x,-h,s*6.11),at(x,-13.64,s*2.86),6.72,P,'stone',4.41)}}
 
 }
 open=false;
 // Lower walkway between the stone jambs. Stone edging appears on
 // the open spans. Keep the outer channel and its parapets above.
 b(-.75,-13.77,0,174.6,.42,2.25,Q,'stone')
 for(const sign of sides){
  defer(1,12,()=>b(-.75,-13.38,sign*1.075,174.6,.41,.11,P,'stone'))
  defer(2,12,()=>b(-.75,-13,sign*1.075,174.6,.1,.14,Q,'stone'))
 }
// Each run meets the mapped bank path at its own terrain elevation.
 // The outermost tread extends through the two sides of the stone pier.
 open=false;
 for(const [a,h,v,w,t] of [[-88.05,-8.53,-96.44,-97.72,28],[86.55,-19,102.1,103.385,33]]){
   const rise=(h+13.35)/t,dx=(v-a)/t
   const edge=d===0?0:.195
   bar([a,-13.53-edge,0],[v,h-.18-edge,0],2.26,Q,'stone',.36)
   if(d>0)for(let i=0;i<t;i++)b(a+dx*(i+.5),-13.69+(i+.5)*rise,0,Math.abs(dx)+.002,.34,2.26,P,'stone')
   // A level landing connects both tunnel stairs to two transverse paths.
   // Heights at the four side exits come from the Molen road mesh.
   b(w,h-1.17,0,2*Math.abs(w-v),1.17,2.34,P,'stone')
   for(let side of sides){
     const dh=w<0?(side<0?.339:-.26):(side<0?.123:.249)
     for(let j=1;j<=2;j++)b(w,h-1.17,side*(1.17+(j-.5)*.503),2*Math.abs(w-v),1.17+dh*j/2,.503,P,'stone')
   }
   if(d>0){
     for(let sign of sides)b((v+a)*.5,-19.26,sign*1.15,Math.abs(v-a),h< -13?8.64:13.08,.137,ink,'stone')
     b((v+a)*.5,h< -13?-10.79:-6.28,0,Math.abs(v-a),.19,2.33,P,'stone')
   }
 }
 open=true;
 // Photo-referenced detailing relative to the mapped deck alignment.
 {
 const flange=C('d5c4aa'),primary=ink,depth0=g;
 const submit=(min,units,put)=>{if(d>=min) defer(Math.max(0,min-1),units*12,put)};
 const beamAt=(a,c,width,color=primary,height=width,slot='steel')=>bar(at(...a),at(...c),width,color,slot,height);
 const block=(x,y,z,dx,dy,dz,color=primary,slot='steel')=>b(...at(x,y,z),dx,dy,dz,color,slot);
 const edgeStrip=(stage,offset,y,width,height,color,slot='steel')=>{
   submit(stage,Math.ceil((p.length*8-4)*2/12),()=>{for(const s of sides)ribbon(out,p,slot,width,s*offset,y,y+height,color)})
 };
 
 // Coping laid as independent stretcher blocks along the parapets.
 edgeStrip(1,w*.497,.61,.276,.176,flange,'stone')
 const blocks=Math.min(276,Math.ceil(L/1.19))
 for(let j=0;j<blocks;j++)submit(2,2,()=>{for(let s of sides){
  beamAt([L*(j/blocks-.5)+.021,.839,s*w*.497],[L*((j+1)/blocks-.5)-.021,.839,s*w*.497],.33,j%3===1?primary:flange,.128,'stone')
 }})

 }
 fittings();fill()
}

// Face the exposed backs of the shell and supports toward the viewer.
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const build = outward(draw, { maxTriangles: [1000,4000,16000,64000], dropUnseen: false });
export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
