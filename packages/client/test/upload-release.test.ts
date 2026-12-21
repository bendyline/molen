import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { WalkCollision } from '../src/navigation/walk-collision';
import {
  armUploadRelease,
  discardGeometry,
  geometryBufferBytes,
  isReleasedArray,
  isUploadOnly,
  isUploadReleased,
  markIndexUploadOnly,
  markOverlayUploadOnly,
  markRecoverable,
  markUploadOnly,
  recoverGeometry,
  releaseRecoverable,
  releaseUploaded,
  type UploadReadback,
} from '../src/three/upload-release';

function geometry(): THREE.BufferGeometry {
  const made = new THREE.BufferGeometry();
  made.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
  made.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(9), 3));
  made.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(12), 4, true));
  return made;
}

/** What three does once an attribute's data is on the GPU. */
function upload(attribute: THREE.BufferAttribute): void {
  (attribute as unknown as { onUploadCallback(): void }).onUploadCallback();
}

describe('upload-only vertex data', () => {
  it('marks the named attributes, never positions', () => {
    const made = geometry();
    markUploadOnly(made, ['position', 'normal', 'missing']);
    expect(isUploadOnly(made.getAttribute('position'))).toBe(false);
    expect(isUploadOnly(made.getAttribute('normal'))).toBe(true);
    expect(isUploadOnly(made.getAttribute('color'))).toBe(false);
  });

  it('frees a marked attribute only after three reports its upload', () => {
    const made = geometry();
    const normal = made.getAttribute('normal') as THREE.BufferAttribute;
    const buffer = normal.array.buffer;
    markUploadOnly(made, ['normal']);
    armUploadRelease(normal);
    expect(releaseUploaded(normal)).toBe(0);
    expect(normal.array.length).toBe(9);

    upload(normal);
    expect(releaseUploaded(normal)).toBe(36);
    expect(isUploadReleased(normal)).toBe(true);
    // The attribute still describes its GPU buffer; only the page's copy is gone.
    expect(normal.count).toBe(3);
    expect(normal.array.length).toBe(0);
    expect(normal.array.buffer).toBe(buffer);
    expect(buffer.byteLength).toBe(0);
    // A budget counts it at the size it was uploaded at, once.
    expect(geometryBufferBytes(buffer)).toBe(36);
    expect(releaseUploaded(normal)).toBe(0);
  });

  it('leaves unmarked attributes and unarmed uploads alone', () => {
    const made = geometry();
    const position = made.getAttribute('position') as THREE.BufferAttribute;
    const color = made.getAttribute('color') as THREE.BufferAttribute;
    markUploadOnly(made, ['color']);
    armUploadRelease(position);
    upload(position);
    upload(color);
    expect(releaseUploaded(position)).toBe(0);
    expect(releaseUploaded(color)).toBe(0);
    expect(position.array.length).toBe(9);
    expect(color.array.length).toBe(12);
    expect(geometryBufferBytes(color.array.buffer)).toBe(12);
  });

  it('keeps a view of part of a buffer: other views may read the rest', () => {
    const shared = new Float32Array(18);
    const made = new THREE.BufferGeometry();
    made.setAttribute('position', new THREE.BufferAttribute(shared.subarray(0, 9), 3));
    made.setAttribute('normal', new THREE.BufferAttribute(shared.subarray(9), 3));
    const normal = made.getAttribute('normal') as THREE.BufferAttribute;
    markUploadOnly(made, ['normal']);
    armUploadRelease(normal);
    upload(normal);
    expect(releaseUploaded(normal)).toBe(0);
    expect(shared.length).toBe(18);
  });

  it('marks an interleaved attribute only when every attribute of its buffer is named', () => {
    const made = new THREE.BufferGeometry();
    const own = new THREE.InterleavedBuffer(new Int8Array(12), 4);
    made.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
    made.setAttribute('normal', new THREE.InterleavedBufferAttribute(own, 3, 0, true));
    const both = new THREE.InterleavedBuffer(new Float32Array(12), 4);
    made.setAttribute('uv', new THREE.InterleavedBufferAttribute(both, 2, 0));
    made.setAttribute('uv1', new THREE.InterleavedBufferAttribute(both, 2, 2));
    markUploadOnly(made, ['normal', 'uv']);
    expect(isUploadOnly(made.getAttribute('normal'))).toBe(true);
    expect(isUploadOnly(made.getAttribute('uv'))).toBe(false);
    armUploadRelease(own);
    own.onUploadCallback();
    expect(releaseUploaded(own)).toBe(12);
    expect(isUploadReleased(made.getAttribute('normal'))).toBe(true);
    expect(made.getAttribute('normal').count).toBe(3);
  });

  it('gives up the whole of an overlay, with bounds worked out first', () => {
    const made = geometry();
    (made.getAttribute('position').array as Float32Array).set([0, 0, 0, 4, 0, 0, 0, 2, 0]);
    made.setIndex([0, 1, 2]);
    markOverlayUploadOnly(made);
    for (const attribute of [...Object.values(made.attributes), made.index as object]) {
      armUploadRelease(attribute);
      upload(attribute as THREE.BufferAttribute);
      expect(releaseUploaded(attribute)).toBeGreaterThan(0);
    }
    expect(made.boundingBox?.max.x).toBe(4);
    expect(made.boundingSphere?.radius).toBeGreaterThan(0);
  });
});

/** A WebGL 2 context's buffers, as far as uploading and reading back go. */
class FakeContext {
  readonly ARRAY_BUFFER_BINDING = 1;
  readonly ELEMENT_ARRAY_BUFFER_BINDING = 2;
  readonly COPY_READ_BUFFER = 3;
  readonly stored = new Map<object, Uint8Array>();
  bound: { array: object | null; element: object | null; read: object | null } = {
    array: null,
    element: null,
    read: null,
  };
  lost = false;
  reads = 0;

  /** As three uploads an attribute: bind, fill, tell. */
  upload(data: THREE.BufferAttribute | THREE.InterleavedBuffer, index = false): void {
    const buffer = {};
    const view = data.array as unknown as ArrayBufferView;
    const bytes =
      view.byteLength === 0
        ? new Uint8Array(0)
        : new Uint8Array(view.buffer as ArrayBuffer, view.byteOffset, view.byteLength).slice();
    this.stored.set(buffer, bytes);
    this.bound[index ? 'element' : 'array'] = buffer;
    (data as unknown as { onUploadCallback(): void }).onUploadCallback();
  }
  getParameter(name: number): object | null {
    return name === 1 ? this.bound.array : this.bound.element;
  }
  isContextLost(): boolean {
    return this.lost;
  }
  isBuffer(buffer: object): boolean {
    return this.stored.has(buffer);
  }
  bindBuffer(_target: number, buffer: object | null): void {
    this.bound.read = buffer;
  }
  getBufferSubData(_target: number, offset: number, into: ArrayBufferView): void {
    this.reads++;
    const from = this.stored.get(this.bound.read as object) as Uint8Array;
    new Uint8Array(into.buffer as ArrayBuffer, into.byteOffset, into.byteLength).set(
      from.subarray(offset, offset + into.byteLength),
    );
  }
}

describe('recoverable vertex data', () => {
  function floor(): THREE.BufferGeometry {
    const made = new THREE.BufferGeometry();
    made.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([-5, 0, -5, -5, 0, 5, 5, 0, 5, 5, 0, -5]), 3),
    );
    const shades = new THREE.InterleavedBuffer(new Uint8Array([...Array(16).keys()]), 4);
    made.setAttribute('color', new THREE.InterleavedBufferAttribute(shades, 3, 0, true));
    made.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(12), 3));
    made.setIndex([0, 1, 2, 0, 2, 3]);
    markUploadOnly(made, ['normal']);
    markRecoverable(made);
    return made;
  }
  function draw(made: THREE.BufferGeometry, gl: FakeContext): void {
    const context = gl as unknown as UploadReadback;
    const shades = (made.getAttribute('color') as THREE.InterleavedBufferAttribute).data;
    for (const data of [made.getAttribute('position') as THREE.BufferAttribute, shades]) {
      armUploadRelease(data, context);
      gl.upload(data);
    }
    armUploadRelease(made.index as THREE.BufferAttribute, context);
    gl.upload(made.index as THREE.BufferAttribute, true);
  }

  it('frees what is on the GPU, and reads the same data back', () => {
    const gl = new FakeContext();
    const made = floor();
    expect(releaseRecoverable(made)).toEqual({ freed: 0, waiting: 'upload' });
    draw(made, gl);
    expect(releaseRecoverable(made)).toEqual({ freed: 48 + 16 + 12, waiting: false });
    const position = made.getAttribute('position');
    expect(position.array.length).toBe(0);
    expect(position.count).toBe(4);
    expect(made.boundingBox?.min.x).toBe(-5);
    expect(geometryBufferBytes(position.array.buffer)).toBe(48);

    expect(recoverGeometry(made)).toBe(true);
    expect([...(made.getAttribute('position').array as Float32Array)]).toEqual([
      -5, 0, -5, -5, 0, 5, 5, 0, 5, 5, 0, -5,
    ]);
    expect(made.getAttribute('color').getX(2)).toBeCloseTo(8 / 255);
    expect([...(made.index as THREE.BufferAttribute).array]).toEqual([0, 1, 2, 0, 2, 3]);
    expect(gl.reads).toBe(3);
    // Nothing left to read; and what was read back can be given up again.
    expect(recoverGeometry(made)).toBe(true);
    expect(gl.reads).toBe(3);
    expect(releaseRecoverable(made).freed).toBe(76);
  });

  it('leaves alone what was read lately, changed since its upload, or never marked', () => {
    const gl = new FakeContext();
    const made = floor();
    draw(made, gl);
    recoverGeometry(made, 1_000);
    expect(releaseRecoverable(made, { idleMs: 500, now: 1_400 })).toEqual({
      freed: 0,
      waiting: 'read',
    });
    (made.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    expect(releaseRecoverable(made, { idleMs: 500, now: 1_600 })).toEqual({
      freed: 28,
      waiting: 'upload',
    });
    const plain = geometry();
    expect(releaseRecoverable(plain)).toEqual({ freed: 0, waiting: false });
    expect(recoverGeometry(plain)).toBe(true);
    expect(plain.getAttribute('position').array.length).toBe(9);
  });

  it('answers false once the graphics context that held the data is gone', () => {
    const gl = new FakeContext();
    const made = floor();
    draw(made, gl);
    releaseRecoverable(made);
    gl.lost = true;
    expect(recoverGeometry(made)).toBe(false);
    // Restored, the empty arrays are uploaded again: there is nothing to read back.
    gl.lost = false;
    gl.stored.clear();
    draw(made, gl);
    expect(recoverGeometry(made)).toBe(false);
    expect(made.getAttribute('position').array.length).toBe(0);
  });

  it('gives a disposed geometry back at once, but for buffers something else uses', () => {
    const made = floor();
    const kept = made.getAttribute('position').array;
    expect(discardGeometry(made, (buffer) => buffer === kept.buffer)).toBe(16 + 48 + 12);
    expect(isReleasedArray(kept)).toBe(false);
    expect(kept.length).toBe(12);
    expect(discardGeometry(geometry())).toBe(0);
  });

  it('is there again for collision', () => {
    const gl = new FakeContext();
    const mesh = new THREE.Mesh(floor(), new THREE.MeshBasicMaterial());
    const scene = new THREE.Scene().add(mesh);
    draw(mesh.geometry, gl);
    releaseRecoverable(mesh.geometry);
    const near = new WalkCollision();
    const down = new THREE.Ray(new THREE.Vector3(0, 3, 0), new THREE.Vector3(0, -1, 0));
    near.update(scene, 0, 0);
    expect(near.octree.rayIntersect(down)).toMatchObject({ distance: 3 });
    // Out of reach, it stays given up.
    releaseRecoverable(mesh.geometry);
    const far = new WalkCollision();
    far.update(scene, 400, 0);
    expect(mesh.geometry.getAttribute('position').array.length).toBe(0);
    // With its context lost it is passed over, not read as empty.
    gl.lost = true;
    const lost = new WalkCollision();
    lost.update(scene, 0, 0);
    expect(lost.octree.rayIntersect(down)).toBeFalsy();
  });

  it('keeps the marks of an index given up for good', () => {
    const made = floor();
    markIndexUploadOnly(made);
    expect(isUploadOnly(made.index as object)).toBe(true);
  });
});
