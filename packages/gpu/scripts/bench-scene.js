// The benchmark's scene: `count` boxes, each a mesh of its own, all in view. Plain JavaScript
// that only needs three.js, so Node and a page build the same thing.
import {
  BoxGeometry,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
} from 'three';

export const BENCH_SIZE = { width: 1280, height: 720 };

/** @param {number} count */
export function benchScene(count) {
  const scene = new Scene();
  const sun = new DirectionalLight('#ffffff', 3);
  sun.position.set(-1, 2, 1);
  scene.add(sun, new HemisphereLight('#bcd7f2', '#6b6f5d', 1));
  const box = new BoxGeometry(1, 1, 1);
  const materials = [
    '#c9b79c',
    '#b5553c',
    '#d9d4c7',
    '#8e9aa6',
    '#a68a64',
    '#7d8f68',
    '#566a7a',
    '#e2c9a0',
  ].map((color) => new MeshStandardMaterial({ color, roughness: 0.85 }));
  const side = Math.ceil(Math.sqrt(count));
  const meshes = [];
  for (let i = 0; i < count; i++) {
    const mesh = new Mesh(box, materials[i % materials.length]);
    mesh.position.set((i % side) * 2 - side, 0, Math.floor(i / side) * 2 - side);
    mesh.scale.y = 1 + (i % 7);
    scene.add(mesh);
    meshes.push(mesh);
  }
  const camera = new PerspectiveCamera(50, BENCH_SIZE.width / BENCH_SIZE.height, 1, side * 20);
  camera.position.set(0, side * 1.6, side * 1.9);
  camera.lookAt(0, 0, 0);
  return { scene, camera, meshes };
}
