// Where the vehicle console's items go on a screen: the stick and what goes with it on the
// left, the throttle at the right edge with the handles in from it, dials between. Items go in
// order of importance; what does not fit in the bottom row waits for a row above (a portrait
// phone, a tablet) or behind the "more controls" drawer (a landscape phone, where a second row
// would cover the view). A row above rests on what stands under each of its items, not on the
// tallest item anywhere, so short levers leave no gap the height of the stick above them.
//
// Once the console takes more than one row, an item that names another in `under` goes beneath
// it (rudder pedals under the stick, as in a cockpit): the pair is one column in the other's
// place, and the rows above start past it. If the column would cost an item that goes before
// the one beneath (a throttle before the pedals), the two stay side by side.

import type { ConsoleRect } from './strip';

export interface ConsoleLayoutItem {
  id: string;
  side: 'left' | 'right' | 'middle';
  /** Width and height on a phone, CSS pixels. */
  size: readonly [number, number];
  /** On a phone, placed only while the drawer is open. */
  drawer?: boolean;
  /** Lower goes first (default: its place in the list). The stick always goes first. */
  priority?: number;
  /**
   * The id of the item this one goes beneath once the console takes more than one row (rudder
   * pedals under the stick). Beside it, by its own side, while everything fits in one row.
   */
  under?: string;
}

export interface ConsoleLayoutInput {
  /** The container's size, CSS pixels. */
  width: number;
  height: number;
  items: readonly ConsoleLayoutItem[];
  /** Safe areas to keep clear (a phone's notch and home indicator), CSS pixels. */
  insets?: { left?: number; right?: number; bottom?: number };
  /** Left-handed: the stick on the right and the throttle on the left. */
  mirror?: boolean;
  drawerOpen?: boolean;
}

export interface ConsoleLayout {
  /** `tablet` once the shorter side is 600 CSS pixels or more; its parts are a quarter larger. */
  size: 'phone' | 'tablet';
  scale: number;
  /** Height of the strip from the container's bottom edge, CSS pixels. */
  height: number;
  /** Each placed item's rectangle, from the container's top-left corner. */
  rects: Map<string, ConsoleRect>;
  /** Items there was no room for (or behind a closed drawer). */
  hidden: string[];
  /** Whether some items wait behind the drawer, so the button that opens it is needed. */
  drawer: boolean;
  /**
   * The touch stick's box: `side` is CSS `left` (or `right`, mirrored), with `bottom` and its
   * size.
   */
  stick: { side: number; bottom: number; size: number };
  /** Room the console takes from each side along the bottom edge, CSS pixels. */
  left: number;
  right: number;
}

/** The touch stick's box (`createTouchJoystick` with its default 56 px radius). */
const STICK_BOX = 144;
/** Room between neighbouring items, and between an item and the one it rests on (phone px). */
const GAP = 4;

export function layoutConsole(input: ConsoleLayoutInput): ConsoleLayout {
  const plain = arrange(input, false);
  const ids = new Set(input.items.map((item) => item.id));
  const order = new Map(input.items.map((item, index) => [item.id, item.priority ?? index]));
  const beneath = input.items.filter(
    (item) => item.under !== undefined && item.under !== item.id && ids.has(item.under),
  );
  if (!plain.stacked || beneath.length === 0) return plain.layout;
  const columns = arrange(input, true).layout;
  // The arrangement may cost what comes after the item beneath (a parking brake), never what
  // comes before it (a throttle or a gear handle, before the pedals).
  const before = Math.min(...beneath.map((item) => order.get(item.id) ?? 0));
  return hidesMore(columns, plain.layout, order, before) ? plain.layout : columns;
}

/**
 * Whether `a` hides a more important item than `b` does, among items whose priority is below
 * `before`: their priorities compared most important first (one more hidden, all else equal, is
 * worse).
 */
function hidesMore(
  a: ConsoleLayout,
  b: ConsoleLayout,
  order: ReadonlyMap<string, number>,
  before: number,
): boolean {
  const rank = (layout: ConsoleLayout): number[] =>
    layout.hidden
      .map((id) => order.get(id) ?? 0)
      .filter((priority) => priority < before)
      .sort((x, y) => x - y);
  const ra = rank(a);
  const rb = rank(b);
  for (let i = 0; i < Math.max(ra.length, rb.length); i++) {
    const x = ra[i] ?? Number.POSITIVE_INFINITY;
    const y = rb[i] ?? Number.POSITIVE_INFINITY;
    if (x !== y) return x < y;
  }
  return false;
}

/** A box being placed, from the container's bottom-left corner (before mirroring). */
interface Placed {
  x: number;
  bottom: number;
  w: number;
  h: number;
}

/** An item's box, or a column's: its size, and the sizes of what stands in it. */
interface Box {
  w: number;
  h: number;
  upper: [number, number];
  under?: [number, number];
}

/**
 * One layout. With `columns`, an item naming another in `under` goes beneath it. `stacked` says
 * whether it took more than one row (the drawer's row aside).
 */
function arrange(
  input: ConsoleLayoutInput,
  columns: boolean,
): { layout: ConsoleLayout; stacked: boolean } {
  const { width, height } = input;
  const tablet = Math.min(width, height) >= 600;
  const portrait = height > width;
  const scale = tablet ? 1.25 : 1;
  const gap = GAP * scale;
  const insetLeft = input.insets?.left ?? 0;
  const insetRight = input.insets?.right ?? 0;
  const insetBottom = input.insets?.bottom ?? 0;
  const startLeft = insetLeft + 16;
  const startRight = width - insetRight - 10;
  const base = insetBottom + 8;
  // A landscape phone keeps one row and a portrait one two: more would cover the middle of the
  // view. What does not fit waits behind the drawer.
  const rows = tablet || portrait ? 2 : 1;
  const order = new Map(input.items.map((item, index) => [item, item.priority ?? index]));
  const byPriority = (a: ConsoleLayoutItem, b: ConsoleLayoutItem): number =>
    (order.get(a) ?? 0) - (order.get(b) ?? 0);
  const drawerItems = tablet ? [] : input.items.filter((item) => item.drawer);
  const placed = new Map<string, Placed>();
  /** Ids whose span counts along the bottom edge: a column standing on it counts whole. */
  const floor = new Set<string>();

  let pending = input.items.filter((item) => !drawerItems.includes(item)).sort(byPriority);
  // Columns: the item beneath leaves the list, and the one above takes the pair's room.
  const beneath = new Map<string, ConsoleLayoutItem>();
  if (columns)
    for (const item of pending) {
      const above = pending.find((other) => other.id === item.under && other !== item);
      if (above && !beneath.has(above.id) && !beneath.has(item.id)) beneath.set(above.id, item);
    }
  const lower = new Set(beneath.values());
  pending = pending.filter((item) => !lower.has(item));

  const sized = (item: ConsoleLayoutItem): [number, number] => [
    Math.round(item.size[0] * scale),
    Math.round(item.size[1] * scale),
  ];
  const boxOf = (item: ConsoleLayoutItem, asColumn: boolean): Box => {
    const [w, h] = sized(item);
    const under = asColumn ? beneath.get(item.id) : undefined;
    if (!under) return { w, h, upper: [w, h] };
    const [uw, uh] = sized(under);
    // The stick narrows to its touch stick's box over something narrower, since a column takes
    // its width from every row.
    const upperWidth =
      item.id === 'stick' ? Math.max(uw, Math.min(w, Math.round(STICK_BOX * scale))) : w;
    return {
      w: Math.max(upperWidth, uw),
      h: uh + gap + h,
      upper: [upperWidth, h],
      under: [uw, uh],
    };
  };
  const spanOf = (boxes: readonly { w: number }[]): number =>
    boxes.reduce((sum, { w }) => sum + w, 0) + gap * Math.max(0, boxes.length - 1);
  /** Where a box over `x .. x + w` rests: on the highest box placed under it, else the base. */
  const restOn = (x: number, w: number): number => {
    let bottom = base;
    for (const rect of placed.values()) {
      if (rect.x < x + w && x < rect.x + rect.w)
        bottom = Math.max(bottom, rect.bottom + rect.h + gap);
    }
    return bottom;
  };
  // Rows above the first start past the columns at either edge.
  let floorLeft = startLeft;
  let floorRight = startRight;

  /** Place an item's box (or its column) with its bottom edge at `bottom`. */
  const place = (item: ConsoleLayoutItem, box: Box, x: number, bottom: number): void => {
    const under = box.under ? beneath.get(item.id) : undefined;
    if (!under || !box.under) {
      placed.set(item.id, { x, bottom, w: box.w, h: box.h });
      if (bottom === base) floor.add(item.id);
      return;
    }
    const [uw, uh] = box.under;
    const [w, h] = box.upper;
    placed.set(under.id, { x: x + (box.w - uw) / 2, bottom, w: uw, h: uh });
    placed.set(item.id, { x: x + (box.w - w) / 2, bottom: bottom + uh + gap, w, h });
    if (bottom === base) floor.add(under.id).add(item.id);
  };

  /** One row, most important first; returns what did not fit. */
  const row = (items: readonly ConsoleLayoutItem[], asColumns: boolean): ConsoleLayoutItem[] => {
    let left = floorLeft;
    let right = floorRight;
    const overflow: ConsoleLayoutItem[] = [];
    const sides: { item: ConsoleLayoutItem; box: Box; x: number; side: 'left' | 'right' }[] = [];
    const middle: { item: ConsoleLayoutItem; box: Box }[] = [];
    const middleWidth = (): number => spanOf(middle.map(({ box }) => box));
    const stick = items.find((item) => item.id === 'stick');
    if (stick) {
      const box = boxOf(stick, asColumns);
      sides.push({ item: stick, box, x: left, side: 'left' });
      left += box.w + gap;
    }
    let dials: boolean | undefined;
    for (const item of items) {
      if (item === stick) continue;
      const box = boxOf(item, asColumns);
      if (item.side === 'middle') {
        // The dials go together: all of them in this row, or all in the next.
        if (dials === undefined) {
          const all = items.filter((other) => other.side === 'middle');
          const boxes = all.map((other) => ({ item: other, box: boxOf(other, asColumns) }));
          dials = spanOf(boxes.map(({ box: b }) => b)) <= right - left;
          if (dials) middle.push(...boxes);
        }
        if (!dials) overflow.push(item);
        continue;
      }
      // A side item may not take the room more important dials have already been given.
      const reserve = middle.length > 0 ? middleWidth() + gap : 0;
      if (box.w > right - left - reserve) {
        overflow.push(item);
        continue;
      }
      if (item.side === 'left') {
        sides.push({ item, box, x: left, side: 'left' });
        left += box.w + gap;
      } else {
        sides.push({ item, box, x: right - box.w, side: 'right' });
        right -= box.w + gap;
      }
    }
    // Each side item rests on what stands under it, and the dials rest level on what stands
    // under any of them: measured before any of this row is placed.
    const resting = sides.map((entry) => ({ ...entry, bottom: restOn(entry.x, entry.box.w) }));
    let x = left + (right - left - middleWidth()) / 2;
    const dialBottom = middle.length > 0 ? restOn(x, middleWidth()) : base;
    for (const { item, box, x: at, bottom } of resting) place(item, box, at, bottom);
    for (const { item, box } of middle) {
      place(item, box, x, dialBottom);
      x += box.w + gap;
    }
    for (const { box, x: at, side } of sides) {
      if (!box.under) continue;
      if (side === 'left') floorLeft = Math.max(floorLeft, at + box.w + gap);
      else floorRight = Math.min(floorRight, at - gap);
    }
    return overflow;
  };

  let used = 0;
  for (let index = 0; index < rows && pending.length > 0; index++) {
    const count = placed.size;
    pending = row(pending, true);
    if (placed.size === count) break;
    used++;
  }
  // What is left, and a phone's drawer items, wait behind the drawer (a column that found no
  // room comes apart there).
  const leftover = pending.flatMap((item) => {
    const under = beneath.get(item.id);
    return under ? [item, under] : [item];
  });
  const behind = [...leftover, ...drawerItems].sort(byPriority);
  if (input.drawerOpen && behind.length > 0) {
    // An open drawer is a row of its own above the rest, from the throttle side.
    row(
      behind.map((item) => ({ ...item, side: 'right' as const })),
      false,
    );
  }

  const rects = new Map<string, ConsoleRect>();
  let strip = 0;
  let leftExtent = 0;
  let rightExtent = 0;
  for (const [id, rect] of placed) {
    const x = input.mirror ? width - rect.x - rect.w : rect.x;
    rects.set(id, { left: x, top: height - rect.bottom - rect.h, width: rect.w, height: rect.h });
    strip = Math.max(strip, rect.bottom + rect.h);
    if (floor.has(id)) {
      if (x + rect.w / 2 < width / 2) leftExtent = Math.max(leftExtent, x + rect.w);
      else rightExtent = Math.max(rightExtent, width - x);
    }
  }
  const stickRect = placed.get('stick');
  const stickSide = stickRect ? stickRect.x + (stickRect.w - STICK_BOX) / 2 : insetLeft + 24;
  return {
    stacked: used > 1,
    layout: {
      size: tablet ? 'tablet' : 'phone',
      scale,
      height: Math.ceil(strip),
      rects,
      hidden: input.items.filter((item) => !placed.has(item.id)).map((item) => item.id),
      drawer: behind.length > 0,
      // From the stick's own edge of the screen: the left, or the right when mirrored.
      stick: {
        side: stickSide,
        bottom: stickRect ? stickRect.bottom + 16 : insetBottom + 24,
        size: STICK_BOX,
      },
      left: Math.ceil(leftExtent),
      right: Math.ceil(rightExtent),
    },
  };
}
