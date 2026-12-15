// The v2 cloud volume on WebGL (CLOUDS-V2.md, "Density", "March", "Lighting"). Drawn on the same
// camera-centred proxies as v1 (a plane where view rays enter the layer, nested shells inside
// it), reading the same uniform objects plus the v2 ones, so quality stays uniform-driven and no
// shader is ever rebuilt. See three/webgpu-cloud-volume.ts for the matching WGSL.
//
// Each march iteration reads the cell map once. The map gives the distance into an undisplaced
// body, a dome over each footprint whose base is level in the middle and curves up toward its
// edge; rounded puffs at three scales (G of the shape noise) bulge out of it. Where even the
// largest bulge cannot reach, the ray skips by that distance. On entering a cloud a secant between the last
// outside and the first inside sample places the surface, then lit steps grow slowly through it.
// A floor on the step, rising as iterations run out, guarantees the ray reaches the end of its
// range, so far clouds are never dropped, only seen through wider edges.

import { CONVECTION_WAVES } from '@bendyline/molen-schema';
import * as THREE from 'three';
import {
  CLOUD_CREASE_DEPTH,
  CLOUD_MAX_LIGHT_STEPS,
  CLOUD_MAX_STEPS,
  type CloudTextures,
  type CloudUniforms,
} from './clouds';
import { CLOUD_WEATHER_SIZE } from './noise';

/** Floor-step relaxation early in the march: the floor is this many times smaller at first. */
export const FLOOR_EASE = 4;
/** How much of a distance bound a skip trusts. */
export const RELAXATION = 0.9;
/** Growth of lit steps through a cloud. */
export const LIT_GROWTH = 1.5;
/**
 * Share of the distance to the displaced surface a near miss steps. Overshooting into a billow
 * is caught by the bisection that follows; creeping (0.28 at first) used every iteration up.
 */
export const NEAR_MISS_STEP = 0.6;
/** Deepest shade, in optical depth, a billow casts on itself and its neighbours' creases. */
export const PUFF_SHADE = 2.5;

const waves = CONVECTION_WAVES.map(
  ([period, dx, dz]) =>
    `vec2(${(dx / period).toExponential(9)}, ${(dz / period).toExponential(9)})`,
);

const GLSL = /* glsl */ `
uniform sampler2D cloudCells;
uniform highp sampler3D cloudShape;
uniform highp sampler3D cloudDetail;
uniform vec4 cloudSlab;
uniform vec4 cloudMap;
uniform vec4 cloudBody;
uniform vec4 cloudColumn;
uniform vec4 cloudDisplace;
uniform vec4 cloudRound;
uniform vec4 cloudWaves;
uniform vec4 cloudAnvil;
uniform vec4 cloudScatter;
uniform vec4 cloudLighting;
uniform vec4 cloudBillowUv;
uniform vec4 cloudVolumeMarch;
uniform vec4 cloudDetailUv;
uniform vec4 cloudMarch;
uniform vec4 cloudSun;
uniform vec3 cloudSunColor;
uniform vec3 cloudAmbientTop;
uniform vec3 cloudAmbientBottom;
uniform vec4 cloudPhase;
uniform vec4 cloudFog;
uniform vec4 cloudFogColor;
uniform vec4 cloudHaze;

float cloudTriangle(float t) {
  float f = fract(t);
  return f < 0.5 ? f * 2.0 : 2.0 - f * 2.0;
}

// The slow variation of coverage, -1 to 1 (convection.ts convectionModulation).
float cloudModulation(vec2 xz) {
  return (cloudTriangle(dot(xz, ${waves[0]}) + cloudWaves.x) +
    cloudTriangle(dot(xz, ${waves[1]}) + cloudWaves.y) +
    cloudTriangle(dot(xz, ${waves[2]}) + cloudWaves.z) - 1.5) / 1.5;
}

// The undisplaced body at a rendered position: x meters inside it (negative outside), y the
// displacement amplitude there (m), z meters inside the footprint, w the height fraction of the
// column. lod: the map level for the pixel's footprint; threshold: the field's threshold there
// (cloudThreshold), which varies over tens of kilometers and is interpolated along a ray.
vec4 cloudMacroAt(vec3 p, float lod, float threshold) {
  float hm = p.y - cloudSlab.x;
  float spread = cloudAnvil.y > 0.0 ? smoothstep(cloudAnvil.x, 1.0, hm * cloudSlab.z) : 0.0;
  vec2 xz = p.xz - cloudAnvil.zw * spread;
  vec4 w = textureLod(cloudCells, xz * cloudMap.x + cloudMap.yz, lod);
  float channel = mix(w.b, w.r, cloudBody.x);
  float m = (channel - threshold) * cloudBody.z + cloudAnvil.y * spread;
  float height = max(1.0, (cloudSlab.y - cloudSlab.x) * mix(cloudColumn.x, 1.0, w.g) * cloudRound.z);
  float shoulder = cloudColumn.y * height;
  float hy = hm / height;
  // An ellipse quadrant: steep sides near the base, rounding over to the top.
  float edge = 1.0 - min(m / shoulder, 1.0);
  float d = (1.0 - length(vec2(edge, max(hy, 0.0)))) * min(shoulder, height);
  // The base: level under the middle of the cloud, curving up into the sides toward the edge of
  // the footprint, so from below it is a rounded pad rather than a plate cut off at the margin.
  // Nothing above the layer.
  // Keep the curved base inside its footprint. Extrapolating the
  // parabola into empty air made the skip grow quadratically and jump
  // across entire distant clouds on rays near the horizon.
  float lift = cloudRound.x * height * min(edge * edge, 1.0);
  d = min(d, min((hm - lift) * cloudColumn.z, cloudSlab.y - p.y));
  // Billows grow toward the top; the base is rippled less.
  float amp = min(max(cloudDisplace.x * height, 20.0), cloudDisplace.y) *
    mix(cloudRound.y, 1.0, smoothstep(0.0, 0.35, hy));
  return vec4(d, amp, m, hy);
}

float cloudThreshold(vec2 xz) {
  return cloudBody.y + cloudBody.w * cloudModulation(xz);
}

// The threshold along the current ray: set once per ray in cloudMarchRay.
float cloudRayThreshold0;
float cloudRayThreshold1;
float cloudRayStart;
float cloudRaySpan;

vec4 cloudMacro(vec3 p, float lod, float t) {
  float f = clamp((t - cloudRayStart) / cloudRaySpan, 0.0, 1.0);
  return cloudMacroAt(p, lod, mix(cloudRayThreshold0, cloudRayThreshold1, f));
}

float cloudBillow(vec3 p) {
  return textureLod(cloudShape, p * cloudBillowUv.x + cloudBillowUv.yzw, 0.0).g;
}

// Meters inside the displaced surface at p (q its body), widened by soften; n the billow sample
// (the puffs, G of the shape noise). Deeper than the deepest crease the billows cannot matter, and
// are not read. wisps: wear the detail noise from the surface (the march), or not (light probes).
float cloudSurface(vec3 p, vec4 q, float wide, float soften, float t, bool wisps, out float n) {
  float near = 1.0 - smoothstep(40000.0, 100000.0, t);
  float amp = q.y * near;
  bool shallow = q.x + soften - ${CLOUD_CREASE_DEPTH.toFixed(2)} * amp * cloudDisplace.z < wide;
  // Blend out a billow as the march stops resolving it. A hard threshold
  // here cuts a horizontal shelf across the sunlit side on a shallow approach.
  float resolved = smoothstep(0.35 * wide, 0.85 * wide, amp);
  n = resolved > 0.0 && shallow ? mix(cloudDisplace.z, cloudBillow(p), resolved) : cloudDisplace.z;
  // Billows bulge out by the whole amplitude; the creases between them cut in less (see
  // CLOUD_CREASE_DEPTH), from the level where the two balance.
  float lift = n - cloudDisplace.z;
  float surface = q.x + soften + amp * lift * (lift > 0.0 ? 1.0 : ${CLOUD_CREASE_DEPTH.toFixed(2)});
  if (wisps && cloudDisplace.w > 0.0 && surface > 0.0 && t < 12000.0) {
    float wisp = textureLod(cloudDetail, p * cloudDetailUv.x + cloudDetailUv.yzw, 0.0).r;
    surface -= cloudDisplace.w * (1.0 - wisp) * mix(1.0, 0.5, clamp(q.w, 0.0, 1.0)) *
      (1.0 - smoothstep(8000.0, 12000.0, t));
  }
  return surface;
}

// Liquid water grows with height above the base: a thin, soft base and a dense, crisp top.
float cloudWater(float hy) {
  return mix(cloudScatter.z, 1.0, clamp(hy, 0.0, 1.0));
}

// Optical depth toward the light from p, through the undisplaced bodies only (map reads alone):
// doubling steps that together reach the edge of the layer, or cloudSun.w meters.
float cloudLightDepth(vec3 p, float lod, float jitter, float threshold) {
  float edge = cloudSun.y > 0.0 ? cloudSlab.y : cloudSlab.x;
  float reach = abs(cloudSun.y) > 1e-4 ? min(cloudSun.w, (edge - p.y) / cloudSun.y) : cloudSun.w;
  float len = reach / (exp2(cloudLighting.w) - 1.0);
  float depth = 0.0;
  // A per-pixel offset turns the steps' contours into fine grain.
  float along = (jitter - 0.5) * len * 0.5;
  for (int k = 0; k < ${CLOUD_MAX_LIGHT_STEPS}; k++) {
    if (float(k) >= cloudLighting.w) break;
    vec4 q = cloudMacroAt(p + cloudSun.xyz * (along + len * 0.5), lod, threshold);
    float wide = max(cloudColumn.w, len * 0.5);
    depth += clamp((q.x + 0.5 * wide) / wide, 0.0, 1.0) * cloudWater(q.w) * len;
    along += len;
    len *= 2.0;
  }
  return depth * cloudMarch.w;
}

float cloudPhaseHG(float c, float g) {
  float g2 = g * g;
  return (1.0 - g2) / pow(max(1.0 + g2 - 2.0 * g * c, 1e-4), 1.5);
}

// Premultiplied colour and opacity of the cloud along a ray from ro (unit rd), from the proxy
// at distance t0 to the end of its range; entry receives where the ray first meets cloud.
vec4 cloudMarchRay(vec3 ro, vec3 rd, float t0, vec2 range, float jitter, out float entry) {
  entry = t0;
  float enter = 0.0;
  float leave = 1e9;
  if (abs(rd.y) > 1e-5) {
    float tb = (cloudSlab.x - ro.y) / rd.y;
    float tt = (cloudSlab.y - ro.y) / rd.y;
    enter = max(min(tb, tt), 0.0);
    leave = max(tb, tt);
  } else if (ro.y <= cloudSlab.x || ro.y >= cloudSlab.y) {
    return vec4(0.0);
  }
  float a = max(t0, enter);
  entry = a;
  float b = min(min(leave, range.x), min(cloudSlab.w, a + cloudMarch.z));
  // A camera well above or below the layer sees a wider footprint. Use the
  // same radius on all four shells so crossing one cannot reset the fade.
  float altitude = max(0.0, max(cloudSlab.x - ro.y, ro.y - cloudSlab.y));
  float reach = cloudVolumeMarch.y + 3.0 * altitude;
  if (cloudVolumeMarch.y > 0.0) b = min(b, reach);
  if (b <= a) return vec4(0.0);
  // The coverage threshold changes over tens of kilometers: once at each end of the ray.
  cloudRayStart = a;
  cloudRaySpan = max(b - a, 1.0);
  cloudRayThreshold0 = cloudThreshold((ro + rd * a).xz);
  cloudRayThreshold1 = cloudThreshold((ro + rd * b).xz);
  float steps = max(2.0, floor(cloudVolumeMarch.x * range.y + 0.5));
  float edge = cloudColumn.w;
  // Reserve samples for the far side of a shallow broken layer. Spending
  // them all at its base leaves widely spaced slices through distant tops.
  float ease = cloudVolumeMarch.y > 0.0 ? 0.65 : ${(FLOOR_EASE - 1).toFixed(1)};
  float pix = cloudMap.w;
  float n0 = cloudDisplace.z;
  float horizontal = max(length(rd.xz), 1e-3);
  float lean = cloudAnvil.y + length(cloudAnvil.zw);
  float anvilY = mix(cloudSlab.x, cloudSlab.y, cloudAnvil.x);
  float texels = pix * 0.5 * cloudMap.x * ${CLOUD_WEATHER_SIZE}.0;
  // Four octaves of multiple scattering: each lets light through more easily, scatters it less
  // forward and carries half as much (Wrenninge et al.). Two lobes per octave.
  float c = dot(rd, cloudSun.xyz);
  float phase0 = mix(cloudPhaseHG(c, cloudPhase.x), cloudPhaseHG(c, cloudPhase.y), cloudPhase.z);
  float phase1 = mix(cloudPhaseHG(c, cloudPhase.x * 0.5), cloudPhaseHG(c, cloudPhase.y * 0.5), cloudPhase.z);
  // The third and fourth octaves are scattered so often they are near isotropic.
  float phase2 = 1.0;
  float phase3 = 1.0;
  float transmittance = 1.0;
  // The broad shadow changes slowly inside a billow. Keep just the last
  // integrated column on this ray. Never reuse across air or a silhouette.
  float shadowAt = -1e6, shadowBody = 0.0, shadowDepth = 0.0;
  vec3 color = vec3(0.0);
  // Stagger a grazing ray within its first coarse interval. A fixed few metres
  // of jitter left whole rows on the same march step at long distances.
  // Grazing rays need the whole distribution. At close range with
  // enough samples it breaks the contour into isolated bright pixels.
  float scatterWidth = mix(1.0, 0.38, smoothstep(12.0, 22.0, steps) *
    (1.0 - smoothstep(3000.0, 9000.0, a)));
  jitter = 0.5 + (jitter - 0.5) * scatterWidth;
  float initial = min(0.15 * (b - a) / steps, 1.5 * edge);
  float t = a + jitter * max(max(edge * 0.5, a * pix), initial);
  float prevT = a;
  float prevD = -1.0;
  float ds = 0.0;
  bool lit = false;
  bool hit = false;
  float density = cloudMarch.w;
  for (int i = 0; i < ${CLOUD_MAX_STEPS}; i++) {
    if (float(i) >= steps || t >= b || transmittance < 0.02) break;
    float left = steps - float(i);
    // The least step that still reaches b in the iterations left (geometric), eased early on.
    float reachStep = t * (pow(b / max(t, 1.0), 1.0 / left) - 1.0) /
      (1.0 + ease * left / steps);
    float stride = mix(0.935 + 0.13 * jitter, 1.0, step(left, 1.0));
    float floorStep = max(max(edge * 0.5, t * pix), reachStep * stride);
    // Edges widen with distance and with coarse steps, so a far cloud is softened, not missed.
    float wide = max(max(edge, 0.75 * t * pix), min(0.6 * floorStep, 2.0 * edge));
    float soften = 0.5 * (wide - edge);
    vec3 p = ro + rd * t;
    float lod = max(0.0, log2(max(t * texels, 1e-6)));
    vec4 q = cloudMacro(p, lod, t);
    float reachOut = q.x + q.y * (1.0 - n0) + soften;
    if (reachOut <= 0.0) {
      // Surely clear: skip by the distance to the body, or to the footprint's side. An anvil
      // widens and leans the footprint higher up, so a storm's skips allow for all of it, and
      // stop where the anvil begins.
      float side = (-q.z - lean - q.y * (1.0 - n0) - soften) * 0.9 / horizontal;
      float skip = max(-reachOut * ${RELAXATION.toFixed(2)}, side);
      if (cloudAnvil.y > 0.0 && p.y < anvilY && rd.y > 0.0)
        skip = min(skip, (anvilY - p.y) / rd.y + q.y);
      prevT = t;
      shadowAt = -1e6;
      prevD = reachOut;
      t += max(floorStep, skip);
      lit = false;
      continue;
    }
    float n;
    float surface = cloudSurface(p, q, wide, soften, t, true, n);
    if (surface <= 0.0) {
      prevT = t;
      shadowAt = -1e6;
      prevD = surface;
      t += max(floorStep, -surface * ${NEAR_MISS_STEP.toFixed(2)});
      lit = false;
      continue;
    }
    if (!lit) {
      lit = true;
      // Halve the bracket between the last clear sample and this one, so the first lit sample
      // sits on the surface wherever the ray happened to land: no terraces.
      // Start fine at the surface, where the density ramps up over the edge width.
      ds = max(max(0.75 * wide, t * pix), floorStep);
      if (prevD < 0.0) {
        float lo = prevT;
        float hi = t;
        float vlo = prevD;
        float vhi = surface;
        for (int k = 0; k < 1; k++) {
          float mid = 0.5 * (lo + hi);
          vec3 pm = ro + rd * mid;
          float nm;
          float vm = cloudSurface(pm, cloudMacro(pm, lod, mid), wide, soften, mid, true, nm);
          if (vm > 0.0) {
            hi = mid;
            vhi = vm;
          } else {
            lo = mid;
            vlo = vm;
          }
        }
        // A secant in the last bracket places the surface; the first sample is half a step past
        // it, so its share of the opacity does not hang on where the search stopped.
        float crossing = mix(lo, hi, clamp(-vlo / max(vhi - vlo, 1e-4), 0.0, 1.0));
        if (!hit) {
          entry = crossing;
          hit = true;
        }
        t = crossing + 0.5 * ds;
        p = ro + rd * t;
        q = cloudMacro(p, lod, t);
        surface = cloudSurface(p, q, wide, soften, t, true, n);
        // Strong billows bend the surface between samples; where the secant misses it, start
        // from the end of the bracket known to be inside rather than spend iterations searching.
        if (surface <= 0.0) {
          t = hi;
          p = ro + rd * t;
          q = cloudMacro(p, lod, t);
          surface = max(cloudSurface(p, q, wide, soften, t, true, n), 0.25 * wide);
        }
      } else if (!hit) {
        entry = t;
        hit = true;
      }
    }
    ds = max(ds, floorStep);
    // Ends at the end of the range: the next shell out marches on from there, and a last step
    // reaching past it counted a band of cloud twice where a cloud crossed a shell.
    float segment = clamp(b - t, 0.0, ds);
    float d = clamp(surface / wide, 0.0, 1.0) * cloudWater(q.w);
    // Toward the sun. High and ultra march through the bodies (cloudLighting.w steps). Medium
    // reads the cloud once a little way toward the sun, billows included: how fast the depth
    // falls that way says how far the light came in through this cloud (short on the sunward
    // side of the cloud and of each billow, long on their far sides). Low takes the depth below
    // this cloud's surface over the sun's height.
    float threshold = mix(cloudRayThreshold0, cloudRayThreshold1,
      clamp((t - cloudRayStart) / cloudRaySpan, 0.0, 1.0));
    // Depth inside the displaced surface: a billow standing out from the body is shallow here,
    // and lit only if the body thins toward the sun too.
    float inner = max(surface - soften, 0.0);
    float depth;
    if (cloudLighting.w > 1.5) {
      // Lit steps start at 0.75 widths and grow by 1.5. Reuse at most
      // one such step, and only if the body depth changes little.
      if (t >= shadowAt && t - shadowAt < min(200.0, 1.65 * wide) &&
          abs(q.x - shadowBody) < 0.45 * wide && q.x > wide && shadowBody > wide) {
        depth = shadowDepth;
      } else {
        depth = cloudLightDepth(p, lod, jitter, threshold);
        shadowAt=t;
        shadowBody=q.x;
        shadowDepth=depth;
      }
      // Each billow shades itself; the march above sees only the undisplaced bodies. Read the
      // billows once more a little way toward the sun: on a billow's sunward side the light has
      // only just come in, on its far side and in the creases under its neighbours it came
      // through the billow.
      if (q.y > 0.35 * wide) {
        float reach = clamp(0.4 * q.y, 30.0, 160.0);
        vec3 ps = p + cloudSun.xyz * reach;
        float ns;
        float ss = cloudSurface(ps, cloudMacroAt(ps, lod, threshold), wide, soften, t, false, ns);
        float fall = (surface - ss) / reach;
        float local = min(surface / max(fall, 1e-4), reach + surface + 3.0 * max(ss, 0.0));
        // Light scattered around a billow fills its shade: at most a few mean free paths of it.
        depth = max(depth, min(density * cloudWater(q.w) * local, ${PUFF_SHADE.toFixed(1)}));
      }
    } else if (cloudLighting.w > 0.5) {
      float probe = clamp(2.0 * max(q.x, inner), 60.0, 400.0);
      vec3 pa = p + cloudSun.xyz * probe;
      float na;
      float ahead = cloudSurface(pa, cloudMacroAt(pa, lod, threshold), wide, soften, t, false, na);
      float slope = (inner - (ahead - soften)) / probe;
      // Continuous in the slope: a cut-off (lit above it, the whole reach below) flipped from
      // pixel to pixel with the jittered samples and stippled the tops under a low sun.
      float path = inner / max(slope, 0.1) + cloudSun.w * smoothstep(0.0, 0.5, -slope);
      depth = density * cloudWater(q.w) * min(path, cloudSun.w) * 0.8;
    } else {
      depth = density * cloudWater(q.w) * max(q.x, inner) / max(cloudSun.y, 0.25);
    }
    float sunlight = (exp(-depth) * phase0 + 0.5 * exp(-0.4 * depth) * phase1 +
      0.25 * exp(-0.16 * depth) * phase2 + 0.125 * exp(-0.064 * depth) * phase3) / 1.875;
    // Sky light comes through the cloud above, ground light through the cloud below; neither
    // more than a few times the depth inside the surface, or the sides would go dark.
    float hm = max(p.y - cloudSlab.x, 0.0);
    float inside = 3.0 * max(surface, 0.0);
    // Which way the body faces here: 1 up on its top, 0 out on its sides, -1 down on its base.
    float column = hm / max(q.w, 1e-3);
    float rim = 1.0 - min(q.z / max(cloudColumn.y * column, 1.0), 1.0);
    float up = q.w / max(length(vec2(rim / cloudColumn.y, q.w)), 1e-3);
    up = mix(-1.0, up, smoothstep(0.0, 0.15, q.w - cloudRound.x * rim * rim));
    // Where it faces down, a tenth of the whole column above counts too: under a tall tower even
    // a billow standing out from its base sees little sky. Its sides see the sky beside it.
    float overhead = max(column - hm, 0.0);
    float above = min(0.75 * overhead, inside + 0.1 * overhead * (1.0 - smoothstep(-0.8, 0.3, up)));
    float below = min(0.75 * hm, inside);
    float h = clamp(q.w, 0.0, 1.0);
    float sky = exp(-0.35 * density * above) * (0.45 + 0.55 * h);
    float ground = exp(-0.35 * density * below) * (1.0 - 0.5 * h) * cloudScatter.w;
    float crease = mix(cloudScatter.x, 1.0, smoothstep(n0 - 0.2, n0 + 0.25, n));
    // Light diffused down through the whole column above (two-stream transmission): what keeps
    // the base of a thick deck grey rather than black.
    float columnDepth = density * 0.8 * max(hm / max(q.w, 1e-3) - hm, 0.0);
    float diffused = cloudLighting.y * cloudLighting.z / (1.0 + 0.075 * columnDepth);
    vec3 light = cloudSunColor * (sunlight * cloudScatter.y * mix(1.0, crease, 0.5) + diffused) +
      cloudAmbientTop * sky * crease + cloudAmbientBottom * ground;
    // Skylight reflected back into thick, shaded shoulders. It fades at
    // the rim and under the deck where the warm ground bounce dominates.
    light += cloudAmbientTop * (0.14 * (1.0-exp(-0.45*depth)) * h * crease);
    // Keep a warm crown over a cool base. Height comes from the same
    // weather column on every shell, including when viewed from above.
    float base = (1.0 - smoothstep(0.0, 0.68, h)) * smoothstep(0.05, 0.55, cloudLighting.z);
    light *= mix(vec3(1.0), vec3(0.68, 0.80, 1.02), base) * cloudLighting.x;
    float stepTransmittance = exp(-d * density * segment);
    color += transmittance * (1.0 - stepTransmittance) * light;
    transmittance *= stepTransmittance;
    prevT = t;
    prevD = surface;
    t += ds;
    ds *= ${LIT_GROWTH.toFixed(2)};
  }
  float alpha = (1.0 - transmittance) *
    (1.0 - smoothstep(cloudSlab.w * cloudPhase.w, cloudSlab.w, entry));
  if (cloudVolumeMarch.y > 0.0) alpha *= 1.0 - smoothstep(reach * 0.55, reach, entry);
  return vec4(color * (alpha / max(1.0 - transmittance, 1e-4)), alpha);
}

// Haze lies near the ground: a ray climbing to a cloud crosses less of it than its length.
float cloudFogFactor(float distance, vec3 rd) {
  float depth = distance * mix(1.0, 0.35, smoothstep(0.05, 0.5, abs(rd.y)));
  float fogged = 0.0;
  if (cloudFog.w > 1.5) fogged = 1.0 - exp(-cloudFog.z * cloudFog.z * depth * depth);
  else if (cloudFog.w > 0.5) fogged = smoothstep(cloudFog.x, cloudFog.y, depth);
  if (cloudHaze.w > 0.0) {
    float a = max(cloudHaze.z, 0.0) * cloudHaze.y;
    float b = max(cloudHaze.z + rd.y * distance, 0.0) * cloudHaze.y;
    float column = abs(b - a) < 1e-4 ? exp(-a) : (exp(-a) - exp(-b)) / (b - a);
    fogged = max(fogged, 1.0 - exp(-cloudHaze.x * distance * column));
  }
  return fogged;
}
`;

const VERTEX = /* glsl */ `
attribute vec2 cloudRange;
varying vec3 vCloudWorld;
varying vec2 vCloudRange;
#include <common>
#include <logdepthbuf_pars_vertex>
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vCloudWorld = world.xyz;
  vCloudRange = cloudRange;
  vec4 mvPosition = viewMatrix * world;
  gl_Position = projectionMatrix * mvPosition;
  #include <logdepthbuf_vertex>
}
`;

const FRAGMENT = /* glsl */ `
varying vec3 vCloudWorld;
varying vec2 vCloudRange;
#include <common>
#include <logdepthbuf_pars_fragment>
${GLSL}
void main() {
  #include <logdepthbuf_fragment>
  vec3 toProxy = vCloudWorld - cameraPosition;
  float t0 = length(toProxy);
  float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec3 rd = toProxy / t0;
  float entry;
  vec4 cloud = cloudMarchRay(cameraPosition, rd, t0, vCloudRange, jitter, entry);
  if (cloud.a < 0.002) discard;
  // Compress only the bright end of the integrated light, before fog. Keep the
  // sunward folds distinct and leave the grey underside and night sky alone.
  vec3 radiance = cloud.rgb / cloud.a;
  float peak = max(radiance.r, max(radiance.g, radiance.b));
  float excess = max(0.0, peak - 0.6);
  radiance *= 1.0 - (excess * excess) / ((0.85 + excess) * max(peak, 0.001));
  gl_FragColor = vec4(radiance, cloud.a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  // Where and how three fogs its own WebGL materials (after tone mapping, with the fog color in
  // the output color space), so hazed clouds match hazed ground.
  float hazed = cloudFogFactor(entry, rd);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, linearToOutputTexel(vec4(cloudFogColor.rgb, 1.0)).rgb, hazed);
  gl_FragColor.a *= 1.0 - hazed * cloudFogColor.w;
}
`;

/** The v2 WebGL cloud material, reading `uniforms` and `textures` by reference. */
export function createWebGlCloudVolumeMaterial(
  uniforms: CloudUniforms,
  textures: CloudTextures,
): THREE.ShaderMaterial {
  const material = new THREE.ShaderMaterial({
    name: 'molen:clouds',
    uniforms: {
      cloudCells: { value: textures.cells },
      cloudShape: { value: textures.shape },
      cloudDetail: { value: textures.detail },
      cloudSlab: { value: uniforms.slab },
      cloudMap: { value: uniforms.map },
      cloudBody: { value: uniforms.body },
      cloudColumn: { value: uniforms.column },
      cloudDisplace: { value: uniforms.displace },
      cloudRound: { value: uniforms.round },
      cloudWaves: { value: uniforms.waves },
      cloudAnvil: { value: uniforms.anvil },
      cloudScatter: { value: uniforms.scatter },
      cloudLighting: { value: uniforms.lighting },
      cloudBillowUv: { value: uniforms.billow },
      cloudVolumeMarch: { value: uniforms.volumeMarch },
      cloudDetailUv: { value: uniforms.detail },
      cloudMarch: { value: uniforms.march },
      cloudSun: { value: uniforms.sun },
      cloudSunColor: { value: uniforms.sunColor },
      cloudAmbientTop: { value: uniforms.ambientTop },
      cloudAmbientBottom: { value: uniforms.ambientBottom },
      cloudPhase: { value: uniforms.phase },
      cloudFog: { value: uniforms.fog },
      cloudFogColor: { value: uniforms.fogColor },
      cloudHaze: { value: uniforms.haze },
    },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  // One pass: the front and back faces of a proxy are the same cloud.
  material.forceSinglePass = true;
  return material;
}
