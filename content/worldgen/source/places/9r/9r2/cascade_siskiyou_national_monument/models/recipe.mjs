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
  "id": "cascade_siskiyou_national_monument",
  "title": "Cascade–Siskiyou National Monument",
  "description": "Mixed conifer stand on the Mill Creek hillslope",
  "anchor": [
    -122.46111111,
    42.07777778
  ],
  "heading": 0,
  "estimates": [
    "Use the public story point as the approximate center. Local X heads 0 degrees clockwise from east. Origin height 1511.8 m above sea datum.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/cascade-siskiyou-national-monument-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Cascade–Siskiyou National Monument article coordinate -122.46111111111111,42.07777777777778. The national monument conserves the meeting of three ranges. This local plot samples the steep slope at the pin with indicative conifer placement."
    },
    {
      "url": "https://en.wikipedia.org/?curid=2587779",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Cascade–Siskiyou National Monument."
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/2618/6077.png",
      "license": "Mapzen Terrain Tiles, USGS 3DEP public domain. https://github.com/tilezen/joerd/blob/master/docs/attribution.md",
      "facts": "Reference elevations from a 19-pixel square area around the anchor, 7.0918 m sample pitch."
    }
  ],
  "elevation": 1511.8,
  "groundCutout": {
    "outline": [
      [
        -59.358,
        -59.358
      ],
      [
        59.358,
        -59.358
      ],
      [
        59.358,
        59.358
      ],
      [
        -59.358,
        59.358
      ]
    ],
    "basis": "Expose measured local relief within the overlapping skirt."
  }
};
const form={"forest":true,"N":9,"U":7.0918,"row":[[1552.3,1550,1547.4,1544.5,1541.5,1538.5,1535.1,1531.3,1527.4,1523.8,1520.5,1517.3,1513.9,1509.7,1504.8,1500.4,1497.4,1494.6,1491.9],[1550.8,1548.7,1546.4,1543.7,1541.2,1538.5,1535.3,1531.5,1527.7,1524.1,1520.8,1517.7,1514.3,1509.9,1504.8,1500.2,1496.5,1492.7,1489.4],[1549.4,1547.3,1545.1,1542.8,1540.7,1538.5,1535.4,1531.6,1528,1524.6,1521.2,1518,1514.6,1510.2,1505.1,1500.4,1496.2,1491.8,1488.3],[1547.8,1545.7,1543.5,1541.4,1539.8,1537.8,1534.9,1531.4,1528.1,1524.9,1521.4,1518,1514.5,1510.3,1505.3,1500.4,1496,1491.8,1488.3],[1545.9,1543.9,1541.8,1539.9,1538.1,1536.1,1533.5,1530.6,1527.8,1524.7,1521.2,1517.6,1514.2,1510,1505.4,1500.6,1496.1,1491.9,1488.3],[1544.1,1542.3,1540.2,1538.2,1536.2,1534,1531.6,1529.2,1526.9,1523.9,1520.4,1516.9,1513.6,1509.5,1505,1500.5,1496.1,1492,1488.5],[1542.4,1540.7,1538.7,1536.4,1534.1,1531.7,1529.2,1527.1,1524.9,1522,1518.7,1515.5,1512.4,1508.5,1504.3,1500.1,1496,1492.1,1488.6],[1540.8,1539.2,1537.2,1534.7,1531.9,1529.1,1526.5,1524.1,1521.7,1518.8,1516,1513.2,1510.1,1506.7,1503.1,1499.5,1495.6,1491.9,1488.5],[1539.6,1537.9,1535.5,1532.7,1529.8,1526.8,1523.9,1521,1517.9,1515.2,1512.9,1510.4,1507.4,1504.3,1501.3,1498.3,1494.8,1491.3,1488.1],[1538.4,1536.4,1533.7,1530.6,1527.5,1524.3,1520.9,1517.4,1514.2,1511.8,1509.6,1507.3,1504.5,1501.6,1499,1496.4,1493.5,1490.6,1487.6],[1536.3,1534.1,1531.4,1528.3,1524.9,1521.1,1517.1,1513.6,1510.8,1508.6,1506.4,1504.1,1501.5,1499,1496.6,1494.4,1492.1,1489.8,1487],[1533.5,1531.3,1528.8,1526,1522.4,1518.1,1513.9,1510.6,1508.1,1505.8,1503.4,1501.1,1498.8,1496.6,1494.5,1492.4,1490.4,1488.2,1485.3],[1530.7,1528.7,1526.3,1523.4,1519.7,1515.4,1511.5,1508.3,1505.5,1502.9,1500.5,1498.2,1496.1,1494.1,1492.2,1490.3,1488.3,1485.9,1483.1],[1527.5,1525.9,1523.4,1520.4,1516.8,1513,1509.4,1506.1,1502.9,1499.9,1497.3,1494.8,1492.7,1491.1,1489.4,1487.6,1485.6,1483.4,1480.8],[1523.9,1522.2,1519.9,1517.4,1514.6,1511.2,1507.7,1504.4,1501.1,1497.5,1493.9,1491,1489.2,1487.9,1486.5,1484.8,1482.8,1480.7,1478.5],[1518.9,1517.2,1515.7,1514.3,1512.2,1509.3,1505.9,1502.8,1499.5,1495.2,1490.8,1487.8,1486.2,1484.9,1483.5,1481.9,1480.2,1478.3,1476.3],[1513.3,1512,1511.4,1510.6,1508.9,1506.2,1503.5,1500.8,1497.3,1492.8,1488.4,1485.3,1483.3,1481.7,1480.2,1478.8,1477.4,1475.8,1474.1],[1509.8,1508.9,1508.1,1507,1505.2,1503,1500.6,1498,1494.8,1491,1487,1483.3,1480.4,1478.5,1477,1475.8,1474.6,1473.3,1471.8],[1507.7,1506.8,1505.8,1504.2,1502.3,1500.3,1498,1495.5,1492.7,1489.5,1485.5,1481.2,1477.7,1475.7,1474.3,1473.1,1471.8,1470.6,1469.4]]};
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
 const n=forest?[9,14,32,71][d]:[13,26,51,112][d];
 const ground=(i,j,down=false)=>{let u=2*i/n-1,v=2*j/n-1;return [u*rad,rise(u,v)-(down?2.8:0),v*rad]};
 const colors=forest?[C('59653b'),C('687449'),C('7b7a45')]:[C('ad7250'),C('bd8962'),C('bf9363')];
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
 let v=ground(i,j),q=ground(i+1,j),u=ground(i,j+1),s=ground(i+1,j+1);
 let Color=shade(colors[1+Math.round(.66*sin(v[1]*1.7)+.28*cos(v[0]*.33))],1+.12*sin(28*i+37*j));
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
 let u=.87*sin(i*45.38),v=.87*cos(i*112.283),x=rad*u,z=rad*v,y=rise(u,v),h=10.06+5.37*sin(i*27),c=shade(U,.71+.27*cos(i*11));
 if(i>= [16,123,211,211][d])continue;
 let n=[4,4,6,9][d];
 l(x,z,[[y-1,.41],[y+.59*h,.36]],oak,'wall',4);
 l(x,z,[[y+.19*h,.19*h],[y+h,.028*h]],c,'wall',n);
 for(let k=0;k<4;k++)defer(1,n*4,()=>l(x,z,[[y+h*(.33+.117*k),h*(.23-.032*k)],[y+h*(.73+.118*k),.07]],shade(c,1.16+.11*sin(k*9)),'wall',n))
 }
 }else{
 for(let i=0;i<11;i++){
 let u=-.58+.109*i,v=.31+.069*sin(i*19),x=u*rad,z=v*rad,y=rise(u,v)-1;
 let h=2.04+.62*sin(i*26);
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
