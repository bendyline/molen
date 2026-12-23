/** Screens of a glass cockpit: the glass and bezel here, the picture painted live by the client.
 *
 * `glassScreen` builds one screen facing local -Z in whatever frame it is given (a tilted panel,
 * a pedestal) and tags its node with what it shows. `declareDisplays` runs once the cockpit is
 * complete: it turns the tags into `spec.visual.displays` in the model's frame, which
 * molen-client's `aircraft-displays.ts` paints while someone is in the seat. From farther away,
 * and in hosts without a 2D canvas, the glass shows the still blocks of colour built here, so a
 * parked aircraft's panel is not dead black.
 *
 * Pages: 'pfd', 'nd', 'mfd' (engine strip beside a map), 'engine', 'systems', 'standby', 'text'
 * (keypad units and radios; `lines`), and a fighter's 'hsd', 'radar' and 'status'. Styles:
 * 'garmin', 'airbus', 'boeing', 'epic' (Honeywell), 'collins', 'efis' (1990s framed displays),
 * 'fighter' (colour) and 'mono' (green).
 *
 * Do not print anything in front of a screen: the live picture stands 1.2 mm off the glass.
 * `engines` states how many an engine page shows when the flight model joins them in one (a twin
 * helicopter). `size` is the lit area; the bezel goes outside it. The first page with a map area ('mfd', 'nd',
 * 'hsd') carries the Earth view's live moving map, so declare the pilot's own first.
 */
import { swatchedParts } from './gauge-atlas.mjs';
import { group, T } from './mesh-kit.mjs';

const block = (x, y, w, h, z, depth = 0) =>
  depth
    ? new T.BoxGeometry(w, h, depth).translate(x, y, z)
    : new T.PlaneGeometry(w, h).rotateY(Math.PI).translate(x, y, z);

/** Non-overlapping blocks of colour that stand for each page, as [x, y, w, h, colour] shares. */
function still(page, style) {
  const mono = style === 'mono',
    dark = mono ? '#06140b' : '#0a1116',
    ink = mono ? '#2c9a54' : '#4f8f9a';
  if (page === 'pfd' || page === 'standby') {
    const sky = mono ? '#0a2a17' : '#2a76c6',
      ground = mono ? '#06140b' : '#775426',
      open = ['garmin', 'epic', 'collins'].includes(style),
      side = open ? 0.12 : 0.2,
      low = page === 'standby' ? 0 : open ? 0.12 : 0.24;
    const middle = 1 - 2 * side;
    return [
      // x runs to the pilot's right.
      [-0.5 + side / 2, 0, side, 1, '#20272c'],
      [0.5 - side / 2, 0, side, 1, '#20272c'],
      [0, 0.25 + low / 4, middle, 0.5 - low / 2, sky],
      [0, -0.25 + low * 0.25, middle, 0.5 - low / 2, ground],
      ...(low ? [[0, -0.5 + low / 4, middle, low / 2, dark]] : []),
    ];
  }
  if (page === 'mfd')
    return [
      [-0.4, 0, 0.2, 1, dark],
      [0.1, 0, 0.8, 1, '#1d3324'],
    ];
  if (page === 'text')
    return [
      [0, 0.45, 1, 0.1, dark],
      ...[0.35, 0.15, -0.05, -0.25].flatMap((y) => [
        [0, y - 0.1, 1, 0.1, dark],
        [-0.12, y, 0.6, 0.04, ink],
      ]),
    ];
  return [[0, 0, 1, 1, dark]];
}

/**
 * A screen of `size` [width, height] centred at `at` under `parent`, facing local -Z.
 * With `centre` [x, y] the lit area stands off `at` by that much, as in a radio's case, and
 * `rotation` turns the case about `at`.
 * `bezel` is false, or { width (one number, or [sides, top and bottom]; or `around` { left,
 * right, top, bottom }), depth, colour, keyColour, keys: { top, bottom, left, right }, buttons: [[x, y, w, h], ...], knobs:
 * [[x, y, radius], ...] }, with keys counted along each side, and buttons and knobs in metres
 * from the middle as the pilot sees them (x to the right).
 */
export function glassScreen(
  parent,
  name,
  {
    at,
    rotation = [0, 0, 0],
    centre = [0, 0],
    size,
    page,
    style,
    engine,
    engines,
    title,
    lines,
    bezel = {},
  },
) {
  const mount = centre.some(Boolean) ? group(parent, `${name}-mount`, at) : parent,
    frame = group(mount, name, mount === parent ? at : [-centre[0], centre[1], 0]);
  (mount === parent ? frame : mount).rotation.set(...rotation);
  const [w, h] = size,
    parts = [];
  if (page)
    for (const [x, y, bw, bh, colour] of still(page, style))
      parts.push([block(-x * w, y * h, bw * w, bh * h, 0), colour]);
  if (bezel) {
    const {
      width = 0.012,
      depth = 0.008,
      colour = '#1a1e21',
      keyColour = '#3a4146',
      keys = {},
      buttons = [],
      knobs = [],
    } = bezel;
    const [sideways, upright] = Array.isArray(width) ? width : [width, width],
      {
        left: wl = sideways,
        right: wr = sideways,
        top: wt = upright,
        bottom: wb = upright,
      } = bezel.around ?? {},
      wx = Math.min(wl, wr),
      wy = Math.min(wt, wb);
    // Four mitred sides with a chamfer down to the glass.
    const outer = [
        // +X is the pilot's left.
        [-w / 2 - wr, -h / 2 - wb],
        [w / 2 + wl, -h / 2 - wb],
        [w / 2 + wl, h / 2 + wt],
        [-w / 2 - wr, h / 2 + wt],
      ],
      chamfer = page ? Math.min(0.003, Math.min(wx, wy) * 0.4) : 0,
      lip = [
        [-w / 2 - chamfer, -h / 2 - chamfer],
        [w / 2 + chamfer, -h / 2 - chamfer],
        [w / 2 + chamfer, h / 2 + chamfer],
        [-w / 2 - chamfer, h / 2 + chamfer],
      ],
      inner = [
        [-w / 2, -h / 2],
        [w / 2, -h / 2],
        [w / 2, h / 2],
        [-w / 2, h / 2],
      ];
    const front = -depth * 0.55,
      rows = [
        [inner, -0.0002],
        [lip, front],
        [outer, front],
        [outer, depth * 0.45],
      ];
    const positions = [];
    for (let k = 0; k < rows.length - 1; k++)
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4,
          [a, az] = rows[k],
          [b, bz] = rows[k + 1];
        const p = [
          [...a[i], az],
          [...a[j], az],
          [...b[j], bz],
          [...b[i], bz],
        ];
        // Seen from -Z a counter-clockwise ring in x, y runs clockwise.
        for (const v of [p[0], p[1], p[2], p[0], p[2], p[3]]) positions.push(...v);
      }
    const rim = new T.BufferGeometry();
    rim.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    rim.computeVertexNormals();
    parts.push([rim, colour]);
    const key = Math.min(0.009, Math.min(wx, wy) * 0.62);
    const along = (count, long, place) => {
      for (let i = 0; i < count; i++) {
        const [x, y] = place(((i + 0.5) / count - 0.5) * long * 0.94);
        parts.push([block(x, y, key * 1.35, key, front - 0.0012, 0.0028), keyColour]);
      }
    };
    const midX = chamfer + (wx - chamfer) / 2,
      midY = chamfer + (wy - chamfer) / 2;
    along(keys.bottom ?? 0, w, (s) => [s, -h / 2 - midY]);
    along(keys.top ?? 0, w, (s) => [s, h / 2 + midY]);
    along(keys.left ?? 0, h, (s) => [w / 2 + midX, s]);
    along(keys.right ?? 0, h, (s) => [-w / 2 - midX, s]);
    for (const [x, y, bw, bh] of buttons)
      parts.push([block(-x, y, bw, bh, front - 0.0012, 0.0032), keyColour]);
    for (const [x, y, radius = 0.006] of knobs)
      parts.push(
        [
          new T.CylinderGeometry(radius * 0.86, radius, 0.012, 16)
            .rotateX(-Math.PI / 2)
            .translate(-x, y, front - 0.006),
          keyColour,
        ],
        [
          new T.CylinderGeometry(radius * 0.5, radius * 0.56, 0.007, 12)
            .rotateX(-Math.PI / 2)
            .translate(-x, y, front - 0.0145),
          '#535b61',
        ],
      );
  }
  for (const [geometry] of parts) {
    if (!geometry.getAttribute('uv'))
      geometry.setAttribute(
        'uv',
        new T.Float32BufferAttribute(geometry.getAttribute('position').count * 2, 2),
      );
  }
  frame.add(swatchedParts(parts));
  if (page)
    frame.userData.molenDisplay = {
      page,
      style,
      size: [w, h],
      ...(engine ? { engine } : {}),
      ...(engines && ['engine', 'mfd'].includes(page) ? { engines } : {}),
      ...(title ? { title } : {}),
      ...(lines ? { lines } : {}),
    };
  return frame;
}

const tidy = (v) => v.toArray().map((n) => Math.round(n * 1e5) / 1e5 || 0);
/** Collect the screens tagged under `model` into `spec.visual.displays`. */
export function declareDisplays(model, spec) {
  model.updateMatrixWorld(true);
  const inverse = model.matrixWorld.clone().invert(),
    found = [];
  model.traverse((node) => {
    const display = node.userData.molenDisplay;
    if (!display) return;
    delete node.userData.molenDisplay;
    const matrix = inverse.clone().multiply(node.matrixWorld);
    found.push({
      ...display,
      center: tidy(new T.Vector3().applyMatrix4(matrix)),
      normal: tidy(new T.Vector3(0, 0, -1).transformDirection(matrix)),
      up: tidy(new T.Vector3(0, 1, 0).transformDirection(matrix)),
    });
  });
  if (found.length) spec.visual.displays = found;
  return found;
}
