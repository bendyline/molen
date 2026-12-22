/**
 * What a cockpit's live displays show: a primary flight display, navigation, engine and systems
 * pages, a fighter's formats, a standby horizon and a keypad unit's text, each painted whole on a
 * 2D canvas. `aircraft-displays.ts` owns the canvas and when each page is painted.
 *
 * A page is drawn in the manner of a `style` (`garmin`, `airbus`, `boeing`, `epic`, `collins`,
 * `efis`, `fighter`, `mono`): its layout, colours and where the scales stand, as published
 * photographs show those families, never a maker's certified symbology. Readings are the
 * aircraft's own telemetry in cockpit units. Values the simulation does not model (turbine
 * temperature, oil, hydraulics) follow the engine's speed and power, so a running engine looks
 * alive; radios show fixed example frequencies, and no route or flight plan is drawn.
 *
 * Coordinates: each painter gets a clipped context whose origin is the page's top left and its
 * size in pixels; everything is laid out in shares of that size.
 *
 * Related: `aircraft-hud.ts` (collimated symbology), `vehicle-cluster.ts` (a car's gauges),
 * the entities package's `glass-screens.mjs` (where a builder declares its displays).
 */
import type {
  AircraftDisplayEngine,
  AircraftDisplaySpec,
  AircraftDisplayStyle,
} from '@bendyline/molen-schema';

export type DisplayContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** One engine as the engine pages read it, all 0..1 of its normal maximum. */
export interface DisplayEngine {
  speed: number;
  power: number;
  afterburner: number;
  failed: boolean;
}

/** Everything a page can show, in cockpit units. */
export interface DisplayReading {
  /** Knots, indicated and true, and over the ground. */
  airspeed: number;
  trueAirspeed: number;
  groundSpeed: number;
  mach: number;
  /** Feet, and feet a minute. */
  altitude: number;
  radioAltitude: number;
  verticalSpeed: number;
  /** Degrees, 0..360. */
  heading: number;
  /** Radians; nose up and right wing down positive. */
  pitch: number;
  roll: number;
  /** Lateral slip, -1..1 of the ball's tube. */
  slip: number;
  angleOfAttack: number;
  loadFactor: number;
  /** Radians a second, right positive. */
  turnRate: number;
  gear: number;
  flaps: number;
  /** Fuel on board, 0..1 of full tanks; 1 where the aircraft has no fuel model. */
  fuel: number;
  /** Full tanks in kg; 0 where the aircraft has no fuel model. */
  fuelCapacity: number;
  onGround: boolean;
  engines: DisplayEngine[];
  /** Seconds, for a blinking cursor. */
  time: number;
}

/** A host's live map for a page with a map area; painted under the page's own symbols. */
export interface DisplayMap {
  image: CanvasImageSource;
  painted: boolean;
}

export interface DisplayPage {
  spec: AircraftDisplaySpec;
  reading: DisplayReading;
  map?: DisplayMap;
}

const FONT = '"Roboto Mono", "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

interface Theme {
  background: string;
  sky: string;
  skyTop: string;
  ground: string;
  groundLow: string;
  tape: string;
  ink: string;
  dim: string;
  good: string;
  select: string;
  track: string;
  caution: string;
  warn: string;
  symbol: string;
  symbolEdge: string;
  font: string;
}
const COLOUR: Theme = {
  background: '#04070a',
  sky: '#2f80d8',
  skyTop: '#1450a8',
  ground: '#87602a',
  groundLow: '#5a3c17',
  tape: 'rgba(28,34,40,0.72)',
  ink: '#f4f6f6',
  dim: '#9aa4aa',
  good: '#35d45a',
  select: '#3fd6e8',
  track: '#e85ad8',
  caution: '#f5b83d',
  warn: '#f2473a',
  symbol: '#ffd23c',
  symbolEdge: '#101010',
  font: SANS,
};
const THEMES: Record<AircraftDisplayStyle, Theme> = {
  garmin: COLOUR,
  airbus: {
    ...COLOUR,
    background: '#030405',
    sky: '#1d9ce0',
    skyTop: '#1d9ce0',
    ground: '#8a5a22',
    groundLow: '#8a5a22',
    tape: '#4b5157',
    good: '#29e04a',
    select: '#22d3ee',
    symbol: '#0a0a0a',
    symbolEdge: '#ffe14a',
  },
  boeing: {
    ...COLOUR,
    background: '#030405',
    sky: '#2c86dc',
    skyTop: '#2c86dc',
    ground: '#8c6420',
    groundLow: '#8c6420',
    tape: '#474c52',
    symbol: '#0a0a0a',
    symbolEdge: '#f4f6f6',
  },
  epic: { ...COLOUR, background: '#05080b', sky: '#2a74cf', skyTop: '#123f8e' },
  collins: { ...COLOUR, background: '#04070a', sky: '#2d7bd2', skyTop: '#2461ac' },
  efis: {
    ...COLOUR,
    background: '#050607',
    sky: '#3486c4',
    skyTop: '#3486c4',
    ground: '#84592a',
    groundLow: '#84592a',
    tape: '#30363b',
  },
  fighter: {
    ...COLOUR,
    background: '#03080a',
    good: '#3fe46a',
    tape: 'rgba(10,18,20,0.6)',
    font: FONT,
  },
  mono: {
    ...COLOUR,
    background: '#020a05',
    sky: '#062412',
    skyTop: '#04180c',
    ground: '#020a05',
    groundLow: '#020a05',
    tape: 'rgba(2,10,5,0.85)',
    ink: '#46f07c',
    dim: '#1f8a47',
    good: '#46f07c',
    select: '#8dffb0',
    track: '#8dffb0',
    caution: '#c8ff7a',
    warn: '#c8ff7a',
    symbol: '#46f07c',
    symbolEdge: '#020a05',
    font: FONT,
  },
};

const clamp = (value: number, low: number, high: number): number =>
  Math.min(high, Math.max(low, value));
const pad = (value: number, digits: number): string =>
  String(Math.max(0, Math.round(value))).padStart(digits, '0');

/** Drawing helpers over one context and theme. */
class Pen {
  constructor(
    readonly c: DisplayContext,
    readonly t: Theme,
  ) {}
  box(x: number, y: number, w: number, h: number, fill: string): void {
    this.c.fillStyle = fill;
    this.c.fillRect(x, y, w, h);
  }
  frame(x: number, y: number, w: number, h: number, stroke: string, width: number): void {
    this.c.strokeStyle = stroke;
    this.c.lineWidth = width;
    this.c.strokeRect(x, y, w, h);
  }
  line(points: readonly number[], stroke: string, width: number, dash?: number[]): void {
    const c = this.c;
    c.beginPath();
    c.moveTo(points[0] ?? 0, points[1] ?? 0);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i] ?? 0, points[i + 1] ?? 0);
    c.strokeStyle = stroke;
    c.lineWidth = width;
    if (dash) c.setLineDash(dash);
    c.stroke();
    if (dash) c.setLineDash([]);
  }
  shape(points: readonly number[], fill: string, stroke?: string, width = 1): void {
    const c = this.c;
    c.beginPath();
    c.moveTo(points[0] ?? 0, points[1] ?? 0);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i] ?? 0, points[i + 1] ?? 0);
    c.closePath();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
    c.fillStyle = fill;
    c.fill();
  }
  /** An arc from `a` clockwise to `b`, both clockwise from the top. */
  arc(x: number, y: number, r: number, a: number, b: number, stroke: string, width: number): void {
    const c = this.c;
    c.beginPath();
    c.arc(x, y, r, a - Math.PI / 2, b - Math.PI / 2);
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke();
  }
  text(
    value: string,
    x: number,
    y: number,
    size: number,
    fill: string,
    align: 'left' | 'center' | 'right' = 'center',
    weight = 500,
  ): void {
    const c = this.c;
    c.font = `${weight} ${size.toFixed(1)}px ${this.t.font}`;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillStyle = fill;
    c.fillText(value, x, y + size * 0.05);
  }
  /** Run `draw` with the origin at (x, y), turned by `angle`. */
  at(x: number, y: number, angle: number, draw: () => void): void {
    const c = this.c;
    c.save();
    c.translate(x, y);
    if (angle) c.rotate(angle);
    draw();
    c.restore();
  }
  clip(path: () => void, draw: () => void): void {
    const c = this.c;
    c.save();
    c.beginPath();
    path();
    c.clip();
    draw();
    c.restore();
  }
}

/** Sky, ground and pitch ladder about (cx, cy), filling whatever is clipped; `per` px a degree. */
function horizon(
  p: Pen,
  r: DisplayReading,
  cx: number,
  cy: number,
  reach: number,
  per: number,
  size: number,
  width: number,
  /** Nearest the pitch ladder comes to whatever is drawn below the horizon, pixels under `cy`. */
  below = Infinity,
): void {
  const { t, c } = p;
  const pitch = clamp(r.pitch / DEG, -89, 89);
  p.at(cx, cy, -r.roll, () => {
    const y = pitch * per;
    const sky = c.createLinearGradient(0, y - reach, 0, y);
    sky.addColorStop(0, t.skyTop);
    sky.addColorStop(1, t.sky);
    const ground = c.createLinearGradient(0, y, 0, y + reach);
    ground.addColorStop(0, t.ground);
    ground.addColorStop(1, t.groundLow);
    // Always a little of each colour at the edge of the window, as real displays keep.
    c.fillStyle = sky;
    c.fillRect(-reach * 1.5, y - reach * 3, reach * 3, reach * 3);
    c.fillStyle = ground;
    c.fillRect(-reach * 1.5, y, reach * 3, reach * 3);
    p.line([-reach * 1.5, y, reach * 1.5, y], t.ink, Math.max(1.4, size * 0.09));
    const thin = Math.max(1, size * 0.075);
    for (let deg = -90; deg <= 90; deg += 2.5) {
      if (deg === 0) continue;
      const ly = (pitch - deg) * per;
      if (Math.abs(ly) > reach * 0.62 || ly > below) continue;
      const long = deg % 10 === 0,
        half = width * (long ? 0.5 : deg % 5 === 0 ? 0.25 : 0.11);
      p.line([-half, ly, half, ly], t.ink, thin);
      if (long) {
        p.text(String(Math.abs(deg)), -half - size * 0.75, ly, size * 0.8, t.ink);
        p.text(String(Math.abs(deg)), half + size * 0.75, ly, size * 0.8, t.ink);
      }
    }
  });
}

/** Bank scale and pointers of radius `radius`, the scale fixed (or turning with the horizon). */
function bankScale(
  p: Pen,
  r: DisplayReading,
  cx: number,
  cy: number,
  radius: number,
  size: number,
  fixed: boolean,
): void {
  const { t } = p;
  p.at(cx, cy, fixed ? 0 : -r.roll, () => {
    p.arc(0, 0, radius, -60 * DEG, 60 * DEG, t.ink, Math.max(1, size * 0.07));
    for (const deg of [-60, -45, -30, -20, -10, 10, 20, 30, 45, 60]) {
      const long = Math.abs(deg) % 30 === 0 ? 0.8 : 0.45;
      const s = Math.sin(deg * DEG),
        k = -Math.cos(deg * DEG);
      p.line(
        [s * radius, k * radius, s * (radius + size * long), k * (radius + size * long)],
        t.ink,
        Math.max(1, size * 0.09),
      );
    }
    p.shape(
      [0, -radius, -size * 0.4, -radius - size * 0.65, size * 0.4, -radius - size * 0.65],
      t.ink,
    );
  });
  p.at(cx, cy, fixed ? -r.roll : 0, () => {
    p.shape(
      [
        0,
        -radius + size * 0.12,
        -size * 0.42,
        -radius + size * 0.82,
        size * 0.42,
        -radius + size * 0.82,
      ],
      fixed ? t.ink : t.symbol === '#0a0a0a' ? t.symbolEdge : t.symbol,
    );
    // Slip skid under the pointer.
    p.box(
      -size * 0.42 + r.slip * size * 1.4,
      -radius + size * 0.92,
      size * 0.84,
      size * 0.16,
      t.ink,
    );
  });
}

/** The fixed aircraft: a bent bar each side and a centre dot, or a wedge. */
function aircraftSymbol(p: Pen, cx: number, cy: number, size: number, wedge: boolean): void {
  const { t } = p;
  p.at(cx, cy, 0, () => {
    const w = size * 0.13;
    if (wedge) {
      p.shape(
        [0, 0, -size * 2.1, size * 1.05, -size * 1.1, size * 1.05],
        t.symbol,
        t.symbolEdge,
        1.5,
      );
      p.shape(
        [0, 0, size * 2.1, size * 1.05, size * 1.1, size * 1.05],
        t.symbol,
        t.symbolEdge,
        1.5,
      );
      for (const s of [-1, 1])
        p.shape(
          [
            s * size * 4.4,
            -w,
            s * size * 3.2,
            -w,
            s * size * 2.9,
            0,
            s * size * 3.2,
            w,
            s * size * 4.4,
            w,
          ],
          t.symbol,
          t.symbolEdge,
          1.2,
        );
      return;
    }
    for (const s of [-1, 1])
      p.shape(
        [
          s * size * 3.6,
          -w,
          s * size * 1.5,
          -w,
          s * size * 1.5,
          size * 0.75,
          s * size * 1.24,
          size * 0.75,
          s * size * 1.24,
          w,
          s * size * 3.6,
          w,
        ],
        t.symbol,
        t.symbolEdge,
        2,
      );
    p.shape(
      [-w * 1.2, -w * 1.2, w * 1.2, -w * 1.2, w * 1.2, w * 1.2, -w * 1.2, w * 1.2],
      t.symbol,
      t.symbolEdge,
      2,
    );
  });
}

interface TapeOptions {
  /** Units from the middle to the top of the tape. */
  span: number;
  minor: number;
  major: number;
  /** Which edge carries the ticks, toward the horizon. */
  ticks: 'left' | 'right';
  /** The readout's text and box. */
  label: string;
  small?: string;
  size: number;
  format?: (value: number) => string;
  least?: number;
  readout?: string;
  boxFill?: string;
}
/** A moving tape with a boxed readout over its middle. */
function tape(
  p: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  value: number,
  o: TapeOptions,
): void {
  const { t } = p;
  const mid = y + h / 2,
    per = h / 2 / o.span;
  p.clip(
    () => p.c.rect(x, y, w, h),
    () => {
      p.box(x, y, w, h, t.tape);
      const right = o.ticks === 'right';
      for (
        let v = Math.ceil((value - o.span) / o.minor) * o.minor;
        v <= value + o.span;
        v += o.minor
      ) {
        if (v < (o.least ?? -Infinity)) continue;
        const ty = mid - (v - value) * per,
          major = Math.abs(v / o.major - Math.round(v / o.major)) < 1e-6,
          len = w * (major ? 0.2 : 0.12);
        const edge = right ? x + w : x;
        p.line([edge, ty, edge + (right ? -len : len), ty], t.ink, Math.max(1, o.size * 0.08));
        if (major)
          p.text(
            (o.format ?? ((n) => String(Math.round(n))))(v),
            right ? x + w * 0.74 : x + w * 0.27,
            ty,
            o.size * 0.86,
            t.ink,
            right ? 'right' : 'left',
          );
      }
    },
  );
  const bh = o.size * 1.72;
  const right = o.ticks === 'right';
  const tip = right ? x + w : x,
    back = right ? x - w * 0.02 : x + w * 1.02,
    neck = right ? x + w * 0.86 : x + w * 0.14;
  p.shape(
    [
      tip,
      mid,
      neck,
      mid - bh * 0.24,
      neck,
      mid - bh / 2,
      back,
      mid - bh / 2,
      back,
      mid + bh / 2,
      neck,
      mid + bh / 2,
      neck,
      mid + bh * 0.24,
    ],
    o.boxFill ?? '#05080a',
    t.ink,
    Math.max(1, o.size * 0.09),
  );
  p.text(
    o.label,
    right ? x + w * 0.8 : x + w * (o.small ? 0.66 : 0.96),
    mid,
    Math.min(o.size * 1.18, (w * 0.8) / (o.label.length * 0.58)),
    o.readout ?? t.ink,
    'right',
    600,
  );
  if (o.small) p.text(o.small, x + w * 0.96, mid, o.size * 0.86, o.readout ?? t.ink, 'right', 600);
}

/** Vertical speed: a narrow scale with a pointer; +-2000 ft/min over its height. */
function climbScale(
  p: Pen,
  r: DisplayReading,
  x: number,
  y: number,
  w: number,
  h: number,
  size: number,
): void {
  const { t } = p;
  p.box(x, y, w, h, t.tape);
  const mid = y + h / 2;
  const place = (fpm: number): number => {
    const k = clamp(Math.abs(fpm) / 1000, 0, 2.2);
    return mid - Math.sign(fpm) * (k < 1 ? k * 0.55 : 0.55 + (k - 1) * 0.33) * (h / 2);
  };
  for (const v of [-2000, -1500, -1000, -500, 0, 500, 1000, 1500, 2000]) {
    p.line(
      [x, place(v), x + w * (v % 1000 ? 0.2 : 0.34), place(v)],
      t.ink,
      Math.max(1, size * 0.07),
    );
    if (v % 1000 === 0 && v !== 0)
      p.text(String(Math.abs(v / 1000)), x + w * 0.62, place(v), size * 0.72, t.ink);
  }
  const py = place(r.verticalSpeed);
  p.line([x + w, mid + (py - mid) * 0.4, x + w * 0.12, py], t.good, Math.max(1.5, size * 0.13));
  if (Math.abs(r.verticalSpeed) > 180)
    p.text(
      pad(Math.abs(Math.round(r.verticalSpeed / 50) * 50), 3),
      x + w * 0.5,
      r.verticalSpeed > 0 ? y - size * 0.6 : y + h + size * 0.6,
      size * 0.72,
      t.good,
    );
}

const cardinal = (deg: number): string => {
  const d = ((deg % 360) + 360) % 360;
  return d === 0 ? 'N' : d === 90 ? 'E' : d === 180 ? 'S' : d === 270 ? 'W' : String(d / 10);
};
/** A compass rose turning under a fixed index; `from`..`to` limits it to an arc (degrees). */
function rose(
  p: Pen,
  r: DisplayReading,
  cx: number,
  cy: number,
  radius: number,
  size: number,
  {
    from = -180,
    to = 180,
    inward = true,
    letters = true,
  }: { from?: number; to?: number; inward?: boolean; letters?: boolean } = {},
): void {
  const { t } = p;
  const thin = Math.max(1, size * 0.08);
  if (to - from >= 360) p.arc(cx, cy, radius, 0, TAU, t.ink, thin);
  else p.arc(cx, cy, radius, from * DEG, to * DEG, t.ink, thin);
  const s = inward ? -1 : 1;
  for (let d = 0; d < 360; d += 5) {
    const at = ((d - r.heading + 540) % 360) - 180;
    if (at < from || at > to) continue;
    const long = d % 10 === 0;
    p.at(cx, cy, at * DEG, () => {
      p.line([0, -radius, 0, -(radius + s * size * (long ? 0.62 : 0.34))], t.ink, thin);
      if (d % 30 === 0)
        p.text(
          letters ? cardinal(d) : String(d / 10),
          0,
          -(radius + s * size * 1.25),
          size * 0.92,
          t.ink,
        );
    });
  }
}
const planeShape = (
  p: Pen,
  x: number,
  y: number,
  size: number,
  fill: string,
  width = 1.6,
): void => {
  p.line([x, y - size, x, y + size], fill, width);
  p.line([x - size * 0.8, y - size * 0.1, x + size * 0.8, y - size * 0.1], fill, width);
  p.line([x - size * 0.38, y + size * 0.78, x + size * 0.38, y + size * 0.78], fill, width);
};

/** Full-window attitude with tapes over it and a rose below: light aircraft and business jets. */
function openPfd(
  p: Pen,
  r: DisplayReading,
  w: number,
  h: number,
  style: AircraftDisplayStyle,
): void {
  const { t, c } = p;
  const garmin = style === 'garmin';
  const top = garmin ? h * 0.085 : h * 0.06,
    foot = garmin ? h * 0.05 : 0;
  const wide = w / h > 1.05;
  const u = Math.min(w / 34, h / 25);
  const cx = w * 0.485,
    cy = top + (h - top) * (wide ? 0.34 : 0.31);
  // Horizontal situation below: a card, on Garmin units in a translucent disc.
  const hr = h * (wide ? 0.185 : 0.17),
    hy = h - foot - hr - u * 0.9;
  p.clip(
    () => c.rect(0, top, w, h - top - foot),
    () =>
      horizon(
        p,
        r,
        cx,
        cy,
        Math.hypot(w, h),
        h * 0.0135,
        u * 1.05,
        w * 0.17,
        hy - hr - u * 3.4 - cy,
      ),
  );
  if (!garmin) {
    // Lower part a plain instrument field under the horizon, as Epic and Pro Line displays draw.
    p.box(0, h * (wide ? 0.64 : 0.56), w, h, t.background);
  }
  bankScale(p, r, cx, cy, h * (wide ? 0.27 : 0.2), u * 1.1, false);
  aircraftSymbol(p, cx, cy, u * 1.15, true);
  const th = h * (wide ? 0.5 : 0.42),
    ty = cy - th / 2 + u * 0.4,
    tw = w * (wide ? 0.125 : 0.165);
  const sx = w * (wide ? 0.11 : 0.03),
    ax = w * (wide ? 0.725 : 0.76);
  tape(p, sx, ty, tw, th, r.airspeed, {
    span: 32,
    minor: 5,
    major: 10,
    least: 0,
    ticks: 'right',
    label: String(Math.round(r.airspeed)),
    size: u * 1.25,
  });
  tape(p, ax, ty, tw * 1.12, th, r.altitude, {
    span: 320,
    minor: 20,
    major: 100,
    ticks: 'left',
    label: String(Math.round(r.altitude / 20) * 20),
    size: u * 1.2,
  });
  p.box(sx, ty + th, tw, u * 1.5, '#05080a');
  p.text(`TAS ${Math.round(r.trueAirspeed)}`, sx + tw / 2, ty + th + u * 0.78, u * 0.95, t.ink);
  p.box(ax, ty + th, tw * 1.12, u * 1.5, '#05080a');
  p.text('29.92 IN', ax + tw * 0.56, ty + th + u * 0.78, u * 0.95, t.select);
  p.text(
    `${pad(Math.round(r.altitude / 100) * 100, 4)}`,
    ax + tw * 0.56,
    ty - u * 0.85,
    u * 1.05,
    t.select,
  );
  climbScale(p, r, ax + tw * 1.14, ty + th * 0.08, tw * 0.42, th * 0.84, u);
  if (garmin) {
    c.beginPath();
    c.arc(cx, hy, hr * 1.03, 0, TAU);
    c.fillStyle = 'rgba(8,12,15,0.62)';
    c.fill();
  }
  rose(p, r, cx, hy, hr, u);
  p.shape([cx, hy - hr, cx - u * 0.45, hy - hr - u * 0.8, cx + u * 0.45, hy - hr - u * 0.8], t.ink);
  p.box(cx - u * 2, hy - hr - u * 2.5, u * 4, u * 1.7, '#05080a');
  p.frame(cx - u * 2, hy - hr - u * 2.5, u * 4, u * 1.7, t.dim, 1);
  p.text(`${pad(r.heading % 360, 3)}°`, cx, hy - hr - u * 1.62, u * 1.25, t.ink, 'center', 600);
  // Navigation is not simulated: the course is set to north and no deviation bar shows.
  p.at(cx, hy, -r.heading * DEG, () => {
    p.line([0, -hr * 0.72, 0, -hr * 0.36], t.track, u * 0.2);
    p.line([0, hr * 0.36, 0, hr * 0.72], t.track, u * 0.2);
    p.shape([0, -hr * 0.8, -u * 0.45, -hr * 0.62, u * 0.45, -hr * 0.62], t.track);
  });
  planeShape(p, cx, hy, u * 0.95, t.ink);
  if (garmin) {
    p.box(0, 0, w, top, '#0a0e11');
    p.line([w * 0.29, 0, w * 0.29, top], t.dim, 1);
    p.line([w * 0.71, 0, w * 0.71, top], t.dim, 1);
    const s = u * 0.92;
    for (const [i, row] of [
      ['NAV1', '110.50', '113.90'],
      ['NAV2', '108.00', '117.95'],
    ].entries()) {
      const ry = top * (0.27 + i * 0.46);
      p.text(row[0] as string, w * 0.008, ry, s * 0.72, t.dim, 'left');
      p.text(row[1] as string, w * 0.08, ry, s * 0.9, t.select, 'left');
      p.text(row[2] as string, w * 0.282, ry, s * 0.9, i ? t.ink : t.good, 'right');
      p.text(
        ['124.850', '118.300'][i] as string,
        w * 0.72,
        ry,
        s * 0.9,
        i ? t.ink : t.good,
        'left',
      );
      p.text(['121.500', '136.975'][i] as string, w * 0.927, ry, s * 0.9, t.select, 'right');
      p.text(`COM${i + 1}`, w * 0.994, ry, s * 0.72, t.dim, 'right');
    }
    p.text(
      `GS ${Math.round(r.groundSpeed)}KT   HDG ${pad(r.heading % 360, 3)}°`,
      w * 0.5,
      top * 0.28,
      s,
      t.track,
    );
    p.box(0, h - foot, w, foot, '#0a0e11');
    ['INSET', 'PFD', 'OBS', 'CDI', 'XPDR', 'IDENT', 'TMR', 'NRST', 'ALERTS'].forEach((key, i) => {
      p.text(key, w * (0.06 + i * 0.11), h - foot / 2, u * 0.74, t.ink);
    });
  } else {
    p.text(`GS ${Math.round(r.groundSpeed)}`, w * 0.07, h * 0.78, u * 1.05, t.ink, 'left');
    p.text(`${pad(r.heading % 360, 3)}  HDG`, w * 0.07, h * 0.9, u * 1.05, t.select, 'left');
    p.text('118.30', w * 0.95, h * 0.72, u * 1.05, t.good, 'right');
    p.text('XPDR 1200', w * 0.95, h * 0.78, u * 1.05, t.ink, 'right');
    p.text(
      `${r.trueAirspeed > 200 ? `M ${r.mach.toFixed(2)}` : `TAS ${Math.round(r.trueAirspeed)}`}`,
      w * 0.95,
      h * 0.9,
      u * 1.05,
      t.ink,
      'right',
    );
  }
}

/** A framed attitude with solid grey tapes beside it and a compass below: airliners. */
function framedPfd(
  p: Pen,
  r: DisplayReading,
  w: number,
  h: number,
  style: AircraftDisplayStyle,
): void {
  const { t, c } = p;
  const airbus = style === 'airbus';
  p.box(0, 0, w, h, t.background);
  const u = Math.min(w / 25, h / 25);
  const cx = w * 0.455,
    cy = h * (h > w * 1.15 ? 0.4 : 0.47),
    aw = w * 0.49,
    ah = Math.min(h * 0.52, w * 0.56);
  const x0 = cx - aw / 2,
    y0 = cy - ah / 2;
  p.clip(
    () => {
      if (airbus) {
        // The Airbus shape: straight sides, bowed top and bottom.
        const k = ah * 0.17;
        c.moveTo(x0, y0 + k);
        c.quadraticCurveTo(x0 + aw * 0.08, y0, cx, y0);
        c.quadraticCurveTo(x0 + aw * 0.92, y0, x0 + aw, y0 + k);
        c.lineTo(x0 + aw, y0 + ah - k);
        c.quadraticCurveTo(x0 + aw * 0.92, y0 + ah, cx, y0 + ah);
        c.quadraticCurveTo(x0 + aw * 0.08, y0 + ah, x0, y0 + ah - k);
        c.closePath();
      } else {
        const k = aw * 0.09;
        c.moveTo(x0 + k, y0);
        c.arcTo(x0 + aw, y0, x0 + aw, y0 + ah, k);
        c.arcTo(x0 + aw, y0 + ah, x0, y0 + ah, k);
        c.arcTo(x0, y0 + ah, x0, y0, k);
        c.arcTo(x0, y0, x0 + aw, y0, k);
        c.closePath();
      }
    },
    () => {
      horizon(p, r, cx, cy, aw * 1.5, ah * 0.0215, u * 1.02, aw * 0.38);
      bankScale(p, r, cx, cy, ah * 0.4, u * 0.95, !airbus);
    },
  );
  aircraftSymbol(p, cx, cy, u * 0.98, false);
  if (r.radioAltitude < 2500)
    p.text(
      String(
        Math.round(r.radioAltitude / (r.radioAltitude > 50 ? 10 : 1)) *
          (r.radioAltitude > 50 ? 10 : 1),
      ),
      cx,
      y0 + ah * 0.9,
      u * 1.15,
      airbus ? t.good : t.ink,
      'center',
      600,
    );
  const ty = y0 - ah * 0.03,
    th = ah * 1.06,
    tw = w * 0.125;
  tape(p, w * 0.025, ty, tw, th, r.airspeed, {
    span: 42,
    minor: 10,
    major: 20,
    least: airbus ? 30 : 0,
    ticks: 'right',
    format: (v) => pad(v, airbus ? 3 : 2),
    label: String(Math.round(r.airspeed)),
    size: u * 1.1,
    boxFill: '#030405',
  });
  tape(p, w * 0.745, ty, tw * 1.08, th, r.altitude, {
    span: airbus ? 560 : 420,
    minor: 100,
    major: airbus ? 500 : 200,
    ticks: 'left',
    format: (v) => (airbus ? pad(v / 100, 3) : String(v)),
    label: String(Math.round(r.altitude / 20) * 20),
    size: u * 1.05,
    boxFill: '#030405',
    ...(airbus ? { readout: t.good } : {}),
  });
  climbScale(p, r, w * 0.91, ty + th * 0.1, w * 0.07, th * 0.8, u * 0.95);
  // The mode columns across the top, empty: no autopilot or flight director is on.
  const columns = airbus ? 5 : 3;
  for (let k = 1; k < columns; k++)
    p.line(
      [(w * k) / columns, h * 0.012, (w * k) / columns, h * 0.035 + (airbus ? u * 2.6 : u * 0.6)],
      t.dim,
      1,
    );
  p.text(
    airbus ? '250' : String(Math.round(r.airspeed / 10) * 10),
    w * 0.025 + tw / 2,
    ty - u * 0.8,
    u * 1.02,
    airbus ? t.select : t.track,
  );
  p.text(
    String(Math.round(r.altitude / 1000) * 1000),
    w * 0.745 + tw * 0.54,
    ty - u * 0.8,
    u * 1.02,
    airbus ? t.select : t.track,
  );
  p.text(
    airbus ? 'QNH 1013' : '29.92 IN',
    w * 0.745 + tw * 0.54,
    ty + th + u * 0.95,
    u * 0.92,
    airbus ? t.select : t.good,
  );
  if (r.mach > 0.35 || airbus)
    p.text(
      r.mach > 0.35 ? `.${pad(r.mach * 1000, 3).slice(0, 3)}` : '',
      w * 0.025 + tw / 2,
      ty + th + u * 0.95,
      u * 1.05,
      t.good,
    );
  // Heading below: a tape on an Airbus, the top of a rose on others.
  if (airbus) {
    const hx = cx - aw * 0.42,
      hw = aw * 0.84,
      hy = Math.min(h - u * 2.6, y0 + ah + u * 2.2);
    p.clip(
      () => c.rect(hx, hy, hw, u * 2.3),
      () => {
        p.box(hx, hy, hw, u * 2.3, t.tape);
        const per = hw / 48;
        for (let d = Math.ceil((r.heading - 26) / 5) * 5; d <= r.heading + 26; d += 5) {
          const x = cx + (d - r.heading) * per;
          p.line([x, hy, x, hy + u * (d % 10 ? 0.35 : 0.6)], t.ink, 1.4);
          if (d % 10 === 0)
            p.text(
              String((((d % 360) + 360) % 360) / 10),
              x,
              hy + u * 1.35,
              u * (d % 30 ? 0.85 : 1.1),
              t.ink,
            );
        }
      },
    );
    p.line([cx, hy - u * 0.55, cx, hy + u * 0.55], t.symbolEdge, u * 0.18);
  } else {
    const radius = aw * 0.62,
      hy = Math.max(y0 + ah + u * 1.6, h * 0.86) + radius;
    c.save();
    c.beginPath();
    c.rect(0, y0 + ah + u * 0.6, w, h);
    c.clip();
    c.beginPath();
    c.arc(cx, hy, radius, 0, TAU);
    c.fillStyle = t.tape;
    c.fill();
    rose(p, r, cx, hy, radius, u * 0.95, { from: -80, to: 80, letters: false });
    p.shape(
      [cx, hy - radius, cx - u * 0.5, hy - radius - u * 0.85, cx + u * 0.5, hy - radius - u * 0.85],
      t.ink,
    );
    c.restore();
    p.text(`${pad(r.heading % 360, 3)}H`, w * 0.03, h - u * 1.1, u * 0.95, t.track, 'left');
    p.text('MAG', w * 0.9, h - u * 1.1, u * 0.9, t.good, 'right');
  }
}

/** A live map, or a dark field where the host has none: no route is flown, so none is drawn. */
function mapField(p: Pen, page: DisplayPage, x: number, y: number, w: number, h: number): void {
  if (page.map?.painted) p.c.drawImage(page.map.image, x, y, w, h);
  else p.box(x, y, w, h, p.t.background);
}

/** Navigation display: a compass arc over the map, with speeds and the tuned stations. */
function navigation(p: Pen, page: DisplayPage, w: number, h: number): void {
  const { t, c } = p;
  const { reading: r, spec } = page;
  const airbus = spec.style === 'airbus',
    u = Math.min(w / 25, h / 25);
  const cx = w / 2,
    cy = h * 0.7,
    radius = Math.min(h * 0.55, w * 0.62);
  mapField(p, page, 0, 0, w, h);
  if (page.map?.painted) {
    // Hold the map back so the symbols read over it.
    p.box(0, 0, w, h, 'rgba(2,5,8,0.28)');
  }
  c.setLineDash([u * 0.5, u * 0.5]);
  p.arc(cx, cy, radius * 0.5, -65 * DEG, 65 * DEG, t.dim, 1.2);
  c.setLineDash([]);
  rose(p, r, cx, cy, radius, u, { from: -62, to: 62, inward: false, letters: !airbus });
  p.line(
    [cx, cy - radius - u * 0.8, cx, cy - radius + u * 0.9],
    airbus ? '#ffe14a' : t.ink,
    u * 0.2,
  );
  p.line([cx, cy - u * 1.1, cx, cy - radius + u], airbus ? t.good : t.ink, 1.2, [u * 0.4, u * 0.4]);
  if (airbus) planeShape(p, cx, cy, u * 1.2, '#ffe14a', 2.4);
  else
    p.shape(
      [cx, cy - u * 1.1, cx - u * 0.62, cy + u * 0.8, cx + u * 0.62, cy + u * 0.8],
      'rgba(0,0,0,0)',
      t.ink,
      1.8,
    );
  p.text(
    String(airbus ? 20 : 10),
    cx + radius * 0.5 + u * 0.4,
    cy - u * 0.8,
    u * 0.9,
    airbus ? t.select : t.ink,
  );
  p.box(0, 0, w * 0.3, u * 2.7, 'rgba(3,5,7,0.7)');
  p.text(`GS ${Math.round(r.groundSpeed)}`, u * 0.6, u * 0.95, u * 1.02, t.ink, 'left');
  p.text(
    `TAS ${Math.round(r.trueAirspeed)}`,
    u * 0.6,
    u * 2.05,
    u * 1.02,
    airbus ? t.good : t.ink,
    'left',
  );
  if (!airbus) {
    p.box(cx - u * 2.1, 0, u * 4.2, u * 2, '#030405');
    p.frame(cx - u * 2.1, -2, u * 4.2, u * 2, t.ink, 1.6);
    p.text(pad(r.heading % 360, 3), cx, u * 0.98, u * 1.4, t.ink, 'center', 600);
    p.text('HDG', cx - u * 3.4, u * 0.98, u * 0.95, t.good);
    p.text('MAG', cx + u * 3.4, u * 0.98, u * 0.95, t.good);
  }
  p.text('VOR 1', u * 0.6, h - u * 1.9, u * 0.95, t.good, 'left');
  p.text('113.90', u * 0.6, h - u * 0.85, u * 0.95, t.good, 'left');
  p.text('VOR 2', w - u * 0.6, h - u * 1.9, u * 0.95, t.good, 'right');
}

interface Gauge {
  label: string;
  /** 0..1 along the scale. */
  value: number;
  text: string;
  red?: number;
}
/** The gauges an engine page shows for one engine, by the kind of engine. */
function gaugesOf(kind: AircraftDisplayEngine, e: DisplayEngine): Gauge[] {
  const run = e.failed ? 0 : clamp(e.speed, 0, 1.1);
  const load = clamp(e.power, 0, 1.05) * (run > 0.05 ? 1 : 0);
  const hot = run < 0.05 ? 0.05 : 0.42 + 0.2 * run + 0.28 * load;
  if (kind === 'piston') {
    const rpm = run * 2700;
    return [
      { label: 'RPM', value: rpm / 3000, text: String(Math.round(rpm / 10) * 10), red: 0.9 },
      { label: 'MAN IN', value: (10 + 19 * load) / 35, text: (10 + 19 * load).toFixed(1) },
      { label: 'FFLOW GPH', value: load * 0.7, text: (load * 14 + run).toFixed(1) },
      {
        label: 'OIL PSI',
        value: run ? 0.45 + run * 0.15 : 0,
        text: String(Math.round(run ? 55 + run * 15 : 0)),
        red: 0.9,
      },
      {
        label: 'OIL °F',
        value: 0.3 + hot * 0.35,
        text: String(Math.round(90 + hot * 130)),
        red: 0.92,
      },
      { label: 'EGT °F', value: hot * 0.8, text: String(Math.round(700 + hot * 800)) },
    ];
  }
  if (kind === 'turboprop')
    return [
      { label: 'TRQ %', value: load / 1.2, text: String(Math.round(load * 100)), red: 0.86 },
      { label: 'ITT °C', value: hot * 0.85, text: String(Math.round(300 + hot * 480)), red: 0.9 },
      {
        label: 'NP %',
        value: run / 1.15,
        text: String(Math.round(run * 100)),
        red: 0.92,
      },
      {
        label: 'NG %',
        value: (0.55 + 0.42 * load) * (run > 0.05 ? 1 : 0) * 0.92,
        text: ((run > 0.05 ? 1 : 0) * (58 + 40 * load)).toFixed(1),
        red: 0.95,
      },
      { label: 'OIL PSI', value: run * 0.62, text: String(Math.round(run * 104)) },
      { label: 'OIL °C', value: 0.25 + hot * 0.4, text: String(Math.round(20 + hot * 70)) },
    ];
  if (kind === 'turboshaft')
    return [
      { label: 'TRQ %', value: load / 1.2, text: String(Math.round(load * 100)), red: 0.84 },
      { label: 'TOT °C', value: hot * 0.85, text: String(Math.round(300 + hot * 500)), red: 0.9 },
      {
        label: 'N1 %',
        value: (0.6 + 0.36 * load) * (run > 0.05 ? 1 : 0) * 0.92,
        text: ((run > 0.05 ? 1 : 0) * (62 + 36 * load)).toFixed(1),
        red: 0.95,
      },
      { label: 'NR %', value: run / 1.2, text: String(Math.round(run * 100)), red: 0.9 },
      { label: 'OIL PSI', value: run * 0.6, text: String(Math.round(run * 92)) },
      { label: 'OIL °C', value: 0.25 + hot * 0.4, text: String(Math.round(20 + hot * 70)) },
    ];
  const n1 = run < 0.02 ? 0 : clamp(run, 0, 1.04);
  return [
    {
      label: kind === 'fighter' ? 'RPM %' : 'N1',
      value: n1 / 1.12,
      text: (n1 * 100).toFixed(kind === 'fighter' ? 0 : 1),
      red: 0.93,
    },
    {
      label: kind === 'fighter' ? 'FTIT' : 'EGT',
      value: hot * 0.85,
      text: String(Math.round(220 + hot * 620)),
      red: 0.92,
    },
    {
      label: kind === 'fighter' ? 'NOZ %' : 'N2',
      value: kind === 'fighter' ? 0.2 + 0.8 * e.afterburner : (n1 ? 0.6 + n1 * 0.38 : 0) / 1.1,
      text:
        kind === 'fighter'
          ? String(Math.round(20 + 80 * e.afterburner))
          : (n1 ? 60 + n1 * 38 : 0).toFixed(1),
    },
    {
      label: 'FF',
      value: 0.1 + load * 0.75,
      text: String(Math.round((n1 ? 340 + load * 2100 : 0) / 20) * 20),
    },
    { label: 'OIL PSI', value: run * 0.55, text: String(Math.round(run * 48)) },
    { label: 'VIB', value: run * 0.2, text: (run * 0.4).toFixed(1) },
  ];
}
/** An arc gauge with a needle, a red limit and a boxed number. */
function arcGauge(
  p: Pen,
  g: Gauge,
  x: number,
  y: number,
  radius: number,
  style: AircraftDisplayStyle,
  label: boolean,
): void {
  const { t, c } = p;
  const a0 = -120 * DEG,
    a1 = 90 * DEG,
    red = a0 + (a1 - a0) * (g.red ?? 1);
  const at = a0 + (a1 - a0) * clamp(g.value, 0, 1.02);
  if (style === 'boeing') {
    c.beginPath();
    c.moveTo(x, y);
    c.arc(x, y, radius * 0.94, a0 - Math.PI / 2, at - Math.PI / 2);
    c.closePath();
    c.fillStyle = '#4a5056';
    c.fill();
  }
  p.arc(x, y, radius, a0, red, t.ink, Math.max(1.2, radius * 0.05));
  if (g.red !== undefined) p.arc(x, y, radius, red, a1, t.warn, Math.max(1.6, radius * 0.08));
  const s = Math.sin(at),
    k = -Math.cos(at);
  p.line(
    [x, y, x + s * radius * 0.98, y + k * radius * 0.98],
    style === 'airbus' ? t.good : t.ink,
    Math.max(1.6, radius * 0.07),
  );
  const size = radius * 0.42;
  p.box(x + radius * 0.05, y - size * 1.5, radius * 1.05, size * 1.35, '#05080a');
  p.frame(x + radius * 0.05, y - size * 1.5, radius * 1.05, size * 1.35, t.dim, 1);
  p.text(
    g.text,
    x + radius * 1.02,
    y - size * 0.8,
    size,
    style === 'airbus' ? t.good : t.ink,
    'right',
    600,
  );
  if (label) p.text(g.label, x + radius * 0.35, y + size * 0.9, size * 0.82, t.select);
}
function barGauge(p: Pen, g: Gauge, x: number, y: number, w: number, size: number): void {
  const { t } = p;
  // Label and figure share the line, so a long pair shrinks to fit.
  const fit = Math.min(1, w / (size * (g.label.length * 0.5 + g.text.length * 0.6 + 0.7)));
  p.text(g.label, x, y, size * 0.82 * fit, t.dim, 'left');
  p.text(g.text, x + w, y, size * fit, t.ink, 'right', 600);
  const by = y + size * 0.95;
  p.line([x, by, x + w, by], t.dim, size * 0.12);
  p.line([x + w * 0.2, by, x + w * (g.red ?? 0.9), by], t.good, size * 0.22);
  if (g.red !== undefined) p.line([x + w * g.red, by, x + w, by], t.warn, size * 0.22);
  const px = x + w * clamp(g.value, 0, 1);
  p.shape(
    [px, by + size * 0.05, px - size * 0.28, by - size * 0.5, px + size * 0.28, by - size * 0.5],
    t.ink,
  );
}

/** The engines a page shows: those with readings, repeated up to the number the screen states. */
export function shownEngines({ spec, reading }: DisplayPage): DisplayEngine[] {
  const { engines } = reading;
  return Array.from(
    { length: Math.max(engines.length, spec.engines ?? 0) },
    (_, i) => engines[i] ?? engines[0] ?? { speed: 0, power: 0, afterburner: 0, failed: false },
  );
}

/** The memo lines of an engine page, for the kind of aircraft its engine belongs to. */
export function engineMemos(reading: DisplayReading, kind: AircraftDisplayEngine): string[] {
  const { gear, flaps, onGround, engines } = reading,
    helicopter = kind === 'turboshaft',
    legs = gear > 0.99 ? 'GEAR DOWN' : gear < 0.01 ? 'GEAR UP' : 'GEAR TRANSIT';
  return [
    ...(kind === 'fighter' ? [] : [helicopter ? 'OAT +14C' : 'TAT +14C']),
    // Skids and fixed wheels always read down: a helicopter names its gear once it has moved.
    ...(helicopter && gear > 0.99 ? [] : [legs]),
    ...(helicopter ? [] : [`FLAPS ${Math.round(flaps * 40)}`]),
    ...(engines.some((e) => e.failed) ? ['ENG FAIL'] : []),
    ...(onGround ? ['PARK BRK'] : []),
    ...(kind === 'turbofan' || kind === 'turboprop' ? ['SEAT BELTS'] : []),
  ];
}

/** Engine and alerting page: arcs per engine, then fuel, flaps, gear and memos. */
function engine(p: Pen, page: DisplayPage, w: number, h: number): void {
  const { t } = p;
  const { reading: r, spec } = page;
  p.box(0, 0, w, h, t.background);
  const u = Math.min(w / 25, h / 25);
  const shown = shownEngines(page);
  const n = Math.max(1, shown.length);
  const kind = spec.engine ?? 'turbofan';
  const all = shown.map((e) => gaugesOf(kind, e));
  const first = all[0] ?? [];
  const colours: Record<string, string> = {
    'ENG FAIL': t.warn,
    'GEAR TRANSIT': t.caution,
    'FLAPS 0': t.ink,
    'TAT +14C': t.ink,
    'OAT +14C': t.ink,
  };
  const memo = engineMemos(r, kind).map((line): [string, string] => [
    line,
    colours[line] ?? t.good,
  ]);
  const fuel = `${(r.fuel * 100).toFixed(0)} %`;
  if (n > 2) {
    // Four across, each quantity's name between the inboard pair, memos along the foot.
    const lane = (w * 0.96) / n,
      radius = Math.min(lane * 0.4, h * 0.11),
      column = (i: number): number =>
        w * 0.02 + lane * (i + 0.5) + (i < n / 2 ? -1 : 1) * lane * 0.16,
      line = Math.min(u * 1.7, (h * 0.24) / Math.max(1, first.length - 2));
    first.forEach((row, k) => {
      const dial = k < 2,
        y = dial
          ? h * 0.05 + radius * (1.2 + k * 2.35)
          : h * 0.05 + radius * 4.9 + (k - 1.4) * line;
      all.forEach((gauges, i) => {
        const g = gauges[k];
        if (!g) return;
        if (dial) arcGauge(p, g, column(i) - radius * 0.2, y, radius, spec.style, false);
        else p.text(g.text, column(i), y, u * 1.02, spec.style === 'airbus' ? t.good : t.ink);
      });
      p.text(row.label, w / 2, dial ? y - radius * 0.2 : y, u * 0.86, t.select);
    });
    p.line([w * 0.03, h * 0.83, w * 0.97, h * 0.83], t.dim, 1);
    memo.slice(0, 4).forEach(([text, colour], i) => {
      p.text(
        text,
        w * (0.03 + (i % 2) * 0.32),
        h * (0.88 + Math.floor(i / 2) * 0.07),
        u * 0.95,
        colour,
        'left',
      );
    });
    p.text('FUEL QTY', w * 0.97, h * 0.88, u * 0.86, t.select, 'right');
    p.text(fuel, w * 0.97, h * 0.95, u * 1.1, t.ink, 'right', 600);
    return;
  }
  const dials = 2,
    lane = (w * 0.68) / n,
    radius = Math.min(lane * 0.36, (h * 0.62) / (dials * 2.6));
  for (let k = 0; k < dials; k++) {
    const y = h * 0.05 + radius * 1.25 + k * radius * 2.35;
    all.forEach((gauges, i) => {
      const g = gauges[k];
      if (g) arcGauge(p, g, w * 0.02 + lane * (i + 0.42), y, radius, spec.style, false);
    });
    p.text(
      first[k]?.label ?? '',
      w * 0.02 + (lane * n) / 2 + (n === 1 ? radius * 1.6 : 0),
      y + radius * 0.72,
      u * 1.05,
      t.select,
    );
  }
  const rows = first.slice(dials);
  const y0 = h * 0.05 + dials * radius * 2.35 + u * 1.2;
  rows.forEach((row, k) => {
    const y = y0 + k * Math.min(u * 1.75, (h - y0) / (rows.length + 0.2));
    all.forEach((gauges, i) => {
      p.text(
        gauges[k + dials]?.text ?? '',
        w * 0.02 + lane * (i + 0.68),
        y,
        u * 1.12,
        spec.style === 'airbus' ? t.good : t.ink,
        'right',
        600,
      );
    });
    if (n !== 2) p.text(row.label, w * 0.7, y, u * 0.95, t.select, 'left');
    else p.text(row.label, w * 0.02 + lane, y, u * 0.92, t.select);
  });
  const x = w * 0.73;
  p.line([x - u * 0.7, h * 0.04, x - u * 0.7, n === 2 ? h * 0.96 : h * 0.5], t.dim, 1);
  memo.forEach(([line, colour], i) => {
    p.text(line, x, h * 0.07 + i * u * 1.6, u * 1.0, colour, 'left');
  });
  if (n === 2) {
    p.text('FUEL QTY', x, h * 0.72, u * 0.95, t.select, 'left');
    p.text(fuel, x, h * 0.79, u * 1.3, t.ink, 'left', 600);
    p.text('TOTAL', x, h * 0.86, u * 0.85, t.dim, 'left');
  }
}

/** Systems synoptic: the aircraft from above with tanks, engines, doors and hydraulics. */
function systems(p: Pen, page: DisplayPage, w: number, h: number): void {
  const { t, c } = p;
  const { reading: r, spec } = page;
  p.box(0, 0, w, h, t.background);
  const u = Math.min(w / 25, h / 25);
  p.text(
    spec.title ?? 'FUEL',
    w / 2,
    u * 1.1,
    u * 1.3,
    spec.style === 'airbus' ? t.ink : t.select,
    'center',
    600,
  );
  p.line([w * 0.36, u * 1.9, w * 0.64, u * 1.9], t.dim, 1);
  const cx = w / 2,
    cy = h * 0.46,
    s = Math.min(w, h) * 0.36;
  c.strokeStyle = t.dim;
  c.lineWidth = 1.4;
  c.beginPath();
  for (const m of [1, -1]) {
    c.moveTo(cx, cy - s);
    c.quadraticCurveTo(cx + m * s * 0.13, cy - s * 0.85, cx + m * s * 0.13, cy - s * 0.35);
    c.lineTo(cx + m * s * 1.2, cy + s * 0.3);
    c.lineTo(cx + m * s * 1.2, cy + s * 0.45);
    c.lineTo(cx + m * s * 0.13, cy + s * 0.22);
    c.lineTo(cx + m * s * 0.09, cy + s * 0.8);
    c.lineTo(cx + m * s * 0.42, cy + s);
    c.lineTo(cx, cy + s * 0.96);
  }
  c.stroke();
  const { fuel } = r;
  // The centre tank holds four tenths of the load and burns first; the wings share the rest.
  const wing = { full: 0.3, holds: Math.min(0.3, fuel / 2) };
  const centre = { full: 0.4, holds: Math.max(0, fuel - 0.6) };
  for (const [x, tank] of [
    [cx - s * 0.62, wing],
    [cx, centre],
    [cx + s * 0.62, wing],
  ] as const) {
    const level = tank.holds / tank.full;
    p.frame(x - u * 1.7, cy - u * 0.4, u * 3.4, u * 2.1, t.good, 1.4);
    p.box(
      x - u * 1.6,
      cy - u * 0.3 + u * 1.9 * (1 - level),
      u * 3.2,
      u * 1.9 * level,
      'rgba(53,212,90,0.32)',
    );
    p.text(
      String(Math.round(tank.holds * r.fuelCapacity)),
      x,
      cy + u * 0.68,
      u * 1.0,
      t.good,
      'center',
      600,
    );
  }
  const n = Math.max(1, r.engines.length);
  r.engines.forEach((e, i) => {
    const x = cx + (n === 1 ? 0 : (i / (n - 1) - 0.5) * s * 1.5);
    p.frame(
      x - u * 0.9,
      h * 0.8,
      u * 1.8,
      u * 1.8,
      e.speed > 0.1 && !e.failed ? t.good : t.caution,
      1.6,
    );
    p.text(String(i + 1), x, h * 0.8 + u * 0.92, u * 1.05, t.ink);
    p.line([x, h * 0.8, x, cy + u * 1.7], e.speed > 0.1 ? t.good : t.dim, 1.4);
  });
  p.line([w * 0.04, h * 0.92, w * 0.96, h * 0.92], t.dim, 1);
  p.text('TAT +14 °C', w * 0.05, h * 0.962, u * 0.95, t.good, 'left');
  p.text(
    `${pad((r.time / 3600) % 24, 2)} H ${pad((r.time / 60) % 60, 2)}`,
    w * 0.5,
    h * 0.962,
    u * 0.95,
    t.good,
  );
  p.text(`FOB ${Math.round(fuel * 100)} %`, w * 0.95, h * 0.962, u * 0.95, t.good, 'right');
}

/** A light aircraft's or business jet's multifunction display: engine strip beside a map. */
function multifunction(p: Pen, page: DisplayPage, w: number, h: number): void {
  const { t, c } = p;
  const { reading: r, spec } = page;
  const garmin = spec.style === 'garmin',
    top = h * 0.085,
    foot = garmin ? h * 0.05 : h * 0.02,
    u = Math.min(w / 34, h / 25);
  p.box(0, 0, w, h, t.background);
  const area = displayMapArea(spec);
  const strip = area.x * w;
  const mw = w - strip,
    mh = h - top - foot;
  mapField(p, page, strip, top, mw, mh);
  // The range ring and compass the map carries over any host's picture.
  const cx = strip + mw / 2,
    cy = top + mh * 0.7;
  p.clip(
    () => c.rect(strip, top, mw, mh),
    () => {
      if (!page.map?.painted) {
        p.arc(cx, cy, mh * 0.42, 0, TAU, t.dim, 1);
        rose(p, r, cx, cy, mh * 0.42, u * 0.9);
        p.shape(
          [
            cx,
            cy - u * 1.1,
            cx - u * 0.8,
            cy + u * 0.8,
            cx,
            cy + u * 0.35,
            cx + u * 0.8,
            cy + u * 0.8,
          ],
          t.ink,
        );
      }
    },
  );
  p.box(0, 0, w, top, '#0a0e11');
  const s = u * 0.92;
  if (garmin) {
    p.text('NAV1  110.50', w * 0.01, top * 0.3, s, t.good, 'left');
    p.text('NAV2  108.00', w * 0.01, top * 0.72, s, t.ink, 'left');
    p.text('124.850  COM1', w * 0.99, top * 0.3, s, t.good, 'right');
    p.text('118.300  COM2', w * 0.99, top * 0.72, s, t.ink, 'right');
  }
  p.text(
    `GS ${Math.round(r.groundSpeed)}KT  HDG ${pad(r.heading % 360, 3)}°  TAS ${Math.round(r.trueAirspeed)}KT`,
    w * 0.5,
    top * 0.3,
    s,
    t.track,
  );
  p.text(spec.title ?? 'MAP - NAVIGATION MAP', w * 0.5, top * 0.72, s, t.select);
  if (garmin) {
    p.box(0, h - foot, w, foot, '#0a0e11');
    ['ENGINE', '', 'MAP', '', 'DCLTR', '', 'SHW CHRT', '', 'CHKLIST'].forEach((key, i) => {
      if (key) p.text(key, w * (0.06 + i * 0.11), h - foot / 2, u * 0.74, t.ink);
    });
  }
  p.box(0, top, strip, h - top - foot, '#070b0e');
  p.line([strip, top, strip, h - foot], t.dim, 1.4);
  const engines = shownEngines(page);
  if (!engines.length) engines.push({ speed: 0, power: 0, afterburner: 0, failed: false });
  const lists = engines.slice(0, 2).map((e) => gaugesOf(spec.engine ?? 'piston', e));
  const fuel: Gauge = {
    label: 'FUEL',
    value: r.fuel,
    text: `${Math.round(r.fuel * 100)}%`,
  };
  const [left, right] = lists;
  if (left && right) {
    // Two engines share each line: left figure, name, right figure.
    const radius = Math.min(strip * 0.2, mh * 0.095),
      size = Math.min(u * 0.92, strip * 0.105);
    for (let k = 0; k < 2; k++) {
      const y = top + radius * (1.35 + k * 2.6);
      [left, right].forEach((gauges, i) => {
        const g = gauges[k];
        if (g) arcGauge(p, g, strip * (0.24 + i * 0.49), y, radius, spec.style, false);
      });
      p.text(left[k]?.label ?? '', strip / 2, y + radius * 0.85, size, t.select);
    }
    const y0 = top + radius * 5.9,
      step = Math.min(u * 2.3, (h - foot - y0 - u * 1.6) / Math.max(1, left.length - 1));
    [...left.slice(2), fuel].forEach((g, k) => {
      const y = y0 + k * step,
        other = right[k + 2];
      p.text(g.label, strip / 2, y, size * 0.86, t.dim);
      p.text(g.text, strip * 0.06, y + size * 1.1, size, t.ink, 'left', 600);
      p.text(other?.text ?? g.text, strip * 0.94, y + size * 1.1, size, t.ink, 'right', 600);
    });
    return;
  }
  if (left) {
    const gauges = left,
      x = strip * 0.1,
      gw = strip * 0.8,
      radius = Math.min(gw * 0.42, mh * 0.095);
    const g0 = gauges[0],
      g1 = gauges[1];
    if (g0) arcGauge(p, g0, x + gw * 0.42, top + radius * 1.35, radius, spec.style, true);
    if (g1) arcGauge(p, g1, x + gw * 0.42, top + radius * 3.7, radius, spec.style, true);
    const y0 = top + radius * 5.2,
      step = Math.min(u * 2.7, (h - foot - y0 - u * 1.4) / Math.max(1, gauges.length - 1));
    gauges.slice(2).forEach((g, k) => {
      barGauge(p, g, x, y0 + k * step, gw, Math.min(u * 1.0, gw * 0.17));
    });
    barGauge(p, fuel, x, y0 + (gauges.length - 2) * step, gw, Math.min(u * 1.0, gw * 0.17));
  }
}

/** A small standby instrument: attitude with speed and height beside it. */
function standby(p: Pen, r: DisplayReading, w: number, h: number): void {
  const { t, c } = p;
  const u = Math.min(w, h) / 13;
  p.clip(
    () => c.rect(0, 0, w, h),
    () => horizon(p, r, w * 0.5, h * 0.48, Math.hypot(w, h), h * 0.02, u * 1.1, w * 0.2),
  );
  bankScale(p, r, w * 0.5, h * 0.48, h * 0.34, u * 0.9, false);
  aircraftSymbol(p, w * 0.5, h * 0.48, u * 0.62, false);
  tape(p, 0, 0, w * 0.22, h, r.airspeed, {
    span: 40,
    minor: 10,
    major: 20,
    least: 0,
    ticks: 'right',
    label: String(Math.round(r.airspeed)),
    size: u * 1.05,
  });
  tape(p, w * 0.72, 0, w * 0.28, h, r.altitude, {
    span: 420,
    minor: 100,
    major: 200,
    ticks: 'left',
    label: String(Math.round(r.altitude / 20) * 20),
    size: u * 1.0,
  });
  p.text('1013', w * 0.5, h * 0.94, u, t.select);
}

/** Lines of text as a keypad unit or radio prints them; `lines` or an empty route page. */
function textPage(p: Pen, page: DisplayPage, w: number, h: number): void {
  const { t } = p;
  p.box(0, 0, w, h, t.background);
  const lines = page.spec.lines ?? [
    'RTE 1       1/2',
    'ORIGIN   DEST',
    '----     ----',
    'VIA        TO',
    '-----   -----',
    '--------------',
    '<INDEX  EXEC>',
  ];
  const size = Math.min(
    (h / (lines.length + 0.4)) * 0.66,
    w / (Math.max(...lines.map((l) => l.length)) * 0.64),
  );
  lines.forEach((line, i) => {
    p.c.font = `500 ${size.toFixed(1)}px ${FONT}`;
    p.c.textAlign = 'left';
    p.c.textBaseline = 'middle';
    p.c.fillStyle = i === 0 ? t.ink : i % 2 ? t.good : t.select;
    p.c.fillText(line, w * 0.04, (h * (i + 0.7)) / (lines.length + 0.4));
  });
}

/** Fighter formats: a horizontal situation picture, a radar field, an aircraft status page. */
function tactical(p: Pen, page: DisplayPage, w: number, h: number): void {
  const { t, c } = p;
  const { reading: r, spec } = page;
  const u = Math.min(w, h) / 22,
    ink = spec.style === 'mono' ? t.ink : t.good;
  p.box(0, 0, w, h, t.background);
  const keys = (labels: readonly string[], y: number): void => {
    labels.forEach((label, i) => {
      if (label) p.text(label, w * ((i + 0.75) / (labels.length + 0.5)), y, u * 0.9, t.ink);
    });
  };
  if (spec.page === 'hsd') {
    const cx = w / 2,
      cy = h * 0.7;
    if (page.map?.painted) {
      c.drawImage(page.map.image, 0, 0, w, h);
      p.box(0, 0, w, h, 'rgba(2,8,8,0.35)');
    }
    for (const share of [0.28, 0.56])
      p.arc(cx, cy, h * share, 0, TAU, share > 0.5 ? ink : t.dim, 1.4);
    rose(p, r, cx, cy, h * 0.56, u * 0.9, { from: -75, to: 75, letters: true });
    planeShape(p, cx, cy, u * 1.1, spec.style === 'mono' ? t.ink : t.select, 2);
    if (!page.map?.painted)
      p.at(cx, cy, -r.heading * DEG, () => {
        p.line([0, 0, h * 0.2, -h * 0.3, h * 0.05, -h * 0.62], ink, 1.6);
        for (const [x, y] of [
          [h * 0.2, -h * 0.3],
          [h * 0.05, -h * 0.62],
        ] as const)
          p.arc(x, y, u * 0.5, 0, TAU, ink, 1.6);
      });
    keys(['DEP', 'DCPL', 'NORM', 'SEP1', 'CNTL'], u * 0.9);
    p.text('15', cx + h * 0.29, cy - u * 0.6, u * 0.95, ink);
    p.text('30', cx + h * 0.5, cy - h * 0.29, u * 0.95, ink);
  } else if (spec.page === 'radar') {
    const x = w * 0.12,
      y = h * 0.12,
      s = Math.min(w * 0.78, h * 0.76);
    p.frame(x, y, s, s, t.dim, 1.2);
    for (const k of [0.25, 0.5, 0.75]) {
      p.line([x + s * k, y, x + s * k, y + s], t.dim, 0.8, [u * 0.3, u * 0.5]);
      p.line([x, y + s * k, x + s, y + s * k], t.dim, 0.8, [u * 0.3, u * 0.5]);
    }
    p.at(x + s / 2, y + s / 2, -r.roll, () => {
      const drop = clamp((r.pitch / DEG) * s * 0.012, -s * 0.4, s * 0.4);
      p.line([-s * 0.32, drop, -s * 0.08, drop], ink, 1.8);
      p.line([s * 0.08, drop, s * 0.32, drop], ink, 1.8);
    });
    const sweep = Math.abs(((r.time * 0.7) % 2) - 1);
    p.line([x + s * sweep, y + s, x + s * sweep, y + s * 0.94], ink, 2);
    keys(['CRM', 'RWS', 'NORM', 'OVRD', 'CNTL'], u * 0.9);
    p.text(`${Math.round(r.airspeed)}`, x, y - u * 0.7, u, ink, 'left');
    p.text(String(Math.round(r.altitude / 100) * 100), x + s, y - u * 0.7, u, ink, 'right');
    p.text('40', x + s + u * 1.1, y + u, u, ink);
    p.text(`${r.loadFactor.toFixed(1)}G`, x, y + s + u * 0.9, u, ink, 'left');
    p.text(`M ${r.mach.toFixed(2)}`, x + s, y + s + u * 0.9, u, ink, 'right');
  } else {
    // Status: the airframe from above, fuel and engine readings.
    const cx = w / 2,
      cy = h * 0.5,
      s = h * 0.36;
    c.strokeStyle = ink;
    c.lineWidth = 1.6;
    c.beginPath();
    for (const m of [1, -1]) {
      c.moveTo(cx, cy - s);
      c.lineTo(cx + m * s * 0.1, cy - s * 0.5);
      c.lineTo(cx + m * s * 0.2, cy - s * 0.12);
      c.lineTo(cx + m * s * 0.78, cy + s * 0.36);
      c.lineTo(cx + m * s * 0.78, cy + s * 0.5);
      c.lineTo(cx + m * s * 0.2, cy + s * 0.5);
      c.lineTo(cx + m * s * 0.46, cy + s * 0.86);
      c.lineTo(cx + m * s * 0.46, cy + s * 0.96);
      c.lineTo(cx, cy + s * 0.84);
    }
    c.stroke();
    p.text(spec.title ?? 'STATUS', w / 2, u, u * 1.1, t.ink);
    const e = r.engines[0];
    const rows: [string, string][] = [
      ['RPM', `${Math.round((e?.speed ?? 0) * 100)}`],
      ['FUEL', `${Math.round(r.fuel * 100)}%`],
      ['AOA', (r.angleOfAttack / DEG).toFixed(1)],
      ['G', r.loadFactor.toFixed(1)],
    ];
    rows.forEach(([label, value], i) => {
      p.text(label, w * 0.05, h * 0.2 + i * u * 2.6, u * 0.9, t.dim, 'left');
      p.text(value, w * 0.05, h * 0.2 + i * u * 2.6 + u * 1.15, u * 1.15, ink, 'left', 600);
    });
    for (const [i, line] of [
      r.gear > 0.99 ? 'GEAR DN' : r.gear < 0.01 ? 'GEAR UP' : 'GEAR --',
      r.flaps > 0.05 ? 'FLAP HALF' : 'FLAP AUTO',
      'CANOPY',
    ].entries())
      p.text(line, w * 0.95, h * 0.2 + i * u * 1.7, u * 0.92, ink, 'right');
  }
}

/** A fighter's attitude format: full-screen ball with digital speed, height and heading. */
function tacticalAttitude(p: Pen, r: DisplayReading, w: number, h: number): void {
  const { t, c } = p;
  const u = Math.min(w, h) / 20,
    cx = w / 2,
    cy = h * 0.52,
    radius = Math.min(w, h) * 0.36;
  p.box(0, 0, w, h, t.background);
  p.clip(
    () => c.arc(cx, cy, radius, 0, TAU),
    () => horizon(p, r, cx, cy, radius * 1.6, radius * 0.026, u * 0.95, radius * 0.6),
  );
  p.arc(cx, cy, radius, 0, TAU, t.ink, 1.5);
  bankScale(p, r, cx, cy, radius * 1.02, u * 0.8, true);
  aircraftSymbol(p, cx, cy, u * 0.72, false);
  const field = (x: number, value: string, label?: string): void => {
    p.box(x - u * 2.1, h * 0.05, u * 4.2, u * 1.9, t.background);
    p.frame(x - u * 2.1, h * 0.05, u * 4.2, u * 1.9, t.ink, 1.4);
    p.text(value, x, h * 0.05 + u, u * 1.25, t.ink, 'center', 600);
    if (label) p.text(label, x, h * 0.05 + u * 2.6, u * 0.8, t.dim);
  };
  field(w * 0.16, String(Math.round(r.airspeed)), 'KCAS');
  field(w * 0.5, pad(r.heading % 360, 3));
  field(w * 0.84, String(Math.round(r.altitude / 10) * 10), 'FT');
  p.text(`M ${r.mach.toFixed(2)}`, w * 0.05, h * 0.94, u, t.ink, 'left');
  p.text(
    `${r.verticalSpeed < 0 ? '-' : '+'}${pad(Math.abs(r.verticalSpeed) / 10, 2)}0`,
    w * 0.95,
    h * 0.94,
    u,
    t.ink,
    'right',
  );
}

/** The part of a page a host's live map fills, in shares of the page; zero-sized for none. */
export function displayMapArea(spec: AircraftDisplaySpec): {
  x: number;
  y: number;
  w: number;
  h: number;
} {
  if (spec.page === 'mfd') {
    const x = spec.style === 'garmin' ? 0.2 : 0.24,
      foot = spec.style === 'garmin' ? 0.05 : 0.02;
    return { x, y: 0.085, w: 1 - x, h: 1 - 0.085 - foot };
  }
  if (spec.page === 'nd' || spec.page === 'hsd') return { x: 0, y: 0, w: 1, h: 1 };
  return { x: 0, y: 0, w: 0, h: 0 };
}

/** Paint `page` over (0, 0, w, h) of `c`. */
export function paintDisplayPage(c: DisplayContext, page: DisplayPage, w: number, h: number): void {
  const { spec, reading } = page;
  const p = new Pen(c, THEMES[spec.style]);
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'butt';
  p.box(0, 0, w, h, p.t.background);
  switch (spec.page) {
    case 'pfd':
      if (spec.style === 'fighter' || spec.style === 'mono') tacticalAttitude(p, reading, w, h);
      else if (spec.style === 'airbus' || spec.style === 'boeing' || spec.style === 'efis')
        framedPfd(p, reading, w, h, spec.style);
      else openPfd(p, reading, w, h, spec.style);
      break;
    case 'nd':
      navigation(p, page, w, h);
      break;
    case 'mfd':
      multifunction(p, page, w, h);
      break;
    case 'engine':
      engine(p, page, w, h);
      break;
    case 'systems':
      systems(p, page, w, h);
      break;
    case 'standby':
      standby(p, reading, w, h);
      break;
    case 'text':
      textPage(p, page, w, h);
      break;
    default:
      tactical(p, page, w, h);
  }
  c.restore();
}

/** One scale of the primary display on its own, for a view beside the chase camera. */
export function paintDisplayTape(
  c: DisplayContext,
  style: AircraftDisplayStyle,
  kind: 'speed' | 'altitude',
  reading: DisplayReading,
  size: number,
): void {
  const p = new Pen(c, THEMES[style]);
  p.box(0, 0, size, size, '#101719');
  const u = size / 9;
  const speed = kind === 'speed';
  tape(
    p,
    size * 0.22,
    size * 0.06,
    size * 0.56,
    size * 0.88,
    speed ? reading.airspeed : reading.altitude,
    {
      span: speed ? 32 : 320,
      minor: speed ? 5 : 20,
      major: speed ? 10 : 100,
      ...(speed ? { least: 0 } : {}),
      ticks: speed ? 'right' : 'left',
      label: String(speed ? Math.round(reading.airspeed) : Math.round(reading.altitude / 10) * 10),
      size: u,
    },
  );
}
