// One thumb at a time on an on-screen control (the movement stick, the vehicle console's levers,
// pedals and switches): capture its pointer, keep its events from the canvas behind, and let go
// on every way a press can end, including the ways a page is never told about.
//
// A control that misses its thumb's lift stays held: a stick keeps its knob out and a pedal stays
// down. A page misses the lift when it is off screen as the thumb comes up. An iOS app that takes
// its web view out of the window for a moment (to have WebKit give memory back) sends the page no
// `pointerup`, `pointercancel` or `blur`, only `visibilitychange`, and a thumb lifted meanwhile is
// gone without a word. The input map resets on that, so the walker stopped, but the stick still
// held the old pointer, kept its knob out and refused every later press: it could not be freed by
// touching it again.
//
// So a hold also ends when the page is hidden or loses focus, when a later touch event's list of
// touches on the screen no longer has one on the control (any touch anywhere frees a stale hold),
// and when a new press lands on the control: the newest thumb always has it. The watchers are on
// only while a pointer is held.
//
// Related files: touch-joystick.ts (the stick), touch-lever.ts (lever and button zones).

/** What a held control does with its pointer. */
export interface PointerHoldHandlers {
  /** Refocus the keyboard surface on press (e.g. after using a HUD button). */
  focusTarget?: Pick<HTMLElement, 'focus'> | undefined;
  /** A pointer landed and now holds the control. */
  down(event: PointerEvent): void;
  /** The holding pointer moved. */
  move(event: PointerEvent): void;
  /** The hold ended: the pointer lifted or was cancelled, or the hold was let go. */
  up(): void;
}

/** A control's hold on one pointer at a time. */
export interface PointerHold {
  /** Whether a pointer holds the control. */
  readonly held: boolean;
  /** Let go of the pointer, as its lift would (nothing happens when none is held). */
  end(): void;
  /** Let go and stop listening. */
  dispose(): void;
}

/** The touch events that can show a held thumb has left the screen. */
const TOUCH_CHANGES = ['touchstart', 'touchend', 'touchcancel'] as const;
const TOUCH_WATCH = { capture: true, passive: true } as const;

/** Hold the pointers that press `element`, one at a time; see the file comment. */
export function holdPointer(element: HTMLElement, handlers: PointerHoldHandlers): PointerHold {
  const document = element.ownerDocument as Document | undefined;
  const view = document?.defaultView ?? undefined;
  let pointer: number | undefined;
  // Only a touch shows up in touch events' lists; a mouse or pen hold ends on its own events.
  let touch = false;

  const onHidden = (): void => {
    if (document?.visibilityState === 'hidden') end();
  };
  /** A touch started or ended somewhere: is the holding thumb still on the screen? */
  const onTouches = (event: TouchEvent): void => {
    if (!touch) return;
    const touches = event.touches;
    for (let index = 0; index < touches.length; index++) {
      // A touch keeps the target it landed on, whatever it crosses later.
      const target = touches[index]?.target as Node | null | undefined;
      if (target && (target === element || element.contains(target))) return;
    }
    end();
  };
  const watch = (on: boolean): void => {
    if (on) {
      view?.addEventListener('blur', end);
      document?.addEventListener?.('visibilitychange', onHidden);
      for (const type of TOUCH_CHANGES) document?.addEventListener?.(type, onTouches, TOUCH_WATCH);
    } else {
      view?.removeEventListener('blur', end);
      document?.removeEventListener?.('visibilitychange', onHidden);
      for (const type of TOUCH_CHANGES)
        document?.removeEventListener?.(type, onTouches, TOUCH_WATCH);
    }
  };

  function end(): void {
    const captured = pointer;
    if (captured === undefined) return;
    pointer = undefined;
    touch = false;
    watch(false);
    try {
      if (element.hasPointerCapture(captured)) element.releasePointerCapture(captured);
    } catch {
      // A pointer the browser has already forgotten holds no capture.
    }
    handlers.up();
  }

  const onDown = (event: PointerEvent): void => {
    event.preventDefault();
    event.stopPropagation();
    // A second thumb on the control, or a hold whose lift never reached the page: the newest wins.
    end();
    handlers.focusTarget?.focus({ preventScroll: true });
    pointer = event.pointerId;
    touch = event.pointerType === 'touch';
    watch(true);
    try {
      element.setPointerCapture(event.pointerId);
    } catch {
      // Touch pointers are captured by the element they land on anyway.
    }
    handlers.down(event);
  };
  const onMove = (event: PointerEvent): void => {
    if (event.pointerId !== pointer) return;
    event.stopPropagation();
    handlers.move(event);
  };
  const onUp = (event: PointerEvent): void => {
    if (event.pointerId !== pointer) return;
    event.stopPropagation();
    end();
  };
  element.addEventListener('pointerdown', onDown);
  element.addEventListener('pointermove', onMove);
  element.addEventListener('pointerup', onUp);
  element.addEventListener('pointercancel', onUp);
  element.addEventListener('lostpointercapture', onUp);

  return {
    get held() {
      return pointer !== undefined;
    },
    end,
    dispose(): void {
      end();
      element.removeEventListener('pointerdown', onDown);
      element.removeEventListener('pointermove', onMove);
      element.removeEventListener('pointerup', onUp);
      element.removeEventListener('pointercancel', onUp);
      element.removeEventListener('lostpointercapture', onUp);
    },
  };
}
