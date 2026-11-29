import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { extrude, facade, fan, fbox, lathe, opening, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import mapped from '../native-map.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: .94 },
  limestone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: .9 },
  glaze: { slot: 'roof', graph: 'tile_glazed', roughness: .81 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: .94 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: .92 },
  timber: { slot: 'door', graph: 'wood_painted_lap', roughness: .93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: .83 },
};

const [brick, dusky, limestone, plaster, ivory, blue, white, terra, glass, timber, patina] = [
  'b18366','956147','c8ba9f','d9ceae','e8dfc5','4f7ec7','c7d9e9','a97b64','514e45','6e523b','716a50',
].map(hex => rgb(hex));
const points = mapped.entries[0].ring;
const front = wallFace(points[8], points[3]);
const width = front.length, middle = width/2, rear = -100.83, towerEnd = -15.60;
const xz = (u,d) => front.P(u,0,d).filter((_,i)=>i!==1);
const box = (out,slot,u0,u1,y0,y1,d0,d1,color) => fbox(out,slot,front,u0,u1,y0,y1,d0,d1,color);
const left = wallFace(xz(0,rear),xz(0,towerEnd));
const right = wallFace(xz(width,towerEnd),xz(width,rear));
const back = wallFace(xz(width,rear),xz(0,rear));
const towerSides = [wallFace(xz(0,towerEnd),xz(0,0)), wallFace(xz(width,0),xz(width,towerEnd))];
const largerDomeProfiles = [[31.24,4.17,8.84,4.60],[31.31,5.20,12.81,6.01],[31.20,4.14,9.24,4.71]];
const roofDomes = [
  ...mapped.domeParts.map(({localFacadeCenter:[u,d],radius},i)=>{
    const [base,drum,curve,lantern]=largerDomeProfiles[i];
    return [u,d,base,radius,drum,curve,lantern,true];
  }),
  [26.59,-70.91,33.10,2.57,1.78,2.99,2.71,false],
  [26.88,-44.0,33.04,2.83,2.07,3.24,2.97,false],
  [26.73,-13.14,29.46,2.61,1.84,3.12,2.50,false],
];

function barrel(out,u0,u1,d0,d1,spring,rise,lod,slot='roof',color=ivory) {
  const n=[3,4,9,14][lod];
  const section=Array.from({length:n+1},(_,i)=>{
    const a=(1-i/n)*Math.PI;
    return [(d0+d1)/2+(d1-d0)*.5*Math.cos(a),spring+rise*Math.sin(a)];
  });
  const [cap0,cap1]=[[],[]];
  for(let i=0;i<n;i++) {
    const [a,y]=section[i], [b,z]=section[i+1];
    quad4(out,slot,front.P(u0,y,a),front.P(u0,z,b),front.P(u1,z,b),front.P(u1,y,a),color);
  }
  for(const [d,y] of section) {
    cap0.push(front.P(u0,y,d));
    cap1.unshift(front.P(u1,y,d));
  }
  fan(out,'brick',cap0.reverse(),brick);
  fan(out,'brick',cap1.reverse(),brick);
}

function archWindow(out,F,u,y,w,h,lod,details={}) {
  opening(out,F,u,y,w,h,{head:'round',glassSlot:'glass',frameSlot:'limestone',glass,frame:limestone,
    frameWidth:lod>1?.15:0,frameDepth:.18,d:.028,sill:lod>1,mullions:lod>1?1:0,
    transoms:lod===3?1:0,...details});
}

function buttress(out,F,u,lod) {
  fbox(out,'brick',F,u-.73,u+.73,0,23.6,-.26,.025,dusky);
  fbox(out,'limestone',F,u-.91,u+.91,22.97,23.25,-.30,.19,limestone);
  fbox(out,'brick',F,u-.53,u+.53,23.21,26.04,-.86,.008,brick);
  const center=F.P(u,0,-.38).filter((_,i)=>i!==1);
  lathe(out,'roof',center,[[25.98,.77,.77],[26.2,.75,.75],[27.13,.56,.56],[28.35,.22,.22],[29.08,.048,.048]],lod>1?8:5,terra);
  if(lod>1) fbox(out,'limestone',F,u-.57,u+.57,9.45,9.63,-.24,.079,limestone);
}

function sideBays(out,lod) {
  const start=rear+4.9, end=towerEnd-1.18;
  const bays=6, pitch=(end-start)/bays;
  for(let i=0;i<bays;i++) {
    const a=start+i*pitch,b=a+pitch;
    barrel(out,.18,13.15,a+.15,b-.15,17.9,4.5,lod);
    barrel(out,width-13.15,width-.18,a+.15,b-.15,17.9,4.5,lod);
    for(const F of [left,right]) {
      const d=F===left?a-rear:towerEnd-b;
      if(lod===0) continue;
      buttress(out,F,d+.18,lod);
      const bay=d+pitch*.51;
      archWindow(out,F,bay,7.95,3.65,7.54,lod, {frame: brick});
      if(lod>1) {
        archWindow(out,F,bay,17.0,2.49,2.94,lod,{d:.21,frameWidth:.12});
        for(const offset of [-3.27,3.27])
          fbox(out,'brick',F,bay+offset-.18,bay+offset+.18,.12,17.79,-.17,.10,dusky);
      }
    }
  }
  for(const F of [left,right]) {
    fbox(out,'limestone',F,0,F.length,1.25,1.70,-.18,.055,limestone);
    if(lod>0) {
      fbox(out,'limestone',F,0,F.length,6.74,6.98,-.15,.075,limestone);
      fbox(out,'brick',F,0,F.length,16.85,17.37,-.12,.16,dusky);
    }
  }
}

function dome(out,u,d,base,radius,bodyHeight,curveHeight,lanternHeight,lod,major) {
  const center=xz(u,d);
  if(lod>0) lathe(out,'brick',center,[[base-(major?2.17:3.91),radius*1.11,radius*1.11],
    [base-.37,radius*1.08,radius*1.08],[base,radius,radius]],lod===1?8:16,brick,{capTop:false});
  if(lod===0&&!major) {
    lathe(out,'glaze',center,[[base-1.38,radius,radius],[base+bodyHeight,radius,radius],
      [base+bodyHeight+curveHeight*.52,radius*.82,radius*.82],
      [base+bodyHeight+curveHeight,radius*.34,radius*.34],
      [base+bodyHeight+curveHeight+lanternHeight,radius*.12,radius*.12]],5,white);
    return;
  }
  const pan=(front.along[1]+Math.PI*.5)/8;
  const sides=(major?[10,14,32,48]:[6,8,16,24])[lod];
  const lanternRadius=radius*(major?.196:.29);
  const drumTop=base+bodyHeight;
  lathe(out,'plaster',center,[[base,radius*.99,radius*.99],[drumTop-.64,radius*.99,radius*.99],
    [drumTop-.45,radius*1.045,radius*1.045],[drumTop,radius*1.048,radius*1.048]],sides,plaster,{capTop:false,rotation:pan});
  const rings=[2,4,8,12][lod];
  const shape=(i,angle)=>{
    const t=i/rings, a=t*Math.PI*.5;
    const r=lanternRadius*.93+(radius-lanternRadius*.93)*Math.cos(a);
    return [center[0]+r*Math.cos(angle),drumTop+curveHeight*Math.sin(a),center[1]+r*Math.sin(angle)];
  };
  for(let band=0;band<rings;band++) for(let i=0;i<sides;i++) {
    const a=pan+2*Math.PI*i/sides,b=pan+2*Math.PI*(i+1)/sides;
    const azure=major&&(lod<2?i%3===0:i%(sides/8)===0);
    quad4(out,'glaze',shape(band,b),shape(band,a),shape(band+1,a),shape(band+1,b),azure?blue:white);
  }
  const cap=drumTop+curveHeight;
  lathe(out,'limestone',center,[[cap-.17,lanternRadius*1.12,lanternRadius*1.12],[cap+.31,lanternRadius,lanternRadius],
    [cap+lanternHeight*.72,lanternRadius,lanternRadius],[cap+lanternHeight*.78,lanternRadius*1.13,lanternRadius*1.13]],
    lod===0?5:8,ivory,{capTop:false});
  lathe(out,'glaze',center,[[cap+lanternHeight*.74,lanternRadius*1.086,lanternRadius*1.086],
    [cap+lanternHeight*.83,lanternRadius*.82,lanternRadius*.82],[cap+lanternHeight,lanternRadius*.20,lanternRadius*.20]],
    lod===0?5:8,blue,{capTop:true});
  const capY=cap+lanternHeight;
  if(lod>0) {
    const F=facade(center,front.along);
    fbox(out,'limestone',F,-.067,.067,capY,capY+1.47,-.062,.062,patina);
    fbox(out,'limestone',F,-.40,.40,capY+.85,capY+.98,-.063,.063,patina);
  }
  if(lod>1) for(let i=0,count=major?12:6;i<count;i++) {
    const a=pan+(i+.51)*Math.PI*2/count;
    const [x,z]=[Math.cos(a),Math.sin(a)];
    const F=facade([center[0]+radius*.992*x,center[1]+radius*.992*z],[z,-x]);
    archWindow(out,F,0,base+.73,major?1.19:.54,(drumTop-base)*.64,lod,{d:.032,frameWidth:lod===3?.104:0,sill:false});
    const lantern=facade([center[0]+lanternRadius*.972*x,center[1]+lanternRadius*.972*z],[z,-x]);
    archWindow(out,lantern,0,cap+.44,lanternRadius*.44,lanternHeight*.47,lod,{d:.042,frameWidth:lod===3?.044:0,sill:false});
  }
}

function roseWindow(out,u,y,lod) {
  const radius=3.65, segments=lod>1?28:12;
  const point=(r,k,d)=>front.P(u+r*Math.cos(k),y+r*Math.sin(k),d);
  const circle=(r,d)=>Array.from({length:segments},(_,i)=>point(r,2*Math.PI*i/segments,d));
  fan(out,'limestone',circle(radius,.115),limestone);
  fan(out,'glass',circle(radius*.857,.142),glass);
  if(lod<1) return;
  for(let i=0;i<12;i++) {
    const a=2*Math.PI*i/12;
    quad4(out,'limestone',point(.74,a-.037,.16),point(radius*.825,a-.028,.16),
      point(radius*.825,a+.028,.16),point(.74,a+.037,.16),ivory);
    if(lod>1) {
      const leaf=.43,cx=u+2.08*Math.cos(a),cy=y+2.08*Math.sin(a);
      for(let j=0;j<8;j++) {
        const b=2*Math.PI*j/8,c=2*Math.PI*(j+1)/8;
        const p=(r,t)=>front.P(cx+r*Math.cos(t),cy+r*Math.sin(t),.173);
        quad4(out,'limestone',p(leaf*.68,b),p(leaf,b),p(leaf,c),p(leaf*.68,c),plaster);
      }
    }
  }
  fan(out,'limestone',circle(.87,.176),ivory);
  fan(out,'glass',circle(.66,.188),glass);
  if(lod<2) return;
  const shoulder=roundArch(5.12,16);
  for(let i=0;i<shoulder.length-1;i++) {
    const [a,b]=[shoulder[i],shoulder[i+1]];
    const p=(v,f,d)=>front.P(u+v[0]*f,y-2.93+v[1]*f,d);
    quad4(out,'limestone',p(a,1.05,.09),p(b,1.05,.09),p(b,1.11,.092),p(a,1.11,.092),limestone);
  }
}

function stonePilaster(out,F,u,y0,y1,lod) {
  fbox(out,'limestone',F,u-.46,u+.46,y0,y1,-.045,.17,limestone);
  fbox(out,'brick',F,u-.33,u+.33,y0+.62,y1-.72,.15,.196,brick);
  fbox(out,'limestone',F,u-.62,u+.62,y0,y0+.59,-.08,.24,plaster);
  fbox(out,'limestone',F,u-.58,u+.58,y1-.64,y1,-.07,.29,plaster);
  if(lod===3) for(const y of [y0+1.42,y1-1.26])
    fbox(out,'limestone',F,u-.44,u+.44,y-.10,y+.10,.148,.232,ivory);
}

function towerTrim(out,F,lod,side) {
  const levels=[[.23,13.88],[14.53,23.30],[24.02,30.62],[31.29,42.45]];
  for(const [y0,y1] of levels) {
    for(const u of [.76,F.length-.77]) stonePilaster(out,F,u,y0,y1,lod);
    if(side&&(lod===3||y0>22)) {
      const span=y1-y0;
      archWindow(out,F,F.length*.51,y0+span*.15,2.79,span*.62,lod,{d:.085,frameWidth:.23});
    }
  }
  for(const y of [13.99,23.45,30.79,42.60]) {
    fbox(out,'limestone',F,-.09,F.length+.09,y,y+.19,-.17,.23,limestone);
    fbox(out,'limestone',F,-.13,F.length+.13,y+.20,y+.37,-.26,.31,plaster);
    if(lod===3||y>=42) for(let u=.43;u<F.length-.24;u+=.62) {
      fbox(out,'limestone',F,u-.129,u+.129,y-.15,y+.05,.049,.20,plaster);
    }
  }
}

function entry(out,u,half,spring,top,lo,hi,lod) {
  const crest=spring+half;
  const pts=roundArch(half,lod>1?14:7).map(([x,y])=>[u+x,spring+y]);
  box(out,'brick',lo,u-half,-1.7,top,-1.95,0,brick);
  box(out,'brick',u+half,hi,-1.7,top,-1.95,0,brick);
  fan(out,'timber',[[u-half,0],[u+half,0],...pts.slice().reverse()].map(([x,y])=>front.P(x,y,-1.46)),timber);
  for(let i=0;i<pts.length-1;i++) {
    const [x,y]=pts[i],[a,b]=pts[i+1];
    quad4(out,'brick',front.P(x,y,0),front.P(a,b,0),front.P(a,top,0),front.P(x,top,0),brick);
    quad4(out,'limestone',front.P(a,b,0),front.P(x,y,0),front.P(x,y,-1.95),front.P(a,b,-1.95),limestone);
  }
  if(lod>0) {
    const ring=roundArch(half+.39,lod>1?14:7).map(([x,y])=>[u+x,spring+y]);
    for(let i=0;i<pts.length-1;i++) {
      const p=([x,y])=>front.P(x,y,.085);
      quad4(out,'limestone',...[pts[i],pts[i+1],ring[i+1],ring[i]].map(p),i%4===1?ivory:limestone);
    }
    for(const x of [u-half,u+half]) box(out,'limestone',x-.18,x+.18,0,spring,-.08,.061,limestone);
    box(out,'timber',u-.069,u+.069,0,crest-.08,-1.45,-1.352,patina);
  }
}

function plazaFront(out,lod) {
  const leftWidth=11.36, rightStart=33.51, archTop=14.4;
  entry(out,5.68,2.67,4.62,archTop,0,leftWidth,lod);
  entry(out,middle,5.25,5.96,archTop,leftWidth,rightStart,lod);
  entry(out,(width+rightStart)/2,2.78,4.63,archTop,rightStart,width,lod);
  box(out,'brick',leftWidth,rightStart,archTop,31.13,-15.65,0,brick);
  for (const [lo,hi] of [[0,leftWidth],[rightStart,width]]) {
    const u=(lo+hi)/2;
    box(out,'brick',lo,hi,archTop,43.16,towerEnd,0,brick);
    for(const y of [15.84,25.36,35.31])
      archWindow(out,front,u,y,y<35?3.25:3.71,y<35?5.5:5.84,lod,{d:.043});
    if(lod>1) towerTrim(out,wallFace(xz(lo,0),xz(hi,0)),lod,false);
    box(out,'limestone',lo-.05,hi+.05,42.64,43.18,-.72,.18,limestone);
  }
  for(const y of [14.07,23.4,30.83]) box(out,'limestone',0,width,y,y+.37,-.35,.12,limestone);
  roseWindow(out,middle,23.24,lod);
  if(lod>1) {
    for(const side of towerSides) towerTrim(out,side,lod,true);
    for(const [u0,u1] of [[15.57,16.12],[31.81,32.36]]) {
      box(out,'limestone',u0,u1,14.43,30.84,-.16,.19,limestone);
      box(out,'limestone',u0-.21,u1+.21,30.63,30.96,-.3,.23,plaster);
    }
  }
  if(lod>0) {
    box(out,'limestone',middle-4.69,middle+4.69,15.37,15.76,-.23,.143,limestone);
    for(const u of [middle-2.25,middle,middle+2.25]) {
      archWindow(out,front,u,15.96,.82,1.38,lod,{d:.19,frameWidth:.14,frame:plaster,sill:false});
    }
    lathe(out,'limestone',xz(middle,-.37),[[31.10,.42,.42],[31.52,.62,.62],[32.09,.42,.42],[33.05,.16,.16],[33.5,.04,.04]],8,patina);
  }
}

function build(out,lod) {
  const shell=[xz(.019,rear),xz(width,rear),xz(width,-1.94),xz(0,-1.94)];
  extrude(withFootprintCaps(out),'brick',shell,-4.35,18.02,brick,{topSlot:'roof',topColor:ivory});
  box(out,'brick',12.43,width-12.43,17.96,29.44,rear+1.93,towerEnd,brick);
  for(const [a,b] of [[-99.1,-88.5],[-71.7,-65.1],[-51.7,-38.7],[-21.4,-15.6]])
    barrel(out,12.37,width-12.37,a,b,29.39,4.38,lod);
  if(lod>0) for(const mid of [8.5,23.4,37.5]) archWindow(out,back,mid,7.85,2.73,6.92,lod);
  sideBays(out,lod);
  plazaFront(out,lod);
  for(const [u,d,b,r,h,v,l,major] of roofDomes) dome(out,u,d,b,r,h,v,l,lod,major);
  if(lod>1) {
    for(const [u,a,b] of [[12.43,rear+2,towerEnd],[width-12.43,towerEnd,rear+2]]) {
      const F=wallFace(xz(u,a),xz(u,b));
      fbox(out,'limestone',F,0,F.length,23.35,23.68,-.18,.17,limestone);
      fbox(out,'limestone',F,0,F.length,28.19,28.44,-.16,.15,limestone);
      for(let i=0;i<6;i++) {
        const u=F.length*(i+.5)/6;
        archWindow(out,F,u,24.01,2.33,3.76,lod,{d:.058,frameWidth:lod===3?.15:0});
      }
    }
    const rearCap=xz(middle,-94.53);
    lathe(out,'roof',rearCap,[[29.16,6.43,6.43],[30.55,6.29,6.29],[32.2,4.98,4.98],[33.23,2.64,2.64],[33.46,.15,.15]],12,terra);
  }
}

export function buildSkyline(out) {
  extrude(withFootprintCaps(out),'brick',points,-4.35,18.02,brick,{topSlot:'roof',topColor:ivory});
  box(out,'brick',12.43,width-12.43,17.96,31.73,rear+1.93,towerEnd,brick);
  box(out,'brick',11.36,33.51,17.96,31.13,towerEnd,0,brick);
  for (const [lo,hi] of [[0,11.36],[33.51,width]]) {
    box(out,'brick',lo,hi,17.96,43.16,towerEnd,0,brick);
    box(out,'limestone',lo-.05,hi+.05,42.64,43.18,-.72,.18,limestone);
    archWindow(out,front,(lo+hi)/2,35.61,3.71,5.42,0);
  }
  for(const [u,w,y] of [[5.68,5.34,7.29],[middle,10.50,11.21],[40.97,5.56,7.41]])
    archWindow(out,front,u,.03,w,y,0,{glass:timber});
  roseWindow(out,middle,23.24,0);
  for(const [u,d,b,r,h,v,l,major] of roofDomes) dome(out,u,d,b,r,h,v,l,0,major);
}
export const buildDistrict = out => build(out,1);
export const buildStreet = out => build(out,2);
export const buildCloseup = out => build(out,3);
export const buildMaster = buildCloseup;
