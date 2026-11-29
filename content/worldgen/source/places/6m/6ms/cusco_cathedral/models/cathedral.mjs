import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { extrude, facade, fan, fbox, lathe, opening, quad4, rgb, roundArch, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import fit from '../native-map.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_granite', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'stone_ashlar', roughness: 0.9 },
  door: { slot: 'door', graph: 'wood_painted_lap', roughness: 0.84 },
  recess: { slot: 'window', localRef: 'palette:#ffffff', roughness: 1 },
  bell: { slot: 'trim', localRef: 'palette:#ffffff', name: 'Bronze and clock details', roughness: 0.73 },
};

const ring = fit.entries[0].ring.slice(0,-1);
const front = wallFace(ring[0],ring[9]);
const halfRun = front.length;
const fullFront = wallFace(ring[0],ring[8]);
const width = fullFront.length;
const body = rgb('8c7e71');
const trim = rgb('947c68');
const recess = rgb('242c29');
const door = rgb('48625b');
const roof = rgb('8a7c6e');
const bronze = rgb('4f4d34');
const dial = rgb('d6cdbd');
const darkStone = rgb('62564c');

function archedBay(out, frame, left, right, lower, upper, thickness, lod) {
  const halfOpening = (right-left)*.267;
  const middle = (left+right)/2;
  const spring = upper-halfOpening-.43;
  const path = roundArch(halfOpening,lod===0?3:lod===1?5:10);
  fbox(out,'wall',frame,left,middle-halfOpening,lower,upper,-thickness,0,body);
  fbox(out,'wall',frame,middle+halfOpening,right,lower,upper,-thickness,0,body);
  for(let i=1;i<path.length;i++) {
    const [a,y0]=path[i-1], [b,y1]=path[i];
    const rim0=frame.P(middle+a,spring+y0,0),rim1=frame.P(middle+b,spring+y1,0);
    quad4(out,'wall',rim0,rim1,frame.P(middle+b,upper,0),frame.P(middle+a,upper,0),body);
    quad4(out,'wall',frame.P(middle+b,spring+y1,-thickness),frame.P(middle+a,spring+y0,-thickness),
      frame.P(middle+a,upper,-thickness),frame.P(middle+b,upper,-thickness),body);
    quad4(out,'trim',rim1,rim0,frame.P(middle+a,spring+y0,-thickness),frame.P(middle+b,spring+y1,-thickness),trim);
  }
  if(lod<2) return;
  for(const u of [middle-halfOpening-.14,middle+halfOpening+.14]) {
    fbox(out,'trim',frame,u-.094,u+.094,lower,spring,.006,.17,trim);
    fbox(out,'trim',frame,u-.178,u+.178,spring-.2,spring+.09,.005,.24,trim);
  }
  const bell=frame.P(middle,0,-thickness-1.17);
  lathe(out,'bell',[bell[0],bell[2]],[[lower+1.83,.39,.39],[lower+1.93,.39,.39],
    [lower+2.35,.23,.23],[lower+2.48,.09,.09]],lod===2?8:14,bronze);
}

function clock(out,u,lod) {
  const radius=.79, y=11.18;
  const marks=lod===3?24:12;
  const ring=Array.from({length:marks},(_,i)=>{
    const t=i*Math.PI*2/marks;
    return fullFront.P(u+Math.cos(t)*radius,y+Math.sin(t)*radius,.19);
  });
  fan(out,'bell',ring,dial);
  fbox(out,'bell',fullFront,u-.041,u+.041,y,y+.53,.198,.225,recess);
  fbox(out,'bell',fullFront,u-.35,u+.037,y-.035,y+.035,.199,.224,recess);
  if(lod===3) for(let i=0;i<12;i++) {
    const angle=i*Math.PI/6;
    const x=u+.66*Math.cos(angle), z=y+.66*Math.sin(angle);
    fbox(out,'bell',fullFront,x-.033,x+.033,z-.046,z+.046,.194,.223,recess);
  }
}

function belfry(out,u,lod) {
  const w = width*.177;
  const tiers = [
    [13.7,14.28,w+.6,.38], [14.28,14.69,w+.37,.24],
    [14.69,15.44,w,.05], [21.64,22.09,w+.64,.42], [22.09,22.48,w+.93,.56],
    [22.48,23.24,w+.38,.16],
  ];
  for (const [a,b,measure,frontDepth] of tiers) {
    const slot = measure===w ? 'wall' : 'trim';
    fbox(out,slot,fullFront,u-measure/2,u+measure/2,a,b,-w,frontDepth,slot==='wall'?body:trim);
  }
  const h=w/2;
  const footprint=[fullFront.P(u-h,0,0),fullFront.P(u+h,0,0),fullFront.P(u+h,0,-w),fullFront.P(u-h,0,-w)];
  for(let i=0;i<footprint.length;i++) {
    const [a,,c]=footprint[i],[d,,e]=footprint[(i+1)%footprint.length];
    const face=wallFace([a,c],[d,e]);
    if(lod===0) {
      archedBay(out,face,0,w,15.44,21.64,.52,lod);
    } else {
      archedBay(out,face,0,h,15.44,21.64,.54,lod);
      archedBay(out,face,h,w,15.44,21.64,.54,lod);
    }
  }
  const center = fullFront.P(u,0,-w*.5);
  const axis = Math.atan2(fullFront.along[1],fullFront.along[0]);
  lathe(out,'roof',[center[0],center[2]],[[23.17,w*.41,w*.41],[24.5,w*.36,w*.36],
    [25.7,w*.19,w*.19],[26.12,.28,.28]],lod===0?6:16,roof,{rotation:axis});
  if(lod===0) return;
  for (const side of [-1,1]) {
    for (const z of [-w*.79,-w*.16]) {
      const finial=fullFront.P(u+side*w*.49,0,z);
      lathe(out,'trim',[finial[0],finial[2]],[[23.04,.33,.33],[23.51,.36,.36],[24.15,.14,.14],
        [24.42,.21,.21],[24.64,.035,.035]],8,trim);
    }
  }
}

function facadeCrown(out,center,lod) {
  const bulge = roundArch(3.43,lod===0?6:12);
  fan(out,'wall',[[center-3.43,13.45],[center+3.43,13.45],...bulge.slice().reverse().map(([x,y])=>[center+x,13.9+y])]
    .map(([x,y])=>fullFront.P(x,y,.58)),body);
  for(let i=1;i<bulge.length;i++) {
    const [a,y0]=bulge[i-1],[b,y1]=bulge[i];
    quad4(out,'trim',fullFront.P(center+a,13.9+y0,.68),fullFront.P(center+b,13.9+y1,.68),
      fullFront.P(center+b*1.055,14.18+y1,.68),fullFront.P(center+a*1.055,14.18+y0,.68),trim);
    quad4(out,'trim',fullFront.P(center+b*1.055,14.18+y1,.68),fullFront.P(center+a*1.055,14.18+y0,.68),
      fullFront.P(center+a*1.055,14.18+y0,-.81),fullFront.P(center+b*1.055,14.18+y1,-.81),trim);
  }
  fbox(out,'trim',fullFront,center-.13,center+.13,17.33,19.07,.19,.63,trim);
  fbox(out,'trim',fullFront,center-.55,center+.56,18.42,18.63,.18,.65,trim);
  if(lod===0) return;
  for(const u of [10,12.8,15.6,18.4,width-18.4,width-15.6,width-12.8,width-10]) {
    const at=fullFront.P(u,0,-.31);
    lathe(out,'trim',[at[0],at[2]],[[13.8,.36,.36],[14.24,.43,.43],[14.57,.24,.24],
      [15.34,.08,.08],[15.48,.02,.02]],lod===3?10:6,trim);
  }
}

function layeredPilaster(out,frame,u,base,top,radius,lod) {
  const center=frame.P(u,0,.84);
  fbox(out,'trim',frame,u-radius*1.8,u+radius*1.8,base,base+.34,.04,1.33,trim);
  fbox(out,'trim',frame,u-radius*1.4,u+radius*1.4,base+.34,base+.78,.05,1.18,darkStone);
  lathe(out,'trim',[center[0],center[2]],[[base+.77,radius*1.17,radius*1.17],
    [base+1.03,radius,radius],[top-.48,radius*.86,radius*.86],
    [top-.22,radius*1.26,radius*1.26],[top,radius*1.13,radius*1.13]],lod===3?12:8,trim);
  fbox(out,'trim',frame,u-radius*1.6,u+radius*1.6,top-.02,top+.30,.01,1.44,trim);
}

function sideWalls(out,lod) {
  if(lod===0) return;
  // Exposed walls only. El Triunfo and Sagrada Familia share the other two long walls.
  for(const [start,finish] of [[0,1],[4,5],[7,8]]){
    const face=wallFace(ring[finish],ring[start]);
    const count=Math.max(2,Math.round(face.length/8.1));
    for(let i=1;i<count;i++) {
      const u=i*face.length/count;
      fbox(out,'wall',face,u-.78,u+.78,-1.7,12.32,-.11,.66,body);
      fbox(out,'trim',face,u-.92,u+.92,12.3,12.64,-.12,.82,trim);
      if(lod>1) opening(out,face,u+face.length/(count*2),8.68,1.19,2.54,{head:'round',
        d:.04,glassSlot:'recess',glass:recess,frame:trim,frameWidth:.15});
    }
  }
}

function barrel(out, span, lod) {
  const {u,rise,halfWidth,near,far}=span;
  const segments=[4,8,12,18][lod];
  const points=Array.from({length:segments+1},(_,i)=>{
    const angle=Math.PI*i/segments;
    return [u-halfWidth*Math.cos(angle),14.04+rise*Math.sin(angle)];
  });
  const end=(setback)=>points.map(([x,y])=>fullFront.P(x,y,setback));
  const a=end(near), b=end(far);
  for(let i=1;i<points.length;i++) quad4(out,'roof',a[i-1],a[i],b[i],b[i-1],roof);
  fan(out,'wall',a,body);
  fan(out,'wall',b.reverse(),body);
}

export function build(out,lod) {
  const caps=withFootprintCaps(out);
  extrude(caps,'wall',ring,-4.35,14.02,body,{topSlot:'roof',topColor:roof});
  fbox(out,'trim',fullFront,.1,width-.1,13.36,13.94,-.18,.42,trim);
  fbox(out,'trim',fullFront,.1,width-.1,12.91,13.34,-.12,.38,darkStone);
  fbox(out,'trim',fullFront,.25,width-.25,12.62,12.90,-.08,.27,trim);
  belfry(out,width*.102,lod);
  belfry(out,width*.898,lod);
  const center=halfRun+.14;
  facadeCrown(out,center,lod);
  if(lod>0) clock(out,width*.102,lod);
  const steps=lod===0?3:11;
  for(let i=0;i<steps;i++) {
    const y=-3.52+(i+1)*3.52/steps;
    const frontDepth=7.34-(i+1)*5.78/steps;
    fbox(out,'trim',fullFront,1.03,width-.76,-3.91,y,-.3,frontDepth,trim);
  }
  sideWalls(out,lod);
  barrel(out,{u:width*.52,rise:3.7,halfWidth:8.8,near:-9.6,far:-81.6},lod);
  if(lod>0){
    barrel(out,{u:width*.26,rise:1.9,halfWidth:5.1,near:-12.6,far:-74.8},lod);
    barrel(out,{u:width*.78,rise:1.9,halfWidth:5.1,near:-12.6,far:-79.4},lod);
  }
  const entrance=facade(fullFront.origin,fullFront.along);
  if(lod>0) for(const offset of [-10.4,10.82]){
    opening(out,entrance,center+offset,8.54,2.08,3.15,{head:'round',glassSlot:'recess',glass:darkStone,
      d:.115,frame:trim,frameWidth:.25,frameDepth:.29});
  }
  for (const [offset,panelWidth,panelHeight] of [[0,5.1,8.25],[-10.4,3.3,5.5],[10.82,3.3,5.5]]) {
    const u=center+offset;
    opening(out,entrance,u,.04,panelWidth,panelHeight,{head:'round',glassSlot:'door',glass:door,
      d:.26,frame:trim,frameWidth:.40,frameDepth:.22,sill:false});
    if(lod>0) for (const dir of [-1,1]){
      const pilaster=u+dir*(panelWidth/2+1.07);
      layeredPilaster(out,entrance,pilaster,.1,panelHeight+.24,offset===0?.32:.23,lod);
    }
    if(lod>1) for(const y of [.96,2.1,3.24,4.38]) {
      fbox(out,'door',entrance,u-panelWidth*.45,u+panelWidth*.45,y,y+.095,.265,.329,rgb('354e49'));
    }
  }
  opening(out,entrance,center,9.17,3.33,5.73,{head:'round',glassSlot:'recess',glass:recess,
    d:.625,frame:trim,frameWidth:.37,frameDepth:.89,sill:false});
  if(lod>1) for(const arm of [-1,1]){
    const pilaster=center+2.65*arm;
    layeredPilaster(out,entrance,pilaster,8.78,14.31,.24,lod);
    layeredPilaster(out,entrance,center+4.26*arm,.14,8.36,.24,lod);
  }
  if(lod>0) for(const [y,span] of [[8.46,10.5],[8.72,11.13],[14.49,6.62],[14.72,7.12]])
    fbox(out,'trim',entrance,center-span/2,center+span/2,y,y+.17,.065,1.22,trim);
}

export const buildSkyline=(out)=>build(out,0);
export const buildDistrict=(out)=>build(out,1);
export const buildStreet=(out)=>build(out,2);
export const buildCloseup=(out)=>build(out,3);
export const buildMaster=buildCloseup;
