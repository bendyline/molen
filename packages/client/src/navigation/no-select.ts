/** Something with an inline style: an element, or a test's stand-in for one. */
export interface StyledSurface {
  style?: object;
}

/**
 * Keep presses, holds and drags on `element` and everything in it from selecting text or the
 * element itself, and from opening the long-press callout ("Copy | Look Up | Translate" on iOS).
 * A held thumb on a pedal or a long drag across the scene is a control, never a selection. Safari
 * reads only the prefixed `-webkit-user-select`; `-webkit-touch-callout` is iOS's own.
 */
export function preventTextSelection(element: StyledSurface): void {
  if (element.style === undefined) return;
  // Assigned by name, which a browser without a property ignores.
  Object.assign(element.style, {
    webkitUserSelect: 'none',
    userSelect: 'none',
    webkitTouchCallout: 'none',
  });
}
