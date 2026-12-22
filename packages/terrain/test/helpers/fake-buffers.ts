import {
  armUploadRelease,
  releaseUploaded,
  type UploadReadback,
} from '@bendyline/molen-client/instancing';
import type * as THREE from 'three';

/** The buffers of a WebGL 2 context, as far as uploading and reading back go. */
export class FakeBuffers {
  readonly ARRAY_BUFFER_BINDING = 1;
  readonly ELEMENT_ARRAY_BUFFER_BINDING = 2;
  readonly COPY_READ_BUFFER = 3;
  private readonly stored = new Map<object, Uint8Array>();
  private bound: object | null = null;
  reads = 0;
  /** Whether the graphics context is lost, and everything on it. */
  lost = false;

  /** As a renderer prepares a mesh: note where each buffer goes, then fill it. */
  prepare(root: THREE.Object3D): void {
    root.traverse((object) => {
      const geometry = (object as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
      if (geometry === undefined) return;
      const attributes = [...Object.values(geometry.attributes), geometry.index];
      for (const attribute of attributes) {
        if (attribute === null) continue;
        const data = ((attribute as THREE.InterleavedBufferAttribute).data ??
          attribute) as THREE.BufferAttribute;
        if (data.array.length === 0) continue;
        armUploadRelease(data, this as unknown as UploadReadback);
        const view = data.array as unknown as ArrayBufferView;
        this.bound = {};
        this.stored.set(
          this.bound,
          new Uint8Array(view.buffer as ArrayBuffer, view.byteOffset, view.byteLength).slice(),
        );
        (data as unknown as { onUploadCallback(): void }).onUploadCallback();
        this.bound = null;
        releaseUploaded(data);
      }
    });
  }
  getParameter(): object | null {
    return this.bound;
  }
  isContextLost(): boolean {
    return this.lost;
  }
  isBuffer(buffer: object): boolean {
    return this.stored.has(buffer);
  }
  bindBuffer(_target: number, buffer: object | null): void {
    this.bound = buffer;
  }
  getBufferSubData(_target: number, _offset: number, into: ArrayBufferView): void {
    this.reads++;
    new Uint8Array(into.buffer as ArrayBuffer).set(
      this.stored.get(this.bound as object) as Uint8Array,
    );
  }
}
