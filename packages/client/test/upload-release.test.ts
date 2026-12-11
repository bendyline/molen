import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  armUploadRelease,
  geometryBufferBytes,
  isUploadOnly,
  isUploadReleased,
  markUploadOnly,
  releaseUploaded,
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
});
