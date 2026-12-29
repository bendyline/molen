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
  "id": "halogaland_bridge",
  "title": "Hålogaland Bridge",
  "anchor": [
    17.4818497,
    68.4604291
  ],
  "heading": -87.567,
  "description": "Long suspended road between narrow pale pylons above the fjord.",
  "sources": [
    {
      "url": "https://qualla.com/a/halogaland-bridge-wp",
      "license": "Qualla. Geographic and descriptive facts only.",
      "facts": "Subject and story location 17.48138888888889, 68.45972222222223."
    },
    {
      "url": "https://en.wikipedia.org/w/index.php?oldid=1393016194",
      "license": "Wikipedia contributors, CC BY-SA 4.0. Factual reference only.",
      "facts": "Hålogaland Bridge identification and published description. All undocumented dimensions are estimates."
    },
    {
      "url": "https://commons.wikimedia.org/wiki/File:H%C3%A5logalandsbrua_in_Narvik,_viewed_from_North,_May_2024.jpg",
      "license": "CC BY-SA 4.0",
      "creator": "Wolfgang Hägele",
      "facts": "Long suspended road between narrow pale pylons above the fjord. Approximate exterior interpretation, including inferred details."
    },
    {
      "url": "https://www.openstreetmap.org/way/79877191",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Crossing or immediate site control. Protomaps snapshot 2026-10-21 sequence 123645, element revision unavailable in vector tile."
    }
  ],
  "estimates": [
    "Fit the principal axis to nearby mapped bridge segments. Trim or extend the deck for the represented length of 1533 m.",
    "Approximate model envelope 1533 × 18.6 m. Use the main structural rhythm in the references, evenly spaced where unresolved. Interpolate the deck between controls. Clearance, pier embedment, repeated bays and hidden surfaces are estimates. Use an estimated 18 m sea-level origin based on approach and water context. Terrain samples can include water, infrastructure or adjacent hillside."
  ],
  "orientationPolicy": "approximate-visualization",
  "width": 18.6,
  "deck": [
    [
      -766.5,
      0,
      7
    ],
    [
      -574.875,
      11.375,
      4
    ],
    [
      -383.25,
      19.5,
      0
    ],
    [
      -191.625,
      24.375,
      -3
    ],
    [
      0,
      26,
      -6
    ],
    [
      191.625,
      24.375,
      -10
    ],
    [
      383.25,
      19.5,
      -13
    ],
    [
      574.875,
      11.375,
      -16
    ],
    [
      766.5,
      0,
      -20
    ]
  ],
  "fitEndpoints": false,
  "camera": [
    0.33,
    0.44
  ],
  "bridgeFeatureIds": [
    35184451966023,
    79877191
  ],
  "elevation": 18
};
const form={"h":49,"g":3.41,"mode":"road","paint":"c6c5bd"};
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

const supports=(N,t,style='beam')=>{
 let n=Math.min(N,[18,65,166,340][d])
 for(let i=0;i<=n;i++){
 let x=L*(i/n-.5)
 if(style==='timber'){
 for(let s of sides){
 let [u,y,z]=at(x,-g,s*w*.35)
 b(u,-h,z,t,h+y,t,T)
 if(d>1&&i<n)defer(2,12,()=>bar([u,-h*.61,z],at(x+L/n,-g,.35*w*s),.21,T))
 }
 }else{
 let [u,y,z]=at(x,-g)
 b(u,-h,z,t,h+y+.1,w*.67,A,'base')
 defer(0,12,()=>b(u,y-1.36,z,t*1.66,1.41,w*.97,S,'base'))
 for(let s of sides){
 defer(1,12,()=>bar(at(x,-g,s*w*.44),at(x,-g-3,s*w*.18),t*.77,S,'base'))
 if(d>1)for(let k=0;k<12;k++)defer(5,12,()=>b(u,-h+(h+y)*k/12,z+s*w*.335,t,.14,.14,S,'base'))
 }
 }
 }
 if(style!=='timber')for(let s of sides)defer(0,8*p.length-4,()=>line(w*.114,s*w*.28,-g-1.11,1.27,ink))
}
const bascule=(X,Y,moving=false)=>{
 for(let s of sides){
 let x=s*X
 pier(x,3.5,w*1.1)
 for(let t of sides){
 let [u,y,z]=at(x,0,t*(v+1.37))
 b(u,y-2,z,3.64,6.37,3.7,B)
 b(u,y+3.89,z,4,2.17,4,G,'glass')
 roof(out,u,y+5.97,z,4.41,4.35,1.66,I,2)
 defer(1,36,()=>{for(let j of [-1,0,1])b(u+j*1.58,y+4,z+2,.133,2.22,.14,P)})
 if(!moving)bar(at(x,-g,t*v),at(0,-g,t*v),.54,ink,'steel',1.22)
 }
 }
}
const opened=(x,height,width,legs=2)=>{
 for(let s of sides){
 let z=s*width
 for(let j of sides)bar(at(x+j*legs*.5,-.56,z),at(x+j*legs*.41,height,z),.92,ink)
 for(let j=0;j<8;j++)for(let k of sides)defer(1,12,()=>bar(at(x+k*legs*.48,j*height/8,z),at(x-k*legs*.48,(j+1)*height/8,z),.31,ink))
 }
 bar(at(x,height,-width),at(x,height,width),1.6,ink,'steel',2.35)
}
const lifted=(span,H,carrier=false)=>{
 for(let s of sides){
 let x=s*span/2
 pier(x,4.1,w*1.22)
 opened(x,H,v,carrier?9:5)
 for(let t of sides){
 if(carrier)bar(at(x,H,t*v),at(s*half,0,t*v),.29,I)
 for(let i=0;i<8;i++)defer(1,12,()=>{let cable=j=>at(x*(1-j/4),H-.11*H*(1-(1-j/4)**2),t*v);bar(cable(i),cable(i+1),.143,K)})
 }
 }
}


 const cables=(center,span,H,type,thick,margins=[-half,half],z0=v)=>{
 const stay=type==='stay'||type==='rande',stone=type==='clifton',steel=type==='mesh',rande=type==='rande';
 const [x0,x1]=[center-span/2,center+span/2];
 const slot=stone?'stone':stay?'base':'steel';
 const z1=z0*(rande?.75:1.064);
 for(let x of [x0,x1]){
 let [u,y,z]=at(x);
 pier(x,thick*2.13,z0*2.76,h,g,stone)
 for(let s of sides){
 let pt=(k,v=0)=>at(x,H*k,s*(z0+(z1-z0)*k+v));
 bar(pt(-.06),pt(1),thick,ink,slot,thick*1.26);
 if(stone){
 b(...pt(-.045),thick*1.39,H*.43,thick*1.28,P,'stone');
 b(...pt(.925),thick*1.61,H*.101,thick*1.49,ink,'stone');
 for(let i=0;i<31;i++)defer(2,12,()=>b(...pt((i+.11)/33),thick*1.287,H/36,thick*1.022,shade(ink,.94+.098*sin(i*18)),'stone'))
 }
 for(let k of sides)defer(1,12,()=>bar(pt(.019,thick*.51*k),pt(.982,thick*.51*k),thick*.164,shade(ink,.83),slot,thick*1.06))
 if(d>1)for(let k=0;k<31;k++)defer(4,12,()=>b(...pt(k/31),thick*1.34,.18,thick*1.098,shade(ink,.734),slot))
 }
 let levels=stone?[.71,.96]:stay?[.556]:steel?[.767,.984]:[.34,.76,.99];
 for(let j of levels)bar(at(x,H*j,-z1),at(x,H*j,z1),thick*1.42,ink,slot,thick*.78)
 if(steel||stay)for(let i=0;i<=7;i++)defer(2,12,()=>bar(at(x,H*(.71+i*.03),-z1),at(x,H*(.74+i*.03),z1),thick*.171,ink))
 if(stone)for(let i=0;i<16;i++){
 const v=j=>at(x,H*.38+H*(x===x0?.296:.287)*sin(Math.PI*j/16),z1*.69*cos(Math.PI*j/16));
 defer(1,12,()=>bar(v(i),v(i+1),thick*1.32,Q,'stone',.82))
 }
 }
 if(stay){
 let n=rande?[4,11,19,27][d]:[2,8,14,23][d];
 for(let u of sides)for(let s of sides)for(let j of sides){
 let x=center+u*span*.5;
 for(let i=0;i<n;i++){
 let k=(i+1)/n,X=x+j*k*(sides.indexOf(j)===sides.indexOf(u)?Math.min(span*.543,Math.abs(margins[j>0?1:0]-x)):span*.495);
 let height=.613+.384*k,y=H*height;
 let a=at(x,y,s*(z0+(z1-z0)*height)),p=at(X,.27,s*z0);
 bar(a,p,d?.221:.39,W)
 if(d>=2)for(let pt of [p,a])defer(2,12,()=>b(pt[0],pt[1]-.34,pt[2],.85,.72,.85,I,'steel'))
 }
 }
 }else for(let s of sides){
 let z=s*z1,sag=stone?.769:.814;
 for(let [a,b0,u1,u2] of [[margins[0],x0,.034,1],[x0,x1,1,1],[x1,margins[1],1,.034]]){
 if(b0-a<.36)continue;
 let middle=a===x0;
 let n=middle?(stone?[9,22,42,82][d]:[10,24,43,71][d]):[3,7,13,22][d];
 const cable=(j,k=0)=>{let t=j/n,y=H*(u1+(u2-u1)*t-4*t*(1-t)*(middle?sag:.096));return at(a+(b0-a)*t,y+k,z)};
 for(let i=0;i<n;i++){
 let start=cable(i),end=cable(i+1);
 bar(start,end,stone?.296:Math.max(.16,thick*.129),stone?K:ink)
 if(i>0){
 let x=a+(b0-a)*i/n;
 defer(0,12,()=>bar(start,at(x,.13,s*z0),Math.max(.081,thick*.041),stone?I:ink))
 defer(3,12,()=>b(start[0],start[1]-.227,start[2],.52,.59,.561,S,'steel'))
 if(d===3)for(let j=0;j<4;j++)defer(5,12,()=>b(...at(x,.23+j*.178,s*z0),.389,.094,.35,K,'steel'))
 }
 if(stone)for(let k of [-.39,.39])defer(1,12,()=>bar(cable(i,k),cable(i+1,k),.188,I))
 }
 }
 }
 };
cables(0,1145,132,"mesh",5.02);for(let s of sides)for(let k=1;k<4;k++)pier(s*(1145/2+(half-1145/2)*k/4),2.51);
fittings();fill();
}
export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
