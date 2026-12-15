import * as THREE from 'three';

// Four metres across. Both the patch and its diagonal repeat divide the
// 4096 m floating-origin period. One R8 tile per renderer, including all
// its mip levels about 85 KiB. No extra attributes, draws or per-tile maps.
export const BLADE_MAP_SIZE = 256;
export const BLADE_MAP_METRES = 4;
let shared: THREE.DataTexture | undefined;

/** Short pointed strokes in fans. The root is shaded, the tip catches light.
 * Drawing modulo the tile size keeps every edge continuous, including mips.
 * Only the average of overlapping fans should survive in the distance. */
export function bladeMap(): THREE.DataTexture {
  if (shared) return shared;
  const n = BLADE_MAP_SIZE;
  const data = new Uint8Array(n * n).fill(128);
  let state = 0x51e877;
  const unit = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const paint = (x: number, y: number, tone: number, amount: number) => {
    const at = (x & (n - 1)) + (y & (n - 1)) * n;
    const old = data[at] as number;
    data[at] = Math.round(old + (tone - old) * amount);
  };
  for (let fan = 0; fan < 540; fan++) {
    const x = unit() * n,
      y = unit() * n;
    const angle = unit() * Math.PI * 2;
    const size = 6 + unit() * 4.5;
    for (let j = -4; j <= 4; j++)
      for (let i = -4; i <= 4; i++) {
        const dark = 1 - (i * i + j * j) / 16;
        if (dark > 0) paint(Math.floor(x) + i, Math.floor(y) + j, 36, 0.8 * dark);
      }
    for (let leaf = 0; leaf < 7; leaf++) {
      const turn = angle + (leaf - 3) * 0.3 + unit() * 0.23;
      const dx = Math.cos(turn),
        dy = Math.sin(turn);
      const length = size * (0.7 + unit() * 0.8),
        light = 172 + unit() * 80;
      // Rasterise along the major axis with a softened subtexel fringe.
      const across = Math.abs(dx) > Math.abs(dy);
      const steps = Math.ceil(length * Math.abs(across ? dx : dy));
      for (let k = 0; k < steps; k++) {
        const t = (k + 0.5) / steps;
        const px = x + dx * length * t,
          py = y + dy * length * t;
        for (let j = -1; j <= 1; j++) {
          const w =
            1.5 - 0.91 * t - Math.abs((across ? py : px) - Math.floor(across ? py : px) - 0.5 - j);
          if (w > 0)
            paint(
              Math.floor(px) + (across ? 0 : j),
              Math.floor(py) + (across ? j : 0),
              31 + (light - 31) * t,
              Math.min(w, 1),
            );
        }
      }
    }
  }
  const mean = data.reduce((sum, value) => sum + value, 0) / data.length;
  for (let i = 0; i < data.length; i++)
    data[i] = Math.max(0, Math.min(255, Math.round((data[i] as number) + 128 - mean)));
  const map = new THREE.DataTexture(data, n, n, THREE.RedFormat);
  map.name = 'terrain:grass-strokes';
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  shared = map;
  return map;
}
