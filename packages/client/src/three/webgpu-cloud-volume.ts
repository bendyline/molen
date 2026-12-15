// The WebGPU implementation of weather/cloud-volume.ts. Keep the march in a single native
// function: the queries have early exits and nested loops, and expanding them at every TSL
// call site bloats the pipeline. Uniforms, shape tables, noise and quality are shared.
import { CONVECTION_WAVES } from '@bendyline/molen-schema';
import {
  attribute,
  cameraPosition,
  positionWorld,
  screenCoordinate,
  texture,
  texture3D,
  uniform,
  wgslFn,
} from 'three/tsl';
import type { Node } from 'three/webgpu';
import {
  FLOOR_EASE,
  LIT_GROWTH,
  NEAR_MISS_STEP,
  PUFF_SHADE,
  RELAXATION,
} from '../weather/cloud-volume';
import {
  CLOUD_CREASE_DEPTH,
  CLOUD_MAX_LIGHT_STEPS,
  CLOUD_MAX_STEPS,
  type CloudTextures,
  type CloudUniforms,
} from '../weather/clouds';
import { CLOUD_WEATHER_SIZE } from '../weather/noise';
import { displayFogInclude, displayFogInput } from './webgpu-display-fog';

const waves = CONVECTION_WAVES.map(
  ([period, x, z]) => `vec2f(${(x / period).toExponential(9)},${(z / period).toExponential(9)})`,
);
const march = wgslFn<Record<string, Node>>(
  /* wgsl */ `
fn molenVolume(ro:vec3f, proxy:vec3f, pixel:vec2f, bounds:vec2f,
    cells:texture_2d<f32>, cellSampler:sampler, shape:texture_3d<f32>, volumeSampler:sampler, detail:texture_3d<f32>,
    slab:vec4f, mapUV:vec4f, body:vec4f, column:vec4f, displacement:vec4f, dome:vec4f,
    waves:vec4f, anvil:vec4f, scatter:vec4f, lighting:vec4f, billow:vec4f, iterations:vec4f,
    detailUV:vec4f, path:vec4f, sun:vec4f, sunColor:vec3f, ambientTop:vec3f, ambientBottom:vec3f,
    phase:vec4f, fog:vec4f, fogColor:vec4f, haze:vec4f, display:vec2f) -> vec4f {
  let u = CloudField(slab, mapUV, body, column, displacement, dome, anvil, billow, detailUV);
  let t0 = length(proxy - ro);
  let rd = (proxy - ro) / max(t0, 0.00001);
  var a = t0;
  var b = min(bounds.x, slab.w);
  if (abs(rd.y) > 1e-5) {
    let ends = (slab.xy - ro.y) / rd.y;
    a = max(a, min(ends.x, ends.y));
    b = min(b, max(ends.x, ends.y));
  } else if (ro.y <= slab.x || ro.y >= slab.y) { return vec4f(0); }
  b = min(b, a + path.z);
  let altitude = max(0.0, max(slab.x - ro.y, ro.y - slab.y));
  let horizon = iterations.y + 3.0 * altitude;
  if (iterations.y > 0.0) { b = min(b, horizon); }
  if (b <= a) { return vec4f(0); }
  let startCover = cloudThreshold((ro + rd*a).xz,body,waves);
  let endCover = cloudThreshold((ro + rd*b).xz,body,waves);
  let span = max(b-a,1.0);
  let noise = fract(52.9829189 * fract(dot(pixel,vec2f(0.06711056,0.00583715))));
  let steps = max(2.0, floor(iterations.x * bounds.y + 0.5));
  let edge = column.w;
  let ease = select(${(FLOOR_EASE - 1).toFixed(1)}, 0.65, iterations.y > 0.0);
  let pix = mapUV.w;
  let n0 = displacement.z;
  let horizontal = max(length(rd.xz),0.001);
  let lean = anvil.y + length(anvil.zw);
  let anvilY = mix(slab.x,slab.y,anvil.x);
  let texels = pix * 0.5 * mapUV.x * ${CLOUD_WEATHER_SIZE}.0;
  let scatterWidth = mix(1.0, 0.38, smoothstep(12.0, 22.0, steps) *
    (1.0 - smoothstep(3000.0, 9000.0, a)));
  let jitter = 0.5 + (noise - 0.5) * scatterWidth;
  let c = dot(rd,sun.xyz);
  let phase0 = mix(cloudHG(c,phase.x), cloudHG(c,phase.y),phase.z);
  let phase1 = mix(cloudHG(c,phase.x*0.5), cloudHG(c,phase.y*0.5),phase.z);
  let density = path.w;
  var transmittance = 1.0;
  var shadowAt = -1e6;
  var shadowBody = 0.0;
  var shadowDepth = 0.0;
  var color = vec3f(0);
  let initial = min(0.15 * (b - a) / steps, 1.5 * edge);
  var t = a + jitter * max(max(edge * 0.5, a * pix), initial);
  var prevT = a;
  var prevD = -1.0;
  var ds = 0.0;
  var lit = false;
  var entry = b;
  for (var i = 0; i < ${CLOUD_MAX_STEPS}; i++) {
    if (f32(i) >= steps || t >= b || transmittance < 0.02) { break; }
    let left = steps - f32(i);
    let reachStep = t * (pow(b / max(t, 1.0), 1.0 / left) - 1.0) /
        (1.0 + ease * left / steps);
    let strideScale = select(0.935 + 0.13 * jitter, 1.0, left <= 1.0);
    let floorStep = max(max(edge * 0.5, t * pix),reachStep * strideScale);
    let wide = max(max(edge,0.75*t*pix),min(0.6*floorStep,2.0*edge));
    let soften = 0.5 * (wide - edge);
    var p = ro + rd*t;
    let lod = max(0.0, log2(max(t * texels, 1e-6)));
    var threshold = mix(startCover,endCover,clamp((t-a)/span,0.0,1.0));
    var q = cloudMacro(p,lod,threshold,cells,cellSampler,u);
    let reachOut = q.x + q.y*(1.0-n0) + soften;
    if (reachOut <= 0.0) {
      let side = (-q.z - lean - q.y*(1.0-n0) - soften) * 0.9 / horizontal;
      var skip = max(-reachOut * ${RELAXATION.toFixed(2)},side);
      if (anvil.y>0.0 && p.y<anvilY && rd.y>0.0) { skip = min(skip,(anvilY-p.y)/rd.y+q.y); }
      prevT = t;
      shadowAt = -1e6;
      prevD = reachOut;
      t += max(floorStep,skip);
      lit = false;
      continue;
    }
    var sample = cloudSurface(p,q,wide,soften,t,true,shape,detail,volumeSampler,u);
    if (sample.x <= 0.0) {
      prevT = t;
      shadowAt = -1e6;
      prevD = sample.x;
      t += max(floorStep,-sample.x * ${NEAR_MISS_STEP.toFixed(2)});
      lit = false;
      continue;
    }
    if (!lit) {
      lit = true;
      ds = max(max(0.75*wide,t*pix),floorStep);
      if (prevD < 0.0) {
        // One bisection, then a secant. Start half a lit stride inside the crossing.
        let mid = 0.5*(prevT+t);
        let pm = ro + rd*mid;
        let qm = cloudMacro(pm,lod,mix(startCover,endCover,clamp((mid-a)/span,0.0,1.0)),cells,cellSampler,u);
        let vm = cloudSurface(pm,qm,wide,soften,mid,true,shape,detail,volumeSampler,u).x;
        let lo = select(mid,prevT,vm>0.0);
        let hi = select(t,mid,vm>0.0);
        let vlo = select(vm,prevD,vm>0.0);
        let vhi = select(sample.x,vm,vm>0.0);
        let crossing = mix(lo,hi,clamp(-vlo/max(vhi-vlo,1e-4),0.0,1.0));
        entry = min(entry,crossing);
        t = crossing + 0.5*ds;
        p = ro + rd*t;
        threshold = mix(startCover,endCover,clamp((t-a)/span,0.0,1.0));
        q = cloudMacro(p,lod,threshold,cells,cellSampler,u);
        sample = cloudSurface(p,q,wide,soften,t,true,shape,detail,volumeSampler,u);
        if (sample.x <= 0.0) {
          t = hi;
          p = ro + rd*t;
          threshold = mix(startCover,endCover,clamp((t-a)/span,0.0,1.0));
          q = cloudMacro(p,lod,threshold,cells,cellSampler,u);
          sample = cloudSurface(p,q,wide,soften,t,true,shape,detail,volumeSampler,u);
          sample.x = max(sample.x,0.25*wide);
        }
      } else { entry = min(entry,t); }
    }
    ds = max(ds,floorStep);
    let segment = clamp(b-t,0.0,ds);
    let h = clamp(q.w,0.0,1.0);
    let water = mix(scatter.z,1.0,h);
    let surface = sample.x;
    let inner = max(surface-soften,0.0);
    var depth = density*water*max(q.x,inner)/max(sun.y,0.25);
    // High and Ultra march the incident light. Medium probes one stride toward it.
    if (lighting.w > 1.5) {
      if (t >= shadowAt && t - shadowAt < min(200.0, 1.65 * wide) &&
          abs(q.x - shadowBody) < 0.45 * wide && q.x > wide && shadowBody > wide) {
        depth = shadowDepth;
      }else{
      var reach = sun.w;
      if (abs(sun.y)>1e-4) { reach = min(reach,(select(slab.x,slab.y,sun.y>0.0)-p.y)/sun.y); }
      var len = reach/(exp2(lighting.w)-1.0);
      var along = (jitter-0.5)*len*0.5;
      depth = 0.0;
      for (var k=0; k<${CLOUD_MAX_LIGHT_STEPS}; k++) {
        if (f32(k) >= lighting.w) { break; }
        let qs = cloudMacro(p+sun.xyz*(along+len*0.5),lod,threshold,cells,cellSampler,u);
        let width = max(edge,len*0.5);
        depth += clamp(qs.x/width+0.5,0.0,1.0)*mix(scatter.z,1.0,clamp(qs.w,0.0,1.0))*len;
        along += len;
        len *= 2.0;
      }
      depth *= density;
      shadowAt=t;
      shadowBody=q.x;
      shadowDepth=depth;
      }
      if (q.y > 0.35*wide) {
        let stride = clamp(0.4*q.y,30.0,160.0);
        let ps = p + sun.xyz*stride;
        let qs = cloudMacro(ps,lod,threshold,cells,cellSampler,u);
        let ss = cloudSurface(ps,qs,wide,soften,t,false,shape,detail,volumeSampler,u).x;
        let local = min(surface/max((surface-ss)/stride,1e-4), stride+surface+3.0*max(ss,0.0));
        depth = max(depth,min(density*water*local,${PUFF_SHADE.toFixed(1)}));
      }
    } else if (lighting.w>0.5) {
      let probe = clamp(2.0*max(q.x,inner),60.0,400.0);
      let pa = p+sun.xyz*probe;
      let qa = cloudMacro(pa,lod,threshold,cells,cellSampler,u);
      let ahead = cloudSurface(pa,qa,wide,soften,t,false,shape,detail,volumeSampler,u).x;
      let slope = (inner-(ahead-soften))/probe;
      let travel = inner/max(slope,0.1)+sun.w*smoothstep(0.0,0.5,-slope);
      depth = density*water*min(travel,sun.w)*0.8;
    }
    // Four scattering orders plus light from the sky above and the ground below.
    let sunlight = (exp(-depth)*phase0 + 0.5*exp(-0.4*depth)*phase1 +
      0.25*exp(-0.16*depth) + 0.125*exp(-0.064*depth))/1.875;
    let hm = max(p.y-slab.x,0.0);
    let height = hm/max(q.w,1e-3);
    let rim = 1.0-min(q.z/max(column.y*height,1.0),1.0);
    let normalY = q.w/max(length(vec2f(rim/column.y,q.w)),1e-3);
    let up = mix(-1.0,normalY,smoothstep(0.0,0.15,q.w-dome.x*rim*rim));
    let overhead = max(height-hm,0.0);
    let above = min(0.75*overhead,3.0*surface+0.1*overhead*(1.0-smoothstep(-0.8,0.3,up)));
    let below = min(0.75*hm,3.0*surface);
    let sky = exp(-0.35*density*above)*(0.45+0.55*h);
    let ground = exp(-0.35*density*below)*(1.0-0.5*h)*scatter.w;
    let crease = mix(scatter.x,1.0,smoothstep(n0-0.2,n0+0.25,sample.y));
    let diffused = lighting.y*lighting.z / (1.0+0.075*density*0.8*overhead);
    let base = (1.0 - smoothstep(0.0, 0.68, h)) * smoothstep(0.05, 0.55, lighting.z);
    let tint = mix(vec3f(1.0), vec3f(0.68, 0.80, 1.02), base);
    let light = (sunColor*(sunlight*scatter.y*mix(1.0,crease,0.5)+diffused) +
        ambientTop*(sky+0.14*(1.0-exp(-0.45*depth))*h)*crease + ambientBottom*ground)*tint*lighting.x;
    let transmission = exp(-clamp(surface/wide,0.0,1.0)*water*density*segment);
    color += transmittance*(1.0-transmission)*light;
    transmittance *= transmission;
    prevT = t;
    prevD = surface;
    t += ds;
    ds *= ${LIT_GROWTH.toFixed(2)};
  }
  let opacity = 1.0-transmittance;
  var alpha = opacity*(1.0-smoothstep(slab.w*phase.w,slab.w,entry));
  if (iterations.y > 0.0) { alpha *= 1.0-smoothstep(horizon*0.55,horizon,entry); }
  if (alpha<0.002) { return vec4f(0); }
  let radiance = color/opacity;
  let peak = max(radiance.r,max(radiance.g,radiance.b));
  let excess = max(0.0,peak-0.6);
  let scale = 1.0-(excess*excess)/((0.85+excess)*max(peak,0.001));
  // Haze at the first cloud, blended as WebGL blends it, after tone mapping (webgpu-display-fog.ts).
  let distance = entry*mix(1.0,0.35,smoothstep(0.05,0.5,abs(rd.y)));
  var fogged = 0.0;
  if (fog.w>1.5) { fogged = 1.0-exp(-fog.z*fog.z*distance*distance); }
  else if (fog.w>0.5) { fogged = smoothstep(fog.x,fog.y,distance); }
  if (haze.w>0.0) {
    let start = max(haze.z,0.0)*haze.y;
    let end = max(haze.z+entry*rd.y,0.0)*haze.y;
    var integral = exp(-start);
    if (abs(end-start)>=1e-4) { integral = (integral-exp(-end))/(end-start); }
    fogged = max(fogged,1.0-exp(-haze.x*entry*integral));
  }
  return vec4f(molenDisplayFog(radiance*scale,fogColor.xyz,fogged,vec3f(1.0),display),alpha*(1.0-fogged*fogColor.w));
}

struct CloudField {
  slab:vec4f, mapUV:vec4f, body:vec4f, column:vec4f, displacement:vec4f,
  dome:vec4f, anvil:vec4f, billow:vec4f, detail:vec4f
}

fn cloudThreshold(xz:vec2f,body:vec4f,waves:vec4f) -> f32 {
  let cycles = vec3f(dot(xz,${waves[0]}),dot(xz,${waves[1]}),dot(xz,${waves[2]})) + waves.xyz;
  let triangle = 1.0-abs(2.0*fract(cycles)-1.0);
  return body.y + body.w*((triangle.x+triangle.y+triangle.z-1.5)/1.5);
}

fn cloudHG(c:f32,g:f32) -> f32 {
  return (1.0-g*g)/pow(max(1.0+g*g-2.0*g*c,1e-4),1.5);
}

// Signed depth, billow amplitude, footprint depth and normalized column height.
fn cloudMacro(p:vec3f, lod:f32, threshold:f32, cells:texture_2d<f32>, s:sampler,u:CloudField) -> vec4f {
  let hm = p.y-u.slab.x;
  let spread = smoothstep(u.anvil.x,1.0,hm*u.slab.z);
  let xz = p.xz-u.anvil.zw*spread;
  let w = textureSampleLevel(cells,s,xz*u.mapUV.x+u.mapUV.yz,lod);
  let m = (mix(w.b,w.r,u.body.x)-threshold)*u.body.z+u.anvil.y*spread;
  let height = max(1.0,(u.slab.y-u.slab.x)*mix(u.column.x,1.0,w.g)*u.dome.z);
  let shoulder = u.column.y*height;
  let hy = hm/height;
  let edge = 1.0-min(m/shoulder,1.0);
  let d = (1.0-length(vec2f(edge,max(hy,0.0))))*min(shoulder,height);
  let lift = u.dome.x*height*min(edge*edge,1.0);
  let amp = min(max(u.displacement.x*height,20.0),u.displacement.y)*
      mix(u.dome.y,1.0,smoothstep(0.0,0.35,hy));
  return vec4f(min(d,min((hm-lift)*u.column.z,u.slab.y-p.y)),amp,m,hy);
}

// Return both the surface and the sample used to shade its creases.
fn cloudSurface(p:vec3f,q:vec4f,wide:f32,soften:f32,t:f32,wisps:bool,
    shape:texture_3d<f32>,detail:texture_3d<f32>,s:sampler,u:CloudField) -> vec2f {
  let amp = q.y*(1.0-smoothstep(40000.0,100000.0,t));
  let resolved = smoothstep(0.35*wide,0.85*wide,amp);
  var n = u.displacement.z;
  if (resolved>0.0 && q.x+soften-${CLOUD_CREASE_DEPTH.toFixed(2)}*amp*n<wide) {
    n = mix(n,textureSampleLevel(shape,s,p*u.billow.x+u.billow.yzw,0.0).g,resolved);
  }
  let lift = n-u.displacement.z;
  var surface = q.x+soften+amp*lift*select(${CLOUD_CREASE_DEPTH.toFixed(2)},1.0,lift>0.0);
  if (wisps && u.displacement.w>0.0 && surface>0.0 && t<12000.0) {
    let wisp = textureSampleLevel(detail,s,p*u.detail.x+u.detail.yzw,0.0).r;
    surface -= u.displacement.w*(1.0-wisp)*mix(1.0,0.5,clamp(q.w,0.0,1.0))*
        (1.0-smoothstep(8000.0,12000.0,t));
  }
  return vec2f(surface,n);
}
`,
  [displayFogInclude],
);

export function cloudVolume(u: CloudUniforms, t: CloudTextures): Node<'vec4'> {
  const cells = texture(t.cells);
  const shape = texture3D(t.shape);
  return march({
    ro: cameraPosition,
    proxy: positionWorld,
    pixel: screenCoordinate.xy,
    bounds: attribute('cloudRange', 'vec2'),
    cells,
    cellSampler: cells,
    shape,
    volumeSampler: shape,
    detail: texture3D(t.detail),
    slab: uniform(u.slab),
    mapUV: uniform(u.map),
    body: uniform(u.body),
    column: uniform(u.column),
    displacement: uniform(u.displace),
    dome: uniform(u.round),
    waves: uniform(u.waves),
    anvil: uniform(u.anvil),
    scatter: uniform(u.scatter),
    lighting: uniform(u.lighting),
    billow: uniform(u.billow),
    iterations: uniform(u.volumeMarch),
    detailUV: uniform(u.detail),
    path: uniform(u.march),
    sun: uniform(u.sun),
    sunColor: uniform(u.sunColor),
    ambientTop: uniform(u.ambientTop),
    ambientBottom: uniform(u.ambientBottom),
    phase: uniform(u.phase),
    fog: uniform(u.fog),
    fogColor: uniform(u.fogColor),
    haze: uniform(u.haze),
    display: displayFogInput,
  }) as Node<'vec4'>;
}
