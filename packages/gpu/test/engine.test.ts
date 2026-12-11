// The engine's side: what a stream says is what the picture shows. Each test builds a three.js
// scene, mirrors it, and reads pixels back from the engine's headless tool.
import {
  ACESFilmicToneMapping,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  DirectionalLight,
  DoubleSide,
  Fog,
  HemisphereLight,
  InstancedMesh,
  InterleavedBuffer,
  InterleavedBufferAttribute,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NearestFilter,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
} from 'three';
import { describe, expect, test } from 'vitest';
import { SceneMirror, type SceneMirrorOptions } from '../src/index.js';
import { type Shot, shoot, shotTool } from './engine.js';

const TARGET = { width: 64, height: 64 };

/** A camera looking straight down at a 2 x 2 square around the origin. */
function topDown(): OrthographicCamera {
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.set(0, 10, 0);
  camera.up.set(0, 0, -1);
  camera.lookAt(0, 0, 0);
  return camera;
}

/** A square on the ground, facing up, `size` wide and centered at (x, z). */
function floor(
  material: MeshStandardMaterial | MeshBasicMaterial,
  size = 4,
  x = 0,
  z = 0,
  y = 0,
): Mesh {
  const mesh = new Mesh(new PlaneGeometry(size, size).rotateX(-Math.PI / 2), material);
  mesh.position.set(x, y, z);
  return mesh;
}

function draw(scene: Scene, name: string, options: SceneMirrorOptions = {}): Shot {
  const mirror = new SceneMirror(options);
  return shoot([mirror.sync(scene, topDown(), TARGET)], name);
}

function close(actual: number[], expected: number[], tolerance = 1): void {
  for (let i = 0; i < expected.length; i++)
    expect(
      Math.abs((actual[i] as number) - (expected[i] as number)),
      `channel ${i} of ${actual}`,
    ).toBeLessThanOrEqual(tolerance);
}

const encode = (linear: number): number =>
  Math.round(255 * (linear <= 0.0031308 ? linear * 12.92 : 1.055 * linear ** 0.41666 - 0.055));

/** three.js r184's standard surface, lit from straight above and seen from straight above. */
function litFromAbove(albedo: number, sun: number, sky: number, roughness: number): number {
  const alpha = Math.max(roughness, 0.0525) ** 2;
  const f0 = 0.04;
  const fresnel = 2 ** (-5.55473 - 6.98316);
  const f = f0 * (1 - fresnel) + fresnel;
  const d = alpha ** 2 / (Math.PI * (alpha ** 2 - 1 + 1) ** 2);
  const v = 0.5 / (2 * Math.sqrt(alpha ** 2 + (1 - alpha ** 2)));
  // The energy scattered between microfacets, from the analytic fit of the split-sum integral.
  const r = Math.max(roughness, 0.0525);
  const [rx, ry, rz, rw] = [-r + 1, -0.0275 * r + 0.0425, -0.572 * r + 1.04, 0.022 * r - 0.04];
  const a004 = Math.min(rx * rx, 2 ** -9.28) * rx + ry;
  const [scale, bias] = [-1.04 * a004 + rz, 1.04 * a004 + rw];
  const single = f0 * scale + bias;
  const lost = 1 - (scale + bias);
  const average = f0 + (1 - f0) * 0.047619;
  const multiple = ((single * single * average) / (1 - lost * lost * average + 1e-6)) * lost * lost;
  return sun * (albedo / Math.PI + f * v * d + multiple) + (sky * albedo) / Math.PI;
}

function aces(value: number, exposure: number): number {
  // For a gray, the two color matrices each sum to one a row, so only the curve remains.
  const x = (value * exposure) / 0.6;
  const fitted = (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.432951) + 0.238081);
  return Math.min(1, Math.max(0, fitted * (1.60475 - 0.53108 - 0.07367)));
}

describe.skipIf(!shotTool)('the engine draws what the stream describes', () => {
  test('an unlit surface comes out in its own color, and the rest in the clear color', () => {
    const scene = new Scene();
    scene.background = new Color().setRGB(0.1, 0.2, 0.3, SRGBColorSpace);
    scene.add(
      floor(new MeshBasicMaterial({ color: new Color().setRGB(0.2, 0.4, 0.6, SRGBColorSpace) }), 1),
    );
    const shot = draw(scene, 'unlit');
    expect(shot.at(0.5, 0.5)).toEqual([51, 102, 153, 255]);
    expect(shot.at(0.05, 0.05)).toEqual([26, 51, 77, 255]);
    expect(shot.stats.draws).toBe(1);
  });

  test('a lit surface follows three.js arithmetic for sun, sky light and specular', () => {
    for (const roughness of [1, 0.5]) {
      const scene = new Scene();
      const sun = new DirectionalLight('#ffffff', 2);
      sun.position.set(0, 10, 0);
      scene.add(sun, new HemisphereLight('#ffffff', '#ffffff', 0.8));
      scene.add(
        floor(
          new MeshStandardMaterial({ color: new Color(0.5, 0.5, 0.5), roughness, metalness: 0 }),
        ),
      );
      const expected = litFromAbove(0.5, 2, 0.8, roughness);
      const plain = draw(scene, `lit-${roughness}`).at(0.5, 0.5);
      close(plain, [encode(expected), encode(expected), encode(expected)]);
      const toned = draw(scene, `lit-aces-${roughness}`, {
        toneMapping: ACESFilmicToneMapping,
        exposure: 1.2,
      });
      const mapped = encode(aces(expected, 1.2));
      close(toned.at(0.5, 0.5), [mapped, mapped, mapped]);
    }
  });

  test('light falls off with the angle to the sun and reaches no back face', () => {
    const scene = new Scene();
    const sun = new DirectionalLight('#ffffff', 3);
    sun.position.set(10, 10, 0);
    scene.add(sun);
    scene.add(floor(new MeshStandardMaterial({ color: '#ffffff', roughness: 1 })));
    const lit = draw(scene, 'angle').at(0.5, 0.5)[0];
    sun.position.set(0, 10, 0);
    const overhead = draw(scene, 'overhead').at(0.5, 0.5)[0];
    sun.position.set(0, -10, 0);
    const below = draw(scene, 'below').at(0.5, 0.5)[0];
    expect(overhead).toBeGreaterThan(lit);
    expect(lit).toBeGreaterThan(100);
    expect(below).toBe(0);
  });

  test('fog is mixed after tone mapping, in display colors', () => {
    const scene = new Scene();
    scene.fog = new Fog(new Color().setRGB(0.5, 0.6, 0.7, SRGBColorSpace), 5, 15);
    // Ten meters below the camera: halfway into the fog by three.js's smoothstep.
    scene.add(floor(new MeshBasicMaterial({ color: '#000000' })));
    close(draw(scene, 'fog', { toneMapping: ACESFilmicToneMapping }).at(0.5, 0.5), [64, 77, 89]);
    scene.add(floor(new MeshBasicMaterial({ color: '#000000', fog: false }), 1, 0, 0, 1));
    expect(draw(scene, 'fog-off').at(0.5, 0.5).slice(0, 3)).toEqual([0, 0, 0]);
  });

  test('the nearer surface hides the farther one, whichever is drawn first', () => {
    for (const order of [0, 1]) {
      const scene = new Scene();
      const far = floor(new MeshBasicMaterial({ color: '#ff0000' }), 4, 0, 0, 0);
      const near = floor(new MeshBasicMaterial({ color: '#00ff00' }), 1, 0, 0, 2);
      scene.add(...(order === 0 ? [far, near] : [near, far]));
      const shot = draw(scene, `depth-${order}`);
      expect(shot.at(0.5, 0.5).slice(0, 3)).toEqual([0, 255, 0]);
      expect(shot.at(0.1, 0.1).slice(0, 3)).toEqual([255, 0, 0]);
    }
  });

  test('a see-through surface blends over what is behind it, and an additive one adds', () => {
    const scene = new Scene();
    scene.add(floor(new MeshBasicMaterial({ color: '#0000ff' })));
    const glass = floor(
      new MeshBasicMaterial({ color: '#ff0000', transparent: true, opacity: 0.5 }),
      1,
      0,
      0,
      1,
    );
    scene.add(glass);
    // Blending happens on encoded values, as in a three.js canvas: half red over blue.
    close(draw(scene, 'blend').at(0.5, 0.5), [128, 0, 128]);
    (glass.material as MeshBasicMaterial).blending = 2;
    close(draw(scene, 'additive').at(0.5, 0.5), [128, 0, 255]);
  });

  test('back faces are dropped unless the material draws both sides', () => {
    const scene = new Scene();
    const material = new MeshBasicMaterial({ color: '#ffffff' });
    const under = floor(material);
    under.rotation.x = Math.PI;
    scene.add(under);
    expect(draw(scene, 'culled').at(0.5, 0.5)[0]).toBe(0);
    material.side = DoubleSide;
    expect(draw(scene, 'both-sides').at(0.5, 0.5)[0]).toBe(255);
  });

  test('geometry colors tint a material that asks for them, and only then', () => {
    const geometry = new PlaneGeometry(4, 4).rotateX(-Math.PI / 2);
    geometry.setAttribute('color', new BufferAttribute(new Float32Array(12).fill(0.5), 3));
    const material = new MeshBasicMaterial({ color: '#ffffff', vertexColors: true });
    const scene = new Scene();
    scene.add(new Mesh(geometry, material));
    close(draw(scene, 'vertex-colors').at(0.5, 0.5), [encode(0.5), encode(0.5), encode(0.5)]);
    material.vertexColors = false;
    expect(draw(scene, 'vertex-colors-off').at(0.5, 0.5)[0]).toBe(255);
  });

  test('packed and interleaved attributes draw the same picture as floats', () => {
    // A lit, colored quad, once as floats and once as molen's building cells pack it: 16-bit
    // positions, 8-bit normals and colors, side by side in one buffer.
    const corners = [
      [-1, 0, -1],
      [-1, 0, 1],
      [1, 0, 1],
      [1, 0, -1],
    ] as const;
    const tints = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
      [1, 1, 0],
    ] as const;
    const index = [0, 1, 2, 0, 2, 3];
    const plain = new BufferGeometry();
    plain.setAttribute('position', new BufferAttribute(new Float32Array(corners.flat()), 3));
    plain.setAttribute(
      'normal',
      new BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), 3),
    );
    plain.setAttribute('color', new BufferAttribute(new Float32Array(tints.flat()), 3));
    plain.setIndex(index);

    const packed = new BufferGeometry();
    const positions = new InterleavedBuffer(new Int16Array(16), 4);
    const rest = new InterleavedBuffer(new Uint8Array(32), 8);
    corners.forEach((corner, i) => {
      positions.array.set(
        corner.map((value) => value * 32767),
        i * 4,
      );
      // Normals are signed bytes; written through an unsigned view, +1 is 127.
      rest.array.set(
        [0, 127, 0, 0, ...(tints[i] as readonly number[]).map((value) => value * 255), 255],
        i * 8,
      );
    });
    packed.setAttribute('position', new InterleavedBufferAttribute(positions, 3, 0, true));
    packed.setAttribute(
      'normal',
      new InterleavedBufferAttribute(
        new InterleavedBuffer(new Int8Array(rest.array.buffer), 8),
        3,
        0,
        true,
      ),
    );
    packed.setAttribute('color', new InterleavedBufferAttribute(rest, 3, 4, true));
    packed.setIndex(new BufferAttribute(new Uint16Array(index), 1));

    const pictures = [plain, packed].map((geometry, i) => {
      const scene = new Scene();
      const sun = new DirectionalLight('#ffffff', 3);
      sun.position.set(0, 10, 0);
      scene.add(
        sun,
        new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, roughness: 1 })),
      );
      return draw(scene, `packed-${i}`);
    });
    const [a, b] = pictures as [Shot, Shot];
    let worst = 0;
    for (let i = 0; i < a.pixels.length; i++)
      worst = Math.max(worst, Math.abs((a.pixels[i] as number) - (b.pixels[i] as number)));
    expect(worst).toBeLessThanOrEqual(2);
    expect(a.at(0.5, 0.5)[0]).toBeGreaterThan(60);
  });

  test('a texture is sampled where its coordinates say, in its color space', () => {
    // Two texels: sRGB mid-gray on the left, white on the right.
    const data = new Uint8Array([128, 128, 128, 255, 255, 255, 255, 255]);
    const texture = new DataTexture(data, 2, 1);
    texture.colorSpace = SRGBColorSpace;
    texture.magFilter = NearestFilter;
    texture.minFilter = NearestFilter;
    texture.needsUpdate = true;
    const scene = new Scene();
    scene.add(floor(new MeshBasicMaterial({ map: texture }), 2));
    const shot = draw(scene, 'texture');
    close(shot.at(0.25, 0.5), [128, 128, 128]);
    close(shot.at(0.75, 0.5), [255, 255, 255]);
  });

  test('instances stand where their matrices put them, within their mesh, in their colors', () => {
    const scene = new Scene();
    const instanced = new InstancedMesh(
      new PlaneGeometry(0.4, 0.4).rotateX(-Math.PI / 2),
      new MeshBasicMaterial(),
      2,
    );
    instanced.setMatrixAt(0, new Matrix4().makeTranslation(-0.5, 0, 0));
    instanced.setMatrixAt(1, new Matrix4().makeTranslation(0.5, 0, 0));
    instanced.setColorAt(0, new Color('#ff0000'));
    instanced.setColorAt(1, new Color('#0000ff'));
    // The mesh itself is moved toward the top of the picture.
    instanced.position.z = -0.5;
    scene.add(instanced);
    const shot = draw(scene, 'instances');
    expect(shot.at(0.25, 0.25).slice(0, 3)).toEqual([255, 0, 0]);
    expect(shot.at(0.75, 0.25).slice(0, 3)).toEqual([0, 0, 255]);
    expect(shot.at(0.5, 0.75).slice(0, 3)).toEqual([0, 0, 0]);
    expect(shot.stats).toMatchObject({ draws: 1, triangles: 4 });
  });

  test('later frames move, hide, recolor and reshape what the first frame built', () => {
    const scene = new Scene();
    const material = new MeshBasicMaterial({ color: '#ff0000' });
    const mesh = floor(material, 0.5, -0.5, 0);
    const other = floor(new MeshBasicMaterial({ color: '#ffffff' }), 0.5, 0.5, 0.5);
    scene.add(mesh, other);
    const mirror = new SceneMirror();
    const camera = topDown();
    const chunks = [mirror.sync(scene, camera, TARGET)];
    mesh.position.x = 0.5;
    mesh.position.z = -0.5;
    material.color.set('#00ff00');
    other.visible = false;
    chunks.push(mirror.sync(scene, camera, TARGET));
    // The quad's far edge is pulled out to the picture's top, in place.
    const position = mesh.geometry.getAttribute('position') as BufferAttribute;
    for (let i = 0; i < position.count; i++) if (position.getZ(i) < 0) position.setZ(i, -0.5);
    position.needsUpdate = true;
    chunks.push(mirror.sync(scene, camera, TARGET));
    const shot = shoot(chunks, 'frames');
    expect(shot.stats.commits).toBe(3);
    expect(shot.at(0.25, 0.5).slice(0, 3)).toEqual([0, 0, 0]);
    expect(shot.at(0.75, 0.25).slice(0, 3)).toEqual([0, 255, 0]);
    expect(shot.at(0.75, 0.03).slice(0, 3)).toEqual([0, 255, 0]);
    expect(shot.at(0.75, 0.75).slice(0, 3)).toEqual([0, 0, 0]);
    expect(shot.stats.draws).toBe(1);
  });

  test('what the camera cannot see is not drawn', () => {
    const scene = new Scene();
    const box = new BoxGeometry(0.2, 0.2, 0.2);
    const material = new MeshBasicMaterial();
    for (let i = 0; i < 10; i++) {
      const mesh = new Mesh(box, material);
      mesh.position.x = i * 3;
      scene.add(mesh);
    }
    const shot = draw(scene, 'culled-meshes');
    expect(shot.stats).toMatchObject({ draws: 1, culled: 9 });
  });
});
