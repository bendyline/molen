/** The two surveyed Opera Residence wings and the open shared podium. */
import { beam, chamferedRectangle, loft, normalFor, radialRing, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'two-tone low-E curtain wall', metallic: 0.16, roughness: 0.30 },
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.84 },
  edge: { slot: 'trim', graph: 'metal_painted', metallic: 0.22, roughness: 0.52 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.83 },
  foliage: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.92 },
};
const ivory = rgb('d4c9b7');
const light = rgb('e1d9cb');
const pierGrey = rgb('7f7a74');
const floorLine = rgb('9aa3a8');
const pier = rgb('b4aea3');
const farStack = rgb('737b82');
const foundation = rgb('aba69e');
const blue = rgb('6b8499');
const brighterBlue = rgb('7b93a6');
const slate = rgb('4a5d6d');
const dark = rgb('37434d');
const bronze = rgb('8f7860');
const fountainMetal = rgb('ac9053');
const water = rgb('5ca2ac');
const roofGrey = rgb('969993');
const grass = rgb('788d62');
const podiumTop = 17.7;
const roofline = 92.15;
const podiumWings = [
  [[-61.384,-36.959],[-66.869,43.617],[-31.94,45.641],[-19.95,45.51],[-23.5,-43.64],[-54.427,-43.581]],
  [[21.853,-45.522],[18.85,45.188],[60.358,43.617],[66.872,36.408],[60.036,-42.77],[54.315,-47.627]],
];
const towers = [
  [[-50.721,-35.668],[-55.356,37.789],[-31.663,39.282],[-27.048,-34.165]],
  [[26.584,-38.818],[32.696,37.055],[55.805,35.201],[49.703,-40.677]],
];

function point([x,z],y){return [x,y,z];}
function mix(a,b,t){return a.map((value,i)=>value+(b[i]-value)*t);}
function plane(out,slot,points,color){
  quad(out,slot,points,normalFor(...points.slice(0,3)),color);
}
function slab(out,slot,ring,y0,y1,color){
  loft(out,slot,[ring.map(p=>point(p,y0)),ring.map(p=>point(p,y1))],color);
}
function rectangle(cx,cz,w,d,chamfer=0.25){
  return chamferedRectangle(cx,0,cz,w,d,chamfer).map(([x,,z])=>[x,z]);
}
function shifted(ring,factor){
  const x=ring.reduce((n,p)=>n+p[0],0)/ring.length;
  const z=ring.reduce((n,p)=>n+p[1],0)/ring.length;
  return ring.map(([a,b])=>[x+(a-x)*factor,z+(b-z)*factor]);
}
function offsetFromEdge(a,b,depth){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  return [-(b[1]-a[1])*depth/length,(b[0]-a[0])*depth/length];
}
function translated([x,z],[dx,dz]){return [x+dx,z+dz];}

function podiumGlazing(out, ring, detail, bottom){
  for (const [i,a] of ring.entries()) {
    const b=ring[(i+1)%ring.length];
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const offset=offsetFromEdge(a,b,0.043);
    const bays=detail===0?1:Math.max(2,Math.round(length/(detail===1?9.0:3.75)));
    for(let n=0;n<bays;n++){
      const left=translated(mix(a,b,(n+0.085)/bays),offset);
      const right=translated(mix(a,b,(n+0.915)/bays),offset);
      const courses=detail===0?[[bottom+0.12,16.32]]:[[bottom+0.12,5.40],[5.65,9.26],[9.58,13.53],[13.81,16.32]];
      for(const [low,high] of courses){
        if(low>=high)continue;
        plane(out,'glass',[point(left,low),point(right,low),point(right,high),point(left,high)],n%3===1?blue:slate);
      }
    }
    if(detail<2||length<12)continue;
    // Pale piers divide the three upper storeys. Every other bay between them carries balconies.
    const face=frame(a,b,false);
    const pairs=Math.round(length/7.5),step=length/pairs;
    for(let n=0;n<=pairs;n++){
      const s=Math.min(length-0.45,Math.max(0.05,n*step-0.2));
      face.block(out,'wall',s,s+0.4,0,0.62,5.46,16.6,pier);
      if(detail<3||n===pairs)continue;
      for(const y of [5.7,9.68,13.9]){
        face.block(out,'wall',s+0.4,s+step*0.55,0,0.58,y-0.24,y,light);
        face.block(out,'glass',s+0.4,s+step*0.55,0.48,0.54,y,y+1.05,slate);
      }
    }
  }
}

function podium(out,detail){
  for(const ring of podiumWings){
    slab(out,'base',ring,-1.5,0.48,foundation);
    slab(out,'wall',shifted(ring,0.992),0.48,16.71,dark);
    podiumGlazing(out,ring,detail,0.51);
    for(const y of detail===0?[9.42]:[5.44,9.42,13.64])slab(out,'edge',shifted(ring,1.005),y,y+0.26,light);
    slab(out,'edge',shifted(ring,1.004),16.7,podiumTop,bronze);
    slab(out,'roof',shifted(ring,0.981),podiumTop,podiumTop+0.09,roofGrey);
  }
  const bridge=rectangle(-1.1,30.6,43.8,27.2,0.58);
  slab(out,'wall',bridge,5.46,16.68,dark);
  podiumGlazing(out,bridge,detail,5.64);
  if(detail>0)for(const y of [9.42,13.64])slab(out,'edge',shifted(bridge,1.006),y,y+0.26,light);
  slab(out,'edge',shifted(bridge,1.01),16.67,podiumTop,bronze);
  slab(out,'roof',shifted(bridge,0.985),podiumTop,podiumTop+0.12,roofGrey);
  if(detail>0){
    slab(out,'wall',rectangle(-14.9,36.7,13.6,10.4),0.21,5.51,dark);
    slab(out,'wall',rectangle(13.5,36.6,13.6,10.1),0.21,5.51,dark);
  }
  slab(out,'base',rectangle(-1.35,-0.4,41.9,85.6,2),-1.2,0.35,foundation);
  slab(out,'glass',rectangle(2.0,36.8,49.0,12.8,2.45),podiumTop+0.121,podiumTop+0.143,water);
  for(const x of [-20.6,19.8])box(out,'edge',[x-1.25,4.74,-34.5],[x+1.25,5.08,29.6],bronze);
  if(detail===0)return;
  for(const x of [-37,-11,27,48])box(out,'roof',[x-4.1,podiumTop+0.09,42.0],[x+4.1,podiumTop+0.5,44.0],grass);
  const sides=20;
  const pool=(y,w,d)=>radialRing(y,w,d,sides,[-1.35,-13.8]);
  loft(out,'base',[pool(0.35,10.4,3.17),pool(0.54,10.4,3.17)],foundation);
  loft(out,'glass',[pool(0.541,8.88,2.12),pool(0.552,8.88,2.12)],water);
  for(const x of [-13.55,10.9]){
    const garden=y=>radialRing(y,3.78,4.25,sides,[x,-12.8]);
    loft(out,'roof',[garden(0.35),garden(0.72)],grass);
  }
  if(detail<2)return;
  slab(out,'roof',rectangle(-0.1,4.55,24.3,8.7,2.6),0.35,0.54,grass);
  for(let i=0;i<32;i++){
    const t=i/31;
    const x=-9.49+t*16.2;
    const z=-13.8+0.68*Math.sin(t*Math.PI);
    const tip=0.99+0.51*Math.sin(t*3*Math.PI)*Math.sin(t*Math.PI);
    beam(out,'edge',[x,0.552,z],[x,tip,z],0.086,0.087,fountainMetal);
  }
  for(const [x,z,scale] of [[-13.6,-12.7,1],[11.1,-13.1,0.93],[-8.0,4.1,0.79],[8.25,5.25,0.91]]){
    beam(out,'foliage',[x,z<0?0.69:0.52,z],[x+0.17,3.7*scale,z+0.13],0.37,0.35,rgb('79705a'));
    sphere(out,'foliage',[x-0.30,3.92*scale,z],[1.92*scale,1.42*scale,1.65*scale],grass,8,5);
    sphere(out,'foliage',[x+0.81,3.72*scale,z+0.59],[1.24*scale,1.09*scale,1.31*scale],rgb('8b9c65'),8,4);
  }
}

/** Balcony levels: eighteen storeys of 3.42 m above the podium, then the tall top storeys. */
const storey=3.42;
const floors=Array.from({length:18},(_,i)=>i+1);
/** The balconies swell and shrink over the height. The widest ones are near the sixth storey. */
const swell=(f,peak)=>Math.exp(-(((f-peak)/5.5)**2));

/** Positions along a long face, from its river end to its inland end. */
const outerFace={
  stacks:[[0.29,0.41],[0.545,0.657],[0.79,0.895]],
  ledges:[[0.167,0.228],[0.426,0.50],[0.668,0.746]],
};
const courtFace={
  stacks:[[0.295,0.392],[0.402,0.50],[0.84,0.93]],
  ledges:[[0.125,0.175],[0.55,0.61]],
  pier:[0.66,0.76],
};

/** One face as a frame: point at a distance along it, a depth in front of it and a height. */
function frame(a,b,reversed){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const normal=offsetFromEdge(a,b,1);
  const at=(s,depth,y)=>{
    const p=mix(a,b,(reversed?length-s:s)/length);
    return [p[0]+normal[0]*depth,y,p[1]+normal[1]*depth];
  };
  /** A box on the face. The side against the wall is left open because the wall covers it. */
  const block=(out,slot,s0,s1,d0,d1,y0,y1,color)=>{
    const [l,r]=reversed?[s1,s0]:[s0,s1];
    const c=[at(l,d0,y0),at(l,d1,y0),at(r,d1,y0),at(r,d0,y0)];
    const t=[at(l,d0,y1),at(l,d1,y1),at(r,d1,y1),at(r,d0,y1)];
    for(const face of [[c[1],c[2],t[2],t[1]],[c[0],c[1],t[1],t[0]],[c[2],c[3],t[3],t[2]],[t[0],t[1],t[2],t[3]],[c[3],c[2],c[1],c[0]]]){
      plane(out,slot,face,color);
    }
  };
  /** A flat sheet in front of the face, always turned outward. */
  const panel=(out,slot,s0,s1,depth,y0,y1,color)=>{
    const [l,r]=reversed?[s1,s0]:[s0,s1];
    plane(out,slot,[at(l,depth,y0),at(r,depth,y0),at(r,depth,y1),at(l,depth,y1)],color);
  };
  return {length,at,block,panel,reversed};
}
/** The face between two corners, measured from `start`, for a body around `center`. */
function faceFrom(start,end,center){
  const n=offsetFromEdge(start,end,1);
  const outward=n[0]*(start[0]-center[0])+n[1]*(start[1]-center[1])>0;
  return outward?frame(start,end,false):frame(end,start,true);
}

/** Glass bays from the podium to the roof, with one pale line a storey. */
function skin(out,face,s0,s1,width,detail,shift){
  const bays=Math.max(1,Math.round((s1-s0)/[8.4,5.4,3.1,3.1][detail])),step=(s1-s0)/bays;
  for(let i=0;i<bays;i++){
    const tint=[blue,slate,blue,brighterBlue,slate][(i*3+shift)%5];
    face.panel(out,'glass',s0+i*step+0.04,s0+(i+1)*step-0.04,width,podiumTop,roofline-0.34,tint);
  }
  if(detail<2)return;
  for(const level of floors){
    const y=podiumTop+level*storey;
    face.panel(out,'edge',s0,s1,width+0.06,y-0.19,y-0.03,floorLine);
  }
}

/** A balcony on a flat face: pale slab, dark glass rail and a thin light handrail. */
function balcony(out,face,s0,s1,reach,y,detail,tint,base=0){
  const depth=base+reach;
  face.block(out,'wall',s0,s1,base,depth,y-0.27,y,ivory);
  if(detail<2)return;
  if(detail===2){
    face.panel(out,'glass',s0,s1,depth-0.05,y,y+1.05,tint);
    return;
  }
  face.block(out,'glass',s0+0.05,s1-0.05,depth-0.1,depth-0.04,y,y+1.02,tint);
  for(const s of [s0+0.05,s1-0.11])face.block(out,'glass',s,s+0.06,base,depth-0.1,y,y+1.02,tint);
  face.block(out,'edge',s0+0.03,s1-0.03,depth-0.13,depth-0.01,y+1.02,y+1.09,light);
}
/** A balcony that turns the corner between two faces, drawn as two mitred halves. */
function cornerBalcony(out,corner,first,second,la,lb,depth,y,detail,tint,thick=0.27,color=ivory){
  // `first` ends at the corner and `second` starts there, both in the ring's own order.
  const [ax,az]=[corner[0]-first[0],corner[1]-first[1]],an=Math.hypot(ax,az);
  const [bx,bz]=[second[0]-corner[0],second[1]-corner[1]],bn=Math.hypot(bx,bz);
  const u=[ax/an,az/an],v=[bx/bn,bz/bn];
  const nu=[-u[1],u[0]],nv=[-v[1],v[0]];
  const ring=(d)=>{
    const miter=d/(1+nu[0]*nv[0]+nu[1]*nv[1]);
    return [
      [corner[0]-u[0]*la+nu[0]*d,corner[1]-u[1]*la+nu[1]*d],
      [corner[0]+(nu[0]+nv[0])*miter,corner[1]+(nu[1]+nv[1])*miter],
      [corner[0]+v[0]*lb+nv[0]*d,corner[1]+v[1]*lb+nv[1]*d],
    ];
  };
  const inner=ring(0),outer=ring(depth);
  const y0=y-thick;
  const wallTo=(slot,p,q,low,high,color)=>plane(out,slot,[point(p,low),point(q,low),point(q,high),point(p,high)],color);
  for(const [p,q] of [[inner[0],outer[0]],[outer[0],outer[1]],[outer[1],outer[2]],[outer[2],inner[2]]])wallTo('wall',p,q,y0,y,color);
  for(const k of [0,1]){
    plane(out,'wall',[point(inner[k],y),point(outer[k],y),point(outer[k+1],y),point(inner[k+1],y)],color);
    plane(out,'wall',[point(inner[k+1],y0),point(outer[k+1],y0),point(outer[k],y0),point(inner[k],y0)],color);
  }
  if(detail<2)return;
  const rail=ring(depth-0.05);
  for(const k of [0,1])wallTo('glass',rail[k],rail[k+1],y,y+1.05,tint);
  if(detail===2)return;
  const back=ring(depth-0.11);
  for(const k of [0,1]){
    wallTo('glass',back[k+1],back[k],y,y+1.05,tint);
    plane(out,'edge',[point(back[k],y+1.05),point(rail[k],y+1.05),point(rail[k+1],y+1.05),point(back[k+1],y+1.05)],light);
  }
  for(const [p,q] of [[inner[0],rail[0]],[rail[2],inner[2]]]){
    wallTo('glass',p,q,y,y+1.05,tint);
    wallTo('glass',q,p,y,y+1.05,tint);
  }
}

/** Each inland end is cut back on the court side. Stepped glass storeys widen it again toward the podium. */
const endLength=16;
const cut=4.1;
const taper=0.85*(roofline-podiumTop);
const widening=y=>cut*Math.max(0,1-Math.max(0,y-podiumTop)/taper);
const heightOf=f=>podiumTop+f*storey;
const railTint=f=>f%4===1?blue:slate;

function faceBalconies(out,face,spans,length,levels,detail,phase){
  for(const [k,[t0,t1]] of spans.entries()){
    if(detail===0){
      face.block(out,'wall',t0*length,t1*length,0,1.3,podiumTop+3,86,farStack);
      continue;
    }
    for(const f of levels){
      const grow=0.75*swell(f,5+k*3+phase);
      // Two stacks that nearly touch grow away from each other.
      const close=k===0&&spans[1]?.[0]-t1<0.03;
      balcony(out,face,t0*length-grow,t1*length+(close?0:grow),1.35+grow*0.5,heightOf(f),detail,railTint(f+k));
    }
  }
}

function ledges(out,face,spans,length){
  for(const [t0,t1] of spans)for(const f of floors)face.block(out,'edge',t0*length,t1*length,0,0.5,heightOf(f)-0.16,heightOf(f),light);
}

/** The inland end wall: a glass bay, a grey pier, a dark slot, a leaning grey pier and the stepped glass. */
function inlandEnd(out,face,detail){
  const lean=y=>14.1+2.5*(widening(y)/cut);
  const top=podiumTop+taper;
  face.panel(out,'glass',0.04,4.95,0.052,podiumTop,roofline-0.34,blue);
  face.block(out,'wall',5.05,7.6,0,0.36,podiumTop,roofline-0.36,pierGrey);
  face.panel(out,'glass',7.6,14,0.04,podiumTop,roofline-0.34,dark);
  const cross=(y)=>{
    const s1=lean(y),s0=s1-2.6;
    const p=[face.at(s0,-0.1,y),face.at(s0,0.36,y),face.at(s1,0.36,y),face.at(s1,-0.1,y)];
    return face.reversed?p.reverse():p;
  };
  loft(out,'wall',[cross(podiumTop),cross(top),cross(roofline-0.36)],pierGrey);
  if(detail<2){
    face.panel(out,'glass',14.1,face.length-0.04,0.05,podiumTop,roofline-0.34,blue);
    return;
  }
  const last=Math.floor((roofline-podiumTop)/storey);
  for(let f=0;f<=last;f++){
    const y0=heightOf(f),y1=Math.min(roofline-0.34,heightOf(f+1));
    const edge=face.length+widening((y0+y1)/2);
    face.panel(out,'glass',lean(y0)-0.2,edge-0.02,0.056,y0,y1,f%5===3?brighterBlue:blue);
    face.panel(out,'edge',lean(y0)-0.2,edge,0.116,y1-0.19,y1-0.03,floorLine);
    if(f>0&&f<19)face.panel(out,'edge',0.04,4.95,0.112,y0-0.19,y0-0.03,floorLine);
    if(detail>2&&f>0&&f<19)face.block(out,'edge',7.65,lean(y0)-2.55,0,0.2,y0-0.3,y0,slate);
  }
}

/** The crown: thin pale plates carried past the glass at the top of every bay. */
function crown(out,face,detail){
  const parts=detail===0?1:Math.max(2,Math.round(face.length/9.4));
  for(let i=0;i<parts;i++){
    face.block(out,'edge',(face.length*(i+0.1))/parts,(face.length*(i+0.9))/parts,0,1.25,roofline-0.28,roofline-0.02,light);
  }
}

function tower(out,ring,detail,phase,outer){
  // Corners by name: outer or court side, river or inland end.
  const [outerInland,outerRiver,courtRiver,courtInland]=outer===0?ring:[ring[3],ring[2],ring[1],ring[0]];
  const inOrder=points=>outer===0?points:[...points].reverse();
  const along=(from,to,distance)=>mix(from,to,distance/Math.hypot(to[0]-from[0],to[1]-from[1]));
  const back=p=>{
    const d=along(courtInland,outerInland,cut);
    return [p[0]+d[0]-courtInland[0],p[1]+d[1]-courtInland[1]];
  };
  const outerJoin=along(outerInland,outerRiver,endLength),courtJoin=along(courtInland,courtRiver,endLength);
  const main=inOrder([outerJoin,outerRiver,courtRiver,courtJoin]);
  const overlap=0.4;
  const inland=inOrder([outerInland,along(outerInland,outerRiver,endLength+overlap),back(along(courtInland,courtRiver,endLength+overlap)),back(courtInland)]);
  const hub=ring.reduce(([x,z],p)=>[x+p[0]/ring.length,z+p[1]/ring.length],[0,0]);
  slab(out,'glass',shifted(main,0.997),podiumTop,roofline-0.32,slate);
  slab(out,'glass',shifted(inland,0.991),podiumTop,roofline-0.35,slate);

  const outerSide=faceFrom(outerRiver,outerInland,hub);
  const courtSide=faceFrom(courtRiver,courtJoin,hub);
  const riverSide=faceFrom(outerRiver,courtRiver,hub);
  const endSide=faceFrom(back(courtJoin),back(courtInland),hub);
  const inlandSide=faceFrom(outerInland,back(courtInland),hub);
  const length=outerSide.length;
  skin(out,outerSide,0,length,0.052,detail,0);
  skin(out,courtSide,0,courtSide.length,0.052,detail,2);
  skin(out,riverSide,0,riverSide.length,0.052,detail,1);
  inlandEnd(out,inlandSide,detail);

  // The stepped storeys on the court side of the inland end.
  const steps=[3,6,19,19][detail];
  for(let i=0;i<steps;i++){
    const y0=podiumTop+(taper*i)/steps,y1=podiumTop+(taper*(i+1))/steps;
    const reach=widening((y0+y1)/2);
    if(reach>0.05)endSide.block(out,'glass',-0.2,endSide.length,-0.2,reach,y0,y1,blue);
    if(detail>=2&&reach>0.05)endSide.panel(out,'edge',0,endSide.length,reach+0.05,y1-0.19,y1-0.03,floorLine);
  }

  const levels=detail<2?floors.filter(f=>f%3===2):[...floors,19.9];
  faceBalconies(out,outerSide,outerFace.stacks,length,levels,detail,phase);
  faceBalconies(out,courtSide,courtFace.stacks.slice(0,2),length,levels,detail,phase+1);
  courtSide.block(out,'wall',courtFace.pier[0]*length,courtFace.pier[1]*length,0,0.42,podiumTop,roofline-0.4,pierGrey);
  if(detail===0)endSide.block(out,'wall',4,10.8,0,2.6,podiumTop+3,80,farStack);
  else for(const f of levels)balcony(out,endSide,4,10.8,1.4,heightOf(f),detail,railTint(f+2),widening(heightOf(f)-storey));
  if(detail>=2){
    ledges(out,outerSide,outerFace.ledges,length);
    ledges(out,courtSide,courtFace.ledges,length);
    for(const f of levels)balcony(out,riverSide,riverSide.length*0.42,riverSide.length*0.58,0.85,heightOf(f),detail,railTint(f+2));
  }
  // Both river corners carry balconies that turn around them.
  for(const index of [1,2]){
    const before=ring[index-1],corner=ring[index],after=ring[(index+1)%4];
    if(detail===0){
      cornerBalcony(out,corner,before,after,4.8,4.7,1.5,84.5,0,slate,81.5-podiumTop,farStack);
      continue;
    }
    for(const f of detail<2?levels:[...floors,19.5]){
      const grow=2.7*swell(f,6+phase+(index%2)*2);
      cornerBalcony(out,corner,before,after,3.5+grow,3.4+grow,1.45+grow*0.13,heightOf(f),detail,railTint(f));
    }
  }
  if(detail>0)for(const face of [outerSide,courtSide,riverSide])crown(out,face,detail);
  slab(out,'edge',shifted(main,1.008),roofline-0.37,roofline+0.15,bronze);
  slab(out,'roof',shifted(main,0.991),roofline+0.15,roofline+0.28,roofGrey);
  slab(out,'edge',shifted(inland,1.02),roofline-0.42,roofline+0.09,bronze);
  if(detail>0)slab(out,'roof',shifted(inland,0.975),roofline+0.09,roofline+0.2,roofGrey);
  for(const dz of detail===0?[-2]:[-18,-2,16]){
    slab(out,'wall',rectangle(hub[0]+(outer===0?-1:1),hub[1]+dz,9.1,dz===-2?14:10.4,0.42),roofline+0.12,94.0,roofGrey);
  }
}

function build(out,detail){
  podium(out,detail);
  for(const [index,ring] of towers.entries())tower(out,ring,detail,index*1.45,index*2);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
