import {
  facade, fan, fbox, lathe, outwardRing, quad4, wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../lighthouse-plan.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: .95 },
  rusticated: { slot: 'trim', graph: 'stone_granite', roughness: .94 },
  white: { slot: 'wall', graph: 'plaster_lime', roughness: .92 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: .66, metallic: .08 },
  glass: { slot: 'window', localRef: 'galle-lantern-glazing', roughness: .2, alphaMode: 'BLEND',
    doubleSided: true, baseColorFactor: [1, 1, 1, .49] },
  lens: { slot: 'window', localRef: 'galle-lantern-optics', roughness: .22, metallic: .07 },
};

const white = [.985,.982,.951], stone = [.52,.5,.439], granite = [.366,.285,.204];
const railing = [.93,.94,.9], glazing = [.23,.34,.37], darkness = [.042,.067,.070];
const floor = site.visibleFloor, bottom = site.foundationBottom, tau = Math.PI * 2;
const height = n => n + floor;
const scale = (color, value) => color.map(channel => channel * value);
const point = (bearing, radius, y) => [Math.sin(bearing)*radius, height(y), -Math.cos(bearing)*radius];
const degrees = n => n*Math.PI/180;
const drumLength = 2.4;
const contactRing = outwardRing(Array.from({ length: 8 }, (_, i) => {
  const [x,,z] = point(degrees(site.doorBearing - 22.5 + i*45), drumLength, 0);
  return [x,z];
}));

function horizontal(out, slot, layers, sides, color, capTop = true) {
  lathe(out, slot, [0,0], layers.map(([y,radius]) => [height(y),radius,radius]), sides, color, { capTop });
}

function panel(out, slot, frame, u, v, y, top, d, color) {
  if (v-u < .002 || top-y < .002) return;
  quad4(out,slot,frame.P(u,y,d),frame.P(v,y,d),frame.P(v,top,d),frame.P(u,top,d),color);
}

function plinth(out, detail) {
  const trim = 3.52;
  const faces = contactRing.map((p,i) => wallFace(p,contactRing[(i+1)%contactRing.length]));
  for (const [i,face] of faces.entries()) {
    const [east,north] = face.normal;
    const door = east*Math.sin(degrees(site.doorBearing))-north*Math.cos(degrees(site.doorBearing)) > .985;
    panel(out,'stone',face,0,face.length,bottom,floor,0,stone);
    if (door) {
      const u = face.length*.5, top = height(2.08);
      panel(out,'stone',face,0,u-.49,floor,top,0,stone);
      panel(out,'stone',face,u+.49,face.length,floor,top,0,stone);
      panel(out,'stone',face,0,face.length,top,height(trim),0,stone);
      panel(out,'iron',face,u-.49,u+.49,floor,top,-.15,scale(white,.82));
      const edges = [[u-.49,u-.376],[u+.376,u+.49]];
      for (const [a,b] of edges) fbox(out,'white',face,a,b,floor,top,-.16,.04,white);
      fbox(out,'white',face,u-.49,u+.49,top-.15,top+.26,-.15,.057,white);
      if (detail > 1) {
        fbox(out,'rusticated',face,u-.54,u+.54,floor-.08,floor+.08,-.16,.31,granite);
        fbox(out,'iron',face,u+.23,u+.3,height(.83),height(.94),-.15,-.1,darkness);
        fbox(out,'iron',face,u-.22,u+.22,top+.016,top+.115,.054,.064,scale(white,.59));
      }
    } else panel(out,'stone',face,0,face.length,floor,height(trim),0,scale(stone,.94+(i%3)*.057));

    if (detail > 0) {
      for (let j=0;j<(detail>1?10:6);j++) {
        const heightStep = detail>1?.345:.58, y = j*heightStep+.027;
        const width = (j%2 ? .114 : .15) + (detail===3 ? (i%3)*.019 : 0);
        const tint = scale(granite,.87+.21*((i*13+j*7)%11)/11);
        fbox(out,'rusticated',face,.045,.045+width,height(y),height(y+heightStep-.026),-.007,.067,tint);
        fbox(out,'rusticated',face,face.length-.045-width,face.length-.045,height(y),height(y+heightStep-.026),-.007,.067,tint);
        if (detail===3 && !door && j<9) {
          panel(out,'rusticated',face,.213,face.length-.213,height(y+heightStep-.018),height(y+heightStep-.009),.004,scale(stone,.83));
          const joint=face.length*(.29+((i+j*3)%5)*.088);
          panel(out,'rusticated',face,joint,joint+.012,height(y+.008),height(y+heightStep-.018),.004,scale(stone,.85));
        }
      }
    }
  }
  fan(out,'white',contactRing.map(([x,z])=>[x,height(trim),z]),white);
  horizontal(out,'white',[[3.43,2.35],[3.51,2.425],[3.66,2.425],[3.7,2.33],[3.76,2.13]],detail<2?16:32,white);
}

const shaftRadius = y => 2.075-(y-3.7)*.02535;
const sills = [
  { bearing: degrees(225), y: 5.12, top: 6.78, width: .51 },
  { bearing: degrees(65), y: 9.67, top: 11.12, width: .45 },
  { bearing: degrees(305), y: 17.54, top: 18.91, width: .45 },
];

function shaft(out, detail) {
  const sides = [12,20,40,68][detail];
  if (detail===0) {
    horizontal(out,'white',[[3.69,2.075],[19.93,shaftRadius(19.93)]],sides,white,false);
    return;
  }
  const selected = detail===1 ? sills.slice(0,2) : sills;
  const enabled = selected.map(slit => {
    const half = slit.width/(2*shaftRadius(slit.y));
    return {...slit, left:slit.bearing-half, right:slit.bearing+half};
  });
  const steps = Array.from({ length: sides+1 }, (_,i)=>i/sides*tau).filter(angle => !enabled.some(sill=>angle>sill.left && angle<sill.right));
  steps.push(...enabled.flatMap(sill=>[sill.left,sill.right]));
  steps.sort((a,b)=>a-b);

  const seamCount = [0,0,10,17][detail];
  const courses = Array.from({length:seamCount},(_,i)=>4.3+i*14.95/seamCount).filter(y=>!enabled.some(sill=>Math.min(Math.abs(y-sill.y),Math.abs(y-sill.top))<.06));
  const bands = [3.69,19.98,...enabled.flatMap(sill=>[sill.y,sill.top]),...courses.flatMap(y=>[y-.018,y+.018])].sort((a,b)=>a-b);
  for (let i=0;i<steps.length-1;i++) {
    const a=steps[i], b=steps[i+1];
    const slit=enabled.find(sill=>sill.left===a && sill.right===b);
    const ring=(at,y,d=0)=>point(at,shaftRadius(y)+d,y);
    for (let j=0;j<bands.length-1;j++) {
      const y=bands[j], z=bands[j+1], mid=(y+z)/2;
      if (slit && mid>slit.y && mid<slit.top) continue;
      const seam=courses.some(at=>Math.abs(at-mid)<.018);
      const A=ring(a,y),B=ring(b,y),C=ring(b,z),D=ring(a,z);
      quad4(out,'white',B,A,D,C,seam ? scale(white,.90) : white);
    }
    if (!slit) continue;
    const {y,top}=slit, d=detail===1?-.11:-.28;
    const A=ring(a,y),B=ring(b,y),C=ring(b,top),D=ring(a,top);
    const e=ring(a,y,d),f=ring(b,y,d),g=ring(b,top,d),h=ring(a,top,d);
    quad4(out,'white',D,A,e,h,scale(white,.82));
    quad4(out,'white',B,C,g,f,scale(white,.84));
    quad4(out,'white',A,B,f,e,white);
    quad4(out,'white',C,D,h,g,scale(white,.77));
    quad4(out,'iron',f,e,h,g,darkness);
    if (detail>1) {
      const F=wallFace([f[0],f[2]],[e[0],e[2]]);
      for (let n=1;n<5;n++) fbox(out,'iron',F,.025,F.length-.025,height(y+(top-y)*n/5),height(y+(top-y)*n/5+.025),0,.022,scale(darkness,1.47));
    }
  }
}

function gallery(out, detail) {
  const n = [12,24,42,68][detail];
  const lip = detail===0 ? [[19.79,1.675],[20.43,2.42],[20.94,2.42]] : [
    [19.79,1.675],[19.94,1.76],[20.018,1.76],[20.018,1.86],[20.148,1.86],
    [20.148,1.97],[20.277,1.97],[20.277,2.10],[20.39,2.10],[20.39,2.29],
    [20.55,2.46],[20.86,2.46],[20.94,2.405],
  ];
  horizontal(out,'white',lip,n,white);
  horizontal(out,'white',[[20.93,1.29],[21.13,1.29],[21.16,1.22],[22.03,1.22],[22.11,1.28]],n,white);
  if (detail>0) {
    const count = [0,10,13,16][detail];
    for (let i=0;i<count;i++) {
      const angle=i*tau/count;
      const [x,,z]=point(angle,2.22,0);
      lathe(out,'iron',[x,z],[[height(20.92),.039,.039],[height(22.01),.039,.039]],detail<2?4:8,railing);
      if (detail===3) lathe(out,'iron',[x,z],[[height(21.996),.058,.058],[height(22.075),.052,.052],[height(22.111),.025,.025]],8,railing);
    }
    for (const y of (detail===1 ? [21.88] : [21.24,21.58,21.92])) {
      horizontal(out,'iron',[[y,2.192],[y+.032,2.225],[y+.064,2.192]],n,railing,false);
    }
  }
}

function lantern(out, detail) {
  const n = [10,18,42,70][detail];
  horizontal(out,'white',[[23.70,1.21],[23.71,1.32],[23.79,1.32],[23.84,1.235],[24.27,1.038],[24.67,.69],[24.90,.36],[25.07,.31],[25.26,.30],[25.34,.22]],n,white);
  horizontal(out,'iron',[[25.30,.055],[26.5,0]],detail>1?8:5,scale(granite,1.27));
  const frames = detail===0 ? 6 : 8;
  const segments = detail<2 ? frames : frames*3;
  horizontal(out,detail<1?'iron':'glass',[[22.10,1.218],[23.73,1.218]],segments,detail<1?darkness:glazing,false);
  for (let i=0;i<frames;i++) {
    const angle = i*tau/frames;
    const [x,,z]=point(angle,1.21,0);
    lathe(out,'iron',[x,z],[[height(22.092),.041,.041],[height(23.75),.039,.039]],detail<2?4:7,railing);
  }
  if (detail>0) {
    horizontal(out,'iron',[[22.09,1.242],[22.17,1.242]],n,railing,false);
    horizontal(out,'iron',[[23.65,1.239],[23.74,1.239]],n,railing,false);
    horizontal(out,'iron',[[22.105,.61],[22.4,.49],[22.47,.44]],detail<2?12:26,darkness);
    if (detail>1) {
      const optics=[.69,.73,.54];
      horizontal(out,'lens',[[22.44,.37],[22.69,.515],[22.91,.595],[23.25,.569],[23.48,.437],[23.54,.28]],n,optics);
      for (let i=0;i<(detail===3?12:6);i++) {
        const y=22.66+i*(detail===3?.061:.135), radius=.58 - Math.abs(y-22.998)*.21;
        horizontal(out,'lens',[[y,radius-.005],[y+.028,radius+.023],[y+.047,radius-.006]],n,scale(optics,.79),false);
      }
      for (const degreesBearing of [40,225]) {
        const bearing=degrees(degreesBearing);
        const [x,,z]=point(bearing,1.035,0);
        lathe(out,'iron',[x,z],[[height(21.06),.038,.038],[height(25.95),.031,.031]],7,scale(railing,.77));
      }
    }
  }
  if (detail===3) {
    const [x,,z]=point(degrees(116),1.36,0);
    const f=facade([x,z],[.614,.79]);
    fbox(out,'iron',f,-.045,.045,height(21.42),height(24.08),-.033,.033,railing);
    fbox(out,'iron',f,-.045,.43,height(23.975),height(24.04),-.033,.033,railing);
  }
}

function make(out, detail) {
  plinth(out,detail);
  shaft(out,detail);
  gallery(out,detail);
  lantern(out,detail);
}

export const buildSkyline = out => make(out,0);
export const buildDistrict = out => make(out,1);
export const buildStreet = out => make(out,2);
export const buildCloseup = out => make(out,3);
export const buildMaster = buildCloseup;
