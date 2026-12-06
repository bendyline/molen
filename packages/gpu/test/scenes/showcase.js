// A small town block: boxes for buildings, an instanced mesh of street trees, a ground with a
// color per vertex, sun, sky light and fog. Plain JavaScript that only needs three.js, so the
// same module builds the scene in Node (for the GPU engine) and in a page (for three.js's own
// renderer, to compare the two pictures).
import {
  BoxGeometry,
  BufferAttribute,
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  Vector3,
} from 'three';

/** The picture's size, pixels. */
export const SHOWCASE_SIZE = { width: 1280, height: 720 };

/** A repeatable stand-in for Math.random. */
function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

/** @returns {{ scene: Scene, camera: PerspectiveCamera }} */
export function showcaseScene() {
  const next = random(7);
  const scene = new Scene();
  const sky = new Color('#9fc4df');
  scene.background = sky;
  scene.fog = new Fog(sky, 180, 900);

  const sun = new DirectionalLight('#fff1d6', 3.2);
  sun.position.set(-120, 160, 90);
  scene.add(sun, sun.target);
  scene.add(new HemisphereLight('#bcd7f2', '#6b6f5d', 1.4));

  // Ground: a grid with a color per vertex, greens broken by a pale street grid.
  const ground = new PlaneGeometry(1600, 1600, 80, 80);
  ground.rotateX(-Math.PI / 2);
  const positions = ground.getAttribute('position');
  const colors = new Float32Array(positions.count * 3);
  const shade = new Color();
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const z = positions.getZ(i);
    const street = Math.abs(x % 80) < 10 || Math.abs(z % 80) < 10;
    if (street) shade.set('#8f8f8a');
    else
      shade.setHSL(
        0.27 + 0.04 * Math.sin(x * 0.01),
        0.3,
        0.32 + 0.05 * Math.sin(z * 0.013 + x * 0.007),
      );
    colors.set([shade.r, shade.g, shade.b], i * 3);
  }
  ground.setAttribute('color', new BufferAttribute(colors, 3));
  scene.add(new Mesh(ground, new MeshStandardMaterial({ vertexColors: true, roughness: 1 })));

  // Buildings: one box each, in a few wall colors.
  const walls = ['#c9b79c', '#b5553c', '#d9d4c7', '#8e9aa6', '#a68a64'].map(
    (color) => new MeshStandardMaterial({ color, roughness: 0.85 }),
  );
  const box = new BoxGeometry(1, 1, 1);
  for (let bx = -4; bx <= 4; bx++) {
    for (let bz = -4; bz <= 4; bz++) {
      if (next() < 0.25) continue;
      const height = 8 + next() * next() * 70;
      const building = new Mesh(box, walls[Math.floor(next() * walls.length)]);
      building.scale.set(30 + next() * 22, height, 30 + next() * 22);
      building.position.set(bx * 80 + 40, height / 2, bz * 80 + 40);
      building.rotation.y = (next() - 0.5) * 0.08;
      scene.add(building);
    }
  }

  // Street trees: one instanced mesh, a color per instance.
  const trees = new InstancedMesh(box, new MeshStandardMaterial({ roughness: 1 }), 600);
  const matrix = new Matrix4();
  const turn = new Quaternion();
  for (let i = 0; i < trees.count; i++) {
    const along = (next() - 0.5) * 720;
    const line = Math.round((next() - 0.5) * 9) * 80 + (next() < 0.5 ? -13 : 13);
    const size = 4 + next() * 5;
    turn.setFromAxisAngle(new Vector3(0, 1, 0), next() * Math.PI);
    const onX = next() < 0.5;
    matrix.compose(
      new Vector3(onX ? along : line, size * 0.9, onX ? line : along),
      turn,
      new Vector3(size, size * 1.8, size),
    );
    trees.setMatrixAt(i, matrix);
    trees.setColorAt(i, shade.setHSL(0.26 + next() * 0.1, 0.45, 0.2 + next() * 0.12));
  }
  scene.add(trees);

  // A lit sign, unlit and see-through, over the nearest street.
  const sign = new Mesh(
    new PlaneGeometry(40, 12),
    new MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: 0.6, toneMapped: false }),
  );
  sign.position.set(0, 40, 150);
  scene.add(sign);

  const camera = new PerspectiveCamera(50, 1280 / 720, 1, 4000);
  camera.position.set(-210, 150, 420);
  camera.lookAt(20, 10, 0);
  return { scene, camera };
}
