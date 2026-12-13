/**
 * A lens zoom for the views from a vehicle or an aircraft: the cockpit, the chase camera and the
 * flyby each keep a magnification of their own, which the zoom keys and the mouse wheel change
 * (`NavigationInput.zoom`, log-scale). A zoom narrows the field of view rather than moving the
 * camera: at 2× the tangent of the half-angle halves and everything looks twice as large. The flyby
 * starts at 2×, a long lens on something going by; the chase at 1×; the cockpit at 0.85×, wide
 * enough (about 68° from a 60° lens) to take in the panel and the sky over it without the fisheye
 * look of a wider lens (0.6×, about 88°, was too wide; 0.75×, about 75°, still a little far back).
 *
 * Hosts call `update(subject, view, input.zoom)` once a frame and draw with `zoomedFov`. Another
 * subject (another vehicle, or none) starts again from the defaults; a frame with no view (on
 * foot, a crash camera, a staged shot) draws at 1× and keeps the zooms set.
 *
 * Hosts: the Earth view (drive and fly) and the World Explorer sample.
 *
 * Related: input-source.ts (the zoom keys, −/=), pointer.ts (the wheel), flyby-camera.ts.
 */

/** The views a zoom is kept for. */
export type ViewZoomView = 'cockpit' | 'chase' | 'flyby';

/** Each view's starting zoom: the cockpit wide at 0.85×, the chase at 1×, the flyby at 2×. */
export const VIEW_ZOOM_DEFAULTS: Readonly<Record<ViewZoomView, number>> = {
  cockpit: 0.85,
  chase: 1,
  flyby: 2,
};
/** Widest (about 98° from a 60° lens) and narrowest (about 8°) zoom. */
export const VIEW_ZOOM_MIN = 0.5;
export const VIEW_ZOOM_MAX = 8;

/** The vertical field of view (degrees) of a `fovDegrees` lens at `zoom`. */
export function zoomedFov(fovDegrees: number, zoom: number): number {
  if (zoom === 1) return fovDegrees;
  const half = (fovDegrees * Math.PI) / 360;
  return (Math.atan(Math.tan(half) / zoom) * 360) / Math.PI;
}

/** The zoom of each view from the vehicle or aircraft aboard (see the module comment). */
export class ViewZoom {
  private zooms: Record<ViewZoomView, number>;
  private subject: string | undefined;
  private view: ViewZoomView | undefined;
  constructor(
    private readonly defaults: Readonly<Record<ViewZoomView, number>> = VIEW_ZOOM_DEFAULTS,
  ) {
    this.zooms = { ...defaults };
  }
  /**
   * This frame's zoom: `view` of `subject`, changed by `zoom` (log-scale, positive zooms in), or 1
   * without a view or a subject.
   */
  update(subject: string | undefined, view: ViewZoomView | undefined, zoom = 0): number {
    if (subject !== this.subject) {
      this.subject = subject;
      this.zooms = { ...this.defaults };
    }
    this.view = subject !== undefined ? view : undefined;
    if (this.view === undefined) return 1;
    const current = this.zooms[this.view];
    if (zoom !== 0 && Number.isFinite(zoom))
      this.zooms[this.view] = Math.min(
        VIEW_ZOOM_MAX,
        Math.max(VIEW_ZOOM_MIN, current * Math.exp(zoom)),
      );
    return this.zooms[this.view];
  }
  /** The zoom the last `update` returned. */
  get zoom(): number {
    return this.view !== undefined ? this.zooms[this.view] : 1;
  }
  /** Every view back to its default. */
  reset(): void {
    this.zooms = { ...this.defaults };
  }
}
