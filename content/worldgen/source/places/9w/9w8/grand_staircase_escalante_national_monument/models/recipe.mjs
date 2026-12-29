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
  "id": "grand_staircase_escalante_national_monument",
  "title": "Grand Staircase–Escalante National Monument",
  "description": "Terraced high desert bench on the Kaiparowits landscape",
  "anchor": [
    -111.68333,
    37.4
  ],
  "heading": 0,
  "estimates": [
    "Use the public story point as the approximate center. Local X heads 0 degrees clockwise from east. Origin height 1782.4 m above sea datum.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/grand-staircase-escalante-national-monument-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Grand Staircase–Escalante National Monument article coordinate -111.68333,37.4. A small area of the 1.7 million acre national monument represented by measured local relief with schematic sandstone ledges at the story location."
    },
    {
      "url": "https://en.wikipedia.org/?curid=165969",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Grand Staircase–Escalante National Monument."
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/3109/6354.png",
      "license": "Mapzen Terrain Tiles, USGS 3DEP public domain. https://github.com/tilezen/joerd/blob/master/docs/attribution.md",
      "facts": "Reference elevations from a 23-pixel square area around the anchor, 7.5903 m sample pitch."
    }
  ],
  "elevation": 1782.4,
  "groundCutout": {
    "outline": [
      [
        -77.649,
        -77.649
      ],
      [
        77.649,
        -77.649
      ],
      [
        77.649,
        77.649
      ],
      [
        -77.649,
        77.649
      ]
    ],
    "basis": "Expose measured local relief within the overlapping skirt."
  }
};
const form={"forest":false,"N":11,"U":7.5903,"row":[[1781.1,1781,1780.9,1780.8,1780.7,1780.8,1781,1781.3,1781.8,1782.2,1782.6,1782.9,1783.4,1784,1784.5,1785,1785.5,1786.1,1786.6,1787.2,1787.8,1788.3,1788.8],[1780.9,1780.7,1780.5,1780.5,1780.6,1780.8,1781.1,1781.5,1781.9,1782.3,1782.5,1782.9,1783.4,1783.8,1784.3,1784.9,1785.4,1785.9,1786.4,1786.9,1787.5,1788.1,1788.5],[1780.5,1780.3,1780.3,1780.4,1780.5,1780.7,1781.1,1781.5,1781.9,1782.1,1782.3,1782.6,1783.1,1783.6,1784.1,1784.6,1785.1,1785.7,1786.2,1786.7,1787.3,1787.8,1788.3],[1780.1,1780.1,1780.2,1780.3,1780.4,1780.6,1781,1781.3,1781.6,1781.9,1781.9,1782.1,1782.7,1783.4,1783.9,1784.4,1785,1785.5,1786.1,1786.6,1787.1,1787.5,1788],[1779.8,1779.9,1780,1780.1,1780.2,1780.5,1780.8,1781.1,1781.4,1781.5,1781.3,1781.6,1782.4,1783.2,1783.8,1784.3,1784.8,1785.3,1785.8,1786.4,1786.8,1787.2,1787.6],[1779.6,1779.7,1779.8,1779.9,1780.1,1780.3,1780.7,1781,1781.2,1781.2,1781.2,1781.5,1782.2,1783,1783.6,1784.2,1784.7,1785.2,1785.6,1786.1,1786.6,1787,1787.4],[1779.4,1779.6,1779.7,1779.8,1779.9,1780.2,1780.5,1780.8,1781,1781.2,1781.4,1781.8,1782.4,1783,1783.6,1784.1,1784.5,1785.1,1785.5,1785.9,1786.3,1786.7,1787.2],[1779.2,1779.4,1779.6,1779.7,1779.9,1780.1,1780.4,1780.6,1781,1781.4,1781.8,1782.2,1782.6,1783,1783.5,1783.9,1784.4,1784.9,1785.4,1785.8,1786.1,1786.5,1787],[1779.1,1779.2,1779.4,1779.6,1779.9,1780.1,1780.3,1780.7,1781.1,1781.6,1782,1782.3,1782.7,1783.1,1783.5,1783.9,1784.3,1784.7,1785.1,1785.6,1786,1786.3,1786.7],[1779,1779.1,1779.3,1779.6,1779.9,1780.1,1780.4,1780.8,1781.2,1781.7,1782.1,1782.4,1782.7,1783.2,1783.6,1783.9,1784.3,1784.6,1784.9,1785.3,1785.8,1786.1,1786.4],[1778.9,1779.1,1779.3,1779.5,1779.8,1780.1,1780.5,1780.9,1781.3,1781.7,1782.1,1782.4,1782.7,1783.1,1783.5,1783.8,1784.1,1784.5,1784.8,1785.1,1785.5,1785.8,1786.2],[1778.9,1779.1,1779.3,1779.5,1779.8,1780.1,1780.5,1781,1781.4,1781.7,1782.1,1782.4,1782.7,1783,1783.4,1783.7,1784,1784.3,1784.7,1784.9,1785.2,1785.6,1786],[1778.8,1779,1779.2,1779.5,1779.8,1780.1,1780.5,1781,1781.4,1781.7,1782,1782.3,1782.7,1783,1783.3,1783.6,1783.9,1784.2,1784.5,1784.8,1785,1785.4,1785.7],[1778.8,1779,1779.2,1779.5,1779.8,1780.2,1780.6,1781.1,1781.3,1781.6,1781.9,1782.2,1782.7,1783,1783.2,1783.5,1783.8,1784,1784.3,1784.6,1784.8,1785.1,1785.5],[1778.7,1779,1779.3,1779.6,1779.9,1780.3,1780.7,1781,1781.1,1781.4,1782,1782.3,1782.7,1783,1783.2,1783.4,1783.6,1783.8,1784.1,1784.3,1784.6,1784.8,1785.2],[1778.7,1779,1779.3,1779.8,1780.1,1780.5,1780.9,1781.1,1781.2,1781.6,1782.1,1782.4,1782.7,1782.9,1783.1,1783.2,1783.4,1783.6,1783.9,1784.1,1784.3,1784.6,1784.9],[1778.7,1779,1779.4,1779.9,1780.3,1780.8,1781.2,1781.4,1781.6,1781.9,1782.2,1782.5,1782.7,1782.8,1782.9,1783,1783.2,1783.4,1783.6,1783.8,1784.1,1784.3,1784.6],[1778.7,1779.1,1779.6,1780.1,1780.6,1781,1781.3,1781.6,1781.8,1782.1,1782.3,1782.4,1782.6,1782.7,1782.8,1782.9,1783,1783.1,1783.3,1783.5,1783.8,1784.1,1784.3],[1778.8,1779.3,1779.8,1780.3,1780.8,1781.2,1781.4,1781.7,1782,1782.1,1782.2,1782.3,1782.5,1782.6,1782.6,1782.6,1782.8,1782.9,1782.9,1783.1,1783.4,1783.7,1784],[1778.8,1779.3,1779.9,1780.4,1780.9,1781.3,1781.6,1781.8,1782,1782.1,1782.2,1782.3,1782.4,1782.5,1782.4,1782.4,1782.4,1782.4,1782.4,1782.6,1783,1783.4,1783.7],[1778.7,1779.3,1779.9,1780.5,1781,1781.4,1781.6,1781.7,1781.8,1782,1782,1782.2,1782.3,1782.3,1782.2,1782.2,1782,1781.8,1781.8,1782.1,1782.6,1783,1783.4],[1778.7,1779.3,1779.8,1780.4,1780.9,1781.3,1781.6,1781.6,1781.6,1781.6,1781.7,1781.9,1782,1782,1781.9,1781.9,1781.6,1781.2,1781.3,1781.7,1782.3,1782.8,1783.2],[1778.5,1779.1,1779.8,1780.4,1780.9,1781.3,1781.5,1781.5,1781.3,1781.2,1781.4,1781.6,1781.7,1781.6,1781.6,1781.6,1781.3,1781.1,1781.1,1781.6,1782.1,1782.7,1783.1]]};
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

 const forest=form.forest, rad=form.U*form.N, k=form.N;
 const rise=(u,v)=>{
 let X=k*(1+u),Z=k*(1+v),i=Math.min(2*k-1,Math.max(0,Math.floor(X))),j=Math.min(2*k-1,Math.max(0,Math.floor(Z)));
 let p=X-i,q=Z-j;
 const y=(i,j)=>form.row[j][i]-site.elevation;
 return ((1-p)*y(i,j)+p*y(i+1,j))*(1-q)+q*((1-p)*y(i,j+1)+p*y(i+1,j+1))+.41+.13*sin(17*u+27*v)+.08*sin(38*u-41*v)
 };
 const n=forest?[9,20,37,71][d]:[13,26,51,112][d];
 const ground=(i,j,down=false)=>{let u=2*i/n-1,v=2*j/n-1;return [u*rad,rise(u,v)-(down?2.8:0),v*rad]};
 const colors=forest?[C('59653b'),C('687449'),C('7b7a45')]:[C('a77b53'),C('c29873'),C('d6b792')];
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
 let v=ground(i,j),q=ground(i+1,j),u=ground(i,j+1),s=ground(i+1,j+1);
 let Color=shade(colors[1+Math.round(.6*sin(v[1]*.86+.79*sin(v[0]*.035))+.27*cos(v[0]*.027))],1+.12*sin(28*i+37*j));
 tri(out,'stone',v,u,q,Color);tri(out,'stone',q,u,s,Color);
 let V=ground(i,j,1),Q=ground(i+1,j,1),U=ground(i,j+1,1),S=ground(i+1,j+1,1);
 tri(out,'base',V,Q,U,I);tri(out,'base',Q,S,U,I);
 if(!i)quad4(out,'stone',V,U,u,v,Color);
 if(!j)quad4(out,'stone',Q,V,v,q,Color);
 if(i===n-1)quad4(out,'stone',S,Q,q,s,Color);
 if(j===n-1)quad4(out,'stone',U,S,s,u,Color)
 }
 if(forest){
 for(let i=0;i<211;i++){
 let u=.87*sin(i*45.38),v=.87*cos(i*112.283),x=rad*u,z=rad*v,y=rise(u,v),h=9.74+4.67*sin(i*27),c=shade(U,.58+.33*cos(i*11));
 if(i>= [16,57,128,211][d])continue;
 let n=[4,5,6,9][d];
 l(x,z,[[y-1,.41],[y+.59*h,.36]],oak,'wall',4);
 l(x,z,[[y+.19*h,.22*h],[y+h,.077*h]],c,'wall',n);
 for(let k=0;k<4;k++)defer(1,n*4,()=>l(x,z,[[y+h*(.33+.117*k),h*(.23-.032*k)],[y+h*(.73+.118*k),.07]],shade(c,1.16+.11*sin(k*9)),'wall',n))
 }
 }else{
 for(let i=0;i<11;i++){
 let u=-.58+.109*i,v=.31+.078*sin(i*.77)+.019*sin(i*5),x=u*rad,z=v*rad,y=rise(u,v)-1;
 let h=2.21+.84*sin(i*26)+.29*cos(i*13);
 let n=[4,6,12,21][d];
 l(x,z,[[y,5.63,3.01],[y+h,4.41,2.33]],colors[i%3],'stone',n,.36*sin(i));
 for(let j=0;j<11;j++)defer(0,4*n,()=>l(x,z,[[y+h*j/11,5.83-j*.12,3.16-j*.074],[y+h*(j+.91)/11,5.75-j*.12,3.11-j*.074]],shade(colors[j%3],1+.077*sin(i*j)),'stone',n,.36*sin(i)))
 }
 }

 fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
