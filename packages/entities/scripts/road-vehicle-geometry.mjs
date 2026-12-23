/**
 * Reference-based road vehicles. Metres, +Z forward, +X driver side; no bitmap materials.
 * Geometry carries no manufacturer emblem, wordmark, model lettering or trademarked grille
 * signature: the badge positions hold plain chrome rings. See content/entities/NOTICE.md.
 */
import '../../worldgen/scripts/install-deterministic-math.mjs';
import * as T from 'three';
import { carSeat, rearBench, rearSeatsFor, seatArm, seatsFor } from './road/cabin.mjs';
import {
  between,
  bodyLines,
  carModule,
  fillPolygon,
  MIRROR_STYLES,
  mirrorHead,
  windowPanels,
} from './road/coachwork.mjs';
import { ellipse, fittings } from './road/fittings.mjs';
import { articulateRoadVehicle } from './road-articulation.mjs';
import { detailKit, rigidRuns } from './vehicle-detail.mjs';
import {
  addCabinLiner,
  addRoadDashboard,
  angleCabinStack,
  interiorProfile,
} from './vehicle-interiors.mjs';

/**
 * Fascia vocabulary the builder draws: recipe `grille`, `lamps`, `tail` and `intake`, and the
 * enumerated form keys. Anything else falls back to a default shape, so recipes are checked
 * against these lists (test/road-fascia.test.mjs). The six-slot `slots` grille is deliberately
 * not a seven-slot signature, `twin` is two generic ports, not a maker's kidney shape,
 * `three-port` is plain trapezoid ports (a centre one between two lower side ones), not a
 * maker's winged centre, and `tall` is a generic tall van grille between high-set lamps, with
 * no badge shape of its own. Lamp outlines and graphics (lampShape, lampDrl, tail styles) are
 * generic shapes evoking a type of lamp, never a maker's light signature traced from a car.
 */
export const ROAD_FASCIA_STYLES = {
  grille: [
    'pentagon',
    'triangle',
    'hex',
    'shield',
    'v',
    'trapezoid',
    'oval',
    'closed',
    'split',
    'vertical-slats',
    'slots',
    'slots5',
    'bars',
    'mesh',
    'band',
    'twin',
    'tall',
    'three-port',
  ],
  lamps: [
    'stadium',
    'quad-round',
    'round',
    'round-bar',
    'twin-line',
    'teardrop',
    'y-signature',
    'countryman',
    'oval-upright',
    'jewel-five',
    'c',
    'hammer',
    'boomerang',
    'vertical',
    'pixel-squares',
    'pixels',
    'triple',
    'split',
    'rect',
    'slim',
  ],
  tail: [
    'round',
    'wrap-l',
    'boomerang',
    'racetrack',
    'twin-line',
    'pixel-band',
    'black-panel',
    'band-l',
    'tri-bar',
    'claws',
    'bar',
    'high-l',
    'vertical',
    'c',
    'square',
    'horizontal',
    'round-wrap',
    'slashes',
  ],
  intake: ['none', 'trapezoid', 'wide', 'triple', 'sides', 'slots', 'fangs'],
  form: {
    grilleTrim: ['chrome', 'black', 'body', 'none', 'bright'],
    grilleFill: ['mesh', 'fine', 'bars', 'slats', 'grid', 'hex', 'studs', 'blocks', 'none'],
    grilleMesh: ['black', 'chrome', 'body'],
    intakeFill: ['mesh', 'fine', 'bars', 'slats', 'grid', 'hex', 'studs', 'blocks', 'none'],
    intakeMesh: ['black', 'chrome'],
    grillePanel: ['body', 'black', 'chrome'],
    grilleSlotTrim: ['chrome', 'none'],
    intakeTrim: ['chrome', 'black', 'none'],
    cornerVent: ['slot', 'pocket', 'notch', 'none'],
    cornerVentFill: ['mesh', 'bars', 'chrome-bars'],
    cornerVentTrim: ['chrome', 'black'],
    cornerVentFog: [true, false],
    cornerVentDrl: ['edge', 'half-diamond'],
    exhaust: ['pair', 'single', 'quad', 'centre', 'centre-quad', 'none'],
    exhaustShape: ['round', 'pipe', 'rect', 'trapezoid'],
    plateSize: ['us', 'eu'],
    plateRecess: ['body', 'black', 'none'],
    rearReflectors: ['bar', 'vertical', 'none'],
    spoiler: [true, false, 'wing'],
    bumperFinish: ['black', 'chrome', 'body', 'grey'],
    rockerFinish: ['black', 'grey', 'chrome', 'body'],
    rockerStrip: ['chrome', 'black', 'none'],
    rubStripFinish: ['black', 'grey', 'chrome', 'body'],
    hoodShut: ['clamshell', 'lamps', 'arc', 'none'],
    flareProfile: ['round', 'trapezoid'],
    doorHinges: ['black', 'body', 'none'],
    towHooks: ['red', 'black', 'chrome', 'none'],
    fenderVent: ['slot', 'louvre', 'gill', 'spear', 'slash', 'scuttle', 'panel', 'scoop', 'none'],
    fenderVentFinish: ['chrome', 'black', 'body'],
    sideIntakes: [
      true,
      false,
      'slot',
      'louvre',
      'gill',
      'spear',
      'slash',
      'scuttle',
      'panel',
      'scoop',
      'none',
    ],
    sideIntakeFinish: ['chrome', 'black', 'body'],
    grilleBar: ['chrome', 'body', 'black', 'light', 'red'],
    grilleBarShape: ['straight', 'wing', 'v', 'dip', 'frame', 'bracket'],
    fogLamps: ['duct', 'round', 'rect', 'bar', 'stack', 'none'],
    fogTrim: ['chrome', 'none'],
    skid: ['silver', 'black', 'none'],
    garnish: ['chrome', 'black', 'accent', 'none'],
    diffuser: ['black', 'silver'],
    hoodVents: [true, false, 'centre', 'cowl'],
    hoodVentStyle: ['slats', 'recess', 'panel', 'scoop'],
    sideSteps: ['board', 'tube', 'none'],
    sideStepFinish: ['black', 'chrome'],
    railStyle: ['flush', 'raised', 'feet'],
    mirrorFinish: ['body', 'black', 'chrome', 'roof'],
    mirrorShape: MIRROR_STYLES,
    mirrorFoot: ['sail', 'door'],
    handleFinish: ['body', 'black', 'chrome'],
    handleStyle: ['pull', 'flap', 'flush', 'touch'],
    cPillar: ['black', 'body', 'roof'],
    dPillar: ['black', 'body', 'roof'],
    spoilerFinish: ['body', 'black', 'roof'],
    beltTrim: ['chrome', 'black', 'none'],
    dloSabre: ['chrome', 'black', 'none'],
    fuelDoor: ['rect', 'round', 'none'],
    fuelDoorFinish: ['body', 'chrome', 'black'],
    fuelDoorSide: ['left', 'right'],
    stripes: [true, false, 'full'],
    sideStripePattern: ['solid', 'checker'],
    spareCover: ['body', 'silver', 'black', 'ring'],
    rollBar: ['black', 'chrome'],
    tread: ['road', 'at', 'mt'],
    wheelStyle: [
      'alloy',
      'split',
      'multi',
      'mesh',
      'dial',
      'aero',
      'propeller',
      'steel',
      'hubcap',
      'cover',
    ],
    wheelFinish: ['silver', 'dark', 'machined', 'chrome'],
    caliper: ['red', 'black', 'silver', 'none'],
    tridionShape: ['band', 'sweep'],
    ventWindow: [true, false, 'sail'],
    lampLens: ['dark', 'clear'],
    lampShape: ['quad', 'rect', 'wedge', 'boomerang', 'oval', 'rounded', 'teardrop'],
    lampMount: ['fascia', 'fender'],
    lampDrl: [
      'line',
      'c',
      'l',
      'chevron',
      'bars',
      'frame',
      'ring',
      'bracket',
      'slashes',
      'zigzag',
      'none',
    ],
    lampDropSide: ['inner', 'outer'],
    cornerLamp: ['round', 'marker', 'wrap', 'flare', 'none'],
    hoodFinish: ['body', 'black', 'roof'],
    lampLowTrim: ['chrome', 'c', 'none'],
    lampLowDrl: ['post', 'none'],
    tailHousing: ['red', 'smoked', 'clear'],
    tailGraphic: ['c', 'l', 'line', 'chevron', 'ring', 'none'],
    tailClearFinish: ['clear', 'smoked'],
    tailBezelFinish: ['black', 'chrome'],
    tailTrim: ['chrome', 'none'],
    tailCentre: ['body', 'none'],
    tailBandFinish: ['black', 'chrome', 'body'],
    paint: ['metallic', 'pearl', 'solid', 'matte'],
  },
};

/**
 * Car paint: a base coat under a clear lacquer, as on every production car since the 1990s. The
 * lacquer gives the sharp sky, sun and (for the car in hand) surroundings reflections, facet by
 * facet on the chunky body. A metallic base coat carries flake (part metal, a little rough under
 * the lacquer); solid colors are dielectric and pearl sits between; a matte or satin finish has
 * no gloss. `form.paint` picks one (default metallic). The color stays the recipe's, and hosts
 * may tint the material per instance.
 */
export const PAINT_FINISHES = {
  metallic: { metalness: 0.5, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.06 },
  pearl: { metalness: 0.25, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.05 },
  solid: { metalness: 0.05, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.06 },
  matte: { metalness: 0.15, roughness: 0.7, clearcoat: 0, clearcoatRoughness: 0 },
};

export function roadVehicleModel(recipe) {
  const root = new T.Group();
  root.name = recipe.id;
  const { length: L, width: W, height: H, wheelRadius: R, wheelbase: WB } = recipe;
  // The car's own module (road/cars/<slug>.mjs): its body lines replace the curves derived from
  // the recipe below wherever it gives them, `omit` leaves out standard parts it draws itself
  // and `dress` adds those. `coachwork: false` in a recipe builds the plain recipe shell.
  const car = recipe.coachwork === false ? undefined : carModule(recipe.id),
    lines = bodyLines(car?.lines, recipe),
    omit = new Set(car?.omit);
  const s = {
    ...recipe,
    ...(omit.has('grille') ? { grille: 'closed' } : {}),
    ...(omit.has('intake') ? { intake: 'none' } : {}),
  };
  const f = {
    ...s.form,
    ...(lines.hood ? { nose: lines.hood(L / 2) / H } : {}),
    ...(omit.has('intake') ? { fogLamps: 'none', cornerVent: 'none' } : {}),
  };
  const pickup = s.bodyStyle === 'pickup',
    rugged = s.bodyStyle === 'offroad',
    tall = s.bodyStyle === 'suv' || s.bodyStyle === 'crossover';
  const sedanLike = ['sedan', 'coupe', 'fastback', 'roadster'].includes(s.bodyStyle);
  const mat = (name, color, metalness = 0, roughness = 0.6) =>
    new T.MeshStandardMaterial({
      name,
      color,
      metalness,
      roughness,
      flatShading: true,
      side: T.DoubleSide,
    });
  const finish = PAINT_FINISHES[f.paint ?? 'metallic'];
  if (finish === undefined) throw new Error(`${s.id}: unknown paint finish ${f.paint}`);
  const lacquer = (name, color) =>
    new T.MeshPhysicalMaterial({ name, color, ...finish, flatShading: true, side: T.DoubleSide });
  const paint = lacquer('vehicle-paint-and-trim', s.color);
  const black = mat('rubber-and-trim', '#20272c', 0.03, 0.8);
  const rubber = mat('tire-rubber', '#24292b', 0, 0.95);
  const chrome = mat('satin-alloy', '#a4b0b6', 0.75, 0.3);
  // Bright trim (chrome bumpers, bars, garnish, steps) mirrors sky and ground like plating; it
  // is only exported where a recipe asks for chrome trim.
  const polished = mat('polished-chrome', '#dfe5e8', 0.9, 0.2);
  const light = mat('led-optics', '#e5f0ed', 0.15, 0.22);
  // The reversing lamps, named apart so a renderer lights them in reverse (molen-client's
  // vehicle-lamps.ts, REVERSE_OPTICS): unlit, a clear lens over a silver reflector, greyer than
  // the other white optics so the lit lamp's white stands out by day. It must differ from them
  // anyway: the asset import's dedup merges materials alike in everything but their names.
  const reversing = mat('reverse-optics', '#bcc4c6', 0.55, 0.18);
  // Brighter and more saturated than any red paint, and set in dark bezels, so lamps read on it.
  const red = mat('rear-optics', '#d4202b', 0.15, 0.25);
  const amber = mat('amber-optics', '#c18429', 0.1, 0.35);
  const seat = mat('upholstery', interiorProfile(s.id).trim, 0, 0.92);
  const screen = mat('display-glass', '#173038', 0.1, 0.28);
  const pixel = mat('display-graphics', '#b2c9cb', 0, 0.6);
  // Tinted from outside like real automotive glass, so the greenhouse reads as one dark,
  // reflective band with pillar mass rather than a clear box of seats (only a hint of the cabin
  // shows through). Panes are front-faced only, so the cabin and driver views look out through
  // them untinted.
  const glass = mat('clear-glazing', '#1f2b34', 0.45, 0.08);
  glass.transparent = true;
  glass.opacity = 0.9;
  glass.depthWrite = false;
  glass.side = T.FrontSide;
  const roofGlass = mat('panoramic-roof-glass', '#263b47', 0.25, 0.22);
  const shell = detailKit(root, 'body-shell');
  const details = detailKit(root, 'exterior-fittings');
  const windows = detailKit(root, 'glazing');
  const cabin = detailKit(root, 'cabin');
  const front = detailKit(root, 'front-fascia');
  const rear = detailKit(root, 'rear-fascia');
  const noseRound = f.noseRound ?? (pickup || rugged ? 0.1 : 0.27);
  const tailRound = f.tailRound ?? (pickup || rugged ? 0.055 : 0.15);
  // Tire type: 'road' (smooth, rounded shoulder), 'at' all-terrain blocks, 'mt' mud-terrain lugs.
  const tread = f.tread ?? (rugged ? 'at' : 'road');
  // Rim type: 'alloy' spoked car wheels, 'steel' commercial disc wheels or a 'hubcap' cover;
  // dually doubles the rear tires.
  const wheelStyle = f.wheelStyle ?? 'alloy',
    alloyStyles = ['alloy', 'split', 'multi', 'mesh', 'dial', 'aero', 'propeller'],
    wheelFinish = f.wheelFinish ?? 'silver';
  // rimRatio: the rim's radius as a fraction of the tire's (default 0.7, a car's low-profile
  // tire; a truck's tall tire on a 16 or 17 inch rim about 0.52-0.56), the sidewall with it.
  const rimRatio = f.rimRatio !== undefined ? Math.min(0.8, Math.max(0.45, f.rimRatio)) : undefined,
    rimK = rimRatio ?? 0.7,
    beadK = rimRatio !== undefined ? rimRatio + 0.01 : 0.71;
  const darkAlloy = wheelFinish === 'dark' ? mat('graphite-alloy', '#3b4247', 0.6, 0.4) : chrome;
  const roofPaint = f.roofColor ? lacquer('contrast-roof', f.roofColor) : paint;
  // accentColor (#hex): the painted accent trim of garnish 'accent' (Veloster's red lip line).
  const accentTrim = lacquer('accent-trim', f.accentColor ?? '#c8102e');
  const endWidth = (end) =>
    lines.plan
      ? lines.plan(end * (L / 2 - (end > 0 ? noseRound : tailRound)))
      : (W / 2) * (end > 0 ? f.frontTaper : f.rearTaper);
  // Setback of the plan outline at lateral offset x (the rounded corner profile when present);
  // the fascia conform uses it without y. Given a height y, a rounded corner also follows the
  // body section (tuck and shoulder): the setback of the actual panel at (x, y).
  const endOffset = (x, end, y) => {
    const profile = endProfiles[end > 0 ? 1 : 0];
    if (profile)
      return profile.setback(
        Math.abs(x) / (y === undefined ? 1 : sectionAt(end * (L / 2 - 0.05), y)),
      );
    const p = (end > 0 ? f.noseShape : f.tailShape) ?? 2,
      k = Math.min(0.999, Math.abs(x) / endWidth(end));
    return (
      (end > 0 ? noseRound : tailRound) *
      (1 -
        (p === 2
          ? Math.sqrt(Math.max(0, 1 - k ** 2))
          : Math.pow(Math.max(0, 1 - Math.pow(k, p)), 1 / p)))
    );
  };
  // Fascia fittings follow the rounded nose/rear instead of floating on a flat billboard.
  for (const [d, end] of [
    [front, 1],
    [rear, -1],
  ]) {
    const conform = (mesh, x) => {
      mesh.position.z -= end * endOffset(x, end);
      const epsilon = 0.001;
      mesh.rotation.y +=
        Math.atan((endOffset(x + epsilon, end) - endOffset(x - epsilon, end)) / (epsilon * 2)) *
        end;
      return mesh;
    };
    const box = d.box,
      add = d.add,
      rod = d.rod,
      ring = d.ring,
      contour = d.path;
    d.box = (size, at, material) => {
      if (size[0] < 0.28) return conform(box(size, at, material), at[0]);
      const count = Math.ceil(size[0] / 0.075);
      let mesh;
      for (let i = 0; i < count; i++) {
        const x = at[0] - size[0] / 2 + ((i + 0.5) * size[0]) / count;
        mesh = conform(box([size[0] / count, size[1], size[2]], [x, at[1], at[2]], material), x);
      }
      return mesh;
    };
    d.add = (geometry, material, at = [0, 0, 0]) => conform(add(geometry, material, at), at[0]);
    d.rod = (a, b, r, material) =>
      rod(
        [a[0], a[1], a[2] - end * endOffset(a[0], end)],
        [b[0], b[1], b[2] - end * endOffset(b[0], end)],
        r,
        material,
      );
    d.ring = (r, t, at, material, axis) => conform(ring(r, t, at, material, axis), at[0]);
    d.path = (points, radius, material, ...options) =>
      contour(
        points.map((p) => [p[0], p[1], p[2] - end * endOffset(p[0], end)]),
        radius,
        material,
        ...options,
      );
  }
  // Polygon surface with explicit outward normal; bodies are hollow rather than filled slabs.
  function face(d, points, material, normal) {
    let p = points;
    if (normal) {
      const n = new T.Vector3()
        .subVectors(new T.Vector3(...p[1]), new T.Vector3(...p[0]))
        .cross(new T.Vector3().subVectors(new T.Vector3(...p[2]), new T.Vector3(...p[0])));
      if (n.dot(new T.Vector3(...normal)) < 0) p = [...p].reverse();
    }
    const vertices = [];
    for (let i = 1; i < p.length - 1; i++) {
      const a = new T.Vector3(...p[i]).sub(new T.Vector3(...p[0]));
      const b = new T.Vector3(...p[i + 1]).sub(new T.Vector3(...p[0]));
      if (a.cross(b).lengthSq() <= 1e-16) continue;
      if (d === front || d === rear) {
        const end = d === front ? 1 : -1;
        const steps = Math.max(
          1,
          Math.ceil(Math.max(Math.abs(p[i][0] - p[0][0]), Math.abs(p[i + 1][0] - p[0][0])) / 0.07),
        );
        const point = (u, v) => {
          const q = p[0].map(
            (n, k) => n + ((p[i][k] - n) * u) / steps + ((p[i + 1][k] - n) * v) / steps,
          );
          q[2] -= end * endOffset(q[0], end);
          return q;
        };
        for (let u = 0; u < steps; u++)
          for (let v = 0; v < steps - u; v++) {
            vertices.push(...point(u, v), ...point(u + 1, v), ...point(u, v + 1));
            if (u + v < steps - 1)
              vertices.push(...point(u + 1, v), ...point(u + 1, v + 1), ...point(u, v + 1));
          }
      } else vertices.push(...p[0], ...p[i], ...p[i + 1]);
    }
    if (!vertices.length) return undefined;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    g.computeVertexNormals();
    return d.add(g, material);
  }
  const path = (d, points, radius, material) => {
    d.path(points, radius, material);
  };
  // A panel gap on the body side: a flat dark ribbon along skin points, not a round cord.
  function groove(side, points, width = 0.007) {
    const edges = points.map(([x, y, z], i) => {
      const [, y0, z0] = points[Math.max(0, i - 1)],
        [, y1, z1] = points[Math.min(points.length - 1, i + 1)],
        run = Math.hypot(y1 - y0, z1 - z0) || 1,
        dy = ((z1 - z0) / run) * (width / 2),
        dz = (-(y1 - y0) / run) * (width / 2);
      return [
        [x - side * 0.002, y + dy, z + dz],
        [x - side * 0.002, y - dy, z - dz],
      ];
    });
    quadMesh(
      details,
      edges.slice(1).map((e, i) => [edges[i][0], e[0], e[1], edges[i][1]]),
      black,
      [side, 0, 0],
    );
  }
  // Sill height carries the body type as much as the roof does: a pickup's cab and bed stand on
  // a frame at about axle height, SUVs ride a hand higher than cars. Override with form.clearance.
  const belt = H * f.belt,
    clearance = f.clearance ?? Math.max(0.13, R * (pickup ? 1 : rugged ? 0.68 : tall ? 0.6 : 0.48));
  const cowl = L * f.windshieldBase,
    rf = L * f.roofFront,
    rr = L * f.roofRear,
    rb = L * f.rearBase;
  const style = s.bodyStyle;
  const boxy = pickup || rugged || style === 'cargo-van';
  // The belt rises from the A pillar to the C pillar on most modern bodies (a wedge), so the
  // side glass tapers toward the rear instead of standing as a tall rectangle.
  const beltRise = lines.belt
    ? lines.belt(rb) - belt
    : (f.beltRise ?? (boxy ? 0 : sedanLike ? 0.035 : 0.025));
  // Height of the rear deck (trunk lid, tailgate top or bed rail) at the tail.
  // A pickup's bed rail (form.bedRail, y/H) runs level from the bed's front wall to the tailgate,
  // independent of the cab's belt and its rise toward the rear door glass.
  const bedRail = pickup && f.bedRail !== undefined ? H * f.bedRail : undefined;
  const deckEnd =
    bedRail ??
    (lines.deck ? lines.deck(-L / 2) : f.deck !== undefined ? H * f.deck : belt * 0.94 + beltRise);
  const roofCrown = f.roofCrown ?? (pickup || rugged ? 0.035 : 0.075);
  const roofDrop = f.roofDrop ?? (pickup || rugged ? 0.025 : 0.06);
  // Published SUV heights often include the roof rails; then the roof itself stands below H.
  const roofTop = f.rails && f.railsInHeight ? H - 0.055 : H;
  const roofY = lines.roof ? lines.roof(rf) : roofTop - roofCrown - roofDrop,
    roofW = lines.roofHalf ? lines.roofHalf(rf) : W * f.roofWidth;
  // Greenhouses narrow in plan toward the rear header: a full-width roof all the way back reads
  // as a wagon from the rear three-quarter. roofTaper is the fraction lost at the rear header.
  const roofTaper =
    f.roofTaper ??
    (boxy || f.cargoVan
      ? 0
      : style === 'van'
        ? 0.04
        : style === 'wagon'
          ? 0.05
          : style === 'suv'
            ? 0.07
            : 0.1);
  const roofWAt = (z) =>
    lines.roofHalf
      ? lines.roofHalf(Math.max(rr, Math.min(rf, z)))
      : roofW * (1 - roofTaper * Math.pow(Math.min(1, Math.max(0, (rf - z) / (rf - rr))), 1.5));
  const frontGlassY = f.windshieldTop ?? roofY;
  // The roof arc peaks over the front seats on most cars (roofPeak 0 = rear header, 1 = front).
  // A fastback's roof keeps falling behind the peak into the rear glass: roofDropRear is the
  // fall to the rear header, so the side glass, C pillars and backlight follow one slope.
  const roofPeak = rr + (rf - rr) * (f.roofPeak ?? 0.5);
  const roofDropRear = f.roofDropRear ?? roofDrop;
  const arcEdge = (z) =>
    lines.roof
      ? lines.roof(z)
      : roofTop -
        roofCrown -
        (z > roofPeak ? roofDrop : roofDropRear) *
          ((z - roofPeak) / (z > roofPeak ? rf - roofPeak : roofPeak - rr)) ** 2;
  // A raised roof above a lower windshield header (windshieldTop) rises from the header as a cap
  // that slopes up and back over capRun (m) and rolls into the roof, instead of a vertical face.
  const capRun = Math.min(
    (rf - rr) * 0.45,
    f.capRun ??
      (f.cargoVan && f.windshieldTop !== undefined ? 1.1 * (arcEdge(rf) - frontGlassY) : 0),
  );
  const roofEdge = (z) => {
    const s = capRun > 0 ? Math.max(0, (rf - z) / capRun) : 1;
    return s >= 1 ? arcEdge(z) : frontGlassY + (arcEdge(z) - frontGlassY) * (1 - (1 - s) ** 2);
  };
  const rearY = roofEdge(rr);
  const axleFront = L / 2 - (f.frontOverhang ?? (L - WB) * 0.46),
    axleRear = axleFront - WB;
  const arch = R + (f.archGap ?? (pickup || rugged ? 0.08 : tall ? 0.06 : 0.045)),
    // Arch outline as a superellipse: 2 is a car's round opening, about 3.5 a truck's squared one.
    archPower = f.archShape ?? (pickup || rugged ? 3.4 : 2),
    archRise = (dz) =>
      arch *
      Math.pow(
        Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(dz) / arch), archPower)),
        1 / archPower,
      ),
    track = W * 0.86,
    tireW = f.tireWidth ?? (pickup || rugged ? 0.26 : 0.225);
  // Under a module's facets the recipe's own plan runs straight between the same stations.
  const facetWidths = new Map();
  const facetWidth = (z) => {
    const at = (station) => {
      if (!facetWidths.has(station)) facetWidths.set(station, recipeWidth(station));
      return facetWidths.get(station);
    };
    let i = 1;
    while (i < lines.stations.length - 1 && lines.stations[i] < z) i++;
    const [a, b] = [lines.stations[i - 1], lines.stations[i]];
    return at(a) + ((at(b) - at(a)) * (z - a)) / (b - a);
  };
  const capWidthAt = (z) => {
    const round = z > 0 ? noseRound : tailRound;
    if (Math.abs(z) > L / 2 - round) {
      // A superellipse cap: noseShape / tailShape 2 is the ellipse, below 2 a pointed beak
      // (sports-car noses), above 2 a flatter face with tighter corners.
      const u = (L / 2 - Math.abs(z)) / round,
        p = (z > 0 ? f.noseShape : f.tailShape) ?? 2;
      return (
        endWidth(z) *
        (p === 2
          ? Math.sqrt(Math.max(0, 2 * u - u * u))
          : Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, 1 - u), p)), 1 / p))
      );
    }
    if (lines.plan) return lines.plan(z);
    if (lines.stations) return facetWidth(z);
    return recipeWidth(z);
  };
  const recipeWidth = (z) => {
    const t = Math.max(0, (Math.abs(z) / L - 0.32) / 0.18);
    const waist = f.waist ?? 0;
    const swell = Math.max(
      ...[axleFront, axleRear].map((a) => Math.max(0, 1 - ((z - a) / (arch * 1.8)) ** 2)),
    );
    return (
      (W / 2) * (1 - t * (1 - (z > 0 ? f.frontTaper : f.rearTaper))) * (1 - waist * (1 - swell))
    );
  };
  // Plan-view corners. The elliptical end cap (depth noseRound/tailRound) meets the sides in a
  // knife-edge corner, which reads as a flat slab from the three-quarter views. noseCorner and
  // tailCorner roll that corner to the given radius (m) with a morphological opening of the plan
  // outline: the centre bow, and with it the end tip in side view, stays where it was fitted,
  // while the quarters turn into the end through a broad radius at every height.
  // Defaults follow top-down photos of current cars: tails are nearly flat across with corner
  // radii of about 0.15-0.25 m (the roundness from behind comes from the section's shoulder roll).
  const tailCorner =
    f.tailCorner ??
    (pickup || rugged || style === 'cargo-van'
      ? 0.12
      : sedanLike
        ? 0.24
        : style === 'suv' || style === 'van'
          ? 0.18
          : 0.2);
  const endProfiles = [-1, 1].map((end) => {
    const r = end > 0 ? (f.noseCorner ?? 0) : tailCorner;
    if (!(r > 0.01)) return undefined;
    const step = 0.004,
      reach = Math.round(r / step),
      depth = (end > 0 ? noseRound : tailRound) + 2.5 * r,
      count = Math.ceil(depth / step);
    const arc = Array.from({ length: 2 * reach + 1 }, (_, k) =>
      Math.sqrt(Math.max(0, r * r - ((k - reach) * step) ** 2)),
    );
    // Raw half-width by setback d from the tip; nothing exists beyond the tip.
    const raw = (i) => (i < 0 ? -Infinity : capWidthAt(end * (L / 2 - i * step)));
    const eroded = new Map();
    for (let i = -reach; i <= count + reach; i++) {
      let w = Infinity;
      for (let k = 0; k <= 2 * reach; k++) w = Math.min(w, raw(i + k - reach) - arc[k]);
      eroded.set(i, w);
    }
    const widths = [];
    for (let i = 0; i <= count; i++) {
      let w = 0;
      for (let k = 0; k <= 2 * reach; k++) {
        const e = eroded.get(i + k - reach);
        if (e >= 0) w = Math.max(w, e + arc[k]);
      }
      widths.push(Math.min(raw(i), Math.max(w, i ? widths[i - 1] : 0)));
    }
    const width = (d) => {
      const u = Math.max(0, d / step),
        i = Math.min(count - 1, Math.floor(u)),
        v = Math.min(1, u - i);
      return widths[i] + (widths[i + 1] - widths[i]) * v;
    };
    const full = widths.findIndex((w) => w >= widths[count] - 0.002);
    const setback = (x) => {
      if (x >= widths[full]) return full * step;
      let i = 0;
      while (widths[i + 1] < x) i++;
      return (i + (x - widths[i]) / Math.max(1e-9, widths[i + 1] - widths[i])) * step;
    };
    // Stations at equal steps along the rounded outline, from the tip to the end of the corner.
    const span = (end > 0 ? noseRound : tailRound) + 1.3 * r;
    const lengths = [0];
    for (let i = 1; i <= count; i++)
      lengths.push(lengths[i - 1] + Math.hypot(step, widths[i] - widths[i - 1]));
    const total = lengths[Math.min(count, Math.round(span / step))];
    const stations = [];
    for (let j = 0, i = 0; j <= 14; j++) {
      while (i < count && lengths[i] < (total * j) / 14) i++;
      stations.push(end * (L / 2 - i * step));
    }
    return { depth, width, setback, stations };
  });
  const widthAt = (z) => {
    const profile = endProfiles[z > 0 ? 1 : 0];
    const d = L / 2 - Math.abs(z);
    return profile && d < profile.depth ? profile.width(d) : capWidthAt(z);
  };
  const fenderRise = (z) => {
    if (!f.fenderCrown || (z >= rb && z <= cowl)) return 0;
    const fade = Math.min(1, Math.abs(z > cowl ? z - cowl : z - rb) / 0.3);
    return (
      f.fenderCrown *
      fade *
      Math.max(...[axleFront, axleRear].map((a) => Math.max(0, 1 - ((z - a) / (arch * 2.2)) ** 2)))
    );
  };
  // fenderDrop (m): a big-rig nose (pickups). The fender tops, and the side panel under them,
  // fall that far below the hood from nothing at the cowl to all of it at the nose, while the
  // hood inboard of hoodEdge (and the grille's top limit) keeps the fitted nose height: the hood
  // stands over the dropped fenders on a near-vertical side wall at hoodEdge, the tall grille
  // stands up between them and the headlamps sit low in the fender fronts (full-size pickups of
  // the mid-1990s to 2000s).
  const fenderDrop = Math.max(0, f.fenderDrop ?? 0),
    dropWall = 0.025,
    dropAt = (z) =>
      fenderDrop > 0 && z > cowl ? fenderDrop * Math.min(1, (z - cowl) / (L / 2 - cowl)) : 0;
  // The hood rolls over toward its leading edge instead of falling in one straight plane.
  const hoodCurve = f.hoodCurve ?? (boxy ? 1.15 : 1.45);
  // beltDip (m) drops the window line under the door mirror at the front of the front door
  // glass (vans), over beltDipRun (m) behind the A pillar's foot, stepping back up behind it.
  const beltDip = f.beltDip ?? 0,
    dipEnd = cowl - (f.windshieldWrap ?? (boxy ? 0.02 : 0.07)) - (f.beltDipRun ?? 0.3),
    dipRamp = beltDip * 1.2;
  // beltKink (0-1) gathers that share of beltRise into a kick-up over the beltKinkRun (m) ahead
  // of beltKinkAt (z/L; default the blind quarter's dloEnd, else 0.2 m ahead of the rear
  // header), a hockey-stick window line; the total rise and the rear glass base stay put.
  const beltKink = Math.min(1, Math.max(0, f.beltKink ?? 0)),
    kinkRun = f.beltKinkRun ?? 0.14,
    kinkZ = Math.max(
      rb + kinkRun + 0.02,
      L * (f.beltKinkAt ?? f.dloEnd ?? (rr + 0.2) / L) + kinkRun,
    );
  const riseAt = (z) => {
    const lin = (cowl - z) / (cowl - rb);
    if (!(beltKink > 0)) return lin;
    const k = Math.max(0, Math.min(1, (kinkZ - z) / kinkRun));
    return (1 - beltKink) * lin + beltKink * k * k * (3 - 2 * k);
  };
  // beltStep (m) drops the window line that far over beltStepRun (m) behind beltStepAt (z/L,
  // default -0.22: the rear of a sliding door's glass), then climbs back to the rear glass's
  // foot, so the quarter glass sits a step lower (the Odyssey's 'lightning bolt'). The side
  // glass, sill ledge, shoulder and a beltTrim follow it.
  const beltStep = Math.max(0, f.beltStep ?? 0),
    beltStepRun = Math.max(0.02, f.beltStepRun ?? 0.12),
    beltStepZ = L * (f.beltStepAt ?? -0.22),
    beltStepBack = Math.max(rb + 0.05, beltStepZ - beltStepRun);
  const beltStepAt = (z) => {
    if (!(beltStep > 0) || z >= beltStepZ || z <= rb) return 0;
    if (z >= beltStepBack) {
      const k = (beltStepZ - z) / Math.max(0.01, beltStepZ - beltStepBack);
      return beltStep * k * k * (3 - 2 * k);
    }
    return (beltStep * (z - rb)) / (beltStepBack - rb);
  };
  // cowlHeight (y/H) stands the windshield's foot and both A-pillar feet that high, above the
  // belt across the full width (one-box vans, minivans): the hood climbs to it from the nose as
  // one slope, and the window line climbs to the pillar foot over cowlRun (m) behind it.
  const cowlStep = f.cowlHeight !== undefined ? Math.max(0, H * f.cowlHeight - belt) : 0,
    cowlFoot = cowl - (f.windshieldWrap ?? (boxy ? 0.02 : 0.07)),
    cowlRun = Math.max(0.05, f.cowlRun ?? 0.3),
    cowlRamp = (z) => {
      const k = Math.max(0, Math.min(1, (z - cowlFoot + cowlRun) / cowlRun));
      return k * k * (3 - 2 * k);
    };
  const beltLine = (z) =>
    (lines.belt
      ? lines.belt(Math.max(rb, Math.min(cowl, z)))
      : z > cowl
        ? belt
        : z < rb
          ? belt + beltRise
          : belt + beltRise * riseAt(z)) -
    (beltDip > 0 && z <= cowl
      ? beltDip * Math.max(0, Math.min(1, (z - dipEnd + dipRamp) / dipRamp))
      : 0) -
    beltStepAt(z) +
    (cowlStep > 0 && z <= cowl ? cowlStep * cowlRamp(z) : 0);
  // hoodDrop (m) sets the hood and fender tops that far below the belt at the cowl, stepping
  // down at the scuttle and rising to the fitted hood edge (a clamshell bonnet). ducktail (m)
  // dips a trunk lid or fastback deck that far ahead of its lip, so the lip kicks up to the
  // fitted tail height.
  const hoodDrop = f.hoodDrop ?? 0,
    ducktail = f.ducktail ?? 0;
  // rearGlassBase (y/H) stands a hatch or SUV's tailgate glass lower than the side glass's
  // rear belt (belt + beltRise): the D pillars keep that height down to the glass base (rb),
  // and the tailgate behind it starts from the lower glass foot (CR-V, Pilot).
  const glassFootY =
      f.rearGlassBase !== undefined && !pickup
        ? Math.min(belt + beltRise, H * f.rearGlassBase)
        : belt + beltRise,
    glassDrop = belt + beltRise - glassFootY > 0.005;
  // cabRake (m, pickups) carries the cab's back down and rearward below its glass as a sloping
  // sail to rail height that far behind rb, where the bed then starts (Rivian).
  const cabRake = pickup ? Math.max(0, f.cabRake ?? 0) : 0,
    cabBack = rb - cabRake;
  const railAt = (z) =>
    lines.deck && (!pickup || z <= cabBack - 0.06)
      ? lines.deck(z)
      : bedRail !== undefined && z <= cabBack - 0.06
        ? bedRail
        : bedRail !== undefined
          ? belt + beltRise
          : glassFootY +
            ((deckEnd - glassFootY) * (rb - z)) / (rb + L / 2) -
            (ducktail * Math.pow((rb - z) / (rb + L / 2), 3) * ((z + L / 2) / (rb + L / 2))) /
              0.105;
  const beltAt = (z) =>
    (z > cowl
      ? lines.hood
        ? lines.hood(z)
        : belt -
          hoodDrop +
          cowlStep +
          (H * f.nose - belt + hoodDrop - cowlStep) *
            Math.pow((z - cowl) / (L / 2 - cowl), hoodCurve)
      : z < rb
        ? cabRake > 0 && z >= cabBack - 0.06
          ? railAt(cabBack - 0.07) +
            (belt + beltRise - railAt(cabBack - 0.07)) *
              Math.max(0, Math.min(1, (z - cabBack) / cabRake))
          : railAt(z)
        : beltLine(z)) +
    fenderRise(z) -
    dropAt(z);
  // The hood's rear centre (and with it the windshield base) can stand above the belt line,
  // as on most trucks and many SUVs; the lift fades out toward the hood's leading edge.
  const cowlRise = f.cowlRise ?? 0;
  // It includes the cowl itself, where the hood's rear edge meets the windshield's foot.
  const cowlLift = (z) =>
    z >= cowl ? cowlRise * Math.max(0, 1 - ((z - cowl) / (L / 2 - cowl)) ** 2) : 0;
  // Body section from sill to belt, as width fractions by height t between the sill and the
  // belt: the rocker tucks under (tuck) over the lowest tenth, the door stands as one nearly
  // upright panel out to a crisp shoulder crease (crease, t), the widest line of the body, and
  // above it the shoulder rolls in (shoulder) to the belt, where the glass stands inboard. Toward
  // the tail the shoulder rolls in further (rearShoulder), so a tailgate or deck narrows toward
  // its top instead of standing as a full-width slab. The arch region keeps the same heights.
  const tuck = f.tuck ?? (boxy ? 0.035 : 0.05),
    shoulder = f.shoulder ?? (boxy ? 0.03 : 0.08),
    crease = Math.min(0.9, Math.max(0.3, f.crease ?? (boxy ? 0.8 : 0.75))),
    rearShoulder =
      f.rearShoulder ?? (boxy || pickup ? 0 : sedanLike ? 0.03 : style === 'van' ? 0.04 : 0.06);
  // haunch (0-1, or [front, rear]) cancels that share of the shoulder roll over a wheel, fading
  // over haunchRun (m, default 1.8 arch radii; or [ahead, behind] the axle) either way, so the
  // body stays full width up to the belt there and the sill ledge widens into a shelf beside the
  // glass: hips over the rear wheels of a muscle car (Mustang, Camaro) standing out from a door
  // rolled in by a larger shoulder. A run behind past the tail carries the hips to the lamps.
  const [haunchFront, haunchRear] = Array.isArray(f.haunch) ? f.haunch : [0, f.haunch ?? 0],
    [haunchAhead, haunchBehind] = (
      Array.isArray(f.haunchRun)
        ? f.haunchRun
        : [f.haunchRun ?? arch * 1.8, f.haunchRun ?? arch * 1.8]
    ).map((run) => Math.max(0.1, run)),
    haunchAt = (z) =>
      Math.min(
        1,
        Math.max(
          ...[
            [axleFront, haunchFront],
            [axleRear, haunchRear],
          ].map(
            ([a, k]) =>
              k * Math.max(0, 1 - ((z - a) / (z > a ? haunchAhead : haunchBehind)) ** 2) ** 2,
          ),
        ),
      );
  const shoulderAt = (z) =>
    lines.sections
      ? 1 - knotsAt(z).at(-1)[1]
      : (shoulder +
          (z < axleRear
            ? rearShoulder * Math.pow(Math.min(1, (axleRear - z) / (axleRear + L / 2)), 1.5)
            : 0)) *
        (haunchFront || haunchRear ? 1 - haunchAt(z) : 1);
  const sectionKnots = [
    [0, 1 - tuck],
    [0.1, 1 - tuck * 0.4],
    [crease, 1],
    [crease + (1 - crease) * 0.45, 0.65],
    [1, 0],
  ];
  // doorCrease (m; + a ridge, - a scoop) runs a second character line along the doors between
  // the arches, rising from doorCreaseRise[0] (t) behind the front arch to doorCreaseRise[1]
  // ahead of the rear one and fading out toward both (Prius, Swift; Supra's door scoop).
  const doorCrease = f.doorCrease ?? 0,
    [creaseFront, creaseRear] = f.doorCreaseRise ?? [0.3, 0.55],
    doorSpan = (z) =>
      Math.max(0, Math.min(1, (axleFront - arch - z) / (axleFront - axleRear - 2 * arch))),
    doorRow = (z) =>
      Math.min(
        crease - 0.05,
        Math.max(0.15, creaseFront + (creaseRear - creaseFront) * doorSpan(z)),
      ),
    doorDepth = (z) =>
      z < axleFront - arch && z > axleRear + arch
        ? doorCrease * (1 - Math.pow(2 * doorSpan(z) - 1, 4))
        : 0;
  // A car module's own sections: its knots at z, each running along the body as one line.
  const ownKnots = new Map(),
    ownSection = (z) => {
      if (!ownKnots.has(z)) ownKnots.set(z, lines.sections(z));
      return ownKnots.get(z);
    };
  const knotsAt = (z) => {
    if (lines.sections) return ownSection(z);
    if (!doorCrease) return sectionKnots;
    const [t0, k0] = sectionKnots[1],
      [t1, k1] = sectionKnots[2],
      t = doorRow(z);
    return [
      sectionKnots[0],
      sectionKnots[1],
      [t, k0 + ((k1 - k0) * (t - t0)) / (t1 - t0) + doorDepth(z) / Math.max(0.3, widthAt(z))],
      ...sectionKnots.slice(2),
    ];
  };
  const sectionAt = (z, y) => {
    const t = Math.max(0, Math.min(1, (y - clearance) / (beltAt(z) - clearance)));
    if (lines.sections) return between(knotsAt(z), t);
    // Above the crease the knot values give the fraction of the shoulder roll still to come.
    const roll = (k) => 1 - shoulderAt(z) + shoulderAt(z) * k;
    const knots = knotsAt(z);
    for (let i = 1; i < knots.length; i++) {
      const [t0, k0] = knots[i - 1],
        [t1, k1] = knots[i];
      const a = t0 > crease - 1e-9 ? roll(k0) : k0,
        b = t1 > crease + 1e-9 ? roll(k1) : k1;
      if (t <= t1) return a + ((b - a) * (t - t0)) / (t1 - t0);
    }
    return 1 - shoulderAt(z);
  };
  // pontoon (m) sets the doors that far inside separate front and rear fenders (PT Cruiser,
  // SSR): between the fenders the side steps in from the running board (runningBoard, m above
  // the sill, flush with the fenders) up to the crease, where the shoulder runs on at full width.
  // The front fender's trailing edge falls from its top just behind the front arch and sweeps
  // back into the running board over pontoonSweep (m); the rear fender's leading edge rises
  // from the running board ahead of the rear arch and rolls back over it. Rows follow both
  // edges (pontoonRows), so the steps stay crisp.
  const pontoon = Math.max(0, f.pontoon ?? 0),
    pontoonFront = axleFront - arch * 1.05,
    pontoonFoot = pontoonFront - Math.max(0.05, f.pontoonSweep ?? 0.4),
    pontoonRearFoot = axleRear + arch + 0.1,
    pontoonRearTop = axleRear + arch * 0.2,
    pontoonRamp = [0.05, 0.04],
    // pontoonTop (fraction of the sill-to-belt height) lifts the band's top edge from the
    // crease toward the belt, leaving only a rolled door top at full width (SSR).
    pontoonHigh = Math.min(0.97, Math.max(crease, f.pontoonTop ?? crease));
  // Lower and upper edge of the stepped-in band at z, as fractions of the sill-to-belt height.
  const pontoonBand = (z) => {
    const span = Math.max(0.2, beltAt(z) - clearance),
      low = Math.min(pontoonHigh - 0.1, (f.runningBoard ?? 0.14) / span),
      front =
        z >= pontoonFront
          ? 1
          : z <= pontoonFoot
            ? 0
            : ((z - pontoonFoot) / (pontoonFront - pontoonFoot)) ** 2,
      back =
        z <= pontoonRearTop
          ? 1
          : z >= pontoonRearFoot
            ? 0
            : Math.sqrt((pontoonRearFoot - z) / (pontoonRearFoot - pontoonRearTop));
    return [low + (pontoonHigh - low) * Math.max(front, back), pontoonHigh, span];
  };
  const pontoonInset = (z, y) => {
    if (!(pontoon > 0) || z <= pontoonRearTop || z >= pontoonFront) return 0;
    const [lo, hi, span] = pontoonBand(z),
      t = (y - clearance) / span;
    return (
      pontoon *
      Math.max(0, Math.min(1, (t - lo) / (pontoonRamp[0] / span))) *
      Math.max(0, Math.min(1, (hi - t) / (pontoonRamp[1] / span)))
    );
  };
  // Mesh rows at both ramps of the band (all at the crease where there is none).
  const pontoonRows = (z) => {
    const [lo, hi, span] = pontoonBand(z),
      a = Math.min(lo, hi),
      b = Math.min(lo + pontoonRamp[0] / span, hi);
    // No band (inside a fender): every row exactly at its top, so the nose's deduplicated rows
    // keep one count at every station.
    if (lo > hi - 1e-6) return [hi, hi, hi, hi];
    return [a, b, Math.max(b, hi - pontoonRamp[1] / span), hi];
  };
  const sideX = (z, y) => widthAt(z) * sectionAt(z, y) - (pontoon > 0 ? pontoonInset(z, y) : 0);
  // Half-width of the body's top edge (the shoulder line the hood, deck and sills start from).
  const topX = (z) => widthAt(z) * (1 - shoulderAt(z));
  // The side glass stands inboard of that shoulder: glassBase (/W) is the half-width of the
  // window sill and windshield base, so a shoulder shows beside the greenhouse from above and
  // behind (real cars: about 0.41-0.44; vans and trucks with flush glass about 0.45).
  const sill = Math.min(
    W *
      (f.glassBase ??
        (boxy || f.cargoVan ? 0.452 : style === 'van' || style === 'city' ? 0.44 : 0.43)),
    // Never outboard of the shoulder edge along the cabin (a narrow waist).
    ...Array.from({ length: 9 }, (_, i) => {
      const z0 = Math.max(rb, axleRear);
      return topX(z0 + ((cowl - z0) * i) / 8) - 0.006;
    }),
  );
  // Hood and deck section across the half-width u (0 centre .. 1 the shoulder edge): a flat,
  // crowned panel (hoodSculpt, m at the centre) out to a crisp edge at hoodEdge (u) beside the
  // fender tops, which stand fenderPeak (m; deckPeak at the rear deck's haunches) proud of the
  // panel's edge and then roll down into the shoulder, so the hood dips between the fenders.
  const hoodEdge = Math.min(0.9, Math.max(0.5, f.hoodEdge ?? (boxy ? 0.84 : 0.78))),
    ridge = hoodEdge + (1 - hoodEdge) * 0.45,
    deckKnots = [
      // u, fraction of the centre crown, fraction of the fender peak
      [0, 1, 0],
      [hoodEdge * 0.45, 0.94, 0],
      [hoodEdge, 0.7, 0],
      [ridge, 0.7, 1],
      [ridge + (1 - ridge) * 0.55, 0.4, 0.6],
      [1, 0, 0],
    ],
    // hoodDome (m) raises a flat power dome hoodDomeWidth (u) wide down the hood's centre with
    // crisp edges, full height at the cowl and gone a hand before the leading edge (trucks).
    hoodDome = f.hoodDome ?? 0,
    domeWidth = Math.min(hoodEdge - 0.08, f.hoodDomeWidth ?? 0.42),
    domeKnots = hoodDome > 0 ? [domeWidth, domeWidth + 0.06] : [],
    // A dropped fender's wall runs from hoodEdge down to the fender top dropWall (u) outboard.
    dropKnots = fenderDrop > 0 ? [hoodEdge + dropWall] : [],
    deckFractions = [...deckKnots.map(([u]) => u), ...domeKnots, ...dropKnots]
      .sort((a, b) => a - b)
      .flatMap((u) => (u ? [-u, u] : [0]))
      .sort((a, b) => a - b),
    // The dome's columns run on the hood only, not across a rear deck or bed floor.
    rearDeckFractions = deckFractions.filter(
      (u) => !domeKnots.includes(Math.abs(u)) && !dropKnots.includes(Math.abs(u)),
    );
  // By default the ridge only just stands proud of the hood's edge and stays below its centre.
  const fenderPeak = f.fenderPeak ?? (boxy ? 0 : Math.min(0.012, 0.3 * (f.hoodSculpt ?? 0.045))),
    deckPeak = f.deckPeak ?? 0;
  const domeAt = (z, a) =>
    hoodDome > 0 && z > cowl
      ? hoodDome *
        Math.max(0, Math.min(1, (domeWidth + 0.06 - a) / 0.06)) *
        Math.max(0, Math.min(1, (L / 2 - 0.12 - z) / (0.35 * (L / 2 - cowl))))
      : 0;
  // Height of the hood or deck skin above beltAt(z) at fraction u of its half-width.
  const deckLift = (z, u) => {
    const a = Math.min(1, Math.abs(u));
    const own =
      z >= cowl - 1e-6 ? lines.hoodSections : z <= rb + 1e-6 ? lines.deckSections : undefined;
    if (own) return between(own(z), a);
    let i = 1;
    while (i < deckKnots.length - 1 && deckKnots[i][0] < a) i++;
    const [u0, c0, p0] = deckKnots[i - 1],
      [u1, c1, p1] = deckKnots[i],
      k = (a - u0) / (u1 - u0);
    const peak = z > cowl ? fenderPeak : z < rb ? deckPeak : 0;
    return (
      (c0 + (c1 - c0) * k) * ((f.hoodSculpt ?? 0.045) - fenderRise(z) + cowlLift(z)) +
      (p0 + (p1 - p0) * k) * peak +
      domeAt(z, a) +
      (fenderDrop > 0
        ? dropAt(z) * Math.max(0, Math.min(1, (hoodEdge + dropWall - a) / dropWall))
        : 0)
    );
  };
  const bottomAt = (z) =>
    Math.max(
      clearance,
      ...[axleFront, axleRear].map((a) =>
        Math.abs(z - a) < arch ? R + archRise(z - a) : clearance,
      ),
    );
  const stations = new Set([
    -L / 2,
    -L * 0.42,
    -L * 0.32,
    rb,
    rr,
    0,
    rf,
    cowl,
    L * 0.32,
    L * 0.42,
    L / 2,
  ]);
  for (const end of [-1, 1])
    if (endProfiles[end > 0 ? 1 : 0])
      for (const z of endProfiles[end > 0 ? 1 : 0].stations) stations.add(z);
    else
      for (let i = 0; i <= 8; i++)
        stations.add(end * (L / 2 - ((end > 0 ? noseRound : tailRound) * i) / 8));
  for (const a of [axleFront, axleRear]) {
    for (let i = 0; i <= 20; i++) stations.add(a - arch + (2 * arch * i) / 20);
    // The arch ends at hub height, then drops to the sill. Sample both sides of that
    // discontinuity so interpolation cannot cut a long triangular opening in a door.
    for (const end of [-1, 1])
      for (const offset of [-0.0001, 0.0001]) stations.add(a + end * arch + offset);
  }
  // A level bed rail steps from the cab's belt at the bed's front wall.
  if (bedRail !== undefined)
    for (const offset of [0, 0.0001]) stations.add(cabBack - 0.06 + offset);
  if (cabRake > 0) for (const k of [0, 0.5, 1]) stations.add(cabBack + cabRake * k);
  // A dropped hood or a window dip steps at the scuttle; the dip and a ducktail need their own
  // stations to keep their shape.
  if (hoodDrop || beltDip) stations.add(cowl + 0.0001);
  // A raised cowl's window line climbs to the pillar foot over its own stations.
  if (cowlStep > 0) for (const k of [0, 0.5, 1]) stations.add(cowlFoot - cowlRun * k);
  if (glassDrop) stations.add(rb - 0.0001);
  if (beltDip) for (const z of [dipEnd - dipRamp, dipEnd]) stations.add(z);
  if (beltKink) for (const k of [0, 0.25, 0.5, 0.75, 1]) stations.add(kinkZ - kinkRun * k);
  if (beltStep > 0)
    for (const k of [0, 0.5, 1]) stations.add(beltStepZ - (beltStepZ - beltStepBack) * k);
  if (ducktail)
    for (const s of [0.25, 0.5, 0.62, 0.75, 0.86, 0.94]) stations.add(rb - s * (rb + L / 2));
  // The tail is drawn with extra rows from where it starts to lean (behind the rear arch): its
  // tumble-under, lean and rolled deck lip (tailLip, m radius) need more than the side's knots.
  const tailStart = axleRear - arch - 0.02,
    tailLip = f.tailLip ?? (boxy ? 0.02 : sedanLike ? 0.06 : 0.045);
  stations.add(tailStart);
  // Likewise the nose ahead of the front arch carries extra rows for its lean and chin.
  const noseStart = axleFront + arch + 0.02;
  stations.add(noseStart);
  // Pontoon fender edges: stations along both curves, so the band's rows follow them.
  if (pontoon > 0)
    for (const k of [0, 0.2, 0.35, 0.5, 0.63, 0.74, 0.84, 0.92, 0.97, 1]) {
      stations.add(pontoonFoot + (pontoonFront - pontoonFoot) * k);
      stations.add(pontoonRearFoot - (pontoonRearFoot - pontoonRearTop) * k * k);
    }
  // A module's facet stations: its curves run straight between them.
  if (lines.stations) for (const z of lines.stations) stations.add(z);
  const zs = [...stations].filter((z) => z >= -L / 2 && z <= L / 2).sort((a, b) => a - b);
  // Where a module draws every line of the side, the body between the end corners is flat facets:
  // panels clear of the wheel openings need only the facets' own stations, not every arch step.
  const flatSided =
      lines.hood && lines.belt && lines.sections && (lines.deck || bedRail !== undefined)
        ? !(beltDip > 0 || beltStep > 0 || cowlStep > 0 || f.fenderCrown || pontoon > 0)
        : false,
    flatFrom = Math.max(tailStart, -L / 2 + (endProfiles[0]?.depth ?? tailRound)),
    flatTo = Math.min(noseStart, L / 2 - (endProfiles[1]?.depth ?? noseRound)),
    flatCuts = flatSided
      ? zs.filter(
          (z, i) =>
            z >= flatFrom &&
            z <= flatTo &&
            (lines.stations.includes(z) || !(zs[i - 1] >= flatFrom) || !(zs[i + 1] <= flatTo)),
        )
      : [],
    flatSpan = (a, b) => {
      const k = flatCuts.findIndex((z) => z > a + 1e-9);
      return k > 0 && b <= flatCuts[k] + 1e-9 ? [flatCuts[k - 1], flatCuts[k]] : undefined;
    },
    // The stations a panel over the arches needs.
    panelCuts = (stationList) =>
      flatCuts.length
        ? stationList.filter(
            (z) => z <= flatCuts[0] || z >= flatCuts.at(-1) || flatCuts.includes(z),
          )
        : stationList;
  // A pickup bed is about 0.55 m deep below its rails, not a well down to the sills.
  const bedFloor = Math.max(clearance + 0.3, belt - 0.56);
  // Side panel rows: the section knots, at the same heights along the whole side (rows below an
  // arch top collapse onto the opening), so the shoulder crease runs on unbroken over the arches.
  // Added tail rows include every knot and lie on the straight section between them, so the
  // strips stay watertight where they meet the side's rows at tailStart, which the end lean does
  // not move.
  const rows = (lines.sections ? knotsAt(0) : sectionKnots).map(([t]) => t);
  // Side rows at z: the knots there (a door crease's row moves with z).
  const sideRows = (z) =>
    pontoon > 0
      ? [...knotsAt(z).map(([t]) => t), ...pontoonRows(z)].sort((a, b) => a - b)
      : knotsAt(z).map(([t]) => t);
  const noseRows = (z) =>
    [...new Set([...sideRows(z), 0.2, 0.3, 0.4, 0.5, 0.6])].sort((a, b) => a - b);
  const rowsAt = (z) => {
    const ownRows =
      z >= noseStart - 1e-6 ? lines.noseRows : z <= tailStart + 1e-6 ? lines.tailRows : undefined;
    if (lines.sections || ownRows) {
      // Every row kept, even where two meet, so both stations of a strip have the same count.
      if (z > tailStart + 1e-6 && z < noseStart - 1e-6) return sideRows(z);
      const span = Math.max(0.2, beltAt(z) - clearance),
        rolled = z < 0 && !ownRows ? [1, 0.55, 0.2].map((k) => 1 - (tailLip * k) / span) : [];
      return [
        ...sideRows(z),
        ...rolled,
        ...(ownRows
          ? ownRows.map((y) => Math.max(0, Math.min(1, (y - clearance) / span)))
          : [0.2, 0.32, 0.46, 0.6]),
      ].sort((a, b) => a - b);
    }
    if (z >= noseStart - 1e-6) return noseRows(z);
    if (z > tailStart + 1e-6) return sideRows(z);
    const span = Math.max(0.2, beltAt(z) - bottomAt(z)),
      lip = Math.min(tailLip, span * 0.2);
    return [
      ...new Set([
        ...rows,
        0.22,
        0.36,
        0.5,
        0.62,
        ...[1, 0.55, 0.2].map((k) => 1 - (lip * k) / span),
      ]),
    ].sort((a, b) => a - b);
  };
  const overArch = ([a, b]) =>
    [axleFront, axleRear].some((axle) => a < axle + arch && b > axle - arch);
  const sidePoint = (side, z, row) => {
    const y = Math.max(bottomAt(z), clearance + (beltAt(z) - clearance) * row);
    return [side * sideX(z, y), y, z];
  };
  // A black glass panel (rearPanel, m) continues the rear glass down the tailgate, as on cars
  // whose hatch glass runs below the side windows or carries a dark lower pane (Volt, smart).
  const rearPanel = f.rearPanel ?? 0,
    panelLow = glassFootY - rearPanel;
  // Height of a hood or rear deck's base line: a rear deck below a lowered tailgate glass
  // starts at the glass foot right at rb (the side panel steps there).
  const deckBase = (z) => (glassDrop && z === rb ? beltAt(rb - 1e-9) : beltAt(z));
  const inRearPanel = (quad) => {
    if (!(rearPanel > 0)) return false;
    const c = [0, 1, 2].map((i) => quad.reduce((sum, p) => sum + p[i], 0) / quad.length);
    const half = W * ((f.rearGlassWidth ?? sill / W) - 0.05);
    return c[2] < rb - 0.005 && c[1] > panelLow && Math.abs(c[0]) < half;
  };
  // Black body cladding: flare (m) is the radial width of broad arch flares standing flareDepth
  // (m) proud of the panel (flareTop, m, over the crown; flareShape squares the outer edge like
  // archShape); rocker (m) the height of the lower-door band; bumperTrim (m, or [front, rear])
  // the height of black lower bumpers above the sill.
  const flare = f.flare ?? 0,
    flareTop = f.flareTop ?? flare,
    flareShape = f.flareShape ?? archPower,
    flareDepth = f.flareDepth ?? Math.min(0.05, Math.max(0.015, flare * 0.3)),
    rocker = f.rocker ?? 0,
    bumperTrim = Array.isArray(f.bumperTrim)
      ? f.bumperTrim
      : [f.bumperTrim ?? 0, f.bumperTrim ?? 0];
  // bumperFinish ('black', 'chrome' or 'body'; or [front, rear]) is the finish of those bumpers;
  // bumperIntake (m, or [front, rear]) keeps a black band that high at the foot of a chrome or
  // body-colour bumper (a cutaway's chrome bar over its black valance, a van's lower intake).
  const bumperFinish = Array.isArray(f.bumperFinish)
      ? f.bumperFinish
      : [f.bumperFinish ?? 'black', f.bumperFinish ?? 'black'],
    bumperIntake = Array.isArray(f.bumperIntake)
      ? f.bumperIntake
      : [f.bumperIntake ?? 0, f.bumperIntake ?? 0];
  // 'grey' is unpainted textured plastic (van and work-truck bumpers, rockers).
  const greyTrim = [f.bumperFinish, f.rockerFinish, f.rubStripFinish].flat().includes('grey')
    ? mat('textured-trim', '#50575b', 0.04, 0.85)
    : black;
  const trimMaterial = (finish) =>
    ({ chrome: polished, body: paint, grey: greyTrim })[finish] ?? black;
  const bumperMaterial = (i) => trimMaterial(bumperFinish[i]);
  // The skin spans heights base..height above the sill, in the given material; a proud skin
  // (m) stands off the panel as a separate bar with a rounded face (fullest at mid-height, so a
  // chrome bar catches sky above and ground below), closed along its top, foot and ends.
  // height and base may also be functions of z (a rising rocker or bumper corner); such a skin
  // gets extra cuts at most 0.12 m apart so its edge curves smoothly. skinOptions.follow puts a
  // flat skin on the body's own rows too; skinOptions.off (m) stands it further off the panel.
  function skin(side, from, to, heightOf, material = black, baseOf = 0, proud = 0, skinOptions) {
    const varying = typeof heightOf === 'function' || typeof baseOf === 'function',
      skinAt = (v, z) => (typeof v === 'function' ? v(z) : v),
      skinOff = skinOptions?.off ?? 0.004;
    const cuts = [from, ...zs.filter((z) => z > from && z < to), to];
    if (varying)
      for (let i = cuts.length - 1; i > 0; i--) {
        const n = Math.ceil((cuts[i] - cuts[i - 1]) / 0.12 - 1e-9);
        for (let j = n - 1; j > 0; j--)
          cuts.splice(i, 0, cuts[i - 1] + ((cuts[i] - cuts[i - 1]) * j) / n);
      }
    const height = varying ? Math.max(...cuts.map((z) => skinAt(heightOf, z))) : heightOf,
      base = varying ? Math.min(...cuts.map((z) => skinAt(baseOf, z))) : baseOf;
    const point = (
      z,
      k,
      off = proud ? 0.004 + proud * (0.5 + 0.5 * Math.sin(Math.PI * k)) : 0.004,
    ) => {
      const low = bottomAt(z),
        hz = skinAt(heightOf, z),
        bz0 = skinAt(baseOf, z),
        top = Math.max(0, Math.min(hz, beltAt(z) - low - 0.05)),
        foot = Math.min(top, bz0),
        y = low + (bz0 > 0 ? foot + (top - foot) * k : top * k);
      return skinPoint(z, y, off);
    };
    // Offset along the outward plan normal, so the skin also clears the ends.
    const skinPoint = (z, y, off) => {
      const h = 0.002,
        slope = (sideX(z + h, y) - sideX(z - h, y)) / (2 * h),
        n = Math.hypot(1, slope);
      return [side * (sideX(z, y) + off / n), y, z - (slope * off) / n];
    };
    // In the body-row path a cut between two body stations takes the panel's own chord there
    // (lerped between the stations), so a waisted or curved side cannot swallow the skin.
    const skinBracket = (z) => {
      const hi = zs.findIndex((s) => s >= z - 1e-9);
      return hi <= 0 || Math.abs(zs[hi] - z) < 1e-9
        ? undefined
        : [zs[hi - 1], zs[hi], (z - zs[hi - 1]) / (zs[hi] - zs[hi - 1])];
    };
    const bodyPoint = (z, y, off) => {
      const span = skinBracket(z);
      if (!span) return skinPoint(z, y, off);
      const [za, zb, t] = span,
        xa = sideX(za, y),
        xb = sideX(zb, y),
        slope = (xb - xa) / (zb - za),
        n = Math.hypot(1, slope);
      return [side * (xa + (xb - xa) * t + off / n), y, z - (slope * off) / n];
    };
    const bodyRowY = (z, row) => {
      const span = skinBracket(z),
        yOf = (s) => Math.max(bottomAt(s), clearance + (beltAt(s) - clearance) * row);
      return span ? yOf(span[0]) + (yOf(span[1]) - yOf(span[0])) * span[2] : yOf(z);
    };
    // Rows at most 0.2 m apart, so a tall skin follows the leaning fascia instead of cutting
    // its chord under the body panel.
    const rows = Math.max(proud > 0 ? 4 : 2, Math.ceil((height - base) / 0.2 - 1e-9));
    if ((varying || skinOptions?.follow) && !(proud > 0))
      // A varying skin takes the body's own rows (clamped to its foot and top), so its facets lie
      // on the panel's and never chord under a section knot.
      for (let i = 1; i < cuts.length; i++) {
        const a = cuts[i - 1],
          b = cuts[i],
          rowSet = (z) =>
            b <= tailStart + 1e-6 || a >= noseStart - 1e-6 ? rowsAt(z) : sideRows(z),
          ys = [a, b].map((z) => {
            const low = bottomAt(z),
              top = Math.max(0, Math.min(skinAt(heightOf, z), beltAt(z) - low - 0.05)),
              y0 = low + Math.min(top, skinAt(baseOf, z)),
              y1 = low + top;
            return [y0, ...rowSet(z).map((t) => Math.min(y1, Math.max(y0, bodyRowY(z, t)))), y1];
          });
        for (let j = 1; j < Math.min(ys[0].length, ys[1].length); j++)
          face(
            details,
            [
              bodyPoint(a, ys[0][j - 1], skinOff),
              bodyPoint(b, ys[1][j - 1], skinOff),
              bodyPoint(b, ys[1][j], skinOff),
              bodyPoint(a, ys[0][j], skinOff),
            ],
            material,
            [side, 0, 0],
          );
      }
    else {
      // A tall flat skin from the sill takes one more row at the section's tuck knot (t 0.1), so
      // its lowest facet does not chord inside the tucked-under foot of the panel (flecks of
      // body colour showed through at the lower bumper corners).
      const tuckRow = !(proud > 0) && !(base > 0) && (height - base) / rows > 0.1;
      const kRows = (z) => {
        const ks = Array.from({ length: rows + 1 }, (_, j) => j / rows);
        if (!tuckRow) return ks;
        const low = bottomAt(z),
          top = Math.max(1e-6, Math.min(skinAt(heightOf, z), beltAt(z) - low - 0.05)),
          k = (clearance + 0.1 * (beltAt(z) - clearance) - low) / top;
        ks.splice(1, 0, Math.min(ks[1] * 0.9, Math.max(ks[1] * 0.1, k)));
        return ks;
      };
      for (let i = 1; i < cuts.length; i++) {
        const ka = kRows(cuts[i - 1]),
          kb = kRows(cuts[i]);
        for (let j = 1; j < ka.length; j++)
          face(
            details,
            [
              point(cuts[i - 1], ka[j - 1]),
              point(cuts[i], kb[j - 1]),
              point(cuts[i], kb[j]),
              point(cuts[i - 1], ka[j]),
            ],
            material,
            [side, 0, 0],
          );
      }
    }
    if (proud > 0) {
      for (let i = 1; i < cuts.length; i++)
        for (const [k, up] of [
          [1, 1],
          [0, -1],
        ])
          face(
            details,
            [
              point(cuts[i - 1], k, 0.004),
              point(cuts[i], k, 0.004),
              point(cuts[i], k),
              point(cuts[i - 1], k),
            ],
            material,
            [0, up, 0],
          );
      for (const [z, out] of [
        [from, -1],
        [to, 1],
      ])
        face(
          details,
          [point(z, 0, 0.004), point(z, 1, 0.004), point(z, 1), point(z, 0)],
          material,
          [0, 0, out],
        );
    }
  }
  // A black bumper is one skin; a chrome or body-colour one stands on its black intake band,
  // and a chrome bar stands 3 cm proud of the fascia. bumperWrap (m, or [front, rear]) is how
  // far the bumper runs along the side past the plan corner (default: a chrome bar 0.12 m, so
  // it stops short of the arch as a step bumper does; others reach the arch).
  const bumperWrap = Array.isArray(f.bumperWrap) ? f.bumperWrap : [f.bumperWrap, f.bumperWrap];
  const perEndRise = (value) => (Array.isArray(value) ? value : [value, value]);
  const bumper = (side, i, start, stop) => {
    const wrap = bumperWrap[i] ?? (bumperFinish[i] === 'chrome' ? 0.12 : undefined),
      corner = i === 0 ? noseRound + 1.3 * (f.noseCorner ?? 0) : tailRound + 1.3 * tailCorner,
      from = wrap !== undefined && i === 0 ? Math.max(start, L / 2 - corner - wrap) : start,
      to = wrap !== undefined && i === 1 ? Math.min(stop, -L / 2 + corner + wrap) : stop;
    const intake = bumperFinish[i] === 'black' ? 0 : Math.min(bumperIntake[i], bumperTrim[i]),
      // On a drawn nose or tail the bumper turns where the body does.
      onBody = { follow: Boolean(i === 0 ? lines.nose : lines.tail) };
    if (intake > 0) skin(side, from, to, intake, black, 0, 0, onBody);
    // bumperRise (m, or [front, rear]) lifts the bumper's top edge toward the plan corners,
    // eased in from bumperRiseFrom (fraction of the end's half-width; default 0.6) to that much
    // extra height at the corner and along the side to the arch, so the cladding climbs round
    // the fog lamps to the headlamps' foot (Outback) or wraps up beside a van's grille.
    const riseBy = perEndRise(f.bumperRise)[i] ?? 0,
      riseFrom = Math.min(0.95, perEndRise(f.bumperRiseFrom ?? 0.6)[i] ?? 0.6),
      bumperTop =
        riseBy > 0
          ? (z) => {
              const u = Math.max(
                0,
                Math.min(1, (widthAt(z) / endWidth(i === 0 ? 1 : -1) - riseFrom) / (1 - riseFrom)),
              );
              return bumperTrim[i] + riseBy * u * u * (3 - 2 * u);
            }
          : bumperTrim[i];
    if (intake < bumperTrim[i])
      skin(
        side,
        from,
        to,
        bumperTop,
        bumperMaterial(i),
        intake,
        bumperFinish[i] === 'chrome' ? 0.03 : 0,
        onBody,
      );
    // bumperPad (m, or [front, rear]): a black rubber strip that tall along the top of a chrome
    // or body-colour bumper, standing a little proud of its face (trucks of the 1990s-2000s).
    const pad = perEndRise(f.bumperPad)[i] ?? 0;
    if (pad > 0 && bumperFinish[i] !== 'black' && intake < bumperTrim[i])
      skin(
        side,
        from,
        to,
        bumperTop,
        black,
        typeof bumperTop === 'function'
          ? (z) => Math.max(intake, bumperTop(z) - pad)
          : Math.max(intake, bumperTop - pad),
        bumperFinish[i] === 'chrome' ? 0.04 : 0.012,
      );
  };
  for (const side of [-1, 1]) {
    for (let i = 1; i < zs.length; i++) {
      const a = zs[i - 1],
        b = zs[i],
        // A strip takes one row set at both its stations: the tail's, the nose's or the side's.
        rowsA = b <= tailStart + 1e-6 || a >= noseStart - 1e-6 ? rowsAt(a) : sideRows(a),
        rowsB = b <= tailStart + 1e-6 || a >= noseStart - 1e-6 ? rowsAt(b) : sideRows(b);
      for (let j = 1; j < rowsB.length; j++) {
        let [za, zb, ra, rb2] = [a, b, rowsA, rowsB];
        const span = flatSpan(a, b);
        if (span) {
          const wide = span.map((z) => sideRows(z)),
            clear = span.every(
              (z, k) =>
                clearance + (beltAt(z) - clearance) * wide[k][j - 1] > R + arch * 1.001 ||
                span.every((s) => bottomAt(s) === clearance && !overArch(span)),
            );
          if (clear) {
            if (a !== span[0]) continue;
            [za, zb] = span;
            [ra, rb2] = wide;
          }
        }
        const quad = [
          sidePoint(side, za, ra[j - 1]),
          sidePoint(side, zb, rb2[j - 1]),
          sidePoint(side, zb, rb2[j]),
          sidePoint(side, za, ra[j]),
        ];
        face(shell, quad, inRearPanel(quad) ? black : paint, [side, 0, 0]);
      }
    }
    // Arch lips follow a real opening; there is no painted side panel behind the tires.
    for (const a of [axleFront, axleRear]) {
      const arc = [],
        archZ = (angle) => {
          const c = Math.cos(angle);
          return Math.sign(c) * Math.pow(Math.abs(c), 2 / archPower) * arch;
        };
      // An off-roader's sill rides above its hubs: its arches start where they leave the sill,
      // or their feet would hang under the body like mud flaps.
      let foot = 0;
      if (R < clearance) {
        let high = Math.PI / 2;
        for (let i = 0; i < 24; i++) {
          const middle = (foot + high) / 2;
          if (R + archRise(archZ(middle)) < clearance + 0.012) foot = middle;
          else high = middle;
        }
      }
      const angleAt = (i) => foot + (i * (Math.PI - 2 * foot)) / 24;
      for (let i = 0; i <= 24; i++) {
        const z = a + archZ(angleAt(i));
        const y = R + archRise(z - a);
        const p = [side * (sideX(z, y) + 0.006), y, z];
        arc.push(p);
        // The black well starts at a flare's lip, but behind the painted return of a rolled edge.
        const within = ([x, ...at]) => [flare > 0 ? x : x - side * 0.036, ...at];
        if (i)
          face(
            shell,
            [
              within(arc[i - 1]),
              within(p),
              [side * (track / 2 - tireW * 0.6), p[1], p[2]],
              [side * (track / 2 - tireW * 0.6), arc[i - 1][1], arc[i - 1][2]],
            ],
            black,
            [0, -1, 0],
          );
      }
      if (flare > 0) {
        // Broad flare: a black band around the opening, standing flareDepth proud at the lip
        // and meeting the panel flush at its outer edge, with legs down to the sill. It is
        // flare wide at the legs and flareTop over the crown; flareShape squares its outer edge.
        // flareProfile 'trapezoid': the outer edge is straight legs leaning in by flareLean (m)
        // to a flat top with flareChamfer (m) corners, the angular cladding of current
        // crossovers (RAV4, Forester), met by the ray from the hub through each lip point.
        const trapezoidFlare =
          f.flareProfile === 'trapezoid'
            ? (() => {
                const wd = arch + flare,
                  ht = arch + flareTop,
                  lean = f.flareLean ?? 0.06,
                  cut = f.flareChamfer ?? 0.1,
                  poly = [
                    [wd, 0],
                    [wd - lean, ht - cut],
                    [wd - lean - cut, ht],
                    [lean + cut - wd, ht],
                    [lean - wd, ht - cut],
                    [-wd, 0],
                  ];
                return (theta) => {
                  const dx = Math.cos(theta),
                    dy = Math.sin(theta);
                  for (let e = 1; e < poly.length; e++) {
                    const [ax, ay] = poly[e - 1],
                      ex = poly[e][0] - ax,
                      ey = poly[e][1] - ay,
                      den = dx * ey - dy * ex;
                    if (Math.abs(den) < 1e-12) continue;
                    const t = (ax * ey - ay * ex) / den,
                      u = (ax * dy - ay * dx) / den;
                    if (t > 0 && u >= -1e-9 && u <= 1 + 1e-9) return [t * dx, t * dy];
                  }
                  return [wd * dx, ht * dy];
                };
              })()
            : undefined;
        const outer = arc.map((_, i) => {
          const c = Math.cos(angleAt(i));
          if (trapezoidFlare) {
            const [dz, dy] = trapezoidFlare(angleAt(i)),
              z = a + dz,
              y = R + dy;
            return [side * (sideX(z, y) + 0.004), y, z];
          }
          const z = a + Math.sign(c) * Math.pow(Math.abs(c), 2 / flareShape) * (arch + flare),
            y = R + (arch + flareTop) * Math.pow(Math.max(0, 1 - c * c), 1 / flareShape);
          return [side * (sideX(z, y) + 0.004), y, z];
        });
        const proud = arc.map((p) => [p[0] + side * flareDepth, p[1], p[2]]);
        const low = clearance + 0.01,
          leg = (p, offset) => [side * (sideX(p[2], low) + offset), low, p[2]];
        const lip = [leg(arc[0], 0.006), ...arc, leg(arc[24], 0.006)],
          rim = [
            leg(arc[0], 0.006 + flareDepth * 0.6),
            ...proud,
            leg(arc[24], 0.006 + flareDepth * 0.6),
          ],
          edge = [leg(outer[0], 0.004), ...outer, leg(outer[24], 0.004)];
        // flareFinish 'body' paints them (Bronco Outer Banks, H3); default black plastic.
        const flareMaterial = f.flareFinish === 'body' ? paint : black;
        for (let i = 1; i < lip.length; i++) {
          face(details, [rim[i - 1], rim[i], edge[i], edge[i - 1]], flareMaterial, [side, 0, 0]);
          face(details, [lip[i - 1], lip[i], rim[i], rim[i - 1]], flareMaterial, [side, -1, 0]);
        }
      } else {
        // The rolled edge of the opening: a bevel from the panel out to its lip, and its return.
        const lip = f.cladding ? 0.03 : 0.012,
          reach = f.cladding ? 0.05 : 0.022,
          // Below the hub the edge runs straight down to the sill.
          legs = foot === 0 && R > clearance + 0.05 ? [(R + clearance) / 2, clearance + 0.008] : [],
          rows = [
            ...legs.map((y) => [0, y, a + arch]).reverse(),
            ...arc,
            ...legs.map((y) => [0, y, a - arch]),
          ].map(([, y, z]) => {
            const dy = Math.max(0, y - R),
              dz = z - a,
              run = Math.hypot(dy, dz) || 1,
              oy = Math.min(y + (dy / run) * reach, beltAt(z) - 0.01),
              oz = z + (dz / run) * reach;
            return [
              [side * (sideX(oz, oy) + 0.002), oy, oz],
              [side * (sideX(z, y) + lip), y, z],
              [side * (sideX(z, y) - 0.03), y, z],
            ];
          }),
          m = f.cladding ? black : paint;
        const hub = [side * (track / 2), R, a];
        for (const [k, toward] of [
          [0, [side, 0, 0]],
          [1, undefined],
        ])
          quadMesh(
            details,
            rows.slice(1).map((row, i) => [rows[i][k], row[k], row[k + 1], rows[i][k + 1]]),
            m,
            toward ?? ((q) => hub.map((v, n) => (n ? v - (q[0][n] + q[2][n]) / 2 : 0))),
          );
      }
    }
    // Lower-door cladding (rocker, in rockerFinish: black, grey, chrome or body) and lower
    // bumpers: a skin just proud of the body that follows its section and plan outline around
    // the ends. rockerStrip ('chrome' or 'black') runs a slim bright strip along the lower doors
    // at the rocker's top edge (or 0.12 m above the sill without one).
    const doorFrom = axleRear + arch + flare * 0.5,
      doorTo = axleFront - arch - flare * 0.5;
    // rockerRise (m, or [m, from]) lifts the rocker's top edge toward the rear: eased in from
    // `from` (0-1 of the door run behind the front arch; default 0) to that much extra height
    // at the rear arch, a wedge or swoosh of cladding (Trax, Seagull).
    const [rockerLift, rockerLiftFrom] = Array.isArray(f.rockerRise)
        ? f.rockerRise
        : [f.rockerRise ?? 0, 0],
      rockerTop =
        rockerLift > 0
          ? (z) => {
              const u = Math.max(
                0,
                Math.min(
                  1,
                  ((doorTo - z) / (doorTo - doorFrom) - rockerLiftFrom) /
                    Math.max(0.05, 1 - rockerLiftFrom),
                ),
              );
              return rocker + rockerLift * u * u * (3 - 2 * u);
            }
          : rocker;
    if (rocker > 0) skin(side, doorFrom, doorTo, rockerTop, trimMaterial(f.rockerFinish));
    if (f.rockerStrip && f.rockerStrip !== 'none') {
      const y = rocker > 0 ? rockerTop : 0.12;
      if (typeof y === 'function')
        skin(
          side,
          doorFrom,
          doorTo,
          (z) => y(z) + 0.013,
          trimMaterial(f.rockerStrip),
          (z) => y(z) - 0.013,
          0.006,
        );
      else skin(side, doorFrom, doorTo, y + 0.013, trimMaterial(f.rockerStrip), y - 0.013, 0.006);
    }
    // sideSteps: running boards ('board', a flat step on brackets) or tube steps ('tube', a
    // bent rail with step pads) between the arches below the sill, in sideStepFinish (black or
    // chrome).
    if (f.sideSteps && f.sideSteps !== 'none') {
      const z0 = axleRear + arch + 0.06,
        z1 = axleFront - arch - 0.06,
        zc = (z0 + z1) / 2,
        inner = sideX(zc, clearance) - 0.03,
        outer = Math.max(inner + 0.12, track / 2 + tireW * 0.42),
        y = clearance - 0.07,
        finish = f.sideStepFinish === 'chrome' ? polished : black;
      if (f.sideSteps === 'tube') {
        const x = side * (outer - 0.035);
        path(
          details,
          [
            [side * inner, y + 0.05, z0 - 0.02],
            [x, y, z0 + 0.12],
            [x, y, z1 - 0.12],
            [side * inner, y + 0.05, z1 + 0.02],
          ],
          0.034,
          finish,
        );
        for (const z of [z0 + 0.25, zc, z1 - 0.25])
          details.box([0.075, 0.016, 0.2], [x, y + 0.033, z], black);
      } else {
        details.box([outer - inner, 0.045, z1 - z0], [(side * (inner + outer)) / 2, y, zc], black);
        path(
          details,
          [
            [side * outer, y + 0.012, z0 + 0.02],
            [side * outer, y + 0.012, z1 - 0.02],
          ],
          0.016,
          finish,
        );
      }
      for (const z of [z0 + 0.2, zc, z1 - 0.2])
        details.box([0.1, 0.07, 0.05], [side * (inner - 0.03), y + 0.04, z], black);
    }
    if (bumperTrim[0] > 0) bumper(side, 0, axleFront + arch, L / 2);
    if (bumperTrim[1] > 0) bumper(side, 1, -L / 2, axleRear - arch);
    details.box(
      [0.035, 0.06, WB - arch * 2],
      [
        side * (sideX((axleFront + axleRear) / 2, clearance + 0.045) - 0.012),
        clearance + 0.045,
        (axleFront + axleRear) / 2,
      ],
      f.cladding ? black : paint,
    );
  }
  // Bonnet and deck skins: a crowned panel between crisp edges and the fender tops (deckLift).
  // hoodFinish 'black' or 'roof' (the roof's colour) paints the bonnet between its shut lines
  // (inboard of hoodEdge), so a two-tone band runs bonnet, pillars, roof (i3).
  const bonnetMaterial =
    f.hoodFinish === 'black'
      ? black
      : f.hoodFinish === 'roof'
        ? f.blackRoof
          ? black
          : roofPaint
        : undefined;
  function deck(a, b, isBed = false) {
    const cuts = [...new Set([a, ...panelCuts(zs).filter((z) => z > a && z < b), b])],
      own = isBed ? undefined : a >= cowl ? lines.hoodSections : lines.deckSections,
      fixed = a >= cowl ? deckFractions : rearDeckFractions,
      // A module's own panel lines run along the hood, so its columns move with z.
      fractionsAt = (z) => {
        if (!own) return fixed;
        const us = own(z).map(([u]) => u);
        return [
          ...us
            .slice(1)
            .reverse()
            .map((u) => -u),
          ...us,
        ];
      };
    for (let j = 1; j < cuts.length; j++) {
      const near = fractionsAt(cuts[j - 1]),
        fractions = fractionsAt(cuts[j]);
      for (let k = 1; k < fractions.length; k++) {
        const point = (z, x) => [
          // Between pontoon fenders the side steps in: the bed's floor keeps inside it.
          x * (isBed ? Math.min(topX(z), sideX(z, bedFloor - 0.02) - 0.02) : topX(z)),
          isBed ? bedFloor - 0.02 : deckBase(z) + deckLift(z, x),
          z,
        ];
        const quad = [
          point(cuts[j - 1], near[k - 1]),
          point(cuts[j - 1], near[k]),
          point(cuts[j], fractions[k]),
          point(cuts[j], fractions[k - 1]),
        ];
        face(
          shell,
          quad,
          isBed || inRearPanel(quad)
            ? black
            : bonnetMaterial &&
                a >= cowl &&
                Math.max(Math.abs(fractions[k - 1]), Math.abs(fractions[k])) <= hoodEdge + 1e-9
              ? bonnetMaterial
              : paint,
          [0, 1, 0],
        );
      }
    }
  }
  deck(cowl, L / 2);
  if (cabRake > 0) {
    // The raked cab back is a painted sail down to the bed's front.
    deck(cabBack, rb);
    deck(-L / 2, cabBack, true);
  } else deck(-L / 2, rb, pickup);
  // The floor is square to the rear axle, then runs between the wheels and on inside the
  // tapered, undercut tail, so no daylight falls through behind the seats.
  const floorAft = Math.max(rb, Math.min(axleRear, cowl - 0.4));
  cabin.box(
    [W * 0.87, 0.035, cowl - floorAft],
    [0, clearance + 0.02, (cowl + floorAft) / 2],
    black,
  );
  const wellFront = axleRear + arch + 0.04,
    wellRear = axleRear - arch - 0.04,
    floorEnd = -L / 2 + 0.02,
    floorHalf = (z) =>
      z < wellFront && z > wellRear
        ? W * 0.36
        : Math.min(W * 0.435, sideX(z, clearance + 0.04) - 0.025),
    floorStops = [
      floorAft,
      wellRear,
      wellRear - 0.001,
      (wellRear + floorEnd) / 2,
      floorEnd + 0.12,
      floorEnd,
    ].filter((z, i) => i === 0 || (z < floorAft && z >= floorEnd));
  for (let i = 1; i < floorStops.length; i++) {
    const [a, b] = [floorStops[i - 1], floorStops[i]];
    for (const up of [1, -1]) {
      const y = clearance + 0.02 + up * 0.0175;
      face(
        cabin,
        [
          [-floorHalf(a), y, a],
          [floorHalf(a), y, a],
          [floorHalf(b), y, b],
          [-floorHalf(b), y, b],
        ],
        black,
        [0, up, 0],
      );
    }
  }
  // The low valance strip (clearance + 0.06 to 0.16 m) across each end takes a chrome, grey or
  // body-colour bumper's finish; a black bumper or a black intake band that covers it is black.
  const lowStripMaterial = (b) =>
    bumperFinish[b] !== 'black' && bumperTrim[b] > 0 && bumperIntake[b] < 0.16
      ? bumperMaterial(b)
      : f.cladding || pickup || bumperTrim[b] >= 0.16
        ? black
        : paint;
  // (The strip follows the tucked lower skin; it is drawn with the fascia optics below.)
  if (clearance > 0.18) {
    // A raised body shows what it stands on: an undertray, and on body-on-frame trucks the rails,
    // crossmembers and the live rear axle with its differential, instead of sky under the sills.
    cabin.box([W * 0.58, 0.03, L * 0.86], [0, clearance + 0.005, 0], black);
    if (pickup || rugged) {
      const middle = (axleFront + axleRear) / 2 - L * 0.02;
      for (const side of [-1, 1])
        details.box([0.075, 0.17, L * 0.84], [side * W * 0.26, clearance - 0.07, middle], black);
      // The last crossmember joins the rails' ends.
      const last = Math.max(-L / 2 + 0.35, middle - L * 0.42 + 0.05);
      for (const z of [axleFront - 0.45, axleRear + 0.55, last])
        details.box([W * 0.52, 0.08, 0.08], [0, clearance - 0.08, z], black);
      const hub = track / 2 - tireW * 0.55;
      details.rod([-hub, R, axleRear], [hub, R, axleRear], 0.045, black);
      const diff = details.add(new T.SphereGeometry(0.13, 10, 6), black, [0.04, R, axleRear]);
      diff.scale.set(1, 0.85, 0.9);
      details.rod([0.04, R, axleRear + 0.1], [0, clearance - 0.06, axleRear + 1.1], 0.035, black);
    }
  }
  if (pickup) {
    const floorY = bedFloor;
    // Cab and bed are separate bodies: the bed's front wall stands a hand's width behind the
    // cab back, and its inner walls and rail caps follow the outer rail line (form.deck).
    const bedFront = cabBack - 0.06,
      tailZ = -L / 2 + 0.06,
      railY = (z) => beltAt(z) + 0.006,
      // Inner walls stand 4 cm inside the body's top edge, so a rounded or waisted tail (SSR)
      // never shows them through its quarters.
      wallX = (z) => Math.min(W * 0.43, topX(z) - 0.04);
    const bedCuts = [tailZ, ...zs.filter((z) => z > tailZ && z < cabBack), cabBack];
    for (let x = -W * 0.37; x <= W * 0.38; x += 0.12)
      if (Math.abs(x) < wallX(tailZ) - 0.02)
        details.box(
          [0.018, 0.018, bedFront + L / 2 - 0.12],
          [x, floorY, (-L / 2 + bedFront) / 2],
          black,
        );
    for (const side of [-1, 1]) {
      for (let i = 1; i < bedCuts.length; i++) {
        const a = bedCuts[i - 1],
          b = bedCuts[i],
          c = Math.min(b, bedFront);
        if (a < bedFront)
          face(
            shell,
            [
              [side * wallX(a), floorY, a],
              [side * wallX(c), floorY, c],
              [side * wallX(c), railY(c), c],
              [side * wallX(a), railY(a), a],
            ],
            paint,
            [-side, 0, 0],
          );
        face(
          details,
          [
            [side * (wallX(a) - 0.005), railY(a), a],
            [side * (wallX(b) - 0.005), railY(b), b],
            [side * (topX(b) + 0.004), railY(b), b],
            [side * (topX(a) + 0.004), railY(a), a],
          ],
          black,
          [0, 1, 0],
        );
      }
      // Bed wheel tubs and tiedown eyes.
      details.box([0.24, 0.18, 0.8], [side * W * 0.38, floorY + 0.08, axleRear], black);
      for (const z of [bedFront - 0.15, -L / 2 + 0.22])
        details.ring(0.026, 0.006, [side * W * 0.41, beltAt(z) - 0.13, z], chrome, 'x');
    }
    // tonneau: a body-colour hard cover over the bed at rail height (SSR).
    if (f.tonneau) {
      const cuts = [...bedCuts.filter((z) => z < bedFront), bedFront],
        lid = (z, u) => [u * (wallX(z) + 0.02), railY(z) + 0.012 + 0.02 * (1 - u * u), z];
      for (let i = 1; i < cuts.length; i++)
        for (const [u0, u1] of [
          [-1, -0.5],
          [-0.5, 0],
          [0, 0.5],
          [0.5, 1],
        ])
          face(
            details,
            [lid(cuts[i - 1], u0), lid(cuts[i - 1], u1), lid(cuts[i], u1), lid(cuts[i], u0)],
            paint,
            [0, 1, 0],
          );
    }
    // Cab back and bed front wall.
    for (const z of [cabBack, bedFront])
      face(
        shell,
        [
          [-wallX(z), floorY, z],
          [wallX(z), floorY, z],
          [wallX(z), railY(z), z],
          [-wallX(z), railY(z), z],
        ],
        paint,
        [0, 0, -1],
      );
    rear.box([0.2, 0.035, 0.03], [0, deckEnd - 0.2, -L / 2 - 0.025], black);
    // Cab and bed are separate pressings: a dark shut line divides them from sill to rail.
    const gapZ = cabBack - 0.05,
      low = bottomAt(gapZ) + 0.02,
      top = beltAt(gapZ) - 0.02;
    for (const side of [-1, 1])
      path(
        details,
        rows.map((row) => {
          const y = low + (top - low) * row;
          return [side * (sideX(gapZ, y) + 0.004), y, gapZ];
        }),
        0.008,
        black,
      );
  }
  // Compound roof crown and bowed glazing keep modern silhouettes without texture shading.
  const roofSections = [
    0,
    ...(roofDropRear > roofDrop ? [0.07] : []),
    0.15,
    ...(roofDropRear > roofDrop ? [0.25] : []),
    0.35,
    0.5,
    0.65,
    0.85,
    1,
  ]
    .map((t) => rr + (rf - rr) * t)
    // Keep the header station itself (rr + (rf - rr) * 1 can miss rf by a rounding error, which
    // dropped it and opened a slot between the windshield header and the cap: Transit).
    .map((z) => (Math.abs(z - rf) < 1e-9 ? rf : z))
    .filter((z) => !capRun || z < rf - capRun || z === rf)
    .concat(capRun ? [1, 0.75, 0.5, 0.32, 0.18, 0.07].map((s) => rf - capRun * s) : [])
    .sort((a, b) => a - b);
  if (lines.roofStations)
    for (const z of lines.roofStations)
      if (z > rr && z < rf && !roofSections.some((other) => Math.abs(other - z) < 0.03)) {
        roofSections.push(z);
        roofSections.sort((a, b) => a - b);
      }
  const across = [-1, -0.75, -0.4, 0, 0.4, 0.75, 1];
  const roofPoint = (z, u) => [u * roofWAt(z), roofEdge(z) + roofCrown * (1 - u * u), z];
  // roofBubble (m) sinks a shallow valley roofBubbleWidth (/W, default 0.25) wide down the
  // roof's centre between two crowns, a double-bubble roof; it fades out over 0.15 m at both
  // headers so the glass still meets the roof (Supra, Zagato bodies).
  const roofBubble = f.openTop ? 0 : Math.max(0, f.roofBubble ?? 0),
    bubbleHalf = (W * (f.roofBubbleWidth ?? 0.25)) / 2,
    roofAcross = roofBubble
      ? [-1, -0.75, -0.55, -0.38, -0.22, -0.1, 0, 0.1, 0.22, 0.38, 0.55, 0.75, 1]
      : across,
    bubblePoint = (z, u) => {
      const p = roofPoint(z, u),
        k = Math.max(0, 1 - Math.abs(p[0]) / bubbleHalf),
        fade = Math.max(0, Math.min(1, (rf - z) / 0.15, (z - rr) / 0.15));
      p[1] -= roofBubble * fade * Math.sin((k * Math.PI) / 2) ** 2;
      return p;
    };
  for (let i = 1; !f.openTop && i < roofSections.length; i++) {
    for (let j = 1; j < roofAcross.length; j++)
      face(
        shell,
        roofBubble
          ? [
              bubblePoint(roofSections[i - 1], roofAcross[j - 1]),
              bubblePoint(roofSections[i - 1], roofAcross[j]),
              bubblePoint(roofSections[i], roofAcross[j]),
              bubblePoint(roofSections[i], roofAcross[j - 1]),
            ]
          : [
              roofPoint(roofSections[i - 1], across[j - 1]),
              roofPoint(roofSections[i - 1], across[j]),
              roofPoint(roofSections[i], across[j]),
              roofPoint(roofSections[i], across[j - 1]),
            ],
        f.blackRoof ? black : f.roofGlass ? roofGlass : roofPaint,
        [0, 1, 0],
      );
  }
  for (const z of f.openTop ? [] : [rf, rr])
    path(
      details,
      across.map((u) => roofPoint(z, u)),
      lines.windows ? 0.009 : 0.024,
      f.blackRoof ? black : roofPaint,
    );
  // roofFrame (m): over a glass roof, a rail that wide along each roof edge from header to
  // header in the roof colour, so the canopy has a frame (Lucid Air's satin-silver frame; pair
  // it with aPillar and dPillar 'roof').
  if (f.roofFrame > 0 && f.roofGlass && !f.openTop)
    for (const side of [-1, 1])
      for (let i = 1; i < roofSections.length; i++) {
        const a = roofSections[i - 1],
          b = roofSections[i],
          rail = (z, inner) => {
            const u = side * (inner ? Math.max(0, 1 - f.roofFrame / roofWAt(z)) : 1),
              p = roofPoint(z, u);
            return [p[0], p[1] + 0.003, z];
          };
        face(
          details,
          [rail(a, false), rail(b, false), rail(b, true), rail(a, true)],
          f.blackRoof ? black : roofPaint,
          [0, 1, 0],
        );
      }
  // Bowed windshield and backlight: each pane bulges along its normal, so its foot stands
  // steeper and its head runs into the roof. Pillars and side glass share the same edge.
  const rearGlassWidth = f.rearGlassWidth ?? Math.min(sill, topX(rb) - 0.006) / W;
  // A pane's foot follows the hood or deck section it stands on (deckLift), easing to the belt
  // at its corners so the side glass sills meet it.
  const footLift = (z, width) => {
    const k = Math.min(1, width / topX(z));
    return (u) => deckLift(z, u * k) - deckLift(z, k) * u * u;
  };
  const screens = {
    front: {
      zBase: cowl,
      zTop: rf,
      baseY: (lines.belt ? beltLine(cowl) : belt) + cowlStep,
      topY: frontGlassY,
      width: sill,
      topWidth: roofW,
      bow: f.windshieldBow ?? (boxy ? 0.012 : 0.035),
      wrap: f.windshieldWrap ?? (boxy ? 0.02 : 0.07),
      lift: footLift(cowl, sill),
    },
    rear: {
      zBase: rb,
      zTop: rr,
      baseY: glassFootY,
      topY: rearY,
      // rearGlassWidth (half-width / W at the base) narrows a tumblehome tailgate glass, so
      // broad D pillars show from behind.
      width: W * rearGlassWidth,
      topWidth: roofWAt(rr),
      bow: f.rearBow ?? (boxy ? 0 : sedanLike ? 0.05 : 0.025),
      wrap: f.rearWrap ?? (boxy ? 0 : 0.045),
      lift: pickup ? () => 0 : footLift(rb, W * rearGlassWidth),
    },
  };
  // Panes also wrap in plan view: the base corners sit back from the centre line, so the
  // pillar foot is behind the cowl, while the head meets the straight roof header.
  const screenPoint = ({ zBase, zTop, baseY, topY, width, topWidth, bow, wrap, lift }, t, u) => {
    const dz = zTop - zBase,
      dy = topY - baseY,
      length = Math.hypot(dz, dy) || 1,
      bulge = bow * 4 * t * (1 - t);
    return [
      u * (width * (1 - t) + topWidth * t),
      baseY +
        dy * t +
        lift(u) * (1 - t) +
        roofCrown * t * (1 - u * u) +
        (Math.abs(dz) / length) * bulge,
      zBase +
        dz * t +
        ((Math.sign(-dz) * dy) / length) * bulge +
        Math.sign(dz) * wrap * u * u * (1 - t),
    ];
  };
  const screenSteps = [0, 0.2, 0.4, 0.6, 0.8, 1];
  // lid (0-1) paints the pane's lower part as a body-colour panel: a mid-engine car's engine
  // cover behind the cabin (engineLid, a fraction of the backlight from its base).
  function windscreen(screen, normal, lid = 0) {
    const point = (t, u) => screenPoint(screen, t, u);
    const steps = [
      ...new Set([0, 0.2, 0.4, 0.6, 0.8, 1, ...(lid > 0 && lid < 1 ? [lid] : [])]),
    ].sort((a, b) => a - b);
    for (let i = 1; i < steps.length; i++)
      for (let j = 1; j < across.length; j++)
        face(
          steps[i] <= lid ? shell : windows,
          [
            point(steps[i - 1], across[j - 1]),
            point(steps[i - 1], across[j]),
            point(steps[i], across[j]),
            point(steps[i], across[j - 1]),
          ],
          steps[i] <= lid ? paint : glass,
          normal,
        );
    if (lid > 0 && lid < 1)
      path(
        details,
        across.map((u) => point(lid, u)),
        0.016,
        black,
      );
    path(
      details,
      across.map((u) => point(0, u)),
      lines.windows ? 0.011 : 0.024,
      black,
    );
  }
  windscreen(screens.front, [0, 1, 1]);
  if (f.windshieldTop !== undefined) {
    const header = (u) => [u * roofW, frontGlassY + roofCrown * (1 - u * u), rf];
    for (let i = 1; !capRun && !f.openTop && i < across.length; i++)
      face(
        shell,
        [
          header(across[i - 1]),
          header(across[i]),
          roofPoint(rf, across[i]),
          roofPoint(rf, across[i - 1]),
        ],
        paint,
        [0, 0, 1],
      );
    path(details, across.map(header), 0.022, black);
  }
  if (f.openTop) {
    // An open car's windshield stands in a real frame: a black header of box section along the
    // pane's top edge (the A pillars carry the body colour), not a thin hoop over the cabin.
    const frame = across.map((u) => {
      const top = screenPoint(screens.front, 1, u),
        below = screenPoint(screens.front, 0.86, u),
        dy = top[1] - below[1],
        dz = top[2] - below[2],
        run = Math.hypot(dy, dz) || 1,
        up = [0, dy / run, dz / run],
        out = [0, -dz / run, dy / run];
      const at = (p, a, b) => p.map((v, k) => v + up[k] * a + out[k] * b);
      return [
        at(below, 0, 0.007),
        at(top, 0.045, 0.007),
        at(top, 0.045, -0.032),
        at(below, 0, -0.025),
      ];
    });
    for (let j = 1; j < across.length; j++)
      for (let k = 1; k < 4; k++)
        face(
          details,
          [frame[j - 1][k - 1], frame[j][k - 1], frame[j][k], frame[j - 1][k]],
          black,
          k === 1 ? [0, 0.4, 1] : k === 2 ? [0, 1, 0] : [0, -0.4, -1],
        );
    for (const j of [0, across.length - 1])
      face(details, frame[j], black, [Math.sign(across[j]), 0, 0]);
  }
  if (!f.openTop && !f.cargoVan) windscreen(screens.rear, [0, 1, -1], f.engineLid ?? 0);
  // Close the wedge between the straight hood (or deck) edge and the wrapped pane foot.
  for (const [screen, edgeZ, material, normal] of [
    [screens.front, cowl, black, [0, 1, 0]],
    ...(!f.openTop && !f.cargoVan ? [[screens.rear, rb, paint, [0, 1, 0]]] : []),
  ])
    if (screen.wrap)
      for (let j = 1; j < across.length; j++) {
        const a = screenPoint(screen, 0, across[j - 1]),
          b = screenPoint(screen, 0, across[j]),
          // The wedge starts on the hood (deck) skin's own edge.
          edge = (p) => [p[0], deckBase(edgeZ) + deckLift(edgeZ, p[0] / topX(edgeZ)), edgeZ];
        face(shell, [edge(a), edge(b), b, a], material, normal);
      }
  // deckFairings (m): two body-colour headrest fairings on an open car's rear deck, centred
  // behind the seats, that high at the cockpit's rear edge and fading into the deck over
  // deckFairingLength (fraction of the deck, default 0.6); they replace the folded-top cover
  // and roll hoops (Solstice, Z4, Boxster).
  const deckFairings = f.openTop && f.deckFairings > 0 ? f.deckFairings : 0;
  if (deckFairings) {
    const run = (rb + L / 2) * Math.min(0.95, f.deckFairingLength ?? 0.6),
      half = 0.16,
      deckY = (x, z) => deckBase(z) + deckLift(z, x / topX(z)),
      across = [-1, -0.75, -0.4, 0, 0.4, 0.75, 1],
      rise = (v) => Math.pow(Math.max(0, 1 - v * v), 0.7);
    for (const xc of [-W * 0.24, W * 0.24]) {
      const section = [0, 0.1, 0.22, 0.36, 0.5, 0.65, 0.8, 1].map((k) => {
        const z = rb - 0.02 - run * k,
          h = deckFairings * (1 - 3 * k * k + 2 * k * k * k),
          w = half * (1 - 0.35 * k);
        return across.map((v) => {
          const x = xc + v * w;
          return [x, deckY(x, z) + h * rise(v) - 0.004, z];
        });
      });
      for (let i = 1; i < section.length; i++)
        for (let j = 1; j < across.length; j++)
          face(
            details,
            [section[i - 1][j - 1], section[i - 1][j], section[i][j], section[i][j - 1]],
            paint,
            [0, 1, 0],
          );
      face(details, section[0], paint, [0, 0, 1]);
    }
  }
  if (f.openTop) {
    // An actual open passenger cell: folded fabric, rear bulkhead and two roll hoops.
    const deckY = beltLine(rb);
    const bulkhead = deckY + 0.02 - clearance;
    cabin.box([W * 0.84, bulkhead, 0.05], [0, clearance + bulkhead / 2, rb + 0.04], black);
    if (!deckFairings && !omit.has('tonneau'))
      details.box([W * 0.7, 0.065, 0.2], [0, deckY + 0.035, rb - 0.12], black);
    for (const x of deckFairings ? [] : [-W * 0.23, W * 0.23])
      path(
        details,
        [
          [x - 0.13, deckY, rb + 0.08],
          [x - 0.13, H - 0.21, rb + 0.08],
          [x + 0.13, H - 0.21, rb + 0.08],
          [x + 0.13, deckY, rb + 0.08],
        ],
        0.025,
        chrome,
      );
  }
  const bz = f.bPillar !== undefined ? L * f.bPillar : pickup ? -L * 0.02 : -L * 0.06;
  // Rear doors end over the rear wheel, wherever the rear glass is: an SUV or hatchback carries a
  // quarter window and a C pillar behind them. Two-door cars have one long door, not a door
  // reaching back to the rear screen.
  const rearShut =
    f.rearDoor !== undefined
      ? L * f.rearDoor
      : pickup || sedanLike
        ? rb + 0.18
        : Math.max(rb + 0.18, axleRear - arch * 0.3);
  const coupeShut = Math.max(rb + 0.2, cowl - (f.doorLength ?? 1.22));
  // Blind rear quarter / broad C pillar: dloEnd (z/L) ends the side glass at the belt and
  // dloEndTop (z/L) at the roof edge (default: parallel to the rear glass); dloEndBulge (m) bows
  // that edge rearward into a D-shaped window.
  const blindQuarter =
    f.dloEnd !== undefined && !f.cargoVan && !f.openTop
      ? {
          end: Math.max(rb + 0.05, L * f.dloEnd),
          top: Math.min(
            rf - 0.1,
            Math.max(
              rr + 0.03,
              f.dloEndTop !== undefined ? L * f.dloEndTop : L * f.dloEnd + rr - rb,
            ),
          ),
          bulge: f.dloEndBulge ?? 0,
        }
      : undefined;
  // Half-width of the side glass's lower edge (the window sill) at z: a straight line from the
  // backlight's foot to the windshield's, which pillars, posts and sill ledges stand on.
  const glassX = (z) => {
    const z0 = rb + screens.rear.wrap,
      z1 = cowl - screens.front.wrap,
      k = Math.max(0, Math.min(1, (z - z0) / (z1 - z0)));
    return screens.rear.width + (sill - screens.rear.width) * k;
  };
  // Window frames and the B pillar carry some visual mass, as the real seals and pillars do.
  // frameRadius (m) thins them for frameless coupes; frameFinish ('black', 'chrome', 'body')
  // gives the window surround a chrome or body-colour finish.
  const frameRadius = f.frameRadius ?? 0.028,
    frameMaterial = { chrome, body: paint }[f.frameFinish] ?? black;
  // Pillars behind the B pillar, each 'black', 'body' or 'roof' (default black with blackPillar,
  // else body): cPillar the post between the rear door glass and a quarter window (and any
  // dloSplit pillar); dPillar the rearmost pillar between the side glass and the rear glass (a
  // sedan's C pillar, the blind quarter of a dloEnd body), so a body-colour D pillar can stand
  // behind black A to C pillars (Soul) or a gloss-black D pillar behind body-colour ones.
  const pillarFinishes = { black, body: paint, roof: f.blackRoof ? black : roofPaint },
    cPillarMaterial = pillarFinishes[f.cPillar] ?? (f.blackPillar ? black : paint),
    dPillarMaterial = pillarFinishes[f.dPillar] ?? (f.blackPillar ? black : paint);
  // A module's own daylight opening: painted panels round the outline it draws, a black band
  // inside that, and the panes between its posts, all on the one surface from belt to roof edge.
  const ownWindows = f.openTop ? undefined : lines.windows,
    pillarTrim = [];
  // The side glass surface by side, for a module's own lines and patches on the greenhouse.
  const glassOn = {};
  function drawWindows(side, upper) {
    // `left` and `right` entries differ from the shared ones (asymmetric doors); left is +X.
    const own = { ...ownWindows, ...ownWindows[side > 0 ? 'left' : 'right'] };
    const edge = upper.map((p) => [Math.abs(p[0]), p[1], p[2]]).sort((a, b) => a[2] - b[2]);
    const along = (z, k) => {
      let i = 1;
      while (i < edge.length - 1 && edge[i][2] < z) i++;
      const [a, b] = [edge[i - 1], edge[i]],
        t = Math.max(0, Math.min(1, (z - a[2]) / (b[2] - a[2] || 1)));
      return a[k] + (b[k] - a[k]) * t;
    };
    const top = (z) => along(z, 1),
      zMin = edge[0][2],
      zMax = edge.at(-1)[2];
    // Behind the glass the quarter runs down into the body side: no ledge under it to shade.
    const windowEnd = Math.min(...own.outline.map(([z]) => z)) * L;
    const footX = (z) => {
      const k = Math.max(0, Math.min(1, (windowEnd - z) / 0.1));
      return glassX(z) + (Math.max(glassX(z), sideX(z, beltLine(z) - 0.002)) - glassX(z)) * k;
    };
    const on = ([z, y], lift = 0) => {
      const low = beltLine(z),
        t = Math.max(0, Math.min(1, (y - low) / Math.max(0.02, top(z) - low)));
      return [side * (footX(z) + (along(z, 0) - footX(z)) * t + lift), y, z];
    };
    glassOn[side] = on;
    const feet = zs.filter((z) => z > zMin + 0.01 && z < zMax - 0.01);
    const panels = windowPanels(own, {
      L,
      H,
      foot: beltLine,
      top,
      zMin,
      zMax,
      border: [...feet, zMax]
        .map((z) => [z, beltLine(z)])
        .concat(
          edge
            .slice(0, -1)
            .reverse()
            .map(([, y, z]) => [z, y]),
        ),
    });
    const fill = (d, outer, holes, material, lift = 0) => {
      const batches = new Map();
      for (const tri of fillPolygon(outer, holes)) {
        const m = typeof material === 'function' ? material(tri) : material;
        if (!batches.has(m)) batches.set(m, []);
        batches.get(m).push(tri.map((p) => on(p, lift)));
      }
      for (const [m, triangles] of batches)
        quadMesh(
          d,
          triangles.map((t) => [...t, t[2]]),
          m,
          [side, 0, 0],
        );
    };
    const zs0 = panels.outline.map(([z]) => z),
      back = Math.min(...zs0),
      ys0 = panels.outline.map(([, y]) => y),
      high = Math.max(...ys0),
      finishes = { black, body: paint, roof: f.blackRoof ? black : roofPaint };
    fill(shell, panels.border, [panels.outline], (tri) => {
      const z = (tri[0][0] + tri[1][0] + tri[2][0]) / 3,
        y = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
      if (z < back + 0.03) return finishes[own.quarter] ?? dPillarMaterial;
      if (y > high - 0.06) return finishes[own.header] ?? finishes.roof;
      return finishes[f.aPillar ?? (f.blackPillar || f.blackRoof ? 'black' : 'body')];
    });
    fill(details, panels.outline, panels.panes, black, 0.001);
    for (const { finish, poly } of panels.painted)
      if (poly.length > 2) fill(details, poly, [], finishes[finish] ?? paint, 0.004);
    for (const pane of panels.glass) fill(windows, pane, [], glass, -0.002);
    // Inside, one trim panel covers the A pillar from the windshield's edge round to the first
    // window, so no body colour shows between the pieces of the roof's lining.
    const frontEdge = (y) => {
        let z = -Infinity;
        for (const pane of panels.panes) {
          const ys = pane.map((p) => p[1]),
            at = Math.max(Math.min(...ys) + 0.001, Math.min(Math.max(...ys) - 0.001, y));
          for (const [i, p] of pane.entries()) {
            const q = pane[(i + 1) % pane.length];
            if (p[1] > at !== q[1] > at)
              z = Math.max(z, p[0] + ((q[0] - p[0]) * (at - p[1])) / (q[1] - p[1]));
          }
        }
        return z;
      },
      trim = [0, 0.2, 0.4, 0.6, 0.8, 0.94].map((t) => {
        const [, y] = screenPoint(screens.front, t, side),
          fore = screenPoint(screens.front, t, side * 0.955),
          aft = on([Math.min(frontEdge(y), fore[2] - 0.03), y], -0.012),
          a = [fore[0], fore[1] - 0.008, fore[2] - 0.012];
        // Rounded toward the driver.
        return [a, a.map((v, k) => (v + aft[k]) / 2 - [side * 0.03, 0, 0.012][k]), aft];
      });
    for (let i = 1; i < trim.length; i++)
      for (const k of [1, 2])
        pillarTrim.push([trim[i - 1][k - 1], trim[i][k - 1], trim[i][k], trim[i - 1][k]]);
    if (panels.trim.length) {
      const w = own.trimWidth ?? 0.012,
        m = { chrome: polished, body: paint }[own.trim] ?? black;
      quadMesh(
        details,
        panels.trim.flatMap(([p, q]) => {
          const run = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
            // Outward of a counterclockwise outline.
            n = [((q[1] - p[1]) / run) * w, (-(q[0] - p[0]) / run) * w],
            out = (a) => [a[0] + n[0], a[1] + n[1]];
          return [
            [on(p, 0.007), on(q, 0.007), on(out(q), 0.007), on(out(p), 0.007)],
            [on(p, 0), on(q, 0), on(q, 0.007), on(p, 0.007)],
          ];
        }),
        m,
        [side, 0.2, 0],
      );
    }
  }
  for (const side of [-1, 1]) {
    const aPillar = screenSteps.map((t) => screenPoint(screens.front, t, side));
    const cPillar = screenSteps.map((t) => screenPoint(screens.rear, t, side));
    const points = [
      aPillar[0],
      [side * roofW, roofY, rf],
      [side * roofWAt(rr), rearY, rr],
      cPillar[0],
    ];
    // Side glass stops dloDrop below the roof edge on bodies with a painted band or drip rail
    // above the windows (vans, off-roaders); the pillars above that line are painted.
    const dloDrop = ownWindows ? 0 : (f.dloDrop ?? 0);
    // dloFall (m) lowers the glass top line further toward the rear, from the B pillar to the
    // rear header, so the side glass narrows into a pointed quarter (Prius, Supra, Saab); the
    // band above it is painted like dloDrop's.
    const dloFall = ownWindows ? 0 : (f.dloFall ?? 0),
      dropAt = (z) =>
        dloDrop + dloFall * Math.pow(Math.max(0, Math.min(1, (bz - z) / (bz - rr))), 1.5),
      dropped = dloDrop > 0 || dloFall > 0;
    const clipPillar = (pillar, limitY) => {
      const k = pillar.findIndex((p) => p[1] > limitY);
      if (k <= 0) return { below: pillar.slice(0, -1), above: [], cut: undefined };
      const a = pillar[k - 1],
        b = pillar[k],
        t = (limitY - a[1]) / (b[1] - a[1]),
        cut = a.map((v, i) => v + (b[i] - v) * t);
      return { below: pillar.slice(0, k), above: pillar.slice(k), cut };
    };
    const frontClip = clipPillar(aPillar, roofEdge(rf) - dropAt(rf)),
      rearClip = clipPillar(cPillar, roofEdge(rr) - dropAt(rr));
    // The glass's lower edge from the rear forward to the A pillar's foot: up a beltKink and
    // down a beltDip notch under the mirror.
    const glassEnd = blindQuarter ? blindQuarter.end : rb + screens.rear.wrap;
    const sillStations = [
      ...(beltKink > 0 ? [1, 0.75, 0.5, 0.25, 0].map((k) => kinkZ - kinkRun * k) : []),
      ...(beltDip > 0 ? [dipEnd - dipRamp, dipEnd, aPillar[0][2]] : []),
      ...(cowlStep > 0 ? [0, 0.5, 1].map((k) => cowlFoot - cowlRun * k) : []),
    ];
    if (beltStep > 0) {
      sillStations.push(...[1, 0.5, 0].map((k) => beltStepZ - (beltStepZ - beltStepBack) * k));
      sillStations.sort((a, b) => a - b);
    }
    if (cowlStep > 0) {
      const sorted = [...new Set(sillStations)].sort((a, b) => a - b);
      sillStations.splice(0, sillStations.length, ...sorted);
    }
    const sillPoints = sillStations
      .filter((z) => z > glassEnd + 0.005 && z <= aPillar[0][2])
      .map((z) => [side * glassX(z), beltLine(z), z]);
    const windowOutline = dropped
      ? [
          ...frontClip.below,
          frontClip.cut,
          ...roofSections.toReversed().map((z) => [side * roofWAt(z), roofEdge(z) - dropAt(z), z]),
          rearClip.cut,
          ...rearClip.below.toReversed(),
        ].filter(Boolean)
      : [
          ...aPillar.slice(0, -1),
          ...roofSections.toReversed().map((z) => [side * roofWAt(z), roofEdge(z), z]),
          ...cPillar.slice(0, -1).toReversed(),
        ];
    const fullOutline = [...windowOutline, ...sillPoints];
    // Side glass in its frame. dloSplit (z/L at the belt, or a list) stands a body-colour pillar
    // dloSplitWidth (m) wide across it, its top dloSplitRake (m) further back: the FJ's thick C
    // pillar ahead of its wraparound quarter, a 911's quarter window behind the door glass.
    const splits = f.dloSplit === undefined ? [] : [f.dloSplit].flat();
    function sideGlass(outline) {
      // Clip the outline (in side view, z and y) to the side of the line through (z0, y0) and
      // (z1, y1) where keep(sign) holds.
      const clip = (poly, [z0, y0], [z1, y1], keep) => {
        const s = (p) => (z1 - z0) * (p[1] - y0) - (y1 - y0) * (p[2] - z0);
        const out = [];
        for (let i = 0; i < poly.length; i++) {
          const a = poly[i],
            b = poly[(i + 1) % poly.length],
            sa = s(a),
            sb = s(b);
          if (keep(sa)) out.push(a);
          if (keep(sa) !== keep(sb)) out.push(a.map((v, k) => v + ((b[k] - v) * sa) / (sa - sb)));
        }
        return out;
      };
      const yLow = Math.min(...outline.map((p) => p[1])) - 0.05,
        yHigh = Math.max(...outline.map((p) => p[1])) + 0.05;
      const cut = (z) => {
        const rake = (f.dloSplitRake ?? 0) / Math.max(0.1, yHigh - yLow);
        return [
          [z, yLow],
          [z - rake * (yHigh - yLow), yHigh],
        ];
      };
      let pieces = [outline];
      for (const at of splits) {
        const half = (f.dloSplitWidth ?? 0.12) / 2,
          [a0, a1] = cut(L * at + half),
          [b0, b1] = cut(L * at - half);
        const next = [];
        for (const poly of pieces) {
          // Ahead of the pillar, behind it, and the pillar itself (painted, just outboard).
          next.push(clip(poly, a0, a1, (v) => v < 0));
          next.push(clip(poly, b0, b1, (v) => v > 0));
          const pillar = clip(
            clip(poly, a0, a1, (v) => v >= 0),
            b0,
            b1,
            (v) => v <= 0,
          );
          if (pillar.length > 2)
            face(
              shell,
              pillar.map(([x, y, z]) => [x + side * 0.004, y, z]),
              cPillarMaterial,
              [side, 0, 0],
            );
        }
        pieces = next.filter((poly) => poly.length > 2);
      }
      for (const poly of pieces) {
        face(windows, poly, glass, [side, 0, 0]);
        path(details, [...poly, poly[0]], frameRadius, frameMaterial);
      }
    }
    if (dropped && !f.openTop && !f.cargoVan && !ownWindows) {
      for (let i = 1; i < roofSections.length; i++) {
        const a = roofSections[i - 1],
          b = roofSections[i];
        face(
          shell,
          [
            [side * roofWAt(a), roofEdge(a) - dropAt(a), a],
            [side * roofWAt(b), roofEdge(b) - dropAt(b), b],
            [side * roofWAt(b), roofEdge(b), b],
            [side * roofWAt(a), roofEdge(a), a],
          ],
          f.blackPillar || f.blackRoof ? black : roofPaint,
          [side, 0, 0],
        );
      }
      for (const [clip, z] of [
        [frontClip, rf],
        [rearClip, rr],
      ])
        if (clip.cut)
          face(
            shell,
            [clip.cut, ...clip.above, [side * roofWAt(z), roofEdge(z) - dropAt(z), z]],
            f.blackPillar || f.blackRoof ? black : roofPaint,
            [side, 0, 0],
          );
      // alpine (count): small glazed lights in that band over the rear seats (Defender).
      for (let i = 0; i < (f.alpine ?? 0); i++) {
        const span = (Math.min(bz, rf) - rr - 0.1) / f.alpine,
          z1 = Math.min(bz, rf) - 0.06 - span * i,
          z0 = z1 - span + 0.07;
        const at = (z, k) => {
          const d = dropAt(z);
          return [side * (roofWAt(z) + 0.004), roofEdge(z) - d + 0.03 + (d - 0.055) * k, z];
        };
        const pane = [at(z0, 0), at(z1, 0), at(z1, 1), at(z0, 1)];
        if (dropAt(z0) > 0.09) {
          face(windows, pane, glass, [side, 0, 0]);
          path(details, [...pane, pane[0]], 0.014, black);
        }
      }
    }
    if (f.cargoVan && !ownWindows) {
      const splitBottom = [side * glassX(bz), beltLine(bz), bz];
      const splitTop = [side * roofWAt(bz), frontGlassY, bz];
      const frontTop = aPillar.at(-1);
      face(windows, [...aPillar, splitTop, splitBottom, ...sillPoints], glass, [side, 0, 0]);
      const capCuts = [rf, ...roofSections.filter((z) => z < rf && z > bz).toReversed(), bz];
      const sillAt = (z) => frontTop.map((v, i) => v + ((splitTop[i] - v) * (z - rf)) / (bz - rf));
      for (let i = 1; i < capCuts.length; i++) {
        const a = capCuts[i - 1],
          b = capCuts[i];
        face(
          shell,
          [
            sillAt(a),
            sillAt(b),
            [side * roofWAt(b), roofEdge(b), b],
            [side * roofWAt(a), roofEdge(a), a],
          ],
          paint,
          [side, 0, 0],
        );
      }
      // The cargo side starts at the B pillar's full height, so no slot opens above the cab door.
      // Vertical strips (not one fan of slivers) keep its flat shading even.
      const cargoCuts = [bz, ...roofSections.filter((z) => z < bz).toReversed()];
      const lowAt = (z) =>
        splitBottom.map((v, i) => v + ((points[3][i] - v) * (z - bz)) / (points[3][2] - bz));
      for (let i = 1; i < cargoCuts.length; i++) {
        const a = cargoCuts[i - 1],
          b = cargoCuts[i];
        face(
          shell,
          [
            lowAt(a),
            lowAt(b),
            [side * roofWAt(b), roofEdge(b), b],
            [side * roofWAt(a), roofEdge(a), a],
          ],
          paint,
          [side, 0, 0],
        );
      }
      face(shell, [lowAt(rr), points[3], [side * roofWAt(rr), rearY, rr]], paint, [side, 0, 0]);
      path(details, [...aPillar, splitTop, splitBottom, ...sillPoints, aPillar[0]], 0.024, black);
      const insetX = side * (glassX(bz) - 0.002);
      for (const y of [belt + 0.18, roofY - 0.2])
        details.rod([insetX, y, rb + 0.18], [insetX, y, bz - 0.18], 0.008, paint);
    } else if (!f.openTop && blindQuarter && !ownWindows) {
      // The side glass ends at dloEnd (at the belt) / dloEndTop (at the roof edge) along a
      // straight or D-shaped edge; body colour fills the quarter from there to the rear glass.
      const foot = cPillar[0];
      const edge = [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => {
        const z =
            blindQuarter.end +
            (blindQuarter.top - blindQuarter.end) * t -
            blindQuarter.bulge * 4 * t * (1 - t),
          low = [side * glassX(z), beltLine(z), z],
          top = [side * roofWAt(z), roofEdge(z) - dropAt(z), z];
        return low.map((v, i) => (i === 2 ? z : v + (top[i] - v) * t));
      });
      const glassOutline = [
        ...windowOutline.filter((p) => p[2] > blindQuarter.top + 0.01),
        ...edge.toReversed(),
        ...sillPoints,
      ];
      sideGlass(glassOutline);
      const pillarTop = dropped
        ? [rearClip.cut, ...rearClip.below.toReversed()]
        : cPillar.toReversed();
      face(
        shell,
        [
          foot,
          ...edge,
          ...roofSections
            .filter((z) => z < blindQuarter.top - 0.01 && z > rr + 0.01)
            .toReversed()
            .map((z) => [side * roofWAt(z), roofEdge(z) - dropAt(z), z]),
          ...pillarTop.filter(Boolean).slice(0, -1),
        ],
        dPillarMaterial,
        [side, 0, 0],
      );
      if (f.quarterApplique > 0) quarterAppliqueAt(edge[0], edge.at(-1));
    } else if (ownWindows) {
      drawWindows(side, windowOutline);
    } else if (!f.openTop) {
      sideGlass(fullOutline);
    } else details.rod(points[0], points[3], 0.024, black);
    // ventWindow: true divides a quarter vent from the front door glass with a post; 'sail' fills
    // that corner with the black mirror sail most vans and trucks carry instead.
    if (f.ventWindow && !f.openTop && !ownWindows) {
      const foot = aPillar[0],
        sail = f.ventWindow === 'sail',
        back = foot[2] - (sail ? 0.22 : 0.3),
        low = [side * glassX(back), beltLine(back), back];
      if (sail) {
        const up = screenPoint(screens.front, Math.min(0.6, 0.22 / (frontGlassY - belt)), side);
        face(
          details,
          [foot, low, up].map(([x, y, z]) => [x + side * 0.006, y, z]),
          black,
          [side, 0, 0],
        );
      } else {
        // The post stands upright to the A pillar, or to the window top behind a raked one.
        const t = (foot[2] - back) / (foot[2] - rf);
        details.rod(
          low,
          t < 1
            ? screenPoint(screens.front, t, side)
            : [side * roofWAt(back), roofEdge(back) - dropAt(back), back],
          frameRadius * 0.8,
          black,
        );
      }
    }
    // The A pillar takes the body colour, or black with blackPillar / blackRoof (two-tone roofs
    // carry it down the pillars); aPillar ('body', 'black', 'roof') overrides.
    path(
      details,
      aPillar,
      ownWindows ? 0.022 : rugged ? 0.045 : 0.04,
      { black, roof: roofPaint, body: paint }[
        f.aPillar ?? (f.blackPillar || f.blackRoof ? 'black' : 'body')
      ] ?? paint,
    );
    const quarterWidth = pickup ? 0.1 : raggedQuarter();
    function raggedQuarter() {
      return rugged ? 0.12 : s.bodyStyle === 'sedan' || s.bodyStyle === 'coupe' ? 0.25 : 0.18;
    }
    if (!f.openTop && !blindQuarter && !ownWindows) {
      const quarterFoot = [points[3][0], beltLine(rb + quarterWidth), rb + quarterWidth],
        quarterHead = [points[2][0], roofEdge(rr + quarterWidth * 0.45), rr + quarterWidth * 0.45];
      face(shell, [quarterFoot, ...cPillar, quarterHead], dPillarMaterial, [side, 0, 0]);
      if (f.quarterApplique > 0) quarterAppliqueAt(quarterFoot, quarterHead);
      // dPillarFin (0-1): a body-colour fin over a black D pillar, from its front foot at the
      // belt rising rearward to that share of the pillar's height at the rear glass edge
      // (the Traverse's shark fin).
      if (f.dPillarFin > 0) {
        const finRise = Math.min(0.95, f.dPillarFin),
          tip = screenPoint(screens.rear, finRise, side);
        face(
          details,
          [quarterFoot, ...cPillar.filter((_, i) => screenSteps[i] < finRise), tip].map(
            ([x, y, z]) => [x + side * 0.005, y, z],
          ),
          paint,
          [side, 0, 0],
        );
      }
    }
    // quarterApplique (m): a black triangle at the front of the rear quarter, quarterApplique
    // wide along the belt and running to a point at the glass's rear top corner (the Prius's
    // C-pillar piece over the hidden rear door handle, the Onix's gloss kick).
    function quarterAppliqueAt(low, top) {
      const z = Math.max(rb + 0.02, low[2] - f.quarterApplique);
      face(
        details,
        [low, [side * glassX(z), beltLine(z), z], top].map(([x, y, pz]) => [
          x + side * 0.005,
          y,
          pz,
        ]),
        black,
        [side, 0, 0],
      );
    }
    // beltTrim ('chrome', 'black'): a slim moulding along the side glass's lower edge only, from
    // the A pillar's foot back to the last glass (following beltKink, beltDip and beltStep),
    // standing just proud of the window seal; beltTrimKick (m) carries it that far up the rear
    // edge of the glass (the Altima's chrome kick into the C pillar).
    if ((f.beltTrim === 'chrome' || f.beltTrim === 'black') && !f.openTop && !f.cargoVan) {
      const trimEnd = blindQuarter ? blindQuarter.end : rb + quarterWidth,
        trimTop = blindQuarter
          ? [
              side * roofWAt(blindQuarter.top),
              roofEdge(blindQuarter.top) - dropAt(blindQuarter.top),
              blindQuarter.top,
            ]
          : [points[2][0], roofEdge(rr + quarterWidth * 0.45), rr + quarterWidth * 0.45],
        lowerEdge = [cPillar[0], ...sillPoints, aPillar[0]],
        k = lowerEdge.findIndex((p) => p[2] > trimEnd);
      if (k > 0) {
        const a = lowerEdge[k - 1],
          b = lowerEdge[k],
          t = (trimEnd - a[2]) / (b[2] - a[2]),
          foot = blindQuarter
            ? [side * glassX(trimEnd), beltLine(trimEnd), trimEnd]
            : a.map((v, i) => v + (b[i] - v) * t),
          kick = Math.min(
            1,
            Math.max(0, f.beltTrimKick ?? 0) / Math.hypot(...trimTop.map((v, i) => v - foot[i])),
          ),
          out = frameRadius * 0.85;
        const line = [
          ...(kick > 0 ? [foot.map((v, i) => v + (trimTop[i] - v) * kick)] : []),
          foot,
          ...lowerEdge.slice(k),
        ].map(([x, y, z]) => [x + side * out, y + 0.004, z]);
        path(details, line, 0.009, f.beltTrim === 'chrome' ? polished : black);
      }
    }
    // dloSabre ('chrome', 'black'): a bright strip up the A pillar and along the top of the side
    // glass that, at the rear of the glass, leaves the window frame and sweeps down and back
    // across the D pillar onto the body, meeting the belt at dloSabreEnd (z/L; default the rear
    // glass's foot): Tucson's chrome line, Sportage's upswept one. dloSabreWidth (m, 0.02).
    if ((f.dloSabre === 'chrome' || f.dloSabre === 'black') && !f.openTop && !f.cargoVan) {
      const sabreTopZ = blindQuarter ? blindQuarter.top : rr + quarterWidth * 0.45,
        sabreEndZ = Math.min(
          sabreTopZ - 0.05,
          f.dloSabreEnd !== undefined ? L * f.dloSabreEnd : rb + 0.02,
        ),
        windowTop = (z) => [side * roofWAt(z), roofEdge(z) - dropAt(z), z],
        top = windowTop(sabreTopZ),
        endY = beltLine(sabreEndZ),
        sweep = [0.2, 0.4, 0.6, 0.8, 1].map((t) => {
          const a = (t * Math.PI) / 2,
            z = sabreTopZ + (sabreEndZ - sabreTopZ) * Math.sin(a),
            y = top[1] + (endY - top[1]) * (1 - Math.cos(a)),
            u = (top[1] - y) / Math.max(0.01, top[1] - endY);
          return [side * (roofWAt(z) + (glassX(z) - roofWAt(z)) * u), y, z];
        });
      const sabre = [
        ...(dropped ? [...frontClip.below, frontClip.cut].filter(Boolean) : aPillar.slice(0, -1)),
        ...roofSections
          .filter((z) => z > sabreTopZ + 0.02 && z <= rf)
          .toReversed()
          .map(windowTop),
        top,
        ...sweep,
      ].map(([x, y, z]) => [x + side * (frameRadius * 0.7), y, z]);
      path(
        details,
        sabre,
        (f.dloSabreWidth ?? 0.02) / 2,
        f.dloSabre === 'chrome' ? polished : black,
      );
    }
    // beltDart [length m, height m]: a black trim dart on the front door just under the window
    // line, from the A pillar's foot back that far, that tall at its front and tapering to a
    // point under the mirror (Volt).
    if (Array.isArray(f.beltDart) && f.beltDart[0] > 0 && f.beltDart[1] > 0 && !f.openTop) {
      const [dartRun, dartTall] = f.beltDart,
        dartFront = aPillar[0][2],
        dartAt = (k, low) => {
          const z = dartFront - dartRun * k,
            y = beltLine(z) - 0.008 - (low ? dartTall * (1 - k) : 0);
          return [side * (sideX(z, y) + 0.005), y, z];
        };
      for (let i = 0; i < 4; i++) {
        const a = i / 4,
          b = (i + 1) / 4;
        face(
          details,
          [dartAt(a, false), dartAt(b, false), dartAt(b, true), dartAt(a, true)],
          black,
          [side, 0, 0],
        );
      }
    }
    // Below a lowered tailgate glass the D pillar ends in a body-colour face at rb, from the
    // glass foot up to the belt, between the glass edge and the shoulder.
    if (glassDrop && !f.openTop && !f.cargoVan)
      face(
        shell,
        [
          [side * W * rearGlassWidth, glassFootY, rb + 0.002],
          [side * topX(rb), glassFootY, rb + 0.002],
          [side * topX(rb), beltLine(rb), rb + 0.002],
          [side * W * rearGlassWidth, beltLine(rb), rb + 0.002],
        ],
        dPillarMaterial,
        [0, 0, -1],
      );
    // Follow the waist at every body station, including the narrow centre of a sports car.
    const cabinStations = [
      ...new Set([rb, ...panelCuts(zs).filter((z) => z > rb && z < cowl), cowl]),
    ];
    for (let i = 1; i < cabinStations.length; i++) {
      const a = cabinStations[i - 1],
        b = cabinStations[i];
      // The sill ledge from the shoulder edge in to the glass.
      face(
        shell,
        [
          [side * topX(a), beltLine(a), a],
          [side * topX(b), beltLine(b), b],
          [side * glassX(b), beltLine(b), b],
          [side * glassX(a), beltLine(a), a],
        ],
        paint,
        [0, 1, 0],
      );
      // Door trim, kept inside the rolled shoulder.
      const trimTop = (z) => beltLine(z) - 0.03,
        trimX = (z) =>
          Math.min(
            widthAt(z) * 0.91 - 0.025,
            sideX(z, trimTop(z)) - 0.02,
            sideX(z, clearance + 0.035) - 0.01,
            glassX(z) - 0.005,
          );
      // Over a drawn tail the panel turns at the tail's own rows, or its foot, set back less than
      // the tailgate above it, would carry the whole panel out through the lid.
      const trimFoot = clearance + 0.035,
        trimRows = [
          trimFoot,
          ...(a < axleRear - arch ? (lines.tailRows ?? []) : []).filter(
            (y) => y > trimFoot + 0.01 && y < Math.min(trimTop(a), trimTop(b)) - 0.01,
          ),
          undefined,
        ];
      for (let j = 1; j < trimRows.length; j++)
        face(
          cabin,
          [
            [side * trimX(a), trimRows[j - 1], a],
            [side * trimX(b), trimRows[j - 1], b],
            [side * trimX(b), trimRows[j] ?? trimTop(b), b],
            [side * trimX(a), trimRows[j] ?? trimTop(a), a],
          ],
          black,
          [-side, 0, 0],
        );
      // The trim turns in to the glass at the top, so no painted ledge shows from the seats.
      face(
        cabin,
        [
          [side * trimX(a), trimTop(a), a],
          [side * trimX(b), trimTop(b), b],
          [side * (glassX(b) - 0.001), beltLine(b) + 0.006, b],
          [side * (glassX(a) - 0.001), beltLine(a) + 0.006, a],
        ],
        black,
        [-side, 1, 0],
      );
    }
    if (!f.openTop)
      path(
        details,
        roofSections.map((z) => [side * roofWAt(z), roofEdge(z) - (ownWindows ? 0.006 : 0.015), z]),
        ownWindows ? 0.013 : 0.025,
        f.blackRoof ? black : roofPaint,
      );
    if (!f.openTop && !ownWindows)
      details.rod(
        [side * glassX(bz), beltLine(bz), bz],
        [side * roofWAt(bz), f.cargoVan ? frontGlassY : roofEdge(bz) - dropAt(bz), bz],
        f.cargoVan ? 0.039 : 0.046,
        // coachDoors: rear-hinged rear doors close on the front doors with no pillar between
        // them, so the post is the two doors' painted window frames (Element, RX-8).
        f.safetyCell ? chrome : f.coachDoors ? paint : black,
      );
    if (
      !f.openTop &&
      !ownWindows &&
      !pickup &&
      !['sedan', 'coupe', 'fastback'].includes(s.bodyStyle) &&
      !(blindQuarter && rr + 0.08 < blindQuarter.top)
    )
      details.rod(
        [side * glassX(rr + 0.08), beltLine(rr + 0.08), rr + 0.08],
        [side * roofWAt(rr + 0.08), roofEdge(rr + 0.08) - dropAt(rr + 0.08), rr + 0.08],
        0.028,
        // With no post at the rear door shut this post is the one ending the door glass (the
        // Soul's black C pillar), so it takes cPillar; behind a quarter window it is the D
        // pillar's edge.
        f.twoDoor ||
          (f.asymmetricDoors && side > 0) ||
          f.cargoVan ||
          rearShut - rr <= 0.3 ||
          (blindQuarter && rearShut < blindQuarter.end + 0.05)
          ? cPillarMaterial
          : dPillarMaterial,
      );
    const twoDoor = f.twoDoor || (f.asymmetricDoors && side > 0);
    if (
      !f.openTop &&
      !ownWindows &&
      !f.cargoVan &&
      !twoDoor &&
      rearShut - rr > 0.3 &&
      !(blindQuarter && rearShut < blindQuarter.end + 0.05)
    )
      details.rod(
        [side * glassX(rearShut), beltLine(rearShut), rearShut],
        [side * roofWAt(rearShut), roofEdge(rearShut) - dropAt(rearShut), rearShut],
        0.034,
        cPillarMaterial,
      );
    // tridion ('black', 'silver'; true = black): the safety cell's sweep behind the door, a
    // contrast band tridionWidth (m) wide from the sill up to the belt (smart; pair it with
    // blackRoof, blackPillar and a rocker for the roof frame and the sill).
    // tridionShape 'sweep' rounds the band's foot forward into the sill over the door's lower
    // rear corner (a quarter circle tridionSweep m in radius down to the rocker's top), so the
    // cell reads as the smart's C; the door's rear shut follows the curve.
    const tridionBack = (twoDoor ? coupeShut : rearShut) - 0.01,
      tridionSweep =
        f.tridion && f.tridionShape === 'sweep' ? Math.max(0.05, f.tridionSweep ?? 0.2) : 0,
      tridionSill = clearance + Math.max(rocker, 0.05),
      tridionArc = (z) =>
        tridionSill +
        tridionSweep -
        Math.sqrt(Math.max(0, tridionSweep ** 2 - (tridionBack + tridionSweep - z) ** 2));
    if (f.tridion) {
      const back = (twoDoor ? coupeShut : rearShut) - 0.01;
      skin(side, back - (f.tridionWidth ?? 0.18), back, 2, f.tridion === 'silver' ? chrome : black);
      if (tridionSweep) {
        const columns = [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1].map(
            (k) => back + tridionSweep * k,
          ),
          point = (z, k) => {
            const low = bottomAt(z),
              high = Math.max(low, Math.min(tridionArc(z), beltAt(z) - 0.05)),
              y = low + (high - low) * k;
            return [side * (sideX(z, y) + 0.004), y, z];
          };
        for (let i = 1; i < columns.length; i++)
          for (const [k0, k1] of [
            [0, 0.5],
            [0.5, 1],
          ])
            face(
              details,
              [
                point(columns[i - 1], k0),
                point(columns[i], k0),
                point(columns[i], k1),
                point(columns[i - 1], k1),
              ],
              f.tridion === 'silver' ? chrome : black,
              [side, 0, 0],
            );
      }
    }
    // Door shuts follow the side skin; handles and fuel flap stand only millimetres proud.
    for (const z of twoDoor ? [coupeShut, cowl - 0.05] : [rearShut, bz, cowl - 0.05]) {
      const swept = tridionSweep > 0 && z === tridionBack + 0.01,
        low = swept
          ? tridionArc(tridionBack) + 0.01
          : Math.max(clearance + 0.13, bottomAt(z) + 0.035),
        top = beltAt(z) - 0.035;
      // The swept shut runs on round the tridion's corner to the sill.
      const corner = swept
        ? [0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map((k) => {
            const a = (k * Math.PI) / 2,
              cz = z + tridionSweep * (1 - Math.cos(a)) + 0.01 * Math.sin(a),
              y = tridionSill + 0.01 + tridionSweep * (1 - Math.sin(a));
            return [side * (sideX(cz, y) + 0.004), y, cz];
          })
        : [];
      // A coach door's trailing shut slants forward down from the belt (coachDoorSlant, m).
      const slant = f.coachDoors && !twoDoor && z === rearShut ? (f.coachDoorSlant ?? 0.16) : 0;
      // A point at every line of the side it crosses, so the gap never dips under the skin.
      const heights = lines.sections
        ? [
            low,
            ...knotsAt(z)
              .map(([t]) => clearance + (beltAt(z) - clearance) * t)
              .filter((y) => y > low + 0.01 && y < top - 0.01),
            top,
          ]
        : rows.map((row) => low + (top - low) * row);
      const shut = heights.map((y) => {
        const row = (y - low) / (top - low),
          sz = z + slant * (1 - row);
        return [side * (sideX(sz, y) + 0.004), y, sz];
      });
      groove(side, swept ? [...shut.reverse(), ...corner] : shut);
    }
    // rubStrip [y0, y1] (m above the sill): a protection band along the doors between the
    // arches, body colour below it, in rubStripFinish ('black' by default, 'grey', 'chrome' or
    // 'body'); rubStripSplit breaks it at the door shuts and rubStripTail runs it on behind the
    // rear arch to the tail corner (vans).
    if (Array.isArray(f.rubStrip)) {
      const [stripLow, stripHigh] = f.rubStrip,
        stripSpans = [[axleRear + arch + flare * 0.5, axleFront - arch - flare * 0.5]],
        stripShuts = !f.rubStripSplit
          ? []
          : twoDoor
            ? [coupeShut, cowl - 0.05]
            : [rearShut, bz, cowl - 0.05];
      if (f.rubStripTail)
        stripSpans.push([-L / 2 + tailRound + 1.3 * tailCorner, axleRear - arch - flare * 0.5]);
      // rubStripTaper (0-1) lowers the strip's top edge toward the front by that share of its
      // height, a blade narrowing forward (I-Pace).
      const stripTaper = Math.min(0.95, Math.max(0, f.rubStripTaper ?? 0)),
        [doorZ0, doorZ1] = stripSpans[0],
        stripTop =
          stripTaper > 0
            ? (z) =>
                stripHigh -
                (stripHigh - stripLow) *
                  stripTaper *
                  Math.pow(Math.max(0, Math.min(1, (z - doorZ0) / (doorZ1 - doorZ0))), 1.5)
            : stripHigh;
      for (const [z0, z1] of stripSpans) {
        const edges = [
          z0,
          ...stripShuts.filter((z) => z > z0 + 0.05 && z < z1 - 0.05).sort((a, b) => a - b),
          z1,
        ];
        for (let i = 1; i < edges.length; i++)
          skin(
            side,
            edges[i - 1] + (i > 1 ? 0.012 : 0),
            edges[i] - (i < edges.length - 1 ? 0.012 : 0),
            stripTop,
            trimMaterial(f.rubStripFinish),
            stripLow,
            0,
            { follow: true, off: 0.007 },
          );
      }
    }
    for (const z of omit.has('handles')
      ? []
      : twoDoor
        ? [coupeShut + 0.12]
        : f.cargoVan || f.coachDoors
          ? [bz + 0.13]
          : [bz + 0.13, rearShut + 0.15]) {
      const y = beltAt(z) - 0.105,
        x = side * (sideX(z, y) + 0.006);
      // handleFinish ('body', 'black', 'chrome') finishes the door handles apart from the paint.
      // handleStyle: 'pull' (default) a grab bar over a dark finger well, 'flap' a hinged plate
      // over a scooped cup (most cars until the 1990s and many after), 'flush' a plate level with
      // the skin (as flushHandles), 'touch' a small pad at the window's foot.
      const handleStyle = f.handleStyle ?? (f.flushHandles ? 'flush' : 'pull'),
        grip = { black, chrome: polished, body: paint }[f.handleFinish] ?? paint,
        well = (cy, rz, ry, m, lift) => {
          const at = (a) => {
              const pz = z + Math.cos(a) * rz,
                py = cy + Math.sin(a) * ry;
              return [side * (sideX(pz, py) + lift), py, pz];
            },
            ring = Array.from({ length: 10 }, (_, k) => at((k * Math.PI) / 5));
          face(details, ring, m, [side, 0, 0]);
        };
      if (handleStyle === 'flush') {
        const at = (dz, dy, lift) => [side * (sideX(z + dz, y + dy) + lift), y + dy, z + dz];
        for (const [a, b, m, lift] of [
          [0.098, 0.016, black, 0.0025],
          [0.093, 0.011, f.flushHandles ? black : grip, 0.004],
        ])
          face(details, [at(-a, -b, lift), at(a, -b, lift), at(a, b, lift), at(-a, b, lift)], m, [
            side,
            0,
            0,
          ]);
      } else if (handleStyle === 'touch')
        details.box([0.012, 0.018, 0.07], [x, beltAt(z) - 0.03, z], black);
      else if (handleStyle === 'flap') {
        well(y - 0.012, 0.075, 0.03, black, 0.003);
        details.box([0.016, 0.024, 0.15], [x, y + 0.006, z], grip).rotation.z = side * 0.18;
      } else {
        well(y, 0.062, 0.024, black, 0.003);
        const foot = (dz) => [side * (sideX(z + dz, y) - 0.002), y, z + dz],
          out = (dz) => [side * (sideX(z + dz, y) + 0.03), y + 0.002, z + dz],
          tall = [0, 0.013, 0],
          bar = [foot(-0.1), out(-0.078), out(0.07), foot(0.088)];
        const up = bar.map((p) => p.map((v, k) => v + tall[k])),
          low = bar.map((p) => p.map((v, k) => v - tall[k]));
        const back = [foot(-0.086), out(-0.07), out(0.06), foot(0.074)].map((p, k) => [
          k === 1 || k === 2 ? p[0] - side * 0.014 : p[0],
          p[1],
          p[2],
        ]);
        quadMesh(
          details,
          [0, 1, 2].map((k) => [low[k], low[k + 1], up[k + 1], up[k]]),
          grip,
          [side, 0, 0],
        );
        for (const [edge, dir] of [
          [up, 1],
          [low, -1],
        ])
          quadMesh(
            details,
            [0, 1, 2].map((k) => [
              edge[k],
              edge[k + 1],
              back[k + 1].map((v, n) => v + tall[n] * dir * 0.8),
              back[k].map((v, n) => v + tall[n] * dir * 0.8),
            ]),
            grip,
            [0, dir, 0],
          );
      }
    }
    // Door mirror on a short arm from the door's front upper corner, glass to the rear and a
    // repeater on its leading face. mirrorShape picks the head (road/coachwork.mjs): 'pod' a
    // current car's, 'blade' a sports car's, 'round', 'square' an off-roader's box, 'tall' a
    // truck's or van's; unset, the body style does. mirrorScale sizes it (pickups 1.3 by default;
    // vans about 1.5; 0 leaves it off where a cab draws its own). mirrorFinish ('body', 'black',
    // 'chrome', 'roof') caps it in gloss black, bright chrome or the contrast-roof colour instead
    // of paint. mirrorFoot 'door' stands the arm on the door skin below the glass (most cars since
    // about 2015), 'sail' (default) at the window's front corner.
    const mk = f.mirrorScale ?? (pickup ? 1.3 : 1),
      vanHead = mk > 1.2 && (style === 'van' || style === 'cargo-van'),
      mirrorStyle =
        f.mirrorShape ??
        (vanHead || (mk > 1.2 && boxy)
          ? 'tall'
          : rugged
            ? 'square'
            : ['coupe', 'roadster'].includes(style)
              ? 'blade'
              : 'pod'),
      mirrorCap =
        f.mirrorFinish === undefined
          ? vanHead
            ? black
            : paint
          : ({ body: paint, black, chrome: polished, roof: f.blackRoof ? black : roofPaint }[
              f.mirrorFinish
            ] ?? paint);
    if (mk > 0 && !omit.has('mirrors')) {
      const [mw, mh, md] = {
          pod: [0.098, 0.062, 0.095],
          blade: [0.095, 0.054, 0.1],
          round: [0.078, 0.066, 0.085],
          square: [0.086, 0.074, 0.07],
          tall: vanHead ? [0.078, 0.092, 0.07] : [0.084, 0.078, 0.075],
        }[mirrorStyle].map((v) => v * mk),
        mz = cowl - (f.windshieldWrap ?? (boxy ? 0.02 : 0.07)) - 0.2,
        shelf = beltLine(mz),
        my = shelf + mh + 0.03,
        mx = side * (sideX(mz, shelf - 0.02) + mw * 0.98 + 0.012),
        onDoor = f.mirrorFoot === 'door';
      // The arm: a flat blade from the door skin or the sail into the housing's inner foot.
      const footY = onDoor ? shelf - 0.045 : shelf + 0.012,
        footX = side * (onDoor ? sideX(mz, footY) - 0.004 : glassX(mz) + 0.002),
        armX = mx - side * mw * 0.5,
        arm = [
          [footX, footY - 0.004, mz - 0.03],
          [footX, footY + 0.004, mz + 0.065],
          [armX, my - mh * 0.72, mz + md * 0.66],
          [armX, my - mh * 0.72, mz + 0.004],
        ],
        thick = 0.02 * Math.sqrt(mk),
        under = arm.map(([x, y, z]) => [x, y - thick, z]);
      face(details, arm, black, [0, 1, 0]);
      face(details, under, black, [0, -1, 0]);
      for (const [i, j, n] of [
        [1, 2, [0, 0, 1]],
        [3, 0, [0, 0, -1]],
      ])
        face(details, [arm[i], arm[j], under[j], under[i]], black, n);
      if (!onDoor)
        face(
          details,
          [
            [footX + side * 0.004, footY - 0.01, mz - 0.05],
            [footX + side * 0.004, footY - 0.01, mz + 0.115],
            [side * (glassX(mz) - 0.004), footY + 0.09, mz + 0.02],
          ],
          black,
          [side, 0, 0],
        );
      const head = mirrorHead(mirrorStyle, side, [mw, mh, md]);
      details.add(head.housing, mirrorCap, [mx, my, mz]);
      details.add(head.rim, black, [mx, my, mz]);
      details.add(head.glass, chrome, [mx, my, mz]);
      details.box(
        [mw * 0.62, 0.01, 0.012],
        [mx + side * mw * 0.36, my - mh * 0.1, mz + md * 0.86],
        light,
      );
    }
    if (f.rails && (f.railStyle ?? 'flush') === 'flush') {
      // Factory rails sit low and continuous along the roof edge on a solid foot, with tapered
      // end caps; railStyle 'raised' keeps the bar-on-posts rack of rugged trims.
      const u = 0.88,
        lift = 0.032,
        surface = (z) => roofEdge(z) + roofCrown * (1 - u * u),
        cuts = [
          rr + 0.06,
          rr + 0.16,
          ...roofSections.filter((z) => z > rr + 0.2 && z < rf - 0.16),
          rf - 0.12,
          rf - 0.04,
        ];
      const top = cuts.map((z, i) => [
        side * roofWAt(z) * u,
        surface(z) + (i === 0 || i === cuts.length - 1 ? lift * 0.25 : lift),
        z,
      ]);
      path(details, top, 0.014, f.blackRails ? black : chrome);
      for (let i = 1; i < cuts.length; i++)
        face(
          details,
          [
            [side * roofWAt(cuts[i - 1]) * u, surface(cuts[i - 1]), cuts[i - 1]],
            [side * roofWAt(cuts[i]) * u, surface(cuts[i]), cuts[i]],
            top[i],
            top[i - 1],
          ],
          black,
          [side, 0, 0],
        );
    } else if (f.rails && f.railStyle === 'feet') {
      // railStyle 'feet': low factory rails standing clear of the roof on three feet, so a gap
      // shows under the bar (not the tall rack of 'raised').
      const u = 0.86,
        lift = 0.055,
        surface = (z) => roofEdge(z) + roofCrown * (1 - u * u),
        za = rr + 0.08,
        zb = rf - 0.06,
        cuts = [
          za,
          za + 0.12,
          ...roofSections.filter((z) => z > za + 0.16 && z < zb - 0.16),
          zb - 0.12,
          zb,
        ],
        top = cuts.map((z, i) => [
          side * roofWAt(z) * u,
          surface(z) + (i === 0 || i === cuts.length - 1 ? lift * 0.3 : lift),
          z,
        ]);
      path(details, top, 0.013, f.blackRails ? black : chrome);
      for (const z of [za + 0.06, (za + zb) / 2, zb - 0.06])
        details.box([0.024, lift, 0.075], [side * roofWAt(z) * u, surface(z) + lift / 2, z], black);
    } else if (f.rails) {
      path(
        details,
        [
          [side * roofWAt(rr + 0.08) * 0.9, roofY + 0.05, rr + 0.08],
          [side * roofWAt(rr + 0.23) * 0.9, roofTop + 0.055, rr + 0.23],
          [side * roofWAt(rf - 0.1) * 0.9, roofTop + 0.055, rf - 0.1],
        ],
        0.022,
        chrome,
      );
      for (const z of [rr + 0.23, rf - 0.1])
        details.rod(
          [side * roofWAt(z) * 0.9, roofEdge(z) + roofCrown * 0.19, z],
          [side * roofWAt(z) * 0.9, roofTop + 0.055, z],
          0.018,
          black,
        );
    }
    if (f.slidingDoors && !omit.has('rail')) {
      const a = f.cargoVan ? rb : rearShut - 0.05,
        b = f.cargoVan ? bz - 0.2 : rb + 0.1;
      details.rod(
        [side * (sideX(a, beltAt(a) - 0.1) + 0.006), beltAt(a) - 0.1, a],
        [side * (sideX(b, beltAt(b) - 0.1) + 0.006), beltAt(b) - 0.1, b],
        0.009,
        black,
      );
    }
    // doorHinges ('black', 'body' or 'none'): exposed hinge blocks on each door's leading edge
    // (removable-door off-roaders); unset, offroad bodies keep their painted hinge stubs.
    if (f.doorHinges !== undefined) {
      if (f.doorHinges !== 'none')
        for (const z of twoDoor ? [cowl - 0.085] : [bz + 0.045, cowl - 0.085])
          for (const y of [beltAt(z) - 0.12, (beltAt(z) + clearance) / 2 - 0.02])
            details.box(
              [0.03, 0.07, 0.05],
              [side * (sideX(z, y) + 0.014), y, z],
              f.doorHinges === 'black' ? black : paint,
            );
    } else if (rugged)
      for (const z of [bz + 0.06, cowl - 0.1])
        for (const y of [belt - 0.15, belt - 0.4])
          details.box([0.035, 0.04, 0.09], [side * (sideX(z, y) + 0.012), y, z], paint);
    // hoodLatches: black rubber T-latches on the hood's side edges hoodLatchZ (m, default 0.3)
    // behind the face, each an upright strap on the fender side and a cross bar over the edge.
    if (f.hoodLatches) {
      const z = L / 2 - noseRound - (f.hoodLatchZ ?? 0.3),
        top = beltAt(z),
        y = top - 0.05;
      details.box([0.016, 0.085, 0.035], [side * (sideX(z, y) + 0.008), y, z], black);
      details.box(
        [0.05, 0.016, 0.07],
        [side * (sideX(z, top - 0.005) - 0.01), top + 0.004, z],
        black,
      );
    }
    // fenderTabs: upright black tabs on the front corners of the fender tops just behind the
    // face (Bronco's trail sights), 5 cm wide, 6 cm tall and 12 cm long.
    if (f.fenderTabs) {
      const z = L / 2 - noseRound - 0.1,
        u = Math.min(0.97, hoodEdge + (1 - hoodEdge) * 0.45);
      details.box(
        [0.05, 0.06, 0.12],
        [side * u * topX(z), beltAt(z) + deckLift(z, u) + 0.028, z],
        black,
      );
    }
    // gearTunnel (pickups): the outline of a pass-through storage door on each bed side, from
    // just above the sill up to under the rail, behind the cab to ahead of the rear arch, with a
    // small release button at its top rear (Rivian R1T).
    if (f.gearTunnel && pickup) {
      const z0 = axleRear + arch + flare + 0.08,
        z1 = cabBack - 0.1,
        y0 = clearance + 0.07,
        y1 = (bedRail ?? beltAt(z0)) - 0.07,
        tunnelAt = (z, y) => [side * (sideX(z, y) + 0.004), y, z];
      if (z1 - z0 > 0.2) {
        path(
          details,
          [
            [z0 + 0.03, y0],
            [z1 - 0.03, y0],
            [z1, y0 + 0.03],
            [z1, y1 - 0.03],
            [z1 - 0.03, y1],
            [z0 + 0.03, y1],
            [z0, y1 - 0.03],
            [z0, y0 + 0.03],
            [z0 + 0.03, y0],
          ].map(([z, y]) => tunnelAt(z, y)),
          0.0035,
          black,
        );
        details.box([0.01, 0.025, 0.04], tunnelAt(z0 + 0.07, y1 - 0.05), black);
      }
    }
    // Side intake: at sideIntakeZ (z/L; default just ahead of the rear glass base),
    // sideIntakeDrop (m) below the belt, e.g. a door scoop or a sail vent.
    if (f.sideIntakes && typeof f.sideIntakes !== 'string') {
      const z = f.sideIntakeZ !== undefined ? L * f.sideIntakeZ : rb - 0.1,
        y = beltAt(z) - (f.sideIntakeDrop ?? 0.16),
        x = side * (sideX(z, y) - 0.002);
      details.box([0.015, 0.2, 0.36], [x, y, z], black);
      for (let i = 0; i < 4; i++)
        details.box([0.024, 0.012, 0.3], [x + side * 0.01, y - 0.07 + i * 0.045, z], chrome);
    }
    // fenderVent: a vent, garnish or badge on the side, by default just behind the front arch at
    // about wheel-top height. 'slot' a dark slot in a bezel (CTS), 'louvre' a dark panel with
    // bars across (Defender, F-150), 'gill' two bright lines converging rearward (G80), 'spear'
    // a blade tapering rearward (Continental), 'slash' a slot tilted fenderVentAngle (deg,
    // default 30) rising rearward (Corvette), 'scuttle' a rounded ring round an amber lens
    // (MINI), 'panel' a plain plate (badge plates, garnishes) and 'scoop' a dark recess, straight
    // along its leading edge and rounded behind (Ford GT). fenderVentFinish ('chrome', 'black', 'body')
    // is its bezel, bars or plate; fenderVentSize [length, height] (m); fenderVentZ (z/L of its
    // centre) and fenderVentY (/H) move it. sideIntakes takes the same shape names for a second
    // vent at sideIntakeZ / sideIntakeDrop, with sideIntakeSize, sideIntakeFinish and
    // sideIntakeAngle (a Corvette's quarter scoop).
    const sideVent = (ventShape, ventSize, ventFinishOf, ventZOf, ventYOf, ventAngle) => {
      const [ventL, ventH] = ventSize ??
          {
            slot: [0.18, 0.05],
            louvre: [0.09, 0.28],
            gill: [0.3, 0.07],
            spear: [0.25, 0.03],
            slash: [0.34, 0.07],
            scuttle: [0.13, 0.07],
            panel: [0.06, 0.15],
            scoop: [0.3, 0.3],
          }[ventShape] ?? [0.2, 0.06],
        ventFinish = ventFinishOf ?? (['louvre', 'scoop'].includes(ventShape) ? 'black' : 'chrome'),
        ventTrim = trimMaterial(ventFinish),
        ventTilt = ((ventAngle ?? (ventShape === 'slash' ? 30 : 0)) * Math.PI) / 180,
        // Its length in side view, tilted.
        ventZ = ventZOf(
          ventL * Math.abs(Math.cos(ventTilt)) + ventH * Math.abs(Math.sin(ventTilt)),
        ),
        ventY = ventYOf(ventZ, ventH);
      // The panel's own chord at (z, y): sideX lerped between the body's stations.
      const ventSurfaceX = (z, y) => {
        const hi = zs.findIndex((s) => s >= z);
        if (hi <= 0) return sideX(z, y);
        const za = zs[hi - 1],
          zb = zs[hi];
        return sideX(za, y) + ((sideX(zb, y) - sideX(za, y)) * (z - za)) / (zb - za);
      };
      // (u along the vent, + forward; v up) to the skin, the rear end tilted up by ventTilt.
      const ventPoint = ([u, v], off) => {
        const z = ventZ + u * Math.cos(ventTilt) + v * Math.sin(ventTilt),
          y = ventY - u * Math.sin(ventTilt) + v * Math.cos(ventTilt);
        return [side * (ventSurfaceX(z, y) + off), y, z];
      };
      const ventRound = (l, h, r) =>
        [
          [l / 2 - r, h / 2 - r, 0],
          [r - l / 2, h / 2 - r, 90],
          [r - l / 2, r - h / 2, 180],
          [l / 2 - r, r - h / 2, 270],
        ].flatMap(([cu, cv, a0]) =>
          [0, 30, 60, 90].map((k) => {
            const a = ((a0 + k) * Math.PI) / 180;
            return [cu + r * Math.cos(a), cv + r * Math.sin(a)];
          }),
        );
      // A closed outline as a filled plate, or a band between it and a grown copy (a bezel).
      const ventFill = (outline, material, off) =>
        face(
          details,
          outline.map((p) => ventPoint(p, off)),
          material,
          [side, 0, 0],
        );
      const ventBand = (inner, outer, material, off) => {
        for (let i = 0; i < inner.length; i++) {
          const j = (i + 1) % inner.length;
          face(
            details,
            [inner[i], inner[j], outer[j], outer[i]].map((p) => ventPoint(p, off)),
            material,
            [side, 0, 0],
          );
        }
      };
      // An open line as a flat ribbon `width` tall.
      const ventRibbon = (line, width, material, off) => {
        for (let i = 1; i < line.length; i++)
          face(
            details,
            [
              [line[i - 1][0], line[i - 1][1] - width / 2],
              [line[i][0], line[i][1] - width / 2],
              [line[i][0], line[i][1] + width / 2],
              [line[i - 1][0], line[i - 1][1] + width / 2],
            ].map((p) => ventPoint(p, off)),
            material,
            [side, 0, 0],
          );
      };
      const bezel = 0.012;
      if (ventShape === 'gill')
        for (const s of [-1, 1])
          ventRibbon(
            [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => {
              const u = ventL / 2 - (ventL * k) / 8;
              return [u, (s * ventH * Math.sqrt((u + ventL / 2) / ventL)) / 2];
            }),
            0.012,
            ventTrim,
            0.007,
          );
      else if (ventShape === 'spear')
        ventFill(
          [
            [ventL / 2, ventH / 2],
            [ventL / 2 - ventH / 2, -ventH / 2],
            [-ventL / 2, -ventH * 0.15],
            [-ventL / 2, ventH * 0.05],
          ],
          ventTrim,
          0.008,
        );
      else if (ventShape === 'panel')
        ventFill(ventRound(ventL, ventH, Math.min(ventL, ventH) * 0.2), ventTrim, 0.008);
      else if (ventShape === 'scoop') {
        // Straight along its leading edge and rounded behind; a lip of the finish on its front.
        const scoopR = Math.min(ventL, ventH) / 2,
          scoop = [
            [ventL / 2, -ventH / 2],
            [ventL / 2, ventH / 2],
            ...[90, 120, 150, 180, 210, 240, 270].map((d) => {
              const a = (d * Math.PI) / 180;
              return [-ventL / 2 + scoopR + scoopR * Math.cos(a), (ventH / 2) * Math.sin(a)];
            }),
          ];
        ventFill(scoop, black, 0.005);
        if (ventFinish !== 'black')
          ventFill(
            [
              [ventL / 2 + 0.018, -ventH / 2],
              [ventL / 2 + 0.018, ventH / 2],
              [ventL / 2, ventH / 2],
              [ventL / 2, -ventH / 2],
            ],
            ventTrim,
            0.008,
          );
      } else {
        // slot, slash, louvre, scuttle: a dark (or amber) fill in a bezel of the finish.
        const r =
            ventShape === 'scuttle' ? Math.min(ventL, ventH) * 0.45 : Math.min(ventL, ventH) * 0.2,
          inner = ventRound(ventL, ventH, r),
          outer = ventRound(ventL + 2 * bezel, ventH + 2 * bezel, r + bezel);
        ventFill(inner, ventShape === 'scuttle' ? amber : black, 0.005);
        if (ventShape !== 'louvre' || ventFinish !== 'black')
          ventBand(inner, outer, ventTrim, 0.008);
        if (ventShape === 'louvre') {
          // Slats standing out of the panel about every 4 cm along its longer side, so their top
          // faces catch the light even in black.
          const upright = ventH > ventL,
            count = Math.max(2, Math.round((upright ? ventH : ventL) / 0.04) - 1);
          for (let i = 1; i <= count; i++) {
            const t = i / (count + 1) - 0.5,
              [u, v] = upright ? [0, t * ventH] : [t * ventL, 0],
              [, y, z] = ventPoint([u, v], 0);
            details.box(
              upright ? [0.014, 0.009, ventL - 0.01] : [0.014, ventH - 0.01, 0.007],
              [side * (ventSurfaceX(z, y) + 0.008), y, z],
              ventTrim,
            );
          }
        }
      }
    };
    if (f.fenderVent && f.fenderVent !== 'none')
      sideVent(
        f.fenderVent,
        f.fenderVentSize,
        f.fenderVentFinish,
        (ventL) =>
          f.fenderVentZ !== undefined
            ? L * f.fenderVentZ
            : axleFront - arch - flare - 0.06 - ventL / 2,
        (ventZ, ventH) =>
          f.fenderVentY !== undefined
            ? H * f.fenderVentY
            : Math.max(
                clearance + ventH / 2 + 0.06,
                Math.min(beltAt(ventZ) - ventH / 2 - 0.1, R + arch * 0.75),
              ),
        f.fenderVentAngle,
      );
    if (typeof f.sideIntakes === 'string' && f.sideIntakes !== 'none')
      sideVent(
        f.sideIntakes,
        f.sideIntakeSize,
        f.sideIntakeFinish,
        () => (f.sideIntakeZ !== undefined ? L * f.sideIntakeZ : rb - 0.1),
        (ventZ) => beltAt(ventZ) - (f.sideIntakeDrop ?? 0.16),
        f.sideIntakeAngle,
      );
    if (f.sideCladding) {
      const z = (axleFront + axleRear) / 2,
        y = clearance + 0.16;
      details.box([0.018, 0.18, WB - arch * 1.6], [side * (sideX(z, y) + 0.004), y, z], black);
    }
    if (f.safetyCell) path(details, [points[3], points[2], points[1]], 0.055, chrome);
  }
  if (f.cargoVan) {
    face(
      shell,
      [
        [-W * rearGlassWidth, belt, rb],
        [-roofWAt(rr), rearY, rr],
        [roofWAt(rr), rearY, rr],
        [W * rearGlassWidth, belt, rb],
      ],
      paint,
      [0, 0, -1],
    );
    const partitionZ = bz - 0.16;
    cabin.box(
      [W * 0.84, roofY - clearance - 0.08, 0.03],
      [0, (roofY + clearance) / 2, partitionZ],
      black,
    );
    for (let i = -4; i <= 4; i++)
      cabin.box(
        [0.025, 0.018, partitionZ - rb - 0.08],
        [i * W * 0.085, clearance + 0.05, (partitionZ + rb) / 2],
        chrome,
      );
    path(
      details,
      [
        [0, clearance + 0.15, -L / 2 - 0.025],
        // It turns where the drawn tail does, so it stays on the doors above a bumper shelf.
        ...(lines.tailRows ?? [])
          .filter((y) => y > clearance + 0.17 && y < belt - 0.02)
          .sort((a, b) => a - b)
          .map((y) => {
            const t = (y - clearance - 0.15) / (belt - clearance - 0.15);
            return [0, y, (-L / 2 - 0.025) * (1 - t) + (rb - 0.01) * t];
          }),
        [0, belt, rb - 0.01],
        [0, rearY, rr - 0.01],
      ],
      0.004,
      black,
    );
    for (const side of [-1, 1])
      rear.box([0.1, 0.025, 0.03], [side * 0.12, belt * 0.8, -L / 2 - 0.035], black);
  }
  // Fuel filler door, a small body-colour flap on the driver-side quarter. fuelDoor 'round' draws
  // a round cap fuelDoorSize (m across, 0.13) instead, 'none' leaves it off; fuelDoorFinish
  // ('body', 'chrome', 'black'), fuelDoorSide ('left' = +X driver side, 'right'), fuelDoorZ
  // (z/L) and fuelDoorDrop (m below the belt) place and finish it (the TT's aluminium cap, the
  // Challenger's black racing cap, the MX-5's round door).
  if (
    [f.fuelDoor, f.fuelDoorFinish, f.fuelDoorSide, f.fuelDoorZ, f.fuelDoorDrop].every(
      (v) => v === undefined,
    )
  ) {
    // A car with its own module draws the flap as a shut line on the skin, further down.
    if (!car) {
      const z = axleRear - 0.3,
        y = beltAt(z) - 0.22;
      details.box([0.012, 0.13, 0.16], [sideX(z, y) + 0.002, y, z], paint);
    }
  } else if (f.fuelDoor !== 'none') {
    const z = f.fuelDoorZ !== undefined ? L * f.fuelDoorZ : axleRear - 0.3,
      y = beltAt(z) - (f.fuelDoorDrop ?? 0.22),
      fuelSide = f.fuelDoorSide === 'right' ? -1 : 1,
      fuelMaterial = { chrome, black, body: paint }[f.fuelDoorFinish] ?? paint,
      // Lean the flap with the side skin (tumblehome) so it lies on the panel.
      lean = Math.atan2(sideX(z, y + 0.05) - sideX(z, y - 0.05), 0.1),
      at = [fuelSide * (sideX(z, y) + 0.003), y, z];
    if (f.fuelDoor === 'round') {
      const d = f.fuelDoorSize ?? 0.13;
      const cap = details.add(new T.CylinderGeometry(d / 2, d / 2, 0.012, 14), fuelMaterial, at);
      cap.rotation.z = -fuelSide * (Math.PI / 2 + lean);
      // A painted door shows by its dark shut line: a slightly larger black disc behind it.
      if (fuelMaterial === paint) {
        const seam = details.add(
          new T.CylinderGeometry(d / 2 + 0.005, d / 2 + 0.005, 0.01, 14),
          black,
          [at[0] - fuelSide * 0.0015, y, z],
        );
        seam.rotation.z = cap.rotation.z;
      }
    } else {
      if (!car || fuelMaterial !== paint) {
        const flap = details.add(new T.BoxGeometry(0.012, 0.13, 0.16), fuelMaterial, at);
        flap.rotation.z = -fuelSide * lean;
      }
    }
  }
  // Windscreen wipers are attached to the sloping pane.
  for (const x of [-W * 0.21, W * 0.21]) {
    // Parked a fixed 3 cm up the glass from its base: a fixed run back in z climbed half way up
    // an upright truck windscreen.
    const t = Math.min(0.2, 0.03 / Math.hypot(cowl - rf, roofY - belt)),
      y = screenPoint(screens.front, t, 0)[1] - roofCrown * t + 0.018;
    const mount = new T.Group();
    mount.name = `wiper-mount-${Math.sign(x)}`;
    mount.position.set(x - 0.15, y, cowl - t * (cowl - rf));
    mount.rotation.x = -Math.atan2(cowl - rf, roofY - belt);
    root.add(mount);
    const arm = new T.Group();
    arm.name = `wiper-${Math.sign(x)}`;
    mount.add(arm);
    const wd = detailKit(arm, `wiper-skin-${Math.sign(x)}`);
    wd.rod([0, 0, 0.012], [W * 0.19, 0.02, 0.012], 0.008, black);
    wd.rod([W * 0.11, 0.025, 0.015], [W * 0.29, 0.025, 0.015], 0.009, black);
    wd.finish();
  }
  // hoodVents: true a vent either side of the hood, 'centre' one wider vent on its crown,
  // 'cowl' two flush slotted vents across the scuttle just ahead of the windscreen (vans).
  // hoodVentZ (0 the cowl .. 1 the leading edge) places them along the hood, hoodVentX (/W)
  // the pair either side of the centre, hoodVentSize [across, along, scoop height] (m) sizes
  // each. hoodVentStyle: 'slats' bright slats on a black box (the default), 'recess' a black
  // opening in the skin, 'panel' a flat dark grey insert, 'scoop' a raised body-colour scoop
  // with a black mouth facing forward. All sit on the hood skin (crown, fender rise and dome).
  if (f.hoodVents) {
    const ventCowl = f.hoodVents === 'cowl',
      ventCentre = f.hoodVents === 'centre',
      ventStyle = f.hoodVentStyle ?? (ventCowl ? 'recess' : 'slats'),
      [ventW, ventL, ventRise = 0.05] =
        f.hoodVentSize ?? (ventCowl ? [0.32, 0.06] : ventCentre ? [0.36, 0.3] : [0.23, 0.3]),
      ventRun = L / 2 - cowl,
      ventZ =
        cowl +
        ventRun *
          Math.min(
            1 - (ventL / 2 + 0.03) / ventRun,
            Math.max((ventL / 2 + 0.02) / ventRun, f.hoodVentZ ?? (ventCowl ? 0.1 / ventRun : 0.5)),
          ),
      hoodSkinY = (x, z) => deckBase(z) + deckLift(z, x / topX(z)),
      // A grid on the hood skin, lift (m) above it at (x, z).
      ventPatch = (x0, x1, z0, z1, lift, material) => {
        const columns = Math.max(2, Math.ceil((x1 - x0) / 0.15)),
          rows = Math.max(1, Math.ceil((z1 - z0) / 0.08)),
          at = (i, j) => {
            const x = x0 + ((x1 - x0) * i) / columns,
              z = z0 + ((z1 - z0) * j) / rows;
            return [x, hoodSkinY(x, z) + lift(x, z), z];
          };
        for (let i = 0; i < columns; i++)
          for (let j = 0; j < rows; j++)
            face(
              details,
              [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)],
              material,
              [0, 1, 0],
            );
        return at;
      };
    const ventGrey =
      ventStyle === 'panel' && greyTrim === black
        ? mat('textured-trim', '#50575b', 0.04, 0.85)
        : greyTrim;
    for (const x of ventCentre ? [0] : [-1, 1].map((k) => k * W * (f.hoodVentX ?? 0.22))) {
      const z = ventZ,
        x0 = x - ventW / 2,
        x1 = x + ventW / 2,
        z0 = z - ventL / 2,
        z1 = z + ventL / 2;
      if (ventStyle === 'slats') {
        const slope = (hoodSkinY(x, z + 0.05) - hoodSkinY(x, z - 0.05)) / 0.1,
          y = hoodSkinY(x, z) + (x ? 0.002 : 0);
        details.box([ventW, 0.015, ventL], [x, y, z], black).rotation.x = -Math.atan(slope);
        for (let i = 0; i < 4; i++) {
          const dz = ventL * (-0.4 + i * 0.25);
          details.box(
            [ventW - 0.02, 0.012, 0.016],
            [x, y + slope * dz + 0.012, z + dz],
            ventCowl ? black : chrome,
          ).rotation.x = -Math.atan(slope);
        }
      } else if (ventStyle === 'scoop') {
        // Rising from flush at its rear to ventRise at its open front.
        const lift = (_, zz) => 0.004 + ventRise * Math.max(0, Math.min(1, (zz - z0) / ventL)),
          top = ventPatch(x0, x1, z0, z1, lift, paint),
          columns = Math.max(2, Math.ceil(ventW / 0.15)),
          rows = Math.max(1, Math.ceil(ventL / 0.08));
        for (let i = 0; i < columns; i++) {
          const a = top(i, rows),
            b = top(i + 1, rows);
          face(
            details,
            [
              [a[0], hoodSkinY(a[0], z1), z1],
              [b[0], hoodSkinY(b[0], z1), z1],
              [b[0], b[1] - 0.006, z1 + 0.002],
              [a[0], a[1] - 0.006, z1 + 0.002],
            ],
            black,
            [0, 0, 1],
          );
        }
        for (const [i, out] of [
          [0, -1],
          [columns, 1],
        ])
          for (let j = 0; j < rows; j++) {
            const a = top(i, j),
              b = top(i, j + 1);
            face(
              details,
              [
                a,
                b,
                [b[0], hoodSkinY(b[0], b[2]) - 0.004, b[2]],
                [a[0], hoodSkinY(a[0], a[2]) - 0.004, a[2]],
              ],
              paint,
              [out, 0, 0],
            );
          }
      } else
        ventPatch(
          x0,
          x1,
          z0,
          z1,
          () => (ventStyle === 'panel' ? 0.006 : 0.004),
          ventStyle === 'panel' ? ventGrey : black,
        );
    }
  }
  // spoiler: a lip on the trailing edge of a trunk lid or fastback deck, a deeper roof-edge
  // spoiler over the glass of a hatch or SUV; 'wing' stands a wing on two stalks.
  // spoilerFinish ('body', 'black', 'roof') finishes it apart from the paint (gloss-black lips
  // on sport trims); the default is paint, or black under a blackRoof for the roof spoiler.
  const spoilerMaterial = (fallback) =>
    ({ body: paint, black, roof: f.blackRoof ? black : roofPaint })[f.spoilerFinish] ?? fallback;
  if (f.spoiler === 'wing') {
    // wingZ (z/L), wingHeight (m above the deck line) and wingWidth (/W, kept inside the deck's
    // plan) size it: a factory pedestal wing stands low and inside the lid (BRZ: 0.05, 0.62).
    const z = f.wingZ !== undefined ? L * f.wingZ : -L * 0.45,
      y = beltAt(z) + (f.wingHeight ?? 0.095),
      span = f.wingWidth !== undefined ? Math.min(W * f.wingWidth, 2 * topX(z) - 0.06) : W * 0.78,
      stalk = f.wingHeight !== undefined ? f.wingHeight + 0.005 : 0.1;
    details.box([span, 0.045, 0.16], [0, y, z], spoilerMaterial(paint));
    for (const x of f.wingWidth !== undefined ? [-span * 0.36, span * 0.36] : [-W * 0.27, W * 0.27])
      details.box(
        [0.03, stalk, 0.07],
        [x, f.wingHeight !== undefined ? y - 0.01 - stalk / 2 : y - 0.06, z],
        black,
      );
  } else if (f.spoiler && sedanLike) {
    // A wedge across the deck's trailing edge that follows the lid's crown and plan taper.
    const deckPoint = (z, u, rise = 0) => [u * topX(z), beltAt(z) + deckLift(z, u) + rise, z];
    const lip = [-0.78, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.78].map((u) => [
      deckPoint(-L / 2 + 0.17, u),
      deckPoint(-L / 2 + 0.035, u, 0.035),
      deckPoint(-L / 2 + 0.035, u),
    ]);
    const lipMaterial = spoilerMaterial(paint);
    for (let i = 1; i < lip.length; i++) {
      const [a, b] = [lip[i - 1], lip[i]];
      face(details, [a[0], b[0], b[1], a[1]], lipMaterial, [0, 1, -0.3]);
      face(details, [a[1], b[1], b[2], a[2]], lipMaterial, [0, 0, -1]);
    }
    for (const [i, x] of [
      [0, -1],
      [lip.length - 1, 1],
    ])
      face(details, lip[i], lipMaterial, [x, 0, 0]);
  } else if (!f.openTop && (f.spoiler || (!pickup && s.bodyStyle !== 'sedan'))) {
    // Roof-edge spoiler over a hatch or SUV's glass: it carries the roof's width and crown on
    // past the rear header (narrowing a little) and ends in a thin trailing edge, so it never
    // overhangs a tapered roof; spoiler true makes it deeper.
    const depth = f.spoiler ? 0.17 : 0.07,
      thick = f.spoiler ? 0.035 : 0.022,
      w0 = roofWAt(rr),
      top = (u, k) => [
        u * w0 * (1 - 0.04 * k),
        rearY + roofCrown * (1 - u * u) - 0.002 - (f.spoiler ? 0.012 : 0.016) * k,
        rr + 0.03 - (depth + 0.03) * k,
      ],
      under = (u, k) => {
        const p = top(u, k);
        return [p[0], p[1] - 0.004 - thick * k, p[2]];
      },
      material = spoilerMaterial(f.blackRoof ? black : paint);
    for (let j = 1; j < across.length; j++) {
      const [a, b] = [across[j - 1], across[j]];
      face(details, [top(a, 0), top(b, 0), top(b, 1), top(a, 1)], material, [0, 1, 0]);
      face(details, [under(a, 0), under(b, 0), under(b, 1), under(a, 1)], material, [0, -1, 0]);
      face(details, [top(a, 1), top(b, 1), under(b, 1), under(a, 1)], material, [0, 0, -1]);
    }
    for (const u of [-1, 1])
      face(details, [top(u, 0), top(u, 1), under(u, 1), under(u, 0)], material, [u, 0, 0]);
    // highStop: the centre high-mounted stop lamp, a red bar 0.25 m wide in the spoiler's
    // trailing edge over the rear glass or doors.
    if (f.highStop) {
      const [, ty0, tz] = top(0, 1),
        tall = (0.004 + thick) * 0.7;
      rear.box([0.25, tall, 0.006], [0, ty0 - (0.004 + thick) / 2, tz - 0.002], red);
    }
  }
  // Fascia optics that turn a corner follow the skin itself: the plan outline of the body at
  // their height (sideX), by arc length s from the centre line across the end and on along the
  // side, so lamps stay on the surface however the end is tapered, rounded or rolled under.
  const outlines = new Map();
  const endOutline = (end, y) => {
    const key = `${end}:${y.toFixed(4)}`;
    if (!outlines.has(key)) {
      const reach = (end > 0 ? noseRound : tailRound) + 1.2,
        points = [];
      // Above the top of a tailgate or deck that falls toward the tail, the end at this height
      // is that sloping panel (with its crown), so the outline runs across it.
      const tailTop = beltAt(-L / 2),
        fall = (beltAt(rb) - tailTop) / (rb + L / 2),
        onPanel = end < 0 && !pickup && fall > 0.01 && y > tailTop;
      let arc = 0,
        corner;
      for (let i = 0; i <= 48; i++) {
        let z = end * (L / 2 - reach * (i / 48) ** 2);
        const x = sideX(z, y),
          last = points.at(-1);
        if (onPanel) {
          const flat = Math.min(rb, -L / 2 + (y - tailTop) / fall),
            crown =
              (f.hoodSculpt ?? 0.045) *
              (1 - Math.min(1, (x / Math.max(0.01, widthAt(flat) * (1 - shoulder))) ** 2));
          z = Math.max(z, Math.min(rb, -L / 2 + (y - crown - tailTop) / fall));
        }
        if (last) {
          // The corner is where the outline, out toward the side, turns more along the side
          // than across the end.
          if (corner === undefined && x > W * 0.3 && Math.abs(z - last[2]) > Math.abs(x - last[1]))
            corner = arc;
          arc += Math.hypot(x - last[1], z - last[2]);
        }
        points.push([arc, x, z]);
      }
      outlines.set(key, { points, corner: corner ?? arc });
    }
    return outlines.get(key);
  };
  // Skin point at arc length s and height y (side -1 mirrors it), lifted along the plan normal.
  const skinAt = (end, side, s, y, lift = 0) => {
    const { points } = endOutline(end, y);
    let i = 1;
    while (i < points.length - 1 && points[i][0] < s) i++;
    const [a0, x0, z0] = points[i - 1],
      [a1, x1, z1] = points[i],
      t = Math.min(1, Math.max(0, (s - a0) / (a1 - a0 || 1))),
      run = Math.hypot(x1 - x0, z1 - z0) || 1,
      nx = (-end * (z1 - z0)) / run,
      nz = (end * (x1 - x0)) / run;
    return {
      p: [side * (x0 + (x1 - x0) * t + nx * lift), y, z0 + (z1 - z0) * t + nz * lift],
      n: [side * nx, 0, nz],
    };
  };
  // Arc length where the skin reaches lateral offset x (as seen from ahead or behind) at y;
  // never more than a hand past the corner, where the side runs on nearly parallel.
  const arcAt = (end, x, y) => {
    const { points, corner } = endOutline(end, y),
      limit = corner + 0.08;
    for (let i = 1; i < points.length && points[i - 1][0] < limit; i++) {
      const [a0, x0] = points[i - 1],
        [a1, x1] = points[i];
      if (x1 >= Math.abs(x))
        return Math.min(limit, a0 + ((a1 - a0) * (Math.abs(x) - x0)) / (x1 - x0 || 1));
    }
    return limit;
  };
  // A fitting given in fascia coordinates (x, y, z as for front/rear) moved onto the skin plus
  // `extra`; the result is pre-compensated for the fascia conform, which adds the plan setback.
  const onSkin = (end, x, y, extra) => {
    const { p } = skinAt(end, Math.sign(x) || 1, arcAt(end, x, y), y, extra);
    return [p[0], p[1], p[2] + end * endOffset(p[0], end)];
  };
  // A lamp, bezel or panel on the skin: columns by arc length s0..s1 (one side), each spanning
  // heights low(s)..high(s). Added at the origin, so the fascia conform leaves it unchanged.
  function skinPatch(d, end, side, s0, s1, low, high, lift, material, columns) {
    const count = columns ?? Math.max(4, Math.ceil(Math.abs(s1 - s0) / 0.04));
    const spans = Array.from({ length: count + 1 }, (_, i) => {
      const s = s0 + ((s1 - s0) * i) / count,
        a = low(s);
      return [s, a, Math.max(a, high(s))];
    });
    const rows = Math.max(1, Math.ceil(Math.max(...spans.map(([, a, b]) => b - a)) / 0.07));
    const grid = spans.map(([s, a, b]) =>
      Array.from({ length: rows + 1 }, (_, j) =>
        skinAt(end, side, s, a + ((b - a) * j) / rows, lift),
      ),
    );
    const vertices = [],
      u = new T.Vector3(),
      v = new T.Vector3();
    for (let i = 0; i < count; i++)
      for (let j = 0; j < rows; j++) {
        const q = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]];
        for (const [a, b, c] of [
          [q[0], q[1], q[2]],
          [q[0], q[2], q[3]],
        ]) {
          u.fromArray(b.p).sub(v.fromArray(a.p));
          const normal = new T.Vector3().fromArray(c.p).sub(v).cross(u).negate();
          if (normal.lengthSq() < 1e-14) continue;
          const order = normal.dot(v.fromArray(a.n)) < 0 ? [a, c, b] : [a, b, c];
          for (const point of order) vertices.push(...point.p);
        }
      }
    if (!vertices.length) return undefined;
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geometry.computeVertexNormals();
    return d.add(geometry, material);
  }
  // Quads of points ([a, b, c, d]) as one mesh, each triangle wound to face toward(quad) or a
  // fixed direction; points as skinAt gives them (at the origin, untouched by the conform).
  function quadMesh(d, quads, material, toward) {
    const vertices = [],
      ab = new T.Vector3(),
      ac = new T.Vector3(),
      want = new T.Vector3();
    for (const q of quads) {
      want.fromArray(typeof toward === 'function' ? toward(q) : toward);
      for (const [a, b, c] of [
        [q[0], q[1], q[2]],
        [q[0], q[2], q[3]],
      ]) {
        ab.fromArray(b).sub(want.clone().set(...a));
        ac.fromArray(c).sub(want.clone().set(...a));
        const n = ab.clone().cross(ac);
        if (n.lengthSq() < 1e-14) continue;
        vertices.push(...a, ...(n.dot(want) < 0 ? [...c, ...b] : [...b, ...c]));
      }
    }
    if (!vertices.length) return undefined;
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geometry.computeVertexNormals();
    return d.add(geometry, material);
  }
  // The low valance strip across each end: one band 2 cm proud of the tucked lower skin from
  // the centre line to 0.825 of the end's half-width, closed along its top, foot and outer ends,
  // so no seams show across a body-colour or chrome bumper.
  for (const end of omit.has('valance') ? [] : [-1, 1]) {
    const d = end > 0 ? front : rear,
      material = lowStripMaterial(end > 0 ? 0 : 1),
      y0 = clearance + 0.06,
      y1 = clearance + 0.16,
      s1 = arcAt(end, endWidth(end) * 0.825, clearance + 0.11),
      columns = Math.max(6, Math.ceil(s1 / 0.06)),
      at = (side, s, y, lift) => skinAt(end, side, s, y, lift).p;
    for (const side of [-1, 1]) {
      skinPatch(
        d,
        end,
        side,
        0,
        s1,
        () => y0,
        () => y1,
        0.02,
        material,
        columns,
      );
      for (const [y, up] of [
        [y0, -1],
        [y1, 1],
      ])
        quadMesh(
          d,
          Array.from({ length: columns }, (_, i) => {
            const a = (s1 * i) / columns,
              b = (s1 * (i + 1)) / columns;
            return [
              at(side, a, y, 0),
              at(side, b, y, 0),
              at(side, b, y, 0.02),
              at(side, a, y, 0.02),
            ];
          }),
          material,
          [0, up, 0],
        );
      const tip = at(side, s1, y0, 0),
        back = at(side, s1 - 0.01, y0, 0);
      quadMesh(
        d,
        [[tip, at(side, s1, y0, 0.02), at(side, s1, y1, 0.02), at(side, s1, y1, 0)]],
        material,
        tip.map((v, k) => v - back[k]),
      );
    }
  }
  // noseBrow [depth, height] (m; a number is the depth, 0.035 m tall): the hood's leading edge
  // carried forward as a body-colour lip that far proud of the face, from the centre line round
  // to the corners, closed along its top and underside, so a shadow line runs over the grille
  // and lamps (Mustang's shark nose; with noseRake the face below leans back under it).
  if (f.noseBrow) {
    const [browDepth, browHeight] = Array.isArray(f.noseBrow) ? f.noseBrow : [f.noseBrow, 0.035],
      y1 = H * f.nose - 0.004,
      y0 = y1 - browHeight,
      s1 = arcAt(1, endWidth(1) * 0.97, (y0 + y1) / 2),
      columns = Math.max(6, Math.ceil(s1 / 0.06)),
      at = (side, s, y, lift) => skinAt(1, side, s, y, lift).p;
    for (const side of [-1, 1]) {
      skinPatch(
        front,
        1,
        side,
        0,
        s1,
        () => y0,
        () => y1,
        browDepth,
        paint,
        columns,
      );
      for (const [y, up] of [
        [y0, -1],
        [y1, 1],
      ])
        quadMesh(
          front,
          Array.from({ length: columns }, (_, i) => {
            const a = (s1 * i) / columns,
              b = (s1 * (i + 1)) / columns;
            return [
              at(side, a, y, 0),
              at(side, b, y, 0),
              at(side, b, y, browDepth),
              at(side, a, y, browDepth),
            ];
          }),
          paint,
          [0, up, 0],
        );
    }
  }
  // Clip the line p + t d (d of unit length) to a convex outline: the [t0, t1] inside, if any.
  const chord = (outline, [px, py], [dx, dy]) => {
    let lo = Infinity,
      hi = -Infinity;
    for (let i = 0; i < outline.length; i++) {
      const [ax, ay] = outline[i],
        [bx, by] = outline[(i + 1) % outline.length],
        ex = bx - ax,
        ey = by - ay,
        den = dx * ey - dy * ex;
      if (Math.abs(den) < 1e-12) continue;
      const t = ((ax - px) * ey - (ay - py) * ex) / den,
        k = ((ax - px) * dy - (ay - py) * dx) / den;
      if (k < -1e-9 || k > 1 + 1e-9) continue;
      lo = Math.min(lo, t);
      hi = Math.max(hi, t);
    }
    return hi > lo ? [lo, hi] : undefined;
  };
  // A convex fascia opening or panel (outline of [x, y]) on the real skin, `lift` (m) proud of
  // it: columns about 4.5 cm apart and rows about 7 cm, each point set back by the plan outline
  // at its own height, so a wide port costs columns rather than a fan of subdivided triangles
  // and corner ports stay on a rounded or tucked skin.
  function fasciaFace(end, outline, material, lift = 0.021) {
    const xs = outline.map(([x]) => x),
      x0 = Math.min(...xs),
      x1 = Math.max(...xs),
      cols = Math.max(8, Math.ceil((x1 - x0) / 0.045));
    const spans = [];
    for (let i = 0; i <= cols; i++) {
      const x = x0 + ((x1 - x0) * i) / cols,
        c = chord(outline, [Math.min(x1 - 1e-4, Math.max(x0 + 1e-4, x)), 0], [0, 1]);
      if (c) spans.push([x, c[0], c[1]]);
    }
    if (spans.length < 2) return;
    const rows = Math.max(1, Math.ceil(Math.max(...spans.map(([, a, b]) => b - a)) / 0.07)),
      at = ([x, a, b], j) => {
        const y = a + ((b - a) * j) / rows;
        return [x, y, end * (L / 2 - endOffset(x, end, y) + lift)];
      },
      vertices = [];
    for (let i = 1; i < spans.length; i++)
      for (let j = 0; j < rows; j++) {
        const q = [
          at(spans[i - 1], j),
          at(spans[i], j),
          at(spans[i], j + 1),
          at(spans[i - 1], j + 1),
        ];
        for (const k of end > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) vertices.push(...q[k]);
      }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geometry.computeVertexNormals();
    return (end > 0 ? front : rear).add(geometry, material);
  }
  // Grille and intake infill as low ridges a few millimetres proud of the opening, clipped to
  // its outline and bent round the nose: a diamond mesh, horizontal bars or vertical slats.
  // Flat, so a mesh reads as texture rather than a field of studs at three-quarter views.
  // Cell fills (`cells`: cell = width in m, slats = uprights, stagger = row shift / cell):
  // 'grid' an egg-crate of bars crossed by slimmer uprights; 'hex' a honeycomb of ridges round
  // pointy-topped hexagons; 'studs' a field of low hexagonal bosses (scales); 'blocks' rows of
  // raised bevelled tiles laid brick-wise (stagger 0.5) or in columns (stagger 0). `count` is
  // the number of bars or rows.
  function infill(outline, fill, material, count, depth = 0, cells = {}) {
    const ys = outline.map(([, y]) => y),
      xs = outline.map(([x]) => x),
      height = Math.max(...ys) - Math.min(...ys),
      width = Math.max(...xs) - Math.min(...xs),
      mid = (Math.max(...ys) + Math.min(...ys)) / 2,
      lines = [];
    if (fill === 'mesh' || fill === 'fine') {
      // 'fine' is a tighter mesh of slimmer ridges (about twice the triangles).
      const pitch = fill === 'fine' ? 0.032 : Math.max(0.045, Math.min(0.07, height / 4)),
        slope = 0.55,
        run = Math.hypot(1, slope),
        // cells.meshReach: the outline's farthest |x| when it is off-centre (a corner vent).
        k = Math.ceil((height / 2 + slope * (cells.meshReach ?? width / 2)) / pitch);
      for (const dir of [-1, 1])
        for (let i = -k; i <= k; i++)
          lines.push([
            [0, mid + i * pitch],
            [1 / run, (dir * slope) / run],
            fill === 'fine' ? 0.007 : 0.009,
          ]);
    } else if (fill === 'bars') {
      const n = count ?? 5,
        bar = Math.max(0.018, Math.min(0.06, height / (n * 2.2)));
      for (let i = 0; i < n; i++)
        lines.push([[0, mid - height / 2 + ((i + 0.5) * height) / n], [1, 0], bar]);
    } else if (fill === 'slats') {
      const n = count ?? 17;
      for (let i = 0; i < n; i++)
        lines.push([[Math.min(...xs) + ((i + 0.5) * width) / n, mid], [0, 1], 0.014]);
    } else if (fill === 'grid') {
      const n = count ?? 4,
        m = cells.slats ?? Math.max(3, Math.round(width / 0.065)),
        bar = Math.max(0.008, Math.min(0.02, (height / n) * 0.22));
      for (let i = 0; i < n; i++)
        lines.push([[0, mid - height / 2 + ((i + 0.5) * height) / n], [1, 0], bar]);
      for (let i = 0; i < m; i++)
        lines.push([[Math.min(...xs) + ((i + 0.5) * width) / m, mid], [0, 1], 0.008]);
    }
    // Hexagonal lattice (cells cellW across the flats, rows cellRow apart) centred on x = 0, so
    // mirrored ports get mirrored cells.
    const cellW =
        cells.cell ??
        (count ? height / count / 0.866 : Math.max(0.045, Math.min(0.1, height / 3.2))),
      cellEdge = cellW / Math.sqrt(3),
      cellRow = cellEdge * 1.5,
      lattice = [];
    if (fill === 'hex' || fill === 'studs')
      for (let r = -Math.ceil(height / 2 / cellRow) - 1; r <= height / 2 / cellRow + 1; r++)
        for (
          let c = Math.floor(Math.min(...xs) / cellW) - 1;
          c <= Math.ceil(Math.max(...xs) / cellW) + 1;
          c++
        )
          lattice.push([(c + (r & 1 ? 0.5 : 0)) * cellW, mid + r * cellRow]);
    if (fill === 'hex') {
      const a = cellEdge,
        size = Math.max(0.007, Math.min(0.014, cellW * 0.13));
      for (const [cx, cy] of lattice)
        for (const [[x0, y0], [x1, y1]] of [
          [
            [cx - cellW / 2, cy - a / 2],
            [cx - cellW / 2, cy + a / 2],
          ],
          [
            [cx - cellW / 2, cy + a / 2],
            [cx, cy + a],
          ],
          [
            [cx, cy + a],
            [cx + cellW / 2, cy + a / 2],
          ],
        ])
          lines.push([[x0, y0], [(x1 - x0) / a, (y1 - y0) / a], size, [0, a]]);
    }
    const vertices = [];
    for (const [p, d, size, range] of lines) {
      let span = chord(outline, p, d);
      // A ranged ridge (a honeycomb edge) keeps its own ends inside the outline.
      if (span && range)
        span = [Math.max(span[0], range[0] - 0.01), Math.min(span[1], range[1] + 0.01)];
      if (!span || span[1] - span[0] < 0.03) continue;
      const [t0, t1] = [span[0] + 0.01, span[1] - 0.01],
        pieces = Math.ceil((t1 - t0) / 0.1),
        at = (t, side) => {
          const x = p[0] + d[0] * t - (d[1] * side * size) / 2,
            y = p[1] + d[1] * t + (d[0] * side * size) / 2;
          return [x, y, zf + depth + 0.004 + (side ? 0 : 0.006) - endOffset(x, 1, y)];
        };
      for (let i = 0; i < pieces; i++) {
        const a = t0 + ((t1 - t0) * i) / pieces,
          b = t0 + ((t1 - t0) * (i + 1)) / pieces;
        // Bright strips read on the dark opening as they are; dark ones need a ridge to catch light.
        for (const [s0, s1] of material === black
          ? [
              [-1, 0],
              [0, 1],
            ]
          : [[-1, 1]]) {
          const q = [at(a, s0), at(b, s0), at(b, s1), at(a, s1)];
          const n =
            (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]);
          for (const k of n < 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) vertices.push(...q[k]);
        }
      }
    }
    // Raised cells: each face fanned and wound to face forward, set back like the ridges.
    const cellPoint = ([x, y], lift) => [x, y, zf + depth + 0.004 + lift - endOffset(x, 1, y)];
    const cellFace = (points) => {
      let area = 0;
      for (const [i, [x0, y0]] of points.entries()) {
        const [x1, y1] = points[(i + 1) % points.length];
        area += x0 * y1 - x1 * y0;
      }
      const order = area < 0 ? [...points].reverse() : points;
      for (let i = 1; i + 1 < order.length; i++) {
        // Skip slivers left where a clamped cell meets the outline.
        const [a, b, c] = [order[0], order[i], order[i + 1]],
          u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
          v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        if (
          Math.hypot(
            u[1] * v[2] - u[2] * v[1],
            u[2] * v[0] - u[0] * v[2],
            u[0] * v[1] - u[1] * v[0],
          ) < 1e-7
        )
          continue;
        vertices.push(...a, ...b, ...c);
      }
    };
    if (fill === 'studs') {
      // Low six-faceted bosses, a little smaller than their cells, clamped to the outline.
      const bottom = Math.min(...ys) + 0.006,
        top = Math.max(...ys) - 0.006,
        rise = Math.max(0.006, Math.min(0.016, cellW * 0.2)),
        clamp = ([x, y]) => {
          const yy = Math.max(bottom, Math.min(top, y)),
            span = chord(outline, [0, yy], [1, 0]);
          return span && [Math.max(span[0] + 0.006, Math.min(span[1] - 0.006, x)), yy];
        };
      for (const [cx, cy] of lattice) {
        const centre = clamp([cx, cy]);
        if (!centre || Math.hypot(centre[0] - cx, centre[1] - cy) > cellW * 0.3) continue;
        const ring = Array.from({ length: 6 }, (_, i) => {
          const t = Math.PI / 6 + (i * Math.PI) / 3;
          return clamp([cx + Math.cos(t) * cellEdge * 0.86, cy + Math.sin(t) * cellEdge * 0.86]);
        });
        if (ring.some((p) => !p)) continue;
        const apex = cellPoint(centre, rise);
        for (let i = 0; i < 6; i++)
          cellFace([cellPoint(ring[i], 0), cellPoint(ring[(i + 1) % 6], 0), apex]);
      }
    } else if (fill === 'blocks') {
      // Rows of tiles cells.cell apart, each row shifted by stagger of a tile; each tile a
      // bevelled block whose face leans back to catch the sky.
      const n = count ?? Math.max(2, Math.round(height / 0.075)),
        row = height / n,
        // Bright tiles stand further apart, so they read as separate pieces, not a keyboard.
        gap =
          material === black
            ? Math.max(0.008, Math.min(0.022, row * 0.25))
            : Math.max(0.01, Math.min(0.03, row * 0.4)),
        pitch = cells.cell ?? Math.max(0.07, Math.min(0.14, row * 1.7)),
        stagger = cells.stagger ?? 0.5,
        rise = 0.012;
      for (let r = 0; r < n; r++) {
        const y0 = Math.min(...ys) + r * row + gap / 2,
          y1 = y0 + row - gap,
          s0 = chord(outline, [0, y0], [1, 0]),
          s1 = chord(outline, [0, y1], [1, 0]);
        if (!s0 || !s1) continue;
        const lo = Math.max(s0[0], s1[0]) + 0.01,
          hi = Math.min(s0[1], s1[1]) - 0.01,
          shift = (((r * stagger) % 1) + 1) % 1;
        for (let c = Math.floor(lo / pitch) - 2; c <= Math.ceil(hi / pitch) + 1; c++) {
          const x0 = Math.max(lo, (c + shift) * pitch - (pitch - gap) / 2),
            x1 = Math.min(hi, (c + shift) * pitch + (pitch - gap) / 2);
          if (x1 - x0 < (pitch - gap) * 0.35) continue;
          const b = Math.min(0.007, (x1 - x0) * 0.2, (y1 - y0) * 0.25),
            base = [
              [x0, y0],
              [x1, y0],
              [x1, y1],
              [x0, y1],
            ].map((p) => cellPoint(p, 0)),
            tile = [
              [x0 + b, y0 + b, rise * 0.55],
              [x1 - b, y0 + b, rise * 0.55],
              [x1 - b, y1 - b, rise],
              [x0 + b, y1 - b, rise],
            ].map(([x, y, lift]) => cellPoint([x, y], lift));
          cellFace(tile);
          for (let i = 0; i < 4; i++)
            cellFace([base[i], base[(i + 1) % 4], tile[(i + 1) % 4], tile[i]]);
        }
      }
    }
    if (!vertices.length) return;
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geometry.computeVertexNormals();
    front.add(geometry, material);
  }
  // Headlamps: lampX (/W) and lampY (/H) place the cluster centre, lampWidth and lampHeight (m)
  // size the style's housing, lampSweep (m) carries it round the corner and back along the
  // fender toward the hood edge, as swept clusters do.
  const lampX = W * (f.lampX ?? 0.355),
    lampW = f.lampWidth ?? W * 0.2,
    lampH = f.lampHeight ?? (pickup && s.lamps === 'c' ? H * 0.24 : pickup ? 0.22 : 0.11);
  const lampY =
    f.lampY !== undefined
      ? H * f.lampY
      : H * f.nose -
        (s.lamps.startsWith('round') ? H * 0.078 : s.lamps === 'vertical' ? 0.15 : lampH * 0.6);
  // Grille perimeter and lamp signatures are authored per model, independent of body dimensions.
  // The opening stays under the hood's leading edge. 'band' is a dark band across the whole face
  // carrying the lamps; 'twin' two separate ports either side of a painted centre.
  const gw = (W * f.grilleWidth) / 2,
    zf = L / 2 + 0.021;
  let gy =
      s.grille === 'band' && f.grilleY === undefined
        ? lampY
        : H * (f.grilleY ?? (pickup ? 0.47 : raggedGrilleY())),
    gh = (H * f.grilleHeight) / 2;
  function raggedGrilleY() {
    return rugged ? 0.47 : s.grille === 'closed' ? 0.27 : 0.41;
  }
  if (s.grille !== 'closed' && gy + gh > H * f.nose - 0.015) {
    const bottom = gy - gh;
    gh = Math.max(0.02, (H * f.nose - 0.015 - bottom) / 2);
    gy = bottom + gh;
  }
  let outline;
  if (s.grille === 'pentagon')
    outline = [
      [-gw * 0.84, gy + gh],
      [gw * 0.84, gy + gh],
      [gw, gy + gh * 0.15],
      [0, gy - gh],
      [-gw, gy + gh * 0.15],
    ];
  else if (s.grille === 'triangle')
    outline = [
      [-gw, gy + gh],
      [gw, gy + gh],
      [0, gy - gh],
    ];
  else if (s.grille === 'hex' || s.grille === 'shield' || s.grille === 'v')
    outline = [
      [-gw * 0.72, gy + gh],
      [gw * 0.72, gy + gh],
      [gw, gy + gh * 0.25],
      [gw * 0.75, gy - gh],
      [-gw * 0.75, gy - gh],
      [-gw, gy + gh * 0.25],
    ];
  else if (s.grille === 'trapezoid')
    outline = [
      [-gw * 0.62, gy + gh],
      [gw * 0.62, gy + gh],
      [gw, gy - gh],
      [-gw, gy - gh],
    ];
  else if (s.grille === 'oval')
    outline = Array.from({ length: 16 }, (_, i) => [
      Math.cos((i * Math.PI) / 8) * gw,
      gy + Math.sin((i * Math.PI) / 8) * gh,
    ]);
  // 'tall': a van's tall grille, full width under the hood edge and narrowing a little toward
  // the bumper, between high-set lamps (ProMaster/Ducato type; split into rows by bars below).
  else if (s.grille === 'tall')
    outline = [
      [-gw * 0.92, gy + gh],
      [gw * 0.92, gy + gh],
      [gw, gy + gh * 0.82],
      [gw * 0.86, gy - gh],
      [-gw * 0.86, gy - gh],
      [-gw, gy + gh * 0.82],
    ];
  else
    outline = [
      [-gw, gy + gh],
      [gw, gy + gh],
      [gw, gy - gh],
      [-gw, gy - gh],
    ];
  // Grille outline control for the single-port styles (not band, closed, oval, twin,
  // three-port or the panel styles slots, slots5 and split). grilleTaper [top, waist, foot]
  // redraws the outline from its top and foot widths (fractions of the half-width, 0..1) and the
  // height of its widest point (fraction of the half-height from the centre, -1 foot .. 1 top);
  // a single number is the foot width under a full-width top. grilleLowerWidth (/W) with
  // grilleStepY (/H) steps the opening out below that height into a wider lower grille running
  // under the lamps. grilleChamfer (m, or [top, foot]) cuts the top and foot corners and
  // grilleRadius (m) rounds every corner. A shaped outline carries its bars and slats clipped.
  const grilleOutlineShaped =
    !['band', 'closed', 'oval', 'twin', 'three-port', 'slots', 'slots5', 'split'].includes(
      s.grille,
    ) &&
    (f.grilleTaper !== undefined ||
      f.grilleLowerWidth !== undefined ||
      f.grilleChamfer !== undefined ||
      f.grilleRadius !== undefined ||
      f.grilleSplit !== undefined);
  const grilleStepHalf = (W * (f.grilleLowerWidth ?? 0)) / 2,
    grilleStepAt =
      f.grilleLowerWidth !== undefined
        ? Math.min(gy + gh * 0.8, Math.max(gy - gh * 0.8, H * (f.grilleStepY ?? gy / H)))
        : undefined;
  // Corner cut (chamfer) or fillet (radius) at every vertex the test picks, clamped to 45 % of
  // the adjacent edges; works on concave corners (a stepped outline's notch) as well.
  const cutGrilleCorners = (points, amount, radius) => {
    const out = [];
    for (const [i, p] of points.entries()) {
      const a = points[(i + points.length - 1) % points.length],
        b = points[(i + 1) % points.length],
        la = Math.hypot(a[0] - p[0], a[1] - p[1]),
        lb = Math.hypot(b[0] - p[0], b[1] - p[1]),
        u = [(a[0] - p[0]) / (la || 1), (a[1] - p[1]) / (la || 1)],
        v = [(b[0] - p[0]) / (lb || 1), (b[1] - p[1]) / (lb || 1)],
        angle = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))),
        c = amount(p);
      if (radius > 0 && angle < Math.PI * 0.97 && la > 1e-4 && lb > 1e-4) {
        const t = Math.min(radius / Math.tan(angle / 2), la * 0.45, lb * 0.45),
          r = t * Math.tan(angle / 2),
          m = Math.hypot(u[0] + v[0], u[1] + v[1]) || 1,
          k = t / Math.cos(angle / 2),
          centre = [p[0] + ((u[0] + v[0]) / m) * k, p[1] + ((u[1] + v[1]) / m) * k],
          a0 = Math.atan2(p[1] + u[1] * t - centre[1], p[0] + u[0] * t - centre[0]);
        let sweep = Math.atan2(p[1] + v[1] * t - centre[1], p[0] + v[0] * t - centre[0]) - a0;
        if (sweep > Math.PI) sweep -= Math.PI * 2;
        if (sweep < -Math.PI) sweep += Math.PI * 2;
        for (let j = 0; j <= 2; j++)
          out.push([
            centre[0] + r * Math.cos(a0 + (sweep * j) / 2),
            centre[1] + r * Math.sin(a0 + (sweep * j) / 2),
          ]);
      } else if (c > 0 && la > 1e-4 && lb > 1e-4) {
        const ca = Math.min(c, la * 0.45),
          cb = Math.min(c, lb * 0.45);
        out.push([p[0] + u[0] * ca, p[1] + u[1] * ca], [p[0] + v[0] * cb, p[1] + v[1] * cb]);
      } else out.push(p);
    }
    return out.filter(
      (p, i) =>
        Math.hypot(p[0] - out[(i + 1) % out.length][0], p[1] - out[(i + 1) % out.length][1]) > 1e-4,
    );
  };
  const shapeGrilleOutline = (points) => {
    const [cutTop, cutFoot] = Array.isArray(f.grilleChamfer)
      ? f.grilleChamfer
      : [f.grilleChamfer ?? 0, f.grilleChamfer ?? 0];
    const chamfered = cutGrilleCorners(
      points,
      (p) => (p[1] > gy + gh - 1e-6 ? cutTop : p[1] < gy - gh + 1e-6 ? cutFoot : 0),
      0,
    );
    return f.grilleRadius > 0 ? cutGrilleCorners(chamfered, () => 0, f.grilleRadius) : chamfered;
  };
  // Convex pieces the infill is clipped to (the outline itself unless it is stepped or split).
  let grilleInfillPorts, grilleSplitPorts, grilleSplitBadgeY;
  if (grilleOutlineShaped) {
    if (f.grilleTaper !== undefined) {
      const [top, waist, foot] = (
          Array.isArray(f.grilleTaper) ? f.grilleTaper : [1, 1, f.grilleTaper]
        ).map((v, i) => (i === 1 ? Math.max(-1, Math.min(1, v)) : Math.max(0, Math.min(1, v)))),
        wy = gy + waist * gh;
      outline = [
        [-gw * top, gy + gh],
        [gw * top, gy + gh],
        [gw, wy],
        [gw * foot, gy - gh],
        [-gw * foot, gy - gh],
        [-gw, wy],
      ].filter((p, i, all) => {
        const q = all[(i + 1) % all.length];
        return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4;
      });
    }
    if (grilleStepAt !== undefined) {
      const lw = Math.max(gw, grilleStepHalf),
        sy = grilleStepAt,
        upper = [
          [-gw, gy + gh],
          [gw, gy + gh],
          [gw, sy],
          [-gw, sy],
        ],
        lower = [
          [-lw, sy],
          [lw, sy],
          [lw, gy - gh],
          [-lw, gy - gh],
        ];
      outline = [...upper.slice(0, 3), ...lower.slice(1, 3), ...lower.slice(3), lower[0], upper[3]];
      grilleInfillPorts = [shapeGrilleOutline(upper), shapeGrilleOutline(lower)];
    }
    outline = shapeGrilleOutline(outline);
    // grilleSplit [at, gap]: two ports one above the other, split by a body-colour bar gap (m)
    // tall centred `at` (0..1) of the grille's height up from its foot, which carries the badge.
    if (f.grilleSplit !== undefined && grilleStepAt === undefined) {
      const [at, gap] = Array.isArray(f.grilleSplit) ? f.grilleSplit : [f.grilleSplit, 0.04],
        sy = gy - gh + gh * 2 * Math.max(0.15, Math.min(0.85, at)),
        clip = (points, c, above) => {
          const out = [],
            inside = (p) => (above ? p[1] >= c : p[1] <= c);
          for (const [i, p] of points.entries()) {
            const q = points[(i + 1) % points.length];
            if (inside(p)) out.push(p);
            if (inside(p) !== inside(q))
              out.push([p[0] + ((q[0] - p[0]) * (c - p[1])) / (q[1] - p[1]), c]);
          }
          return out;
        };
      grilleSplitPorts = [clip(outline, sy + gap / 2, true), clip(outline, sy - gap / 2, false)];
      grilleInfillPorts = grilleSplitPorts;
      grilleSplitBadgeY = sy;
    }
  }
  // grilleTrim is the surround (chrome, bright, black, body or none); grilleFill replaces the
  // style's infill (mesh, fine, bars, slats, grid, hex, studs, blocks or none) in grilleMesh
  // colour (black, chrome or body); grilleBars sets the number of bars, slats or rows.
  const trim =
    f.grilleTrim ??
    (s.grille === 'band'
      ? 'none'
      : ['mesh', 'hex', 'tall'].includes(s.grille)
        ? 'black'
        : 'chrome');
  // 'bright' is the surround in polished plating, like a chrome bumper (it reads against
  // silver paint, where the satin chrome does not).
  const trimFinish =
    trim === 'bright' ? polished : trim === 'chrome' ? chrome : trim === 'black' ? black : paint;
  const meshMaterial =
    f.grilleMesh === 'chrome' || (f.grilleMesh === undefined && s.make === 'GMC') ? chrome : black;
  const ports =
    s.grille === 'twin'
      ? [-1, 1].map((side) => {
          const cx = side * gw * 0.52,
            hw = gw * 0.46,
            c = Math.min(hw, gh) * 0.35;
          return [
            [cx - hw + c, gy + gh],
            [cx + hw - c, gy + gh],
            [cx + hw, gy + gh - c],
            [cx + hw, gy - gh + c],
            [cx + hw - c, gy - gh],
            [cx - hw + c, gy - gh],
            [cx - hw, gy - gh + c],
            [cx - hw, gy + gh - c],
          ];
        })
      : s.grille === 'three-port'
        ? [
            // A taller centre port narrowing to its foot between two lower side ports.
            [
              [-gw * 0.3, gy + gh],
              [gw * 0.3, gy + gh],
              [gw * 0.3, gy - gh * 0.5],
              [gw * 0.14, gy - gh],
              [-gw * 0.14, gy - gh],
              [-gw * 0.3, gy - gh * 0.5],
            ],
            ...[-1, 1].map((side) => [
              [side * gw * 0.4, gy + gh * 0.5],
              [side * gw, gy + gh * 0.5],
              [side * gw * 0.94, gy - gh * 0.55],
              [side * gw * 0.43, gy - gh * 0.55],
            ]),
          ]
        : (grilleSplitPorts ?? [outline]);
  // grilleFrame (m): a flat frame that wide round each opening in the grilleTrim finish
  // (body colour unless chrome or black), as on grilles with a painted surround.
  const frame = (port, t, material) => {
    // Outward by winding (the same as away from the centre on a convex port; a stepped
    // grille's notch is not convex).
    const winding = port.reduce(
        (sum, a, i) =>
          sum + a[0] * port[(i + 1) % port.length][1] - port[(i + 1) % port.length][0] * a[1],
        0,
      ),
      normals = port.map((a, i) => {
        const b = port[(i + 1) % port.length],
          length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          n = [(b[1] - a[1]) / length, (a[0] - b[0]) / length];
        return winding > 0 ? n : [-n[0], -n[1]];
      }),
      at = (p, n) => [p[0] + n[0] * t, p[1] + n[1] * t];
    for (const [i, a] of port.entries()) {
      const b = port[(i + 1) % port.length],
        n = normals[i],
        next = normals[(i + 1) % port.length];
      fasciaFace(1, [a, b, at(b, n), at(a, n)], material, 0.027);
      if (Math.hypot(n[0] - next[0], n[1] - next[1]) > 1e-3)
        fasciaFace(1, [b, at(b, n), at(b, next)], material, 0.027);
    }
  };
  if (s.grille === 'band')
    for (const side of [-1, 1])
      skinPatch(
        front,
        1,
        side,
        0,
        endOutline(1, gy).corner + 0.04,
        () => gy - gh,
        () => gy + gh,
        0.012,
        black,
      );
  if (s.grille !== 'closed') {
    for (const port of ports) {
      if (s.grille !== 'band') fasciaFace(1, port, black);
      if (f.grilleFrame > 0) frame(port, f.grilleFrame, trimFinish);
      else if (trim !== 'none')
        path(
          front,
          [...port, port[0]].map(([x, y]) => [x, y, zf + 0.008]),
          trim === 'body' ? 0.02 : 0.012,
          trimFinish,
        );
    }
    if (
      f.grilleFill !== undefined ||
      s.grille === 'twin' ||
      (s.grille === 'band' && f.grillePanel === undefined) ||
      s.grille === 'three-port'
    ) {
      const fill = f.grilleFill ?? (s.grille === 'band' ? 'none' : 'mesh');
      // grilleCell (m) sizes hex, studs and blocks cells, grilleSlats counts a grid's uprights
      // and grilleStagger shifts each row of blocks (0.5 brick-wise, 0 in columns);
      // grilleMesh 'body' draws the infill in the paint.
      for (const port of grilleInfillPorts ?? ports)
        infill(
          port,
          fill,
          f.grilleMesh === 'body'
            ? paint
            : ['mesh', 'fine', 'hex', 'studs'].includes(fill)
              ? meshMaterial
              : f.grilleMesh === 'black'
                ? black
                : chrome,
          f.grilleBars,
          0,
          { cell: f.grilleCell, slats: f.grilleSlats, stagger: f.grilleStagger },
        );
    } else if (s.grille === 'split') {
      front.box([0.035, gh * 2.15, 0.025], [0, gy, zf + 0.02], paint);
      for (const side of [-1, 1])
        for (let i = 1; i < 6; i++)
          front.box(
            [0.012, gh * 1.65, 0.025],
            [side * (0.05 + i * gw * 0.14), gy, zf + 0.035],
            chrome,
          );
    } else if (s.grille === 'vertical-slats') {
      if (grilleOutlineShaped)
        for (const port of grilleInfillPorts ?? [outline]) infill(port, 'slats', chrome, 17);
      else
        for (let i = -8; i <= 8; i++)
          front.box([0.014, gh * 1.8, 0.018], [i * gw * 0.105, gy, zf + 0.022], chrome);
    } else if (s.grille === 'slots5' || s.grille === 'slots' || s.grille === 'band') {
      // Five or six open slots ('slots' a generic slotted truck grille, deliberately not a
      // seven-slot signature) in a body-colour panel. grillePanel 'black' or 'chrome' builds the
      // panel as rails and bars round open slots, 3 cm deep so the slot walls catch the light
      // (on a 'band' grille, five slots in the band); grilleSlotTrim 'chrome' rings each slot
      // in bright trim over a fine dark mesh.
      const five = s.grille !== 'slots',
        slotW = gw * (five ? 0.21 : 0.17),
        slotH = gh * (five ? 1.65 : 1.75),
        slotCentres = (five ? [-2, -1, 0, 1, 2] : [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]).map(
          (i) => i * gw * (five ? 0.36 : 0.3),
        ),
        slotPanel = f.grillePanel ?? 'body';
      if (slotPanel === 'body') {
        front.box([gw * 2, gh * 2, 0.012], [0, gy, zf + 0.01], paint);
        for (const x of slotCentres) front.box([slotW, slotH, 0.015], [x, gy, zf + 0.025], black);
      } else {
        const material = slotPanel === 'chrome' ? chrome : black,
          rail = gh - slotH / 2,
          edges = [-gw, ...slotCentres.flatMap((x) => [x - slotW / 2, x + slotW / 2]), gw];
        for (const side of [-1, 1])
          front.box([gw * 2, rail, 0.03], [0, gy + side * (gh - rail / 2), zf + 0.01], material);
        for (let k = 0; k < edges.length; k += 2)
          front.box(
            [edges[k + 1] - edges[k], slotH, 0.03],
            [(edges[k] + edges[k + 1]) / 2, gy, zf + 0.01],
            material,
          );
      }
      if (f.grilleSlotTrim === 'chrome')
        for (const x of slotCentres) {
          const slot = [
            [x - slotW / 2, gy + slotH / 2],
            [x + slotW / 2, gy + slotH / 2],
            [x + slotW / 2, gy - slotH / 2],
            [x - slotW / 2, gy - slotH / 2],
          ];
          infill(slot, 'fine', black, undefined, 0.03);
          path(
            front,
            [...slot, slot[0]].map(([px, py]) => [px, py, zf + 0.036]),
            0.007,
            chrome,
          );
        }
    } else if (['bars', 'v', 'oval'].includes(s.grille)) {
      if (grilleOutlineShaped)
        for (const port of grilleInfillPorts ?? [outline]) infill(port, 'bars', chrome, 5);
      else
        for (let i = -2; i <= 2; i++)
          front.box([gw * 1.77, 0.025, 0.015], [0, gy + i * gh * 0.32, zf + 0.015], chrome);
      if (s.grille === 'v')
        path(
          front,
          [
            [-gw * 0.9, gy + gh, zf + 0.035],
            [0, gy - gh * 0.9, zf + 0.035],
            [gw * 0.9, gy + gh, zf + 0.035],
          ],
          0.022,
          chrome,
        );
    } else if (s.grille === 'pentagon') {
      // The MDX diamond grille spreads small facets outward around its central badge.
      for (let row = -2; row <= 2; row++)
        for (let col = -6; col <= 6; col++) {
          if ((row < 0 && Math.abs(col) > 6 + row * 2) || (Math.abs(col) < 2 && Math.abs(row) < 2))
            continue;
          const x = col * gw * 0.13,
            y = gy + row * gh * 0.3;
          face(
            front,
            [
              [x - 0.012, y, zf + 0.024],
              [x, y + 0.018, zf + 0.027],
              [x + 0.012, y, zf + 0.024],
              [x, y - 0.018, zf + 0.024],
            ],
            chrome,
            [0, 0, 1],
          );
        }
    } else if (s.grille !== 'triangle')
      for (const port of grilleInfillPorts ?? [outline]) infill(port, 'mesh', meshMaterial);
    // Two bars in the surround's finish split a tall grille into three rows.
    if (s.grille === 'tall')
      for (const k of [-0.3, 0.3]) {
        const y = gy + k * gh,
          [x0, x1] = chord(outline, [0, y], [1, 0]);
        front.rod(
          [x0 + 0.01, y, zf + 0.014],
          [x1 - 0.01, y, zf + 0.014],
          0.016,
          trim === 'chrome' ? chrome : trim === 'body' ? paint : black,
        );
      }
    // grilleCross [upright, rail, at] (m, m, 0..1): a generic crossbar over the opening in the
    // grilleTrim finish (chrome for none), one upright `upright` wide down the centre
    // line and one rail `rail` tall across it `at` (default 0.5) of its height up from the foot,
    // each 3 cm deep and standing just proud of the surround and of any infill, so the opening
    // reads as four panels (full-size pickups).
    if (Array.isArray(f.grilleCross) && !['band', 'twin', 'three-port'].includes(s.grille)) {
      const [upright = 0, rail = 0, at = 0.5] = f.grilleCross,
        crossMaterial = trim === 'none' ? chrome : trimFinish,
        footY = Math.min(...outline.map(([, py]) => py)),
        topY = Math.max(...outline.map(([, py]) => py)),
        railY = footY + (topY - footY) * Math.max(0.1, Math.min(0.9, at)),
        rise = chord(outline, [0, gy], [0, 1]),
        span = chord(outline, [0, railY], [1, 0]);
      if (upright > 0 && rise)
        front.box(
          [upright, rise[1] - rise[0] + 0.01, 0.03],
          [0, gy + (rise[0] + rise[1]) / 2, zf + 0.006],
          crossMaterial,
        );
      if (rail > 0 && span)
        front.box(
          [span[1] - span[0] + 0.01, rail, 0.03],
          [(span[0] + span[1]) / 2, railY, zf + 0.006],
          crossMaterial,
        );
    }
    // grilleFlare [width, height, drop] (m): a dark wedge at each lower corner widening the
    // grille's foot into the bumper corners, from the side `height` above the foot out to a tip
    // `width` beyond the foot corner and `drop` below the foot.
    if (Array.isArray(f.grilleFlare) && !['band', 'twin', 'three-port'].includes(s.grille)) {
      const [flareW, flareH, flareDrop = 0] = f.grilleFlare,
        footY = Math.min(...outline.map(([, py]) => py)),
        foot = chord(outline, [0, footY + 0.004], [1, 0]),
        upper = chord(outline, [0, Math.min(gy + gh - 0.01, footY + flareH)], [1, 0]);
      if (foot && upper)
        for (const side of [-1, 1])
          fasciaFace(
            1,
            [
              [side * (upper[1] - 0.012), Math.min(gy + gh - 0.01, footY + flareH)],
              [side * (foot[1] + flareW), footY - flareDrop],
              [side * (foot[1] - 0.012), footY + 0.004],
            ],
            black,
          );
    }
  } else if ((s.intake ?? 'none') === 'none' && !omit.has('grille') && !omit.has('intake'))
    front.box([W * 0.58, 0.07, 0.018], [0, clearance + 0.18, zf], black);
  // A fascia polyline ([x, y] points) for front.path, split about every `step` m and set `lift`
  // m proud of the skin at each point's own height, so a trim line follows the rounded nose.
  const fasciaLine = (points, lift, step = 0.15) => {
    const out = [];
    for (let i = 0; i < points.length - 1; i++) {
      const [a, b] = [points[i], points[i + 1]],
        n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
      for (let k = 0; k < n; k++)
        out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
    }
    out.push(points[points.length - 1]);
    return out.map(([x, y]) => [x, y, L / 2 - endOffset(x, 1, y) + lift + endOffset(x, 1)]);
  };
  // Lower intake (recipe intake: trapezoid, wide, triple or sides) below the grille, sized by
  // intakeWidth (/W) and intakeHeight (/H), centred at intakeY (/H). It replaces the default
  // duct pair (and the closed grille's strip) and carries a black mesh.
  const intake = s.intake ?? 'none';
  if (intake !== 'none') {
    const iw = (W * (f.intakeWidth ?? 0.62)) / 2,
      ih = (H * (f.intakeHeight ?? 0.1)) / 2,
      iy = f.intakeY !== undefined ? H * f.intakeY : clearance + 0.07 + ih,
      c = ih * 0.45,
      // intakeTaper [top, foot]: the trapezoid's and wide intake's top and foot widths as
      // fractions of the half-width (defaults [0.78, 1] and [1, 1]); [1, 0.8] narrows the foot.
      [intakeTopW, intakeFootW] = f.intakeTaper ?? (intake === 'trapezoid' ? [0.78, 1] : [1, 1]);
    const port = (side, inner, rise) => [
      [side * inner, iy + ih * rise],
      [side * iw, iy + ih],
      [side * iw, iy - ih],
      [side * inner, iy - ih * 0.85],
    ];
    const openings =
      intake === 'trapezoid'
        ? [
            [
              [-iw * intakeTopW, iy + ih],
              [iw * intakeTopW, iy + ih],
              [iw * intakeFootW, iy - ih],
              [-iw * intakeFootW, iy - ih],
            ],
          ]
        : intake === 'wide'
          ? [
              [
                [-iw * intakeTopW + c, iy + ih],
                [iw * intakeTopW - c, iy + ih],
                [iw * intakeTopW, iy + ih - c],
                [iw * intakeFootW, iy - ih + c],
                [iw * intakeFootW - c, iy - ih],
                [-iw * intakeFootW + c, iy - ih],
                [-iw * intakeFootW, iy - ih + c],
                [-iw * intakeTopW, iy + ih - c],
              ],
            ]
          : intake === 'triple'
            ? [
                [
                  [-iw * 0.34, iy + ih * 0.9],
                  [iw * 0.34, iy + ih * 0.9],
                  [iw * 0.4, iy - ih],
                  [-iw * 0.4, iy - ih],
                ],
                port(-1, iw * 0.58, 0.8),
                port(1, iw * 0.58, 0.8),
              ]
            : intake === 'slots' || intake === 'fangs'
              ? [-1, 1].map((side) => {
                  // Narrow upright slots at the corners, or fangs: corner vents narrowing
                  // down to a point toward the centre, crossed by bright blades.
                  const sw =
                    intake === 'slots' ? Math.max(0.035, iw * 0.12) : Math.max(0.07, iw * 0.3);
                  return intake === 'slots'
                    ? [
                        [side * (iw - sw), iy + ih],
                        [side * iw, iy + ih],
                        [side * iw, iy - ih],
                        [side * (iw - sw * 0.85), iy - ih],
                      ]
                    : [
                        [side * (iw - sw), iy + ih],
                        [side * iw, iy + ih],
                        [side * (iw - sw * 0.3), iy - ih],
                        [side * (iw - sw * 0.62), iy - ih],
                      ];
                })
              : [port(-1, iw * 0.45, 0.55), port(1, iw * 0.45, 0.55)];
    // Proud of the lower valance strip, which stands to zf.
    // intakeFill replaces the openings' black mesh (or the fangs' blades) with any grille fill
    // or 'none', intakeBars its bar or row count, intakeCell its cell size (m) and intakeMesh
    // 'chrome' brightens it.
    for (const opening of openings) {
      fasciaFace(1, opening, black, 0.026);
      if (f.intakeFill !== undefined)
        infill(
          opening,
          f.intakeFill,
          f.intakeMesh === 'chrome' ? chrome : black,
          f.intakeBars,
          intake === 'fangs' ? 0.006 : 0.003,
          { cell: f.intakeCell },
        );
      else if (intake === 'fangs') infill(opening, 'bars', chrome, 3, 0.006);
      else if (intake !== 'slots') infill(opening, 'mesh', black, undefined, 0.003);
      // intakeTrim: a chrome or black outline round each opening.
      if (f.intakeTrim === 'chrome' || f.intakeTrim === 'black')
        path(
          front,
          fasciaLine([...opening, opening[0]], 0.03),
          0.008,
          f.intakeTrim === 'chrome' ? chrome : black,
        );
    }
  }
  // cornerVent: an upright black recess at each front bumper corner, drawn as well as (not
  // instead of) the lower intake. 'slot' is cornerVentWidth (m) wide at its top and
  // cornerVentTaper times that at its foot; 'pocket' a rounded upright recess; 'notch' a half
  // diamond, an upright outer edge with inner edges meeting at a point at mid-height. Each is
  // cornerVentHeight (m) tall, its outer edge at cornerVentX (/W) and its centre cornerVentY (m
  // above the sill), its foot moved cornerVentSlant (m) inboard. cornerVentFill 'mesh', 'bars'
  // or 'chrome-bars' fills it; cornerVentTrim 'chrome' or 'black' runs a strip down its outer
  // edge and along its foot; cornerVentFog sets a small lamp at its foot and cornerVentDrl lights
  // its inner edge ('edge') or a half-diamond outline in its upper part ('half-diamond').
  if (f.cornerVent && f.cornerVent !== 'none') {
    const ventW = f.cornerVentWidth ?? 0.07,
      ventH = f.cornerVentHeight ?? 0.2,
      ventOuter = W * (f.cornerVentX ?? 0.44),
      ventY = clearance + (f.cornerVentY ?? 0.25),
      ventTop = ventY + ventH / 2,
      ventFoot = ventY - ventH / 2,
      ventSlant = f.cornerVentSlant ?? 0,
      ventFootW = ventW * (f.cornerVentTaper ?? 1),
      // x moved inboard toward the foot by the slant (outer edge at u = 0, inward positive).
      ventAt = (side, u, y) => [side * (ventOuter - u - (ventSlant * (ventTop - y)) / ventH), y];
    for (const side of [-1, 1]) {
      const shape =
        f.cornerVent === 'pocket'
          ? Array.from({ length: 12 }, (_, i) => {
              const a = ((i + 0.5) * Math.PI) / 6,
                r = Math.min(ventW, ventH) * 0.4,
                c = Math.cos(a),
                sn = Math.sin(a);
              return ventAt(
                side,
                ventW / 2 - (Math.sign(c) * (ventW / 2 - r) + c * r),
                ventY + Math.sign(sn) * (ventH / 2 - r) + sn * r,
              );
            })
          : f.cornerVent === 'notch'
            ? [ventAt(side, 0, ventTop), ventAt(side, ventW, ventY), ventAt(side, 0, ventFoot)]
            : [
                ventAt(side, 0, ventTop),
                ventAt(side, ventW, ventTop),
                ventAt(side, ventFootW, ventFoot),
                ventAt(side, 0, ventFoot),
              ];
      fasciaFace(1, shape, black, 0.025);
      const fill = f.cornerVentFill;
      if (fill === 'mesh')
        infill(shape, 'mesh', black, undefined, 0.004, {
          meshReach: Math.max(...shape.map(([px]) => Math.abs(px))),
        });
      else if (fill === 'bars' || fill === 'chrome-bars')
        infill(shape, 'bars', fill === 'bars' ? black : chrome, 3, 0.006);
      if (f.cornerVentTrim === 'chrome' || f.cornerVentTrim === 'black')
        path(
          front,
          fasciaLine(
            [
              ventAt(side, -0.008, ventTop),
              ventAt(side, -0.008, ventFoot - 0.008),
              ventAt(side, Math.max(ventFootW, ventW * 0.5), ventFoot - 0.008),
            ],
            0.03,
          ),
          0.007,
          f.cornerVentTrim === 'chrome' ? chrome : black,
        );
      if (f.cornerVentFog) {
        const lampR = Math.min(0.03, ventW * 0.4),
          [lx, ly] = ventAt(
            side,
            Math.max(ventFootW, ventW * 0.5) / 2 + 0.004,
            ventFoot + lampR + 0.012,
          );
        fasciaFace(
          1,
          Array.from({ length: 8 }, (_, i) => [
            lx + Math.cos((i * Math.PI) / 4) * lampR,
            ly + Math.sin((i * Math.PI) / 4) * lampR,
          ]),
          light,
          0.03,
        );
      }
      if (f.cornerVentDrl === 'edge' || f.cornerVentDrl === 'half-diamond')
        path(
          front,
          fasciaLine(
            f.cornerVentDrl === 'half-diamond'
              ? [
                  ventAt(side, 0.012, ventTop - 0.012),
                  ventAt(side, Math.min(ventW, ventFootW) * 0.8, ventTop - ventH * 0.3),
                  ventAt(side, 0.012, ventTop - ventH * 0.6),
                  ventAt(side, 0.012, ventTop - 0.012),
                ]
              : f.cornerVent === 'notch'
                ? [
                    ventAt(side, 0.012, ventTop - 0.02),
                    ventAt(side, ventW - 0.012, ventY),
                    ventAt(side, 0.012, ventFoot + 0.02),
                  ]
                : [
                    ventAt(side, ventW - 0.012, ventTop - 0.012),
                    ventAt(side, ventFootW - 0.012, ventFoot + 0.012),
                  ],
            0.032,
          ),
          0.006,
          light,
        );
    }
  }
  // noseLid [width, height, foot width ratio] (m): a body-colour panel on a closed nose (a
  // charge-port door or badge panel) outlined by a dark shut line, centred at noseLidY (/H;
  // default just under the hood's leading edge).
  if (f.noseLid) {
    const [lidW, lidH, lidFoot = 1] = f.noseLid,
      lidY = f.noseLidY !== undefined ? H * f.noseLidY : H * f.nose - 0.08 - lidH / 2,
      lidR = Math.min(lidH, lidW) * 0.25,
      lidOutline = [];
    for (let i = 0; i < 4; i++) {
      // Corners anticlockwise from the top outer one; the foot narrows by lidFoot.
      const top = i < 2,
        sx = i === 0 || i === 3 ? 1 : -1,
        cx = sx * ((top ? lidW : lidW * lidFoot) / 2 - lidR),
        cy = lidY + (top ? 1 : -1) * (lidH / 2 - lidR);
      for (let k = 0; k <= 3; k++) {
        const a = (i * Math.PI) / 2 + (k * Math.PI) / 6;
        lidOutline.push([cx + lidR * Math.cos(a), cy + lidR * Math.sin(a)]);
      }
    }
    fasciaFace(1, lidOutline, paint, 0.024);
    const lidPoints = lidOutline.map(([px, py]) => onSkin(1, px, py, 0.026));
    path(front, [...lidPoints, lidPoints[0]], 0.0045, black);
  }
  // hoodShut: the bonnet's shut line as a dark seam hoodShutDrop (m, default 0.045) below the
  // fender top. 'clamshell' runs it from the windscreen's foot along each fender side, round
  // the nose corner and across the face under the hood's leading edge (IONIQ 5, Swift);
  // 'lamps' sweeps it down ahead of the front arch and carries it across the face below the
  // headlamps, so the lamps sit in the bonnet (MINI); 'arc' draws only the face part, dipping
  // hoodShutDip (m, default 0.05) between the lamps (Seagull's V nose).
  if (f.hoodShut && f.hoodShut !== 'none') {
    const shutDrop = f.hoodShutDrop ?? 0.045;
    // The seam is a flat dark ribbon on the skin, 1 cm tall: [low, high] point pairs along it.
    const shutRibbon = (pairs) => {
      for (let i = 1; i < pairs.length; i++)
        face(details, [pairs[i - 1][0], pairs[i][0], pairs[i][1], pairs[i - 1][1]], black, [
          Math.sign(pairs[i][0][0] + pairs[i - 1][0][0]),
          0,
          0.3,
        ]);
    };
    if (f.hoodShut === 'arc') {
      const reach = endWidth(1) * 0.9,
        dip = f.hoodShutDip ?? 0.05;
      shutRibbon(
        Array.from({ length: 21 }, (_, i) => {
          const x = (reach * (i - 10)) / 10,
            y = H * f.nose - shutDrop - dip * (1 - ((i - 10) / 10) ** 2);
          return [y - 0.005, y + 0.005].map(
            (yy) => skinAt(1, Math.sign(x) || 1, arcAt(1, x, yy), yy, 0.005).p,
          );
        }),
      );
    } else {
      const capStart = L / 2 - noseRound - 1.3 * (f.noseCorner ?? 0),
        shutLow = lampY - lampH / 2 - 0.03,
        shutY = (z) => {
          const top = beltAt(z) - shutDrop;
          if (f.hoodShut !== 'lamps') return top;
          const k = Math.max(0, Math.min(1, (z - capStart + 0.22) / 0.22));
          return top + (Math.min(top, shutLow) - top) * k * k * (3 - 2 * k);
        },
        shutZs = [
          ...new Set([
            ...zs.filter((z) => z > cowl && z <= L / 2),
            ...(f.hoodShut === 'lamps'
              ? [0, 1, 2, 3, 4, 5].map((k) => capStart - 0.22 + (0.22 * k) / 5)
              : []),
          ]),
        ]
          .filter((z) => z > cowl && z <= L / 2)
          .sort((a, b) => a - b);
      for (const side of [-1, 1])
        shutRibbon(
          [cowl + 0.005, ...shutZs].map((z) =>
            [shutY(z) - 0.005, shutY(z) + 0.005].map((y) => {
              // Off the skin along its outward plan normal, so it also clears the face.
              const slope = (sideX(Math.min(L / 2, z + 0.002), y) - sideX(z - 0.002, y)) / 0.004,
                n = Math.hypot(1, slope);
              return [side * (sideX(z, y) + 0.005 / n), y, z - (slope * 0.005) / n];
            }),
          ),
        );
    }
  }
  // towHooks ('red', 'black' or 'chrome'): a pair of tow hooks or D-ring shackles, upright loops
  // about 8 cm across standing out of the lower front bumper at towHookX (/W, default 0.3) and
  // towHookY (m above the sill, default 0.1).
  if (f.towHooks && f.towHooks !== 'none') {
    const hookMaterial = { red, chrome: polished }[f.towHooks] ?? black,
      hookY = clearance + (f.towHookY ?? 0.1);
    for (const side of [-1, 1]) {
      const [hx, , hz] = onSkin(1, side * W * (f.towHookX ?? 0.3), hookY, 0.01);
      front.box([0.06, 0.05, 0.03], [hx, hookY, hz - 0.005], black);
      path(
        front,
        [
          [hx, hookY + 0.035, hz],
          [hx, hookY + 0.04, hz + 0.045],
          [hx, hookY + 0.015, hz + 0.075],
          [hx, hookY - 0.015, hz + 0.075],
          [hx, hookY - 0.04, hz + 0.045],
          [hx, hookY - 0.035, hz],
        ],
        0.011,
        hookMaterial,
      );
    }
  }
  // bandPixels (count per side): a row of small lit squares (bandPixelSize, m) along the middle
  // of a 'band' grille over the outer half of each side, a daytime-lamp graphic of its own.
  if (f.bandPixels > 0)
    for (const side of [-1, 1]) {
      const count = Math.round(f.bandPixels),
        q = f.bandPixelSize ?? 0.032;
      for (let i = 0; i < count; i++) {
        const px = side * gw * (0.45 + (0.4 * (i + 0.5)) / count);
        front.box([q, q, 0.02], [px, gy, zf + 0.014], light);
      }
    }
  // Height of the body's upper skin at plan point (x, z): the hood or deck inboard of the
  // shoulder edge, the shoulder's roll outboard of it (undefined outside the body).
  const fenderSkinY = (x, z) => {
    const ax = Math.abs(x),
      edge = topX(z);
    if (ax <= edge) return deckBase(z) + deckLift(z, ax / edge);
    if (ax >= widthAt(z) * 0.999) return undefined;
    let lo =
        clearance +
        (beltAt(z) - clearance) *
          (lines.sections ? knotsAt(z).reduce((a, b) => (b[1] >= a[1] ? b : a))[0] : crease),
      hi = beltAt(z);
    for (let i = 0; i < 24; i++) {
      const y = (lo + hi) / 2;
      if (sideX(z, y) > ax) lo = y;
      else hi = y;
    }
    return (lo + hi) / 2;
  };
  for (const side of [-1, 1]) {
    const x = side * lampX;
    const sweep = f.lampSweep ?? 0;
    if (omit.has('lamps')) {
      // The car's module draws its own.
    } else if (f.lampMount === 'fender') {
      // lampMount 'fender': the headlamp stands in the front of a raised wing, above the hood's
      // leading edge (911, Ford GT): a lens lampWidth across and lampHeight up its face, the
      // face raked back lampRake (deg from upright) and turned with the nose's plan corner, its
      // foot just under the hood's leading edge, in a body-colour pod that sweeps back into the
      // wing. An oval, or with lampShape 'teardrop' round at the foot and drawn to a point up
      // and inboard.
      const lw = f.lampWidth ?? 0.2,
        ll = f.lampHeight ?? 0.26,
        teardrop = f.lampShape === 'teardrop',
        rake = ((f.lampRake ?? 50) * Math.PI) / 180,
        zLow = (() => {
          // The foot sits at the front of the wing's upper skin, where it meets the nose.
          let z = L / 2 - 0.004;
          while (z > cowl && topX(z) < lampX) z -= 0.004;
          return z - 0.01;
        })(),
        yLow = (fenderSkinY(lampX, zLow) ?? H * f.nose) - 0.012,
        slope = (endOffset(lampX + 0.01, 1) - endOffset(lampX - 0.01, 1)) / 0.02,
        span = Math.hypot(1, slope),
        // across (outboard along the plan corner), out (forward and out), up the raked face.
        across = [side / span, 0, -slope / span],
        out = [(side * slope) / span, 0, 1 / span],
        up = [-Math.sin(rake) * out[0], Math.cos(rake), -Math.sin(rake) * out[2]],
        normal = [Math.cos(rake) * out[0], Math.sin(rake), Math.cos(rake) * out[2]],
        centre = [0, 1, 2].map(
          (k) => [side * lampX, yLow, zLow][k] + (ll / 2) * up[k] + normal[k] * 0.004,
        ),
        at = (s, t, lift = 0) =>
          [0, 1, 2].map((k) => centre[k] + s * across[k] + t * up[k] + lift * normal[k]);
      // Outline at angle a (0 = foot) scaled by k about the centre: [across, up].
      const outline = (a, k) => {
        const c = Math.cos(a),
          sn = Math.sin(a),
          // The teardrop's upper half narrows to a point that also slides inboard.
          s = teardrop && c < 0 ? (lw / 2) * sn * (1 + c) - lw * 0.22 * c * c : (lw / 2) * sn;
        return [k * s, -k * (ll / 2) * c];
      };
      const steps = 20,
        ring = (k, lift, grow = 0) =>
          Array.from({ length: steps }, (_, i) => {
            const [s, t] = outline((i * 2 * Math.PI) / steps, k),
              r = Math.hypot(s, t) || 1;
            return at(s + (grow * s) / r, t + (grow * t) / r, lift);
          }),
        lens = ring(1, 0.006),
        mid = ring(0.55, 0.006),
        hub = at(0, 0, 0.006),
        rim = ring(1, 0, 0.03);
      // lampLens 'clear': a bright reflector under a clear cover instead of a dark housing.
      const bowl = f.lampLens === 'clear' ? chrome : black;
      for (let i = 0; i < steps; i++) {
        const j = (i + 1) % steps;
        face(details, [lens[i], lens[j], mid[j], mid[i]], bowl, normal);
        face(details, [mid[i], mid[j], hub], bowl, normal);
        face(details, [rim[i], rim[j], lens[j], lens[i]], paint, normal);
      }
      path(details, [...ring(0.82, 0.01), ring(0.82, 0.01)[0]], 0.007, light);
      for (const k of teardrop ? [-0.2] : [-0.2, 0.18]) {
        const r = lw * 0.15,
          p = at(0, ll * k, 0.011),
          disc = Array.from({ length: 10 }, (_, i) => {
            const a = (i * 2 * Math.PI) / 10;
            return at(Math.sin(a) * r, ll * k + Math.cos(a) * r, 0.011);
          });
        for (let i = 0; i < 10; i++)
          face(details, [disc[i], disc[(i + 1) % 10], p], k < 0 ? chrome : light, normal);
      }
      // The pod: from the painted rim down to the wing, sweeping back behind the lamp.
      const foot = rim.map((p, i) => {
        const back = (1 - Math.cos((i * 2 * Math.PI) / steps)) / 2,
          skin = fenderSkinY(p[0], p[2]);
        if (skin === undefined) return [p[0], Math.min(p[1], yLow) - 0.03, p[2] - 0.02];
        const run = Math.max(0, p[1] - skin) * back * 2.2,
          z = p[2] - run,
          y = fenderSkinY(p[0], z) ?? beltAt(z);
        return [p[0], Math.min(p[1], y) - 0.004, z];
      });
      for (let i = 0; i < steps; i++) {
        const j = (i + 1) % steps,
          c = rim[i];
        face(details, [rim[i], rim[j], foot[j], foot[i]], paint, [
          c[0] - centre[0],
          0.6,
          c[2] - centre[2],
        ]);
      }
    } else if (f.lampOnHood) {
      const z = axleFront + arch * 0.7,
        xx = side * W * 0.355;
      const y = beltAt(z) + 0.025;
      const lens = details.add(new T.SphereGeometry(1, 16, 8), black, [xx, y, z]);
      lens.scale.set(0.12, 0.025, 0.19);
      const optic = details.ring(0.095, 0.009, [xx, y + 0.023, z + 0.04], chrome);
      optic.rotation.x = -Math.PI * 0.4;
      const lamp = details.add(new T.CircleGeometry(0.08, 20), light, [xx, y + 0.024, z + 0.042]);
      lamp.rotation.x = -Math.PI * 0.4;
    } else if (s.lamps === 'stadium') {
      const outline = [],
        r = (f.lampWidth ?? 0.144) / 2,
        run = Math.max(0, (f.lampHeight ?? 0.284) / 2 - r);
      for (let i = 0; i <= 32; i++) {
        const a = (i * Math.PI) / 16;
        outline.push([
          x + Math.cos(a) * r,
          lampY + Math.sin(a) * r + Math.sign(Math.sin(a)) * run,
          zf + 0.026,
        ]);
      }
      face(front, outline, black, [0, 0, 1]);
      path(front, outline, 0.015, light);
    } else if (s.lamps === 'quad-round') {
      const k = (f.lampWidth ?? 0.38) / 0.38;
      for (const dx of [-0.095 * k, 0.095 * k]) {
        front.add(new T.CircleGeometry(0.085 * k, 20), black, [x + dx, lampY, zf + 0.02]);
        front.ring(0.069 * k, 0.009, [x + dx, lampY, zf + 0.029], light);
        front.add(new T.CircleGeometry(0.043 * k, 16), chrome, [x + dx, lampY, zf + 0.032]);
      }
    } else if (s.lamps.startsWith('round')) {
      const rad = f.lampWidth !== undefined ? f.lampWidth / 2 : H * 0.07;
      front.add(new T.CircleGeometry(rad, 24), black, [x, lampY, zf + 0.02]);
      front.ring(rad * 0.83, 0.012, [x, lampY, zf + 0.026], light);
      front.add(new T.CircleGeometry(rad * 0.46, 16), chrome, [x, lampY, zf + 0.03]);
      if (s.lamps === 'round-bar')
        front.box([lampW, 0.022, 0.016], [x - side * 0.12, lampY, zf + 0.035], light);
    } else if (s.lamps === 'twin-line' && !(sweep > 0)) {
      // (With lampSweep the two lines lie on the skin and run round the corner: see below.)
      const k = f.lampHeight !== undefined ? f.lampHeight / 0.114 : 1;
      for (const dy of [-0.038 * k, 0.038 * k]) {
        front.box([lampW, 0.038 * k, 0.025], [x, lampY + dy, zf + 0.021], black);
        front.box([lampW * 0.92, 0.016 * k, 0.025], [x, lampY + dy, zf + 0.035], light);
      }
    } else if (s.lamps === 'teardrop') {
      // A round outboard end tapering to a point inboard and a little lower.
      const r = Math.min(lampW * 0.45, lampH / 2),
        cx = x + side * (lampW / 2 - r),
        shape = [[x - (side * lampW) / 2, lampY - lampH * 0.18]];
      for (let i = 0; i <= 12; i++) {
        const a = ((110 - (220 * i) / 12) * Math.PI) / 180;
        shape.push([cx + side * r * Math.cos(a), lampY + r * Math.sin(a)]);
      }
      face(
        front,
        shape.map(([px, py]) => [px, py, zf + 0.024]),
        black,
        [0, 0, 1],
      );
      path(
        front,
        [...shape, shape[0]].map(([px, py]) => [px, py, zf + 0.03]),
        0.01,
        light,
      );
      front.add(new T.CircleGeometry(r * 0.5, 16), chrome, [cx, lampY, zf + 0.034]);
    } else if (s.lamps === 'y-signature') {
      const k = f.lampHeight !== undefined ? f.lampHeight / 0.11 : 1;
      for (const dy of [-0.055 * k, 0.055 * k])
        front.rod(
          [x - side * lampW * 0.4, lampY + dy, zf + 0.03],
          [x, lampY, zf + 0.03],
          0.0075,
          light,
        );
      front.rod([x, lampY, zf + 0.03], [x + side * lampW * 0.45, lampY, zf + 0.03], 0.0075, light);
    } else if (s.lamps === 'countryman') {
      const k = (f.lampWidth ?? 0.24) / 0.24;
      const shape = [
        [-0.11, -0.075],
        [-0.12, 0.035],
        [-0.075, 0.125],
        [0.055, 0.135],
        [0.115, 0.075],
        [0.12, -0.045],
        [0.065, -0.11],
        [-0.04, -0.115],
      ].map(([dx, dy]) => [x + side * dx * k, lampY + dy * k, zf + 0.027]);
      face(front, shape, black, [0, 0, 1]);
      path(front, [...shape, shape[0]], 0.012, chrome);
      front.ring(0.063 * k, 0.011, [x, lampY + 0.006 * k, zf + 0.042], light);
      front.add(new T.CircleGeometry(0.044 * k, 20), chrome, [x, lampY + 0.006 * k, zf + 0.045]);
      front.box([0.07 * k, 0.022, 0.012], [x, lampY - 0.076 * k, zf + 0.04], light);
    } else if (s.lamps === 'oval-upright' && !(sweep > 0) && f.lampShape === undefined) {
      const rx = (f.lampWidth ?? 0.18) / 2,
        ry = (f.lampHeight ?? 0.28) / 2;
      const shape = Array.from({ length: 25 }, (_, i) => [
        x + Math.cos((i * Math.PI) / 12) * rx,
        lampY + Math.sin((i * Math.PI) / 12) * ry,
        zf + 0.024,
      ]);
      face(front, shape, black, [0, 0, 1]);
      path(front, shape, 0.012, chrome);
      front.ring(0.052 * (rx / 0.09), 0.01, [x, lampY - 0.015 * (ry / 0.14), zf + 0.04], light);
    } else {
      const h = s.lamps === 'vertical' ? (f.lampHeight ?? 0.28) : lampH;
      // lampLens 'clear': a clear lens over a bright reflector (older trucks and vans), so the
      // housing reads bright with lit bulbs instead of a dark housing with chrome projectors.
      const clear = f.lampLens === 'clear',
        housing = clear ? chrome : black;
      const w = s.lamps === 'vertical' ? (f.lampWidth ?? 0.12) : lampW;
      // The housing lies on the skin by arc length: s0 at its inner edge, s1 at its outer edge
      // as seen from ahead and, with lampSweep, tip that far round the corner and back along
      // the fender, rising and tapering under the fender top. lampShape is its outline: quad
      // (leaning inboard), rect, wedge (narrowing inboard), boomerang (a notch between two outer
      // arms), oval or rounded (square with rounded corners). lampDrl is the lit graphic inside
      // it: line (along the top), c (open inboard), l (along the foot and up the outer end),
      // chevron (pointing inboard), bars, frame (round the outline), ring (round one
      // projector) or none. lampDrop (m) carries the housing and its graphic down from the inner
      // end beside the grille, lampProjectors counts the lenses. Graphics are drawn inside the
      // housing's own outline, so they fit whatever its size.
      const s0 = arcAt(1, lampX - w / 2, lampY),
        s1 = Math.max(s0 + 0.02, arcAt(1, lampX + w / 2, lampY)),
        tip = sweep > 0 ? Math.max(s1, endOutline(1, lampY).corner) + sweep : s1,
        span = s1 - s0,
        u = (sa) => Math.min(1, Math.max(0, (sa - s0) / span)),
        v = (sa) => (tip > s1 ? Math.min(1, Math.max(0, (sa - s1) / (tip - s1))) : 0),
        cap = (sa) => beltAt(skinAt(1, 1, sa, lampY).p[2]) - 0.015;
      const shape =
        f.lampShape ?? (s.lamps === 'rect' ? 'rect' : s.lamps === 'oval-upright' ? 'oval' : 'quad');
      const drl =
        f.lampDrl ??
        ({ c: 'c', hammer: 'c', boomerang: 'chevron', vertical: 'bars', 'oval-upright': 'frame' }[
          s.lamps
        ] ||
          (['jewel-five', 'pixel-squares', 'pixels', 'twin-line'].includes(s.lamps)
            ? 'none'
            : 'line'));
      // A swept 'twin-line' lamp: two slim housings, each with its lit line, the upper one
      // rising toward the hood edge along the sweep (twinLine, below).
      const twinLine = s.lamps === 'twin-line';
      // Upper (top) and lower (bottom) edges: by u across the face (fractions of h about lampY),
      // then from their values at s1 rising and tapering along the sweep; ovals and rounded
      // squares span s0..tip whole.
      const [hi, lo] = {
        rect: [() => 0.5, () => -0.5],
        wedge: [(k) => 0.1 + 0.4 * k, (k) => -0.15 - 0.35 * k],
        boomerang: [(k) => 0.5 * k, (k) => -0.2 - 0.3 * k],
      }[shape] ?? [(k) => 0.5 - 0.15 * k, (k) => -0.35 - 0.15 * k];
      let top, bottom;
      if (shape === 'oval' || shape === 'rounded') {
        const length = tip - s0,
          r = Math.min(h * 0.35, length * 0.3),
          half = (sa) => {
            const d = Math.max(0, Math.min(sa - s0, tip - sa));
            return shape === 'oval'
              ? (h / 2) * Math.sqrt(Math.max(0, 1 - (1 - (2 * d) / length) ** 2))
              : h / 2 - r + Math.sqrt(Math.max(0, r * r - (r - Math.min(r, d)) ** 2));
          },
          // A swept oval lies back along the fender, rising toward its tip.
          centre = (sa) => lampY + (tip > s1 ? h * 0.4 * ((sa - s0) / length - 0.5) : 0);
        top = (sa) => centre(sa) + Math.max(0.003, half(sa));
        bottom = (sa) => centre(sa) - Math.max(0.003, half(sa));
      } else {
        const hi1 = lampY + h * hi(1),
          lo1 = lampY + h * lo(1);
        top = (sa) =>
          sa <= s1
            ? lampY + h * hi(u(sa))
            : hi1 + (lampY + h * (shape === 'boomerang' ? 0.85 : 0.8) - hi1) * v(sa);
        bottom = (sa) =>
          sa <= s1
            ? lampY + h * lo(u(sa))
            : shape === 'boomerang'
              ? top(sa) - h * (0.42 - 0.24 * v(sa))
              : lo1 + (lampY + h * 0.6 - lo1) * v(sa);
      }
      const hiC = (sa) => Math.min(cap(sa), top(sa)),
        loC = (sa) => Math.min(hiC(sa) - 0.012, bottom(sa)),
        mid = (sa) => (hiC(sa) + loC(sa)) / 2;
      const drop = f.lampDrop ?? 0,
        bands = [];
      if (shape === 'boomerang') {
        // The notch: across the face it opens over the outer 30 %; on a swept lamp the upper
        // arm runs on to the tip and a short lower arm stops halfway.
        const sN = tip > s1 ? s1 : s0 + span * 0.7,
          n = (sa) => (tip > s1 ? 0 : h * 0.17 * Math.max(0, (sa - sN) / (s1 - sN))),
          centre = (sa) => lampY + (h * (hi(u(sa)) + lo(u(sa)))) / 2;
        bands.push([s0, sN, loC, hiC]);
        if (tip > s1) {
          const lowEnd = s1 + (tip - s1) * 0.5,
            k = (sa) => (sa - s1) / (lowEnd - s1),
            lo1 = lampY + h * lo(1);
          bands.push([s1, tip, loC, hiC]);
          bands.push([
            s1,
            lowEnd,
            (sa) => lo1 + h * 0.3 * k(sa),
            (sa) => Math.min(hiC(sa) - 0.03, lo1 + h * (0.32 - 0.22 * k(sa))),
          ]);
        } else {
          bands.push([sN, s1, (sa) => centre(sa) + n(sa), hiC]);
          bands.push([sN, s1, loC, (sa) => centre(sa) - n(sa)]);
        }
      } else if (twinLine) {
        const third = (sa) => (hiC(sa) - loC(sa)) * 0.36;
        bands.push([s0, tip, (sa) => hiC(sa) - third(sa), hiC]);
        bands.push([s0, s1 + (tip - s1) * 0.6, loC, (sa) => loC(sa) + third(sa)]);
      } else bands.push([s0, tip, loC, hiC]);
      const dw = Math.max(0.035, Math.min(0.07, w * 0.18));
      // lampDropSide 'outer' hangs the leg from the outer end instead (an inverted L).
      const dropOuter = f.lampDropSide === 'outer',
        dropAt = dropOuter ? s1 - dw : s0;
      if (drop > 0)
        bands.push([dropAt, dropAt + dw, () => lampY - h / 2 - drop, (sa) => loC(sa) + 0.012]);
      // Curved outlines take finer columns so their ends read round, not faceted.
      const curved = shape === 'oval' || shape === 'rounded';
      for (const [a, b, lo, hi] of bands)
        skinPatch(
          front,
          1,
          side,
          a,
          b,
          lo,
          hi,
          0.021,
          housing,
          curved ? Math.max(12, Math.ceil((b - a) / 0.02)) : undefined,
        );
      // Fittings on the housing: fit() places one `extra` in front of it at (sa, y), compensated
      // for the fascia conform; lit() lays a lit strip on it.
      const fit = (sa, y, extra) => {
        const { p } = skinAt(1, side, sa, y, 0.021 + extra);
        return [p[0], p[1], p[2] + endOffset(p[0], 1)];
      };
      const m = Math.min(0.01, h * 0.08),
        th = Math.min(0.016, Math.max(0.008, h * 0.14)),
        end = tip > s1 ? tip - 0.015 : s1 - m,
        lit = (a, b, lo, hi, columns) =>
          b > a + 0.004 && skinPatch(front, 1, side, a, b, lo, hi, 0.03, light, columns),
        // A strip along the upper (dir -1) or lower (dir 1) edge, and an upright strip.
        along = (a, b, edge, dir) =>
          lit(
            a,
            b,
            (sa) => (dir > 0 ? edge(sa) + m : edge(sa) - m - th),
            (sa) => (dir > 0 ? edge(sa) + m + th : edge(sa) - m),
          ),
        post = (sa, y0 = (k) => loC(k) + m, y1 = (k) => hiC(k) - m) =>
          lit(sa - th / 2, sa + th / 2, y0, y1, 1);
      if (twinLine) {
        const third = (sa) => (hiC(sa) - loC(sa)) * 0.18;
        lit(
          s0 + m,
          end,
          (sa) => hiC(sa) - third(sa) - th / 2,
          (sa) => hiC(sa) - third(sa) + th / 2,
        );
        lit(
          s0 + m,
          s1 + (tip - s1) * 0.6 - 0.015,
          (sa) => loC(sa) + third(sa) - th / 2,
          (sa) => loC(sa) + third(sa) + th / 2,
        );
      }
      if (drl === 'line') along(s0 + m, end, hiC, -1);
      else if (drl === 'c') {
        along(s0 + span * 0.12, end, hiC, -1);
        post(s1 - m - th / 2);
        along(s0 + span * 0.3, s1 - m, loC, 1);
      } else if (drl === 'l') {
        along(s0 + m, s1 - m, loC, 1);
        post(s1 - m - th / 2);
        if (tip > s1) along(s1, end, hiC, -1);
      } else if (drl === 'chevron') {
        const a = s0 + span * 0.1,
          b = s1 - m;
        for (const edge of [(sa) => hiC(sa) - m - th / 2, (sa) => loC(sa) + m + th / 2]) {
          const line = (sa) => mid(a) + ((edge(b) - mid(a)) * (sa - a)) / (b - a);
          lit(
            a,
            b,
            (sa) => line(sa) - th / 2,
            (sa) => line(sa) + th / 2,
          );
        }
        if (tip > s1) along(s1, end, hiC, -1);
      } else if (drl === 'bars') for (const k of [0.35, 0.65]) post(s0 + span * k);
      else if (drl === 'frame') {
        along(s0 + m, end, hiC, -1);
        along(s0 + m, tip > s1 ? end : s1 - m, loC, 1);
        post(s0 + m + th / 2);
        if (!(tip > s1)) post(s1 - m - th / 2);
      } else if (drl === 'bracket') {
        // Open outboard: an inner post with short returns along the top and the foot.
        along(s0 + m, s0 + span * 0.32, hiC, -1);
        post(s0 + m + th / 2);
        along(s0 + m, s0 + span * 0.32, loC, 1);
      } else if (drl === 'slashes') {
        // lampDrlCount short lit strips slanted about 60 degrees across the housing.
        const strokes = Math.max(1, Math.round(f.lampDrlCount ?? 3));
        for (let i = 0; i < strokes; i++) {
          const c = s0 + span * (strokes > 1 ? 0.25 + (0.5 * i) / (strokes - 1) : 0.5),
            rise = Math.max(0.01, hiC(c) - loC(c) - 2 * m),
            run = rise / 1.7,
            line = (sa) => mid(c) + ((sa - c) / run) * rise;
          lit(
            c - run / 2 - th,
            c + run / 2 + th,
            (sa) => Math.max(loC(sa) + m, line(sa) - th),
            (sa) => Math.min(hiC(sa) - m, line(sa) + th),
            4,
          );
        }
      } else if (drl === 'zigzag') {
        // A lit line along the housing's foot that leaves its outer end and zig-zags outward
        // and down round the bumper corner.
        along(s0 + span * 0.15, s1 - m, loC, 1);
        const y0 = loC(s1 - m) + m + th / 2,
          zig = [
            [s1 - m, y0],
            [s1 + 0.03, y0 - 0.07],
            [s1 + 0.065, y0 - 0.03],
            [s1 + 0.14, y0 - 0.16],
          ];
        // A dark channel under the lit line, so it reads on light paint too.
        path(
          front,
          zig.map(([sa, y]) => fit(sa, y, -0.02)),
          0.012,
          black,
        );
        path(
          front,
          zig.map(([sa, y]) => fit(sa, y, -0.012)),
          0.0065,
          light,
        );
      }
      if (drop > 0 && drl !== 'none')
        post(
          dropOuter ? s1 - m - th / 2 : s0 + m + th / 2,
          () => lampY - h / 2 - drop + m,
          (sa) => hiC(sa) - m,
        );
      const sc = s0 + span * (drl === 'c' ? 0.6 : 0.5),
        size = (sa) => hiC(sa) - loC(sa);
      if (drl === 'ring')
        front.ring(
          Math.max(0.012, Math.min(size(sc) * 0.36, span * 0.3)),
          0.008,
          fit(sc, mid(sc), 0.012),
          light,
        );
      // lampPixels [columns, rows]: a grid of small lit squares filling the housing (in place
      // of the 'pixel-squares' outlines).
      if (f.lampPixels) {
        const [cols, rowsN] = f.lampPixels,
          a0 = s0 + m,
          a1 = s1 - m;
        for (let i = 0; i < cols; i++)
          for (let j = 0; j < rowsN; j++) {
            const sa = a0 + ((a1 - a0) * (i + 0.5)) / cols,
              lo = loC(sa) + m,
              hi = hiC(sa) - m,
              q = Math.min(0.028, 0.68 * Math.min((a1 - a0) / cols, (hi - lo) / rowsN));
            front.box([q, q, 0.012], fit(sa, lo + ((hi - lo) * (j + 0.5)) / rowsN, 0.002), light);
          }
      }
      if (s.lamps === 'jewel-five') {
        for (let i = 0; i < 5; i++) {
          const sa = s0 + span * (0.5 + (i - 2) * 0.175),
            bw = Math.min(0.048, span * 0.15),
            bh = Math.min(0.053, size(sa) * 0.75);
          front.box([bw, bh, 0.018], fit(sa, mid(sa), 0.003), chrome);
          front.box([bw * 0.73, bh * 0.72, 0.021], fit(sa, mid(sa), 0.01), light);
        }
        along(s0 + span * 0.05, s1 - span * 0.05, loC, 1);
      } else if (s.lamps === 'pixel-squares' && !f.lampPixels) {
        const q = Math.min(0.045, span * 0.2);
        for (const k of [-1, 1]) {
          const sa = sc + k * q * 1.45,
            qh = Math.min(0.034, size(sa) * 0.36),
            p = [
              [sa - q, mid(sa) - qh],
              [sa + q, mid(sa) - qh],
              [sa + q, mid(sa) + qh],
              [sa - q, mid(sa) + qh],
            ].map(([a, y]) => fit(a, y, 0.004));
          path(front, [...p, p[0]], 0.008, light);
        }
      } else if (s.lamps === 'pixels') {
        const step = Math.min(0.062, span * 0.3);
        for (let i = 0; i < 3; i++) {
          const sa = sc + step - i * step;
          front.box(
            [step * 0.72, Math.min(0.042, size(sa) * 0.6), 0.018],
            fit(sa, mid(sa) - i * Math.min(0.024, size(sa) * 0.15), 0),
            light,
          );
        }
      }
      const count =
        f.lampProjectors ??
        (drl === 'ring' || shape === 'oval'
          ? 1
          : s.lamps === 'triple'
            ? 3
            : s.lamps === 'jewel-five' || twinLine
              ? 0
              : 2);
      // lampBowl (m): the projectors as large round reflector bowls of that radius side by
      // side (twin-bowl truck lamps of the 2000s): a polished bowl in a dark ring round a small
      // lit bulb, set across the housing at their own pitch.
      const bowl =
        f.lampBowl > 0 && count > 0
          ? Math.min(f.lampBowl, size(sc) * 0.46, span / (2.3 * count))
          : 0;
      for (let i = 0; i < count; i++) {
        if (bowl > 0) {
          const sa = sc + (i - (count - 1) / 2) * bowl * 2.25;
          front.ring(bowl, 0.008, fit(sa, mid(sa), 0.008), black);
          front.add(new T.CircleGeometry(bowl, 16), polished, fit(sa, mid(sa), 0.005));
          front.add(new T.CircleGeometry(bowl * 0.3, 10), light, fit(sa, mid(sa), 0.009));
          continue;
        }
        const sa = sc + (i - (count - 1) / 2) * Math.min(0.065, span * 0.28),
          r = Math.max(0.008, Math.min(drl === 'ring' ? 0.03 : 0.023, size(sa) * 0.3));
        front.add(new T.CircleGeometry(r, 12), clear ? light : chrome, fit(sa, mid(sa), 0.006));
        // A dark lamp a recipe gives no lit graphic (lampDrl 'none') shows each projector's bulb,
        // so the headlamp has something to light (headlights-lit copies the front's led-optics):
        // the 2024 HiAce's glow had been its number plate alone.
        if (!clear && f.lampDrl === 'none')
          front.add(new T.CircleGeometry(r * 0.4, 10), light, fit(sa, mid(sa), 0.008));
      }
      // A split lamp's main unit sits lower in the bumper (lampLowY, /H), under its DRL.
      // lampLowSize [width, height] (m) and lampLowX (/W) size and place it (an upright pod
      // stacks its projectors), lampLowTrim gives it a chrome surround ('chrome' all round,
      // 'c' open inboard), lampLowDrl 'post' a lit strip down its outer edge from the DRL.
      if (s.lamps === 'split') {
        const y = f.lampLowY !== undefined ? H * f.lampLowY : lampY - 0.2,
          [lowW, lowH] = f.lampLowSize ?? [2 * Math.min(0.1, w * 0.35), 0.084],
          lowX = f.lampLowX !== undefined ? W * f.lampLowX : lampX,
          a = arcAt(1, lowX - lowW / 2, y),
          b = arcAt(1, lowX + lowW / 2, y);
        skinPatch(
          front,
          1,
          side,
          a,
          b,
          () => y - lowH / 2,
          () => y + lowH / 2,
          0.021,
          housing,
        );
        const upright = f.lampLowSize !== undefined && lowH > lowW * 1.2,
          lenses = f.lampLowSize === undefined ? 2 : upright ? (lowH > lowW * 1.9 ? 3 : 2) : 2;
        for (let i = 0; i < lenses; i++) {
          const k = lenses === 2 ? [0.3, 0.7][i] : (i + 0.5) / lenses,
            sa = upright ? (a + b) / 2 : a + (b - a) * k,
            yy = upright ? y + lowH / 2 - lowH * k : y,
            r =
              f.lampLowSize === undefined
                ? 0.022
                : Math.min(0.022, 0.32 * (upright ? Math.min(b - a, lowH / lenses) : lowH));
          const { p } = skinAt(1, side, sa, yy, 0.035);
          front.add(new T.CircleGeometry(r, 12), clear ? light : chrome, [
            p[0],
            p[1],
            p[2] + endOffset(p[0], 1),
          ]);
        }
        if (f.lampLowTrim === 'chrome' || f.lampLowTrim === 'c') {
          const corner = (sa, yy) => {
              const { p } = skinAt(1, side, sa, yy, 0.026);
              return [p[0], p[1], p[2] + endOffset(p[0], 1)];
            },
            top = y + lowH / 2 + 0.008,
            foot = y - lowH / 2 - 0.008,
            ring = [
              corner(a - 0.008, top),
              corner((a + b) / 2, top),
              corner(b + 0.008, top),
              corner(b + 0.008, y),
              corner(b + 0.008, foot),
              corner((a + b) / 2, foot),
              corner(a - 0.008, foot),
            ];
          path(front, f.lampLowTrim === 'c' ? ring : [...ring, ring[0]], 0.008, polished);
        }
        if (f.lampLowDrl === 'post') {
          const edge = b - 0.006,
            reach = edge >= s0 && edge <= tip ? loC(edge) + 0.012 : y + lowH / 2;
          skinPatch(
            front,
            1,
            side,
            edge - 0.014,
            edge,
            () => y - lowH / 2 + 0.006,
            () => Math.max(y + lowH / 2, reach),
            0.03,
            light,
            1,
          );
        }
      }
      const sm = s1 - 0.012;
      front.box([0.018, Math.min(0.032, size(sm) * 0.5), 0.015], fit(sm, mid(sm), 0), amber);
    }
    // cornerLamp: an amber turn lamp outboard of the headlamp, apart from its housing: 'round' a
    // small round lamp beside it, 'marker' a slim upright marker, 'wrap' a horizontal lens
    // wrapping round the front corner onto the fender, 'flare' a lens on the front of the wheel
    // arch flare. cornerLampSize [width, height] (m; a 'wrap' lens's width runs along the
    // skin), cornerLampY (/H, default the lamp centre; 'flare' its height on the flare, /H),
    // cornerLampX (/W, the centre of 'round' and 'marker'; default just outboard of the lamp).
    if (f.cornerLamp && f.cornerLamp !== 'none') {
      const kind = f.cornerLamp,
        [cw, ch] =
          f.cornerLampSize ??
          {
            round: [0.06, 0.06],
            marker: [0.025, 0.085],
            wrap: [0.26, 0.075],
            flare: [0.15, 0.045],
          }[kind],
        lampHalf =
          (s.lamps.startsWith('round')
            ? (f.lampWidth ?? H * 0.14)
            : s.lamps === 'stadium'
              ? (f.lampWidth ?? 0.144)
              : s.lamps === 'quad-round'
                ? (f.lampWidth ?? 0.38)
                : s.lamps === 'vertical'
                  ? (f.lampWidth ?? 0.12)
                  : lampW) / 2,
        cy = f.cornerLampY !== undefined ? H * f.cornerLampY : lampY,
        cx = f.cornerLampX !== undefined ? W * f.cornerLampX : lampX + lampHalf + 0.02 + cw / 2;
      if (kind === 'round') {
        front.add(new T.CircleGeometry(cw / 2 + 0.009, 16), black, [side * cx, cy, zf + 0.02]);
        front.add(new T.CircleGeometry(cw / 2, 16), amber, [side * cx, cy, zf + 0.027]);
      } else if (kind === 'marker') {
        front.box([cw + 0.014, ch + 0.014, 0.012], [side * cx, cy, zf + 0.014], black);
        front.box([cw, ch, 0.016], [side * cx, cy, zf + 0.02], amber);
      } else if (kind === 'wrap') {
        const sa = arcAt(1, lampX + lampHalf + 0.015, cy),
          columns = Math.max(4, Math.ceil(cw / 0.03));
        skinPatch(
          front,
          1,
          side,
          sa,
          sa + cw + 0.016,
          () => cy - ch / 2 - 0.008,
          () => cy + ch / 2 + 0.008,
          0.02,
          black,
          columns,
        );
        skinPatch(
          front,
          1,
          side,
          sa + 0.008,
          sa + cw + 0.008,
          () => cy - ch / 2,
          () => cy + ch / 2,
          0.027,
          amber,
          columns,
        );
      } else if (kind === 'flare') {
        // On the flare's leading quarter, facing forward and out.
        const y = f.cornerLampY !== undefined ? H * f.cornerLampY : R + arch * 0.72,
          z =
            axleFront +
            Math.sqrt(Math.max(0, 1 - ((y - R) / (arch + flareTop)) ** 2)) * (arch + flare * 0.5),
          px = sideX(z, y) + flareDepth * 0.6 + 0.01;
        details.box([0.016, ch + 0.012, cw + 0.012], [side * px, y, z], black).rotation.y =
          -side * Math.PI * 0.3;
        details.box([0.02, ch, cw], [side * (px + 0.003), y, z + 0.003], amber).rotation.y =
          -side * Math.PI * 0.3;
      }
    }
    // Low air ducts and separate foglight recesses, unless a lower intake replaces them; or fog
    // lamp pods (fogLamps round, rect or bar) at fogX (/W) and fogY (m above the sill) in a
    // black recess on the skin, with a chrome surround when fogTrim is 'chrome'.
    const fog = f.fogLamps ?? (intake === 'none' ? 'duct' : 'none');
    if (fog === 'duct') {
      front.box([0.14, 0.08, 0.018], [side * W * 0.35, clearance + 0.18, zf], black);
      front.box([0.055, 0.022, 0.022], [side * W * 0.35, clearance + 0.18, zf + 0.015], light);
    } else if (fog !== 'none') {
      const fx = side * W * (f.fogX ?? 0.35),
        fy = clearance + (f.fogY ?? 0.18),
        // 'stack': an upright pod of three projector cubes (main lamps set low in the bumper).
        [pw, ph] = {
          round: [0.12, 0.11],
          rect: [0.15, 0.075],
          bar: [0.22, 0.045],
          stack: [0.085, 0.2],
        }[fog],
        pod = (w, h, r) =>
          Array.from({ length: 16 }, (_, i) => {
            const a = ((i + 0.5) * Math.PI) / 8,
              c = Math.cos(a),
              sn = Math.sin(a);
            return [
              fx + Math.sign(c) * (w / 2 - r) + c * r,
              fy + Math.sign(sn) * (h / 2 - r) + sn * r,
            ];
          }),
        onFace = ([x, y], lift) => [x, y, L / 2 - endOffset(x, 1, y) + lift + endOffset(x, 1)];
      const recess = pod(pw, ph, Math.min(pw, ph) * 0.4);
      fasciaFace(1, recess, black, 0.024);
      if (fog === 'stack')
        for (const k of [-1, 0, 1]) {
          const cube = 0.042,
            cy = fy + k * ph * 0.3;
          fasciaFace(
            1,
            [
              [fx - cube / 2, cy - cube / 2],
              [fx + cube / 2, cy - cube / 2],
              [fx + cube / 2, cy + cube / 2],
              [fx - cube / 2, cy + cube / 2],
            ],
            light,
            0.03,
          );
        }
      else
        fasciaFace(
          1,
          fog === 'round' ? pod(0.075, 0.075, 0.0375) : pod(pw * 0.78, ph * 0.5, ph * 0.2),
          light,
          0.03,
        );
      if (f.fogTrim === 'chrome')
        path(
          front,
          [...recess, recess[0]].map((p) => onFace(p, 0.03)),
          0.009,
          chrome,
        );
    }
    // Tail lamps (recipe tail) lie on the skin: tailWidth x tailHeight (m) centred at tailX (/W)
    // and tailY (/H); tailWrap (m) carries a lamp from its inner edge round the corner and that
    // far along the quarter panel; tailCount repeats round lamps inboard; tailBar (m) is the
    // height of a full-width bar. Each lens sits in a dark bezel tailBezel (m) wide, so it
    // reads on red, black and white paint alike.
    if (omit.has('tail')) continue;
    const tail = s.tail,
      tall = ['vertical', 'c', 'square', 'high-l', 'band-l'].includes(tail),
      ty = f.tailY !== undefined ? H * f.tailY : Math.min(belt * 0.83 + beltRise, deckEnd - 0.12),
      tx = W * (f.tailX ?? 0.375),
      tw =
        f.tailWidth ??
        { round: 0.156, 'wrap-l': 0.39, boomerang: 0.42 }[tail] ??
        (tall ? 0.13 : 0.32),
      th =
        f.tailHeight ??
        { round: 0.156, 'wrap-l': 0.24, boomerang: 0.2, racetrack: 0.1 }[tail] ??
        (tall ? 0.24 : 0.09),
      wrap = f.tailWrap ?? { 'wrap-l': 0.2, boomerang: 0.25, racetrack: 0.06 }[tail] ?? 0,
      rim = f.tailBezel ?? (tail === 'racetrack' ? 0.03 : 0.012),
      { corner } = endOutline(-1, ty),
      inner = arcAt(-1, tx - tw / 2, ty),
      edge = arcAt(-1, tx + tw / 2, ty),
      outer = wrap > 0 ? Math.max(edge, corner) + wrap : edge;
    const band = (y0, y1) => [() => y0, () => y1];
    const strip = (s0, s1, y0, y1, lift, material, columns) =>
      skinPatch(rear, -1, side, s0, s1, ...band(y0, y1), lift, material, columns);
    // tailHousing 'smoked' leaves a red rim round a dark centre in every lens, 'clear' a bright
    // lens round a red centre (the lamp's red elements on a clear housing).
    const housingFinish = f.tailHousing ?? 'red';
    // tailBezelFinish 'chrome' makes each lens's bezel a bright surround instead of black.
    const tailBezelMaterial = f.tailBezelFinish === 'chrome' ? polished : black;
    // tailGraphic is a lit red stroke inside the lamp's main lens, as lampDrl is for headlamps:
    // c (open inboard), l (along the foot and up the outer end), line (through the middle, and
    // along the bar of a 'bar' or 'claws' tail), chevron (pointing inboard) or ring (an inset
    // outline). Every lens is then plain in the housing finish (smoked dark, clear bright, red a
    // deeper red) so the stroke reads; 'none' only drops wrap-l's automatic lit stroke. A 'c'
    // tail in a smoked or clear housing is such a lens with a lit C.
    const tailGraphicStyle =
        f.tailGraphic && f.tailGraphic !== 'none'
          ? f.tailGraphic
          : tail === 'c' && housingFinish !== 'red' && !f.tailGraphic
            ? 'c'
            : undefined,
      tailGraphicLens = !tailGraphicStyle
        ? undefined
        : housingFinish === 'smoked'
          ? black
          : housingFinish === 'clear'
            ? chrome
            : mat('rear-optics-deep', '#8e1b22', 0.15, 0.3);
    // The first lens drawn is the lamp's main lens (graphic and tailClear go in it).
    let tailMainLens;
    const lens = (s0, s1, low, high, material = red, plain = false) => {
      tailMainLens ??= [s0, s1, low, high];
      if (tailGraphicLens && material === red && !plain) {
        material = tailGraphicLens;
        plain = true;
      }
      const clamp = (sa) => Math.min(s1, Math.max(s0, sa));
      if (!plain && material === red && housingFinish !== 'red') {
        // tailRim (m) sets the width of that rim.
        const e = (sa) =>
          Math.min(
            f.tailRim ?? (housingFinish === 'clear' ? 0.05 : 0.016),
            (high(sa) - low(sa)) * 0.26,
          );
        const inset = Math.min(f.tailRim ?? 0.016, (s1 - s0) * 0.2);
        lens(s0, s1, low, high, housingFinish === 'clear' ? chrome : red, true);
        skinPatch(
          rear,
          -1,
          side,
          s0 + inset,
          s1 - inset,
          (sa) => low(sa) + e(sa),
          (sa) => high(sa) - e(sa),
          0.018,
          housingFinish === 'clear' ? red : black,
        );
        return;
      }
      if (rim > 0)
        skinPatch(
          rear,
          -1,
          side,
          Math.max(0, s0 - rim),
          s1 + rim,
          (sa) => low(clamp(sa)) - rim,
          (sa) => high(clamp(sa)) + rim,
          0.006,
          tailBezelMaterial,
        );
      skinPatch(rear, -1, side, s0, s1, low, high, 0.012, material);
    };
    const disc = (sc, r, ry, lift, material, yc = ty) => {
      const half = (sa) => ry * Math.sqrt(Math.max(0, 1 - ((sa - sc) / r) ** 2));
      skinPatch(
        rear,
        -1,
        side,
        Math.max(0, sc - r),
        sc + r,
        (sa) => yc - half(sa),
        (sa) => yc + half(sa),
        lift,
        material,
        12,
      );
    };
    // A round lens with a dark ring inside it, read as the lamp's inner graphic.
    const roundLens = (sc, r, ry, yc = ty) => {
      if (rim > 0) disc(sc, r + rim, ry + rim, 0.006, tailBezelMaterial, yc);
      disc(sc, r, ry, 0.012, red, yc);
      disc(sc, r * 0.62, ry * 0.62, 0.016, black, yc);
      disc(sc, r * 0.5, ry * 0.5, 0.02, red, yc);
    };
    // tailStack stacks the tailCount lamps downward instead of repeating them inboard.
    const stack = !!f.tailStack;
    const u = (sa) => Math.min(1, Math.max(0, (sa - inner) / (edge - inner || 1))),
      v = (sa) => Math.max(0, (sa - edge) / (outer - edge || 1));
    // tailTaper (0-1) raises the foot of a plain or 'c' lens toward its inner end, leaving that
    // fraction of tailHeight there: a lamp deep on the quarter that slims into the tailgate.
    const tailFoot =
        f.tailTaper === undefined
          ? () => ty - th / 2
          : (sa) => ty - th / 2 + th * (1 - f.tailTaper) * (1 - u(sa)),
      tailTop = () => ty + th / 2;
    if (tail === 'round')
      for (let k = 0; k < (f.tailCount ?? 1); k++)
        roundLens(
          arcAt(-1, stack ? tx : tx - k * tw * 1.2, ty),
          tw / 2,
          th / 2,
          stack ? ty - k * th * 1.15 : ty,
        );
    else if (tail === 'round-wrap') {
      // A wedge-shaped wrap housing in a clear (satin) finish holding a round red lens toward
      // its outer end, the lens's height most of the housing's.
      lens(
        inner,
        outer,
        (sa) => ty - th * (sa <= edge ? 0.3 + 0.2 * u(sa) : 0.5 - 0.35 * v(sa)),
        (sa) => ty + th * (sa <= edge ? 0.25 + 0.25 * u(sa) : 0.5 - 0.15 * v(sa)),
        housingFinish === 'red' ? chrome : housingFinish === 'smoked' ? black : chrome,
        true,
      );
      const r = Math.min(th * 0.4, (edge - inner) * 0.3);
      roundLens(inner + (edge - inner) * 0.68, r, r, ty + th * 0.04);
    } else if (tail === 'c') {
      // A C open inboard: red along the top, round the outer end and along the foot of the
      // lamp, with a dark centre.
      const e = Math.min(0.03, th * 0.24, (outer - inner) * 0.2);
      // In a smoked or clear housing (or with a tailGraphic) the lens is plain and the graphic
      // below draws the C.
      if (tailGraphicLens) lens(inner, outer, tailFoot, tailTop);
      else {
        lens(inner, outer, tailFoot, tailTop, red, true);
        skinPatch(
          rear,
          -1,
          side,
          inner,
          outer - e,
          (sa) => tailFoot(sa) + Math.min(e, (tailTop() - tailFoot(sa)) * 0.3),
          (sa) => tailTop() - Math.min(e, (tailTop() - tailFoot(sa)) * 0.3),
          0.019,
          black,
        );
      }
    } else if (tail === 'slashes') {
      // Parallel slanted strips (claw marks), tailCount of them, stacked in a dark housing.
      const n = f.tailCount ?? 3,
        pitch = th / n,
        k = (sa) => (sa - inner) / (outer - inner || 1);
      strip(inner - rim, outer + rim, ty - th / 2 - rim, ty + th / 2 + rim, 0.006, black);
      for (let i = 0; i < n; i++) {
        const y0 = ty - th / 2 + (i + 0.15) * pitch;
        skinPatch(
          rear,
          -1,
          side,
          inner + 0.01,
          outer - 0.01,
          (sa) => y0 + pitch * 0.3 * k(sa),
          (sa) => y0 + pitch * (0.42 + 0.3 * k(sa)),
          0.012,
          red,
        );
      }
    } else if (tail === 'wrap-l') {
      // A wedge, deeper outboard, whose upper arm turns the corner onto the quarter panel.
      const k = th / 0.24,
        kw = tw / 0.39;
      lens(
        inner,
        outer,
        (sa) =>
          sa <= edge
            ? ty -
              k *
                (u(sa) < 0.75
                  ? 0.06 + (0.08 * u(sa)) / 0.75
                  : 0.14 - (0.06 * (u(sa) - 0.75)) / 0.25)
            : ty + k * (-0.08 + 0.11 * v(sa)),
        (sa) => (sa <= edge ? ty + k * (0.04 + 0.06 * u(sa)) : ty + k * (0.1 - 0.02 * v(sa))),
      );
      // The lit inner stroke only on a lamp large enough to hold it (on a small one it reads as
      // a numeral).
      if (k >= 0.7 && kw >= 0.75 && f.tailGraphic === undefined)
        path(
          rear,
          [
            [tx - 0.16 * kw, ty + 0.005 * k],
            [tx + 0.1 * kw, ty + 0.035 * k],
            [tx + 0.1 * kw, ty - 0.08 * k],
          ].map(([px, py]) => onSkin(-1, side * px, py, 0.018)),
          0.012,
          light,
        );
    } else if (tail === 'boomerang') {
      // A wedge pointing inboard; along the quarter it splits into a long upper and a short
      // lower arm, leaving the notch that makes the boomerang (tailNotch, 0-1, deepens it).
      const notch = f.tailNotch ?? 0;
      lens(
        inner,
        edge,
        (sa) => ty - th * (0.2 + 0.3 * u(sa)),
        (sa) => ty + th * (0.7 * u(sa) - 0.2),
      );
      lens(
        edge,
        outer,
        (sa) => ty + th * Math.min(0.38 - 0.1 * v(sa), (0.8 + 1.4 * notch) * v(sa) - 0.5),
        (sa) => ty + th * (0.5 - 0.1 * v(sa)),
      );
      lens(
        edge,
        edge + (outer - edge) * (0.5 + 0.25 * notch),
        ...band(ty - th * 0.5, ty - th * (0.3 + 0.08 * notch)),
      );
    } else if (tail === 'racetrack')
      // tailInner (/W) starts each half that far off the centre line, leaving a dark centre
      // panel for the badge between two rings.
      lens(
        f.tailInner ? arcAt(-1, W * f.tailInner, ty) : 0,
        corner + wrap,
        ...band(ty - th / 2, ty + th / 2),
      );
    else if (tail === 'twin-line') {
      // Two slim lines in one dark housing, wrapping the corner together.
      strip(inner, outer, ty - th / 2 - rim, ty + th / 2 + rim, 0.006, black);
      for (const dy of [-0.25, 0.25])
        strip(inner + 0.01, outer, ty + (dy - 0.13) * th, ty + (dy + 0.13) * th, 0.012, red);
    } else if (tail === 'pixel-band') {
      // A dark band across the tail with two rows of square pixels at each end.
      const pitch = th / 2,
        size = pitch * 0.78;
      strip(0, outer, ty - th / 2 - rim, ty + th / 2 + rim, 0.006, black);
      for (let row = 0; row < 2; row++)
        for (let i = 0; (i + 1) * pitch <= tw; i++) {
          const sc = arcAt(-1, tx + tw / 2 - (i + 0.5) * pitch, ty),
            y0 = ty - th / 2 + row * pitch + (pitch - size) / 2;
          strip(sc - size / 2, sc + size / 2, y0, y0 + size, 0.012, red, 1);
        }
    } else if (tail === 'black-panel') {
      // Lamps behind one dark glass panel spanning the tailgate up to the deck edge.
      strip(
        0,
        outer + rim,
        ty - th / 2 - 0.04,
        Math.max(ty + th / 2, deckEnd - 0.025),
        0.006,
        black,
      );
      strip(inner, outer, ty - th / 2, ty + th / 2, 0.012, red);
    } else if (tail === 'tri-bar') {
      // Three vertical bars in a dark housing.
      const bh = Math.max(th, 0.16);
      // tailBarLean (m) bends each bar into a chevron whose middle stands that far outboard of
      // its ends, the bars then filling the housing (tailWidth / 4 wide, tailWidth / 12 apart).
      const barLean = f.tailBarLean;
      strip(
        inner - rim,
        edge + rim + Math.max(0, barLean ?? 0),
        ty - bh / 2 - rim,
        ty + bh / 2 + rim,
        0.006,
        black,
      );
      for (let i = 0; i < 3; i++) {
        if (barLean !== undefined) {
          const sc = arcAt(-1, tx + ((i - 1) * tw) / 3, ty),
            hw = tw / 8;
          for (const [yEnd, yMid] of [
            [ty + bh / 2, ty],
            [ty - bh / 2, ty],
          ]) {
            const outline = [
                [sc - hw, yEnd],
                [sc + hw, yEnd],
                [sc + hw + barLean, yMid],
                [sc - hw + barLean, yMid],
              ],
              ends = outline.map(([sa]) => sa),
              y = (sa, k) => chord(outline, [sa, 0], [0, 1])?.[k] ?? yMid;
            skinPatch(
              rear,
              -1,
              side,
              Math.min(...ends) + 1e-4,
              Math.max(...ends) - 1e-4,
              (sa) => y(sa, 0),
              (sa) => y(sa, 1),
              0.012,
              red,
              6,
            );
          }
          continue;
        }
        const sc = arcAt(-1, tx + (i - 1) * Math.min(0.068, tw * 0.3), ty);
        strip(sc - 0.0185, sc + 0.0185, ty - bh / 2, ty + bh / 2, 0.012, red, 1);
      }
    } else if (tail === 'band-l') {
      // A vertical lamp at the corner joined across the tailgate by a slim band at its top.
      const bar = Math.min(0.035, th * 0.2);
      lens(inner, outer, ...band(ty - th / 2, ty + th / 2));
      lens(0, inner, ...band(ty + th / 2 - bar, ty + th / 2));
    } else {
      lens(inner, outer, tailFoot, tailTop);
      // Further lamps inboard of the first (tailCount), as on twin-lamp tails, or below it.
      for (let k = 1; k < (f.tailCount ?? 1); k++) {
        const x = stack ? tx : tx - k * tw * 1.12,
          y = stack ? ty - k * th * 1.15 : ty;
        lens(arcAt(-1, x - tw / 2, y), arcAt(-1, x + tw / 2, y), ...band(y - th / 2, y + th / 2));
      }
    }
    if (tail === 'claws')
      for (let i = 0; i < 2; i++) {
        const sc = arcAt(-1, tx + (i - 0.5) * 0.08, ty);
        lens(sc - 0.02, sc + 0.02, ...band(ty - 0.135, ty + 0.025));
      }
    // 'bar' and 'claws' join the lamps with a full-width bar tailBar (m) high at tailBarY (/H);
    // tailBand (m) lays a dark garnish band across the whole tail behind the lamps or the bar.
    const barY = f.tailBarY !== undefined ? H * f.tailBarY : belt * 0.87 + beltRise;
    if (tail === 'bar' || tail === 'claws') {
      const bar = (f.tailBar ?? 0.025) / 2;
      lens(0, arcAt(-1, W * 0.37, barY), ...band(barY - bar, barY + bar));
    }
    // tailBandFinish 'chrome' or 'body' makes it a garnish bar between the lamps (Continental,
    // Alphard, Pilot) at tailBandY (/H) if given.
    if (f.tailBand) {
      const y =
          f.tailBandY !== undefined
            ? H * f.tailBandY
            : tail === 'bar' || tail === 'claws'
              ? barY
              : ty,
        finish = { chrome: polished, body: paint }[f.tailBandFinish];
      if (finish) strip(0, inner + rim, y - f.tailBand / 2, y + f.tailBand / 2, 0.009, finish);
      else
        strip(
          0,
          Math.max(outer, corner) + rim,
          y - f.tailBand / 2,
          y + f.tailBand / 2,
          0.003,
          black,
        );
    }
    // tailLeg (m) drops a slim red leg from the main lens's outer end down the quarter (an
    // inverted L); tailHook (m) runs a slim red arm inboard from the top of its inner end.
    if (f.tailLeg > 0 || f.tailHook > 0) {
      tailMainLens ??= [inner, outer, () => ty - th / 2, () => ty + th / 2];
      const [m0, m1, low, high] = tailMainLens,
        legW = Math.min(0.032, th * 0.3, (m1 - m0) * 0.3);
      if (f.tailLeg > 0)
        lens(
          m1 - legW,
          m1,
          (sa) => low(sa) - f.tailLeg,
          (sa) => low(sa) + 0.005,
          red,
          true,
        );
      if (f.tailHook > 0) {
        const armH = Math.min(0.03, th * 0.22);
        lens(
          Math.max(0, m0 - f.tailHook),
          m0 + legW,
          () => high(m0) - armH,
          () => high(m0),
          red,
          true,
        );
      }
    }
    // tailFang (m) hangs a dark blade from the lamp's foot at the body corner down the quarter,
    // tailFangWidth (m, default 0.035) wide at the top, tapering to a point that leans
    // tailFangRake (m, default 0.04) forward along the side.
    if (f.tailFang > 0) {
      const foot = tailMainLens ? tailMainLens[2] : () => ty - th / 2,
        sc = Math.min(Math.max(inner, corner), tailMainLens ? tailMainLens[1] : outer),
        half = (f.tailFangWidth ?? 0.035) / 2,
        top = foot(sc) + 0.006,
        blade = [
          [sc - half, top],
          [sc + half, top],
          [sc + (f.tailFangRake ?? 0.04), top - f.tailFang],
        ],
        ends = blade.map(([sa]) => sa),
        y = (sa, k) => chord(blade, [sa, 0], [0, 1])?.[k] ?? top;
      skinPatch(
        rear,
        -1,
        side,
        Math.min(...ends) + 1e-4,
        Math.max(...ends) - 1e-4,
        (sa) => y(sa, 0),
        (sa) => y(sa, 1),
        0.008,
        black,
        4,
      );
    }
    // tailTrim 'chrome' stands a bright strip along the main lens's inner edge, as tall as the
    // lens; tailCentre 'body' paints the middle of the main lens (55 % of its width and
    // height), leaving a red ring round it.
    if (tailMainLens && f.tailTrim === 'chrome') {
      const [t0, , low, high] = tailMainLens,
        s1 = Math.max(0.003, t0 - rim - 0.006);
      skinPatch(
        rear,
        -1,
        side,
        Math.max(0, s1 - 0.025),
        s1,
        () => low(t0),
        () => high(t0),
        0.012,
        polished,
        1,
      );
    }
    if (tailMainLens && f.tailCentre === 'body') {
      const [c0, c1, low, high] = tailMainLens,
        k = 0.225;
      skinPatch(
        rear,
        -1,
        side,
        c0 + (c1 - c0) * k,
        c1 - (c1 - c0) * k,
        (sa) => low(sa) + (high(sa) - low(sa)) * k,
        (sa) => high(sa) - (high(sa) - low(sa)) * k,
        0.017,
        paint,
      );
    }
    if (tailGraphicStyle && tailMainLens) {
      // The lit graphic, inset from the main lens's own edges so it follows a wedge or a wrap.
      const [g0, g1, low, high] = tailMainLens,
        m = Math.min(0.01, (g1 - g0) * 0.06),
        a = g0 + m,
        b = g1 - m,
        span = b - a,
        gw = Math.min(0.014, Math.max(0.008, (high((a + b) / 2) - low((a + b) / 2)) * 0.22)),
        top = (sa) => high(sa) - m,
        foot = (sa) => low(sa) + m,
        mid = (sa) => (high(sa) + low(sa)) / 2,
        lit = (s0, s1, lo, hi, columns) =>
          s1 > s0 + 0.004 && skinPatch(rear, -1, side, s0, s1, lo, hi, 0.019, red, columns),
        alongTop = (s0, s1) => lit(s0, s1, (sa) => top(sa) - gw, top),
        alongFoot = (s0, s1) => lit(s0, s1, foot, (sa) => foot(sa) + gw),
        post = (s0) => lit(s0, s0 + gw, foot, top, 1);
      if (tailGraphicStyle === 'c') {
        alongTop(a + span * 0.1, b);
        post(b - gw);
        alongFoot(a + span * 0.35, b);
      } else if (tailGraphicStyle === 'l') {
        alongFoot(a, b);
        post(b - gw);
      } else if (tailGraphicStyle === 'line') {
        lit(
          a,
          b,
          (sa) => mid(sa) - gw / 2,
          (sa) => mid(sa) + gw / 2,
        );
        if (tail === 'bar' || tail === 'claws')
          lit(0, arcAt(-1, W * 0.37, barY), ...band(barY - gw / 2, barY + gw / 2));
      } else if (tailGraphicStyle === 'chevron')
        for (const edge of [(sa) => top(sa) - gw / 2, (sa) => foot(sa) + gw / 2]) {
          const line = (sa) => mid(a) + ((edge(b) - mid(a)) * (sa - a)) / span;
          lit(
            a,
            b,
            (sa) => line(sa) - gw / 2,
            (sa) => line(sa) + gw / 2,
          );
        }
      else if (tailGraphicStyle === 'ring') {
        alongTop(a, b);
        alongFoot(a, b);
        post(a);
        post(b - gw);
      }
    }
    // tailClear is the main lens's reversing section: a band across it from y0 to y1 (fractions
    // of its height from the foot; a single number y1 starts it at the foot) in tailClearFinish
    // 'clear' (a silver reflector) or 'smoked', parted from the red by a dark line, with the
    // reversing lamp moved into it.
    const tailClearSpan = f.tailClear === undefined ? undefined : [f.tailClear].flat();
    if (tailClearSpan && tailMainLens) {
      const [c0, c1, low, high] = tailMainLens,
        [y0, y1] = tailClearSpan.length > 1 ? tailClearSpan : [0, tailClearSpan[0]],
        at = (k) => (sa) => low(sa) + (high(sa) - low(sa)) * k,
        smoked = f.tailClearFinish === 'smoked',
        gap = 0.006;
      skinPatch(rear, -1, side, c0, c1, at(y0), at(y1), 0.022, smoked ? black : chrome);
      for (const k of [y0, y1])
        if (k > 0 && k < 1)
          skinPatch(
            rear,
            -1,
            side,
            c0,
            c1,
            (sa) => at(k)(sa) - gap / 2,
            (sa) => at(k)(sa) + gap / 2,
            0.025,
            black,
          );
      {
        // About 10 x 3 cm, as a lit reversing lamp reads from a car behind, within the band.
        const sc = (c0 + c1) / 2,
          half = Math.min(0.05, (c1 - c0) * 0.3),
          y = at((y0 + y1) / 2),
          hh = Math.min(0.015, (at(y1)(sc) - at(y0)(sc)) * 0.35);
        skinPatch(
          rear,
          -1,
          side,
          sc - half,
          sc + half,
          (sa) => y(sa) - hh,
          (sa) => y(sa) + hh,
          0.027,
          reversing,
          1,
        );
      }
    } else if (f.tailCentre !== 'body') {
      // Reversing lamp in the lens (a painted centre has it in the bumper): about 10 x 3 cm, as a
      // lit one reads from a car behind, kept within a slim or narrow lamp.
      const sc = arcAt(-1, tx, ty),
        y = ty - Math.min(0.04, th * 0.3),
        half = Math.min(0.05, tw * 0.3),
        hh = Math.min(0.015, th * 0.2);
      strip(sc - half, sc + half, y - hh, y + hh, 0.023, reversing, 1);
    }
    // tailPillar (0-1) carries the lamp up the D pillar beside the rear glass, that fraction of
    // the glass's height: a flat lens over the glass's outer edge, tailPillarWidth (m, default
    // 0.08) wide at its foot and tapering to tailPillarTaper (default 0.45) of that at its top,
    // joined down to the main lens across the panel under the glass. It is red, bright in a
    // clear housing or dark with a red core in a smoked one, and replaces high-l's rod.
    const tailPillarReach = Math.min(1, f.tailPillar ?? 0);
    if (tailPillarReach > 0 && !f.openTop && !f.cargoVan) {
      const screen = screens.rear,
        w0 = f.tailPillarWidth ?? 0.08,
        taper = f.tailPillarTaper ?? 0.45,
        steps = 6,
        pillarHalfAt = (t) => screen.width * (1 - t) + screen.topWidth * t,
        pillarWidthAt = (t) => w0 * (1 - ((1 - taper) * t) / tailPillarReach),
        pillarAt = (t, inset, lift) => {
          const u = side * Math.max(0, 1 - inset / pillarHalfAt(t)),
            p = new T.Vector3(...screenPoint(screen, t, u)),
            n = new T.Vector3(...screenPoint(screen, Math.min(1, t + 0.01), u))
              .sub(p)
              .cross(new T.Vector3(...screenPoint(screen, t, u - side * 0.01)).sub(p))
              .normalize();
          if (n.z > 0) n.negate();
          return p.addScaledVector(n, lift).toArray();
        },
        pillarBand = (k0, k1, lift, material) => {
          for (let i = 0; i < steps; i++) {
            const t0 = (tailPillarReach * i) / steps,
              t1 = (tailPillarReach * (i + 1)) / steps;
            face(
              details,
              [
                pillarAt(t0, pillarWidthAt(t0) * k0, lift),
                pillarAt(t1, pillarWidthAt(t1) * k0, lift),
                pillarAt(t1, pillarWidthAt(t1) * k1, lift),
                pillarAt(t0, pillarWidthAt(t0) * k1, lift),
              ],
              material,
              [0, 0.3, -1],
            );
          }
        };
      if (housingFinish === 'smoked') {
        pillarBand(0, 1, 0.01, black);
        pillarBand(0.3, 0.7, 0.014, red);
      } else pillarBand(0, 1, 0.01, housingFinish === 'clear' ? light : red);
      // Down from the glass foot to the top of the main lens across the panel under the glass.
      const footY = screenPoint(screen, 0, side)[1],
        lensTop = ty + th / 2 - 0.01,
        xg = screen.width;
      if (footY > lensTop + 0.01) {
        const mid = (footY + lensTop) / 2,
          s0 = arcAt(-1, xg - w0, mid),
          s1 = arcAt(-1, xg, mid);
        if (housingFinish === 'smoked') {
          strip(s0, s1, lensTop, footY, 0.012, black);
          strip(s0 + (s1 - s0) * 0.3, s1 - (s1 - s0) * 0.3, lensTop, footY, 0.016, red);
        } else strip(s0, s1, lensTop, footY, 0.012, housingFinish === 'clear' ? light : red);
      }
    }
    if (tail === 'high-l' && !(tailPillarReach > 0))
      details.rod(
        [side * roofWAt(rr - 0.02), roofY - 0.02, rr - 0.02],
        [side * W * 0.45, beltLine(rb), rb - 0.02],
        0.022,
        housingFinish === 'clear' ? chrome : red,
      );
  }
  // lidShut (y/H): the trunk lid or tailgate's lower shut line, which is also the rear bumper's
  // top seam: a dark groove across the tail and on round the corners along the quarters to
  // the rear arches.
  if (f.lidShut !== undefined) {
    const y = H * f.lidShut,
      { points } = endOutline(-1, y),
      archZ =
        y >= R + arch
          ? axleRear
          : axleRear -
            (y > R
              ? arch * Math.pow(Math.max(0, 1 - Math.pow((y - R) / arch, archPower)), 1 / archPower)
              : arch) -
            0.02;
    let stop = points.at(-1)[0];
    for (let k = 1; k < points.length; k++)
      if (points[k][2] >= archZ) {
        const [a0, , z0] = points[k - 1],
          [a1, , z1] = points[k];
        stop = a0 + ((a1 - a0) * (archZ - z0)) / (z1 - z0 || 1);
        break;
      }
    for (const side of [-1, 1])
      skinPatch(
        rear,
        -1,
        side,
        0,
        stop,
        () => y - 0.004,
        () => y + 0.004,
        0.0025,
        black,
      );
  }
  // rearReflectors: red reflectors low in the rear bumper corners, centred reflectorY (m above
  // the sill, default 0.2): 'bar' a slim horizontal bar 0.16 x 0.025 m at reflectorX (/W,
  // default 0.39) on the rear face, 'vertical' an upright strip 0.03 x 0.12 m just round the
  // corner on the quarter.
  if (f.rearReflectors && f.rearReflectors !== 'none') {
    const vertical = f.rearReflectors === 'vertical',
      y = clearance + (f.reflectorY ?? 0.2),
      [rw, rh] = vertical ? [0.03, 0.12] : [0.16, 0.025],
      // Clear of the low strip and of a chrome bumper bar standing proud.
      lift =
        (y - rh / 2 < clearance + 0.165 && y + rh / 2 > clearance + 0.055 ? 0.024 : 0.007) +
        (bumperFinish[1] === 'chrome' && bumperTrim[1] > 0 ? 0.034 : 0),
      sc = vertical ? endOutline(-1, y).corner + 0.05 : arcAt(-1, W * (f.reflectorX ?? 0.39), y);
    for (const side of [-1, 1])
      skinPatch(
        rear,
        -1,
        side,
        sc - rw / 2,
        sc + rw / 2,
        () => y - rh / 2,
        () => y + rh / 2,
        lift,
        red,
        vertical ? 1 : 4,
      );
  }
  // Exhaust tips (form exhaust: pair at the corners, single, quad, centre, centre-quad or none;
  // exhaustX /W of the outermost tip, exhaustRadius m), standing just proud of the lower tail
  // panel wherever its plan rounding and tuck put it. exhaustShape 'pipe' draws plain tailpipes
  // (cheaper than the default 'round' rings); 'rect' or 'trapezoid' (wider at the top) sets
  // flat outlets into the bumper instead: a chrome finisher
  // exhaustSize ([width, height] m, default [0.16, 0.06]) round a dark mouth. exhaustY (m above
  // the sill) is the tip centre (default 0.03 for rings, a little higher for outlets).
  {
    const style = f.exhaust ?? (f.electric || pickup ? 'none' : 'pair'),
      exhaustShape = f.exhaustShape ?? 'round',
      [ew, eh] = f.exhaustSize ?? [0.16, 0.06],
      r = f.exhaustRadius ?? 0.033,
      k = exhaustShape === 'round' ? r : ew / 2.3,
      x = W * (f.exhaustX ?? 0.32),
      y = clearance + (f.exhaustY ?? (exhaustShape === 'round' ? 0.03 : eh / 2 + 0.035));
    const tips = {
      pair: [-x, x],
      single: [-x],
      quad: [-x, -x + k * 2.6, x - k * 2.6, x],
      centre: [-k * 1.4, k * 1.4],
      'centre-quad': [-k * 4.1, -k * 1.4, k * 1.4, k * 4.1],
      none: [],
    }[style];
    // A convex outlet outline: top width w, foot width wb, h tall, corners rounded by rc.
    const outlet = (cx, w, wb, h, rc) => {
      const corners = [
          [cx - wb / 2, y - h / 2],
          [cx + wb / 2, y - h / 2],
          [cx + w / 2, y + h / 2],
          [cx - w / 2, y + h / 2],
        ],
        points = [];
      for (let i = 0; i < 4; i++) {
        const v = corners[i],
          toward = (p) => {
            const d = Math.hypot(p[0] - v[0], p[1] - v[1]);
            return [v[0] + ((p[0] - v[0]) * rc) / d, v[1] + ((p[1] - v[1]) * rc) / d];
          },
          a = toward(corners[(i + 3) % 4]),
          b = toward(corners[(i + 1) % 4]);
        for (const t of [0, 0.5, 1])
          points.push(
            [0, 1].map((j) => (1 - t) ** 2 * a[j] + 2 * (1 - t) * t * v[j] + t * t * b[j]),
          );
      }
      return points;
    };
    // A pipe stays round and level where the valance around it is drawn under.
    const rigid = (mesh, at) => {
      if (mesh) mesh.userData.leanAt = at;
    };
    const outletLift =
      (f.diffuser ? 0.036 : 0.024) + (bumperFinish[1] === 'chrome' && bumperTrim[1] > 0 ? 0.03 : 0);
    for (const tip of tips ?? [])
      if (exhaustShape === 'round')
        rigid(details.ring(r, r * 0.24, [tip, y, -L / 2 + endOffset(tip, -1, y) - 0.03], chrome), [
          tip,
          y,
        ]);
      else if (exhaustShape === 'pipe') {
        // A plain tailpipe (a tenth of a ring's triangles): an open ten-sided tube standing 3 cm
        // proud of the panel with a dark mouth inside it.
        const zs0 = -L / 2 + endOffset(tip, -1, y);
        rigid(
          details.add(
            new T.CylinderGeometry(r, r, 0.06, 10, 1, true).rotateX(Math.PI / 2),
            chrome,
            [tip, y, zs0],
          ),
          [tip, y],
        );
        rigid(
          details.add(new T.CircleGeometry(r * 0.9, 10).rotateY(Math.PI), black, [
            tip,
            y,
            zs0 - 0.018,
          ]),
          [tip, y],
        );
      } else {
        const foot = exhaustShape === 'trapezoid' ? 0.78 : 1,
          rc = Math.min(eh * 0.3, 0.02);
        fasciaFace(-1, outlet(tip, ew, ew * foot, eh, rc), chrome, outletLift);
        fasciaFace(
          -1,
          outlet(tip, ew - 0.036, (ew - 0.036) * foot, eh - 0.026, rc * 0.7),
          black,
          outletLift + 0.003,
        );
      }
  }
  // highStop on a pickup: the stop lamp stands on the cab's rear roof edge over the back glass
  // (bodies with a roof-edge spoiler carry it in the spoiler's trailing edge, above).
  if (f.highStop && pickup)
    rear.box([0.25, 0.035, 0.02], [0, rearY + roofCrown - 0.03, rr - 0.012], red);
  // frontLightBar: a lit strip across the face, lightBarWidth (/W, default 0.82) wide.
  if (f.frontLightBar)
    front.box(
      [W * (f.lightBarWidth ?? 0.82), 0.024, 0.025],
      [0, f.lightBarY !== undefined ? H * f.lightBarY : lampY, zf + 0.035],
      light,
    );
  // A bevelled bar across the face, its centre line y(x) from x = 0 to x1 (one side mirrored):
  // a face rising to its top edge, a front band and a face falling to its foot, so a chrome
  // bar catches sky and ground in turn instead of reading as one flat grey band.
  const bevelBar = (x1, y, height, depth, material, z = zf + 0.03) => {
    const steps = Math.max(2, Math.ceil(x1 / 0.06));
    for (const side of [-1, 1])
      for (let i = 0; i < steps; i++) {
        const a = (x1 * i) / steps,
          b = (x1 * (i + 1)) / steps,
          profile = (x) => [
            [side * x, y(x) + height / 2, z],
            [side * x, y(x) + height / 4, z + depth],
            [side * x, y(x) - height / 4, z + depth],
            [side * x, y(x) - height / 2, z],
          ];
        const [p, q] = [profile(a), profile(b)];
        for (let k = 1; k < 4; k++)
          face(front, [p[k - 1], q[k - 1], q[k], p[k]], material, [
            0,
            k === 1 ? 1 : k === 3 ? -1 : 0,
            1,
          ]);
      }
  };
  // grilleBar: a bar across the face joining the headlamps' inner ends (chrome, body, black, or
  // light: a lit strip), grilleBarHeight (m) tall at grilleBarY (/H, default the lamp centre).
  // grilleBarShape 'wing' sweeps its ends up into the lamps' upper edges (grilleBarRise m, default
  // 0.45 lampHeight); 'v' runs two blades from the foot of the grille up into the lamps instead;
  // 'dip' drops the bar into a shallow V (grilleBarDip m) at the badge; 'frame' follows the grille
  // outline from the foot up its sides into the lamps; 'bracket' adds blades from the bar's ends
  // to the grille's lower outer corners. grilleBarReach (/W) carries the bar's ends that far out
  // (along the lamps' lower edges when grilleBarY sits below them); 'red' is a red pinstripe.
  if (f.grilleBar) {
    const finish = f.grilleBar,
      height = f.grilleBarHeight ?? (finish === 'light' ? 0.016 : 0.032),
      by = f.grilleBarY !== undefined ? H * f.grilleBarY : lampY,
      reach = f.grilleBarReach !== undefined ? W * f.grilleBarReach : lampX - lampW / 2 + 0.035,
      shape = f.grilleBarShape ?? 'straight',
      y = (x) =>
        shape === 'v'
          ? gy - gh * 0.85 + (by - gy + gh * 0.85) * (x / reach)
          : shape === 'wing'
            ? by + (f.grilleBarRise ?? lampH * 0.45) * Math.pow(Math.min(1, x / reach), 3)
            : shape === 'dip'
              ? by - (f.grilleBarDip ?? 0.04) * Math.max(0, 1 - x / Math.min(reach, gw * 0.6))
              : by;
    // grilleBarSegments: a lit bar broken into that many segments by dark gaps about 1 cm wide.
    if (finish === 'light' && f.grilleBarSegments > 1) {
      const pitch = (reach * 2) / f.grilleBarSegments;
      for (const side of [-1, 1])
        for (let k = 0; k < f.grilleBarSegments; k++) {
          const a = side * (-reach + k * pitch + 0.005),
            b = side * (-reach + (k + 1) * pitch - 0.005),
            lo = Math.max(0, Math.min(a, b)),
            hi = Math.max(a, b);
          if (hi - lo < 0.004) continue;
          skinPatch(
            front,
            1,
            side,
            lo > 0 ? arcAt(1, lo, by) : 0,
            arcAt(1, hi, by),
            (sa) => y(sa) - height / 2,
            (sa) => y(sa) + height / 2,
            0.05,
            light,
            Math.max(1, Math.ceil((hi - lo) / 0.06)),
          );
        }
    } else if (finish === 'light')
      for (const side of [-1, 1])
        skinPatch(
          front,
          1,
          side,
          0,
          arcAt(1, reach, by),
          (sa) => y(sa) - height / 2,
          (sa) => y(sa) + height / 2,
          0.05,
          light,
        );
    else if (shape === 'frame') {
      // 'frame': the bar follows the grille outline outside the opening, from the foot (its
      // inner grilleBarReturn share, default all of it) round the lower corners and up the
      // sides, then on into the headlamps' inner lower corners.
      const material = { body: paint, black, red }[finish] ?? polished,
        winding = outline.reduce(
          (sum, a, i) =>
            sum +
            a[0] * outline[(i + 1) % outline.length][1] -
            outline[(i + 1) % outline.length][0] * a[1],
          0,
        ),
        normal = (a, b) => {
          const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
            n = [(b[1] - a[1]) / length, (a[0] - b[0]) / length];
          return winding > 0 ? n : [-n[0], -n[1]];
        },
        gap = height / 2 + 0.008,
        top = Math.max(...outline.map(([, py]) => py)),
        foot = Math.min(...outline.map(([, py]) => py));
      for (const side of [-1, 1]) {
        // This side's half of the outline, foot to top, each vertex pushed out along its
        // edges' mean normal.
        const n = outline.length,
          pushed = outline.map((p, i) => {
            const a = normal(outline[(i + n - 1) % n], p),
              b = normal(p, outline[(i + 1) % n]),
              m = [a[0] + b[0], a[1] + b[1]],
              k = gap / Math.max(0.35, m[0] * a[0] + m[1] * a[1] || 1);
            return [p[0] + m[0] * k, p[1] + m[1] * k, p];
          }),
          half = pushed
            .filter(([, , p]) => p[0] * side > -1e-4 && p[1] < top - 1e-4)
            .sort((p, q) => p[2][1] - q[2][1]),
          lowest = half.filter(([, , p]) => p[1] < foot + 1e-4),
          start = lowest.length
            ? [side * Math.abs(lowest[0][0]) * (1 - (f.grilleBarReturn ?? 1)), lowest[0][1]]
            : undefined,
          topCorner = pushed
            .filter(([, , p]) => p[0] * side > 1e-4 && p[1] > top - 1e-4)
            .map(([px, py]) => [px, py])[0],
          points = [
            ...(start ? [start] : []),
            ...half.map(([px, py]) => [px, py]),
            ...(topCorner ? [topCorner] : []),
          ];
        const lampCorner = [side * (lampX - lampW / 2 + 0.02), lampY - lampH / 2 + 0.01];
        if (points.length && Math.abs(lampCorner[0]) > Math.abs(points[points.length - 1][0]))
          points.push(lampCorner);
        const run = points.filter(
          (p, i) => i === 0 || Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) > 1e-3,
        );
        if (run.length > 1) path(front, fasciaLine(run, 0.03, 0.1), height / 2, material);
      }
    } else if (f.grilleBarReach !== undefined || finish === 'red')
      // A bar carried past the lamps' inner ends (along their lower edges) or a red pinstripe
      // lies on the skin so it follows the corners.
      for (const side of [-1, 1])
        skinPatch(
          front,
          1,
          side,
          0,
          arcAt(1, reach, by),
          (sa) => y(sa) - height / 2,
          (sa) => y(sa) + height / 2,
          0.03,
          { body: paint, black, red }[finish] ?? polished,
        );
    else bevelBar(reach, y, height, 0.014, { body: paint, black }[finish] ?? polished);
    // 'bracket': blades from the bar's ends down to the grille's lower outer corners as well.
    if (shape === 'bracket') {
      const footY = Math.min(...outline.map(([, py]) => py)),
        [, footX] = chord(outline, [0, footY + 0.02], [1, 0]) ?? [0, gw];
      for (const side of [-1, 1])
        path(
          front,
          fasciaLine(
            [
              [side * (reach - height * 0.3), by - height * 0.3],
              [side * (footX + 0.012), footY],
            ],
            0.03,
            0.1,
          ),
          height * 0.4,
          { body: paint, black, light, red }[finish] ?? polished,
        );
    }
  }
  // Lower bumper details, front and rear (each key takes one value for both ends or a
  // [front, rear] pair): skid ('silver' or 'black') a plate under the centre of the bumper
  // skidHeight (m) tall and skidWidth (/W) wide, narrowing to its foot; garnish ('chrome' or
  // 'black') a slim strip across the bumper at garnishY (m above the sill). Rear only:
  // diffuser ('black' or 'silver') a dark valance diffuserHeight (m) tall across the tail with
  // upright fins and, when silver, a bright upper edge and fins.
  const perEnd = (value) => (Array.isArray(value) ? value : [value, value]);
  for (const [i, end] of [
    [0, 1],
    [1, -1],
  ]) {
    const d = end > 0 ? front : rear,
      proud = bumperFinish[i] === 'chrome' && bumperTrim[i] > 0 ? 0.03 : 0;
    const skid = perEnd(f.skid)[i];
    if (skid && skid !== 'none') {
      const sh = perEnd(f.skidHeight ?? 0.11)[i],
        sw = (W * perEnd(f.skidWidth ?? 0.26)[i]) / 2,
        y0 = clearance + 0.015;
      for (const side of [-1, 1]) {
        const s1 = arcAt(end, sw, y0 + sh / 2);
        skinPatch(
          d,
          end,
          side,
          0,
          s1,
          (sa) => y0 + sh * 0.35 * Math.pow(sa / s1, 2),
          () => y0 + sh,
          0.032 + proud,
          skid === 'black' ? black : chrome,
        );
      }
    }
    const garnish = perEnd(f.garnish)[i];
    if (garnish && garnish !== 'none') {
      const gyb = clearance + perEnd(f.garnishY ?? 0.09)[i];
      for (const side of [-1, 1])
        skinPatch(
          d,
          end,
          side,
          0,
          endOutline(end, gyb).corner,
          () => gyb - 0.012,
          () => gyb + 0.012,
          0.034 + proud,
          garnish === 'black' ? black : garnish === 'accent' ? accentTrim : polished,
        );
    }
  }
  if (f.diffuser) {
    const dh = f.diffuserHeight ?? 0.17,
      y0 = clearance + 0.005,
      y1 = clearance + dh,
      silver = f.diffuser === 'silver',
      proud = bumperFinish[1] === 'chrome' && bumperTrim[1] > 0 ? 0.03 : 0;
    for (const side of [-1, 1]) {
      const s1 = arcAt(-1, W * 0.42, (y0 + y1) / 2);
      skinPatch(
        rear,
        -1,
        side,
        0,
        s1,
        () => y0,
        (sa) => y1 - dh * 0.25 * Math.pow(sa / s1, 3),
        0.03 + proud,
        black,
      );
      if (silver)
        skinPatch(
          rear,
          -1,
          side,
          0,
          s1 * 0.97,
          (sa) => y1 - 0.016 - dh * 0.25 * Math.pow(sa / s1, 3),
          (sa) => y1 - 0.004 - dh * 0.25 * Math.pow(sa / s1, 3),
          0.034 + proud,
          chrome,
        );
      for (const k of [0.18, 0.38, 0.58]) {
        const x = side * W * k * 0.42,
          y = y0 + dh * 0.38;
        details.box(
          [0.012, dh * 0.7, 0.06],
          [x, y, -L / 2 + endOffset(x, -1, y) - 0.035 - proud],
          silver ? chrome : black,
        );
      }
    }
  }
  // tailgateCap: a black spoiler cap along a pickup's tailgate top.
  if (f.tailgateCap && pickup)
    rear.box([W * 0.86, 0.055, 0.075], [0, deckEnd - 0.012, -L / 2 + 0.02], black);
  // rollBar ('black' or 'chrome'): a pickup's sports bar over the front of the bed, two raked
  // hoops from the rails joined across the top, with braces down to the bed front.
  if (f.rollBar && pickup) {
    const z = rb - 0.32,
      y = beltAt(z),
      top = y + 0.36,
      x = W * 0.4,
      material = f.rollBar === 'chrome' ? polished : black;
    path(
      details,
      [
        [-x, y, z],
        [-x, top - 0.06, z + 0.04],
        [-x + 0.08, top, z + 0.05],
        [x - 0.08, top, z + 0.05],
        [x, top - 0.06, z + 0.04],
        [x, y, z],
      ],
      0.032,
      material,
    );
    for (const side of [-1, 1])
      details.rod([side * x, top - 0.06, z + 0.04], [side * x, y, rb - 0.1], 0.024, material);
  }
  // deckGrille: a louvred engine-lid grille on the rear deck behind the rear glass, deckGrille
  // (m) long: a dark panel crossed by raised slats running fore and aft.
  // With an engineLid the grille lies on that body-colour cover in the rear pane instead.
  if (f.deckGrille) {
    const length = typeof f.deckGrille === 'number' ? f.deckGrille : 0.32,
      lid = f.engineLid > 0 && !f.openTop && !f.cargoVan ? Math.min(1, f.engineLid) : 0,
      z1 = rb - 0.06,
      z0 = Math.max(-L / 2 + 0.2, z1 - length),
      // Point on the grille at a (0..1 along it) and u (fraction of the half-width).
      deckPoint = (a, u, rise) => {
        if (lid > 0) {
          const p = screenPoint(screens.rear, lid * (0.12 + 0.76 * a), u);
          return [p[0], p[1] + rise, p[2]];
        }
        const z = z0 + (z1 - z0) * a;
        return [u * topX(z), deckBase(z) + deckLift(z, u) + rise, z];
      },
      us = [-0.5, -0.25, 0, 0.25, 0.5],
      as = [0, 1 / 3, 2 / 3, 1];
    for (let j = 1; j < as.length; j++)
      for (let k = 1; k < us.length; k++)
        face(
          details,
          [
            deckPoint(as[j - 1], us[k - 1], 0.004),
            deckPoint(as[j - 1], us[k], 0.004),
            deckPoint(as[j], us[k], 0.004),
            deckPoint(as[j], us[k - 1], 0.004),
          ],
          black,
          [0, 1, 0],
        );
    for (let k = 0; k < 13; k++) {
      const u = -0.46 + (0.92 * k) / 12;
      path(
        details,
        as.map((a) => deckPoint(a, u, 0.011)),
        0.006,
        k === 6 ? paint : black,
      );
    }
  }
  if (f.clawDrl)
    for (const side of [-1, 1])
      for (let i = 0; i < 3; i++)
        front.rod(
          [side * (W * 0.35 + i * 0.045), lampY - 0.06, zf + 0.032],
          [side * (W * 0.33 + i * 0.045), lampY - 0.28, zf + 0.032],
          0.012,
          light,
        );
  if (f.lowerRound)
    for (const side of [-1, 1]) {
      front.add(new T.CircleGeometry(0.115, 20), black, [side * W * 0.34, gy - 0.05, zf + 0.021]);
      front.ring(0.087, 0.012, [side * W * 0.34, gy - 0.05, zf + 0.035], light);
    }
  if (f.windowDividers)
    for (const side of [-1, 1]) {
      details.rod(
        [side * W * 0.495, belt - 0.08, -L * 0.1],
        [side * W * 0.495, belt - 0.08, -L * 0.39],
        0.01,
        black,
      );
      for (const z of [-L * 0.04, -L * 0.27])
        details.rod(
          [side * W * 0.493, belt + 0.05, z],
          [side * W * 0.4, H - 0.08, z],
          0.017,
          black,
        );
    }
  if (f.grilleSlash)
    front.rod(
      [-gw * 0.85, gy - gh * 0.8, zf + 0.045],
      [gw * 0.85, gy + gh * 0.8, zf + 0.045],
      0.018,
      chrome,
    );
  // stripes 'full': over-the-top racing stripes, two stripeWidth (m, 0.25) bands either side of
  // a stripeGap (m, 0.05), from the nose over the hood, the roof, the rear screen or engine
  // cover and the deck to the tail, in stripeColor (#hex; default the light trim). sideStripe
  // (#hex) paints a band sideStripeHeight (m, 0.07) tall sideStripeY (m, 0.22) above the sill
  // along the doors between the arches, rising sideStripeRise (m) toward the rear (Ford GT;
  // a cab's door band).
  const stripePaint =
    (f.stripes === 'full' && f.stripeColor) || f.sideStripe
      ? lacquer('racing-stripe', f.stripeColor ?? f.sideStripe)
      : light;
  if (f.stripes === 'full') {
    const half = (f.stripeGap ?? 0.05) / 2,
      wide = f.stripeWidth ?? 0.25,
      stripeMaterial = f.stripeColor ? stripePaint : light,
      // Each band in two strips across, so it follows the crown.
      edges = [half, half + wide / 2, half + wide].flatMap((x) => [x, -x]).sort((a, b) => a - b),
      bands = [
        [edges[0], edges[1], edges[2]],
        [edges[3], edges[4], edges[5]],
      ];
    const lay = (point, from, to, count) => {
      for (const band of bands)
        for (let j = 1; j < band.length; j++)
          for (let i = 0; i < count; i++) {
            const a = from + ((to - from) * i) / count,
              b = from + ((to - from) * (i + 1)) / count;
            face(
              details,
              [point(band[j - 1], a), point(band[j], a), point(band[j], b), point(band[j - 1], b)],
              stripeMaterial,
              [0, 1, 0],
            );
          }
    };
    // Hood and nose: the hood skin's own crown, carried on to the nose. A car that draws its
    // hood (lines.hood) lays its own, in its module.
    if (!lines.hood)
      lay(
        (x, z) => [
          x,
          beltAt(z) +
            (1 - (x / (widthAt(z) * 0.96)) ** 2) * ((f.hoodSculpt ?? 0.045) - fenderRise(z)) +
            0.004,
          z,
        ],
        cowl,
        L / 2 - noseRound * 0.4,
        16,
      );
    if (!f.openTop) {
      lay(
        (x, z) => [x, roofEdge(z) + roofCrown * (1 - (x / roofWAt(z)) ** 2) + 0.004, z],
        rr,
        rf,
        8,
      );
      // Rear screen (or the engine cover over it), lifted off the pane along its normal.
      const rearScreen = screens.rear,
        screenAt = (x, t) => {
          const w = rearScreen.width * (1 - t) + rearScreen.topWidth * t,
            p = screenPoint(rearScreen, t, x / w),
            q = screenPoint(rearScreen, Math.min(1, t + 0.01), x / w),
            r = screenPoint(rearScreen, Math.max(0, t - 0.01), x / w),
            dy = q[1] - r[1],
            dz = q[2] - r[2],
            n = Math.hypot(dy, dz) || 1;
          return [p[0], p[1] + (Math.abs(dz) / n) * 0.006, p[2] - (dy / n) * 0.006];
        };
      if (!f.cargoVan) lay(screenAt, 0, 1, 6);
    }
    // Deck behind the rear screen to the tail.
    lay(
      (x, z) => [x, beltAt(z) + deckLift(z, x / topX(z)) + 0.004, z],
      -L / 2 + tailRound * 0.4,
      rb,
      10,
    );
  }
  if (f.sideStripe) {
    const zFront = axleFront - arch - 0.06,
      zRear = axleRear + arch + 0.06,
      stripeBase = f.sideStripeY ?? 0.22,
      stripeTall = f.sideStripeHeight ?? 0.07,
      stripeRise = f.sideStripeRise ?? 0,
      stripeBaseAt = (z) =>
        stripeBase + (stripeRise * (zFront - z)) / Math.max(0.1, zFront - zRear);
    // sideStripeSpan [front, rear] (z/L): the band runs from `front` back to `rear` instead of
    // between the arches, at the same height above the sill and cut by the wheel openings (a
    // lower two-tone over the fenders, doors and bed sides).
    const stripeSpan = Array.isArray(f.sideStripeSpan) ? f.sideStripeSpan : undefined;
    for (const side of [-1, 1]) {
      if (stripeSpan)
        skin(
          side,
          L * stripeSpan[1],
          L * stripeSpan[0],
          (z) => Math.max(0, clearance + stripeBaseAt(z) + stripeTall - bottomAt(z)),
          stripePaint,
          (z) => Math.max(0, clearance + stripeBaseAt(z) - bottomAt(z)),
        );
      else
        skin(side, zRear, zFront, (z) => stripeBaseAt(z) + stripeTall, stripePaint, stripeBaseAt);
      // sideStripePattern 'checker': two rows of black squares over the band (a cab's checks).
      if (f.sideStripePattern === 'checker') {
        const cell = stripeTall / 2,
          count = Math.floor((zFront - zRear) / cell);
        for (let i = 0; i < count; i++)
          for (const row of [0, 1])
            if ((i + row) % 2 === 0) {
              const z1 = zFront - i * cell,
                z0 = z1 - cell;
              skin(
                side,
                z0,
                z1,
                (z) => stripeBaseAt(z) + cell * (row + 1),
                black,
                (z) => stripeBaseAt(z) + cell * row,
                0,
                { off: 0.006 },
              );
            }
      }
    }
  }
  if (f.stripes && f.stripes !== 'full') {
    const stripeY = (x, z) =>
      beltAt(z) +
      (1 - (x / (widthAt(z) * 0.96)) ** 2) * ((f.hoodSculpt ?? 0.045) - fenderRise(z)) +
      0.003;
    for (const x of [-W * 0.075, W * 0.075]) {
      for (let i = 0; i < 16; i++) {
        const a = cowl + ((L / 2 - noseRound - cowl) * i) / 16,
          b = cowl + ((L / 2 - noseRound - cowl) * (i + 1)) / 16;
        face(
          details,
          [
            [x - 0.055, stripeY(x - 0.055, a), a],
            [x + 0.055, stripeY(x + 0.055, a), a],
            [x + 0.055, stripeY(x + 0.055, b), b],
            [x - 0.055, stripeY(x - 0.055, b), b],
          ],
          light,
          [0, 1, 0],
        );
      }
    }
  }
  // Neutral badges only. A reference interpretation carries no manufacturer emblem, wordmark or
  // model lettering in its geometry; the make, model and year identify it in recipe.json, the
  // entity doc and the README instead (see content/entities/NOTICE.md). The same plain chrome
  // ring and disc front and rear keep the badge positions without reproducing any mark.
  if (!omit.has('badges')) {
    // Under a drawn nose or tail the end is a plain skin where the badge sits, so it lies on it.
    const badgeFront =
        lines.nose && (s.grille === 'closed' || f.badgeY !== undefined) ? 0.012 : 0.04,
      badgeBack = lines.tail ? 0.012 : 0.043;
    // badgeY (/H) moves the front badge (onto the nose above the grille, say); a split grille
    // carries it on the bar between its ports.
    const y =
      f.badgeY !== undefined
        ? H * f.badgeY
        : (grilleSplitBadgeY ?? (s.grille === 'closed' ? H * f.nose + 0.016 : gy));
    front.ring(0.042, 0.006, [0, y, zf + badgeFront], chrome);
    front.add(new T.CircleGeometry(0.024, 20), chrome, [0, y, zf + badgeFront + 0.002]);
    // A rear plate set up on the lid or tailgate (rearPlateY) moves the rear badge (and the
    // house wordmark) to just above its recess.
    const plateRear = f.rearPlateY,
      plateHalf = (perEnd(f.plateSize)[1] === 'eu' ? 0.11 : 0.15) / 2 + 0.03,
      badgeRear = belt * 0.78 + beltRise,
      badgeLifted =
        plateRear !== undefined &&
        belt * 0.71 + beltRise < clearance + plateRear + plateHalf + 0.04 &&
        badgeRear > clearance + plateRear - plateHalf - 0.04;
    rear.ring(
      0.03,
      0.005,
      [0, badgeLifted ? clearance + plateRear + plateHalf + 0.045 : badgeRear, -L / 2 - badgeBack],
      chrome,
    );
    // The house brand is the one wordmark geometry may carry (medium-fi "Bendy house brand").
    if (s.make === 'Bendy')
      rear.text(
        'BENDY',
        [
          badgeLifted ? -0.2 : 0,
          badgeLifted ? clearance + plateRear + plateHalf + 0.045 : belt * 0.71 + beltRise,
          -L / 2 - 0.035,
        ],
        0.04,
        Math.PI,
        chrome,
      );
  }
  if (f.roofSign) {
    // Lit taxi roof sign on a low base, lettered both ways.
    const y = roofY + roofCrown + 0.02;
    details.box([W * 0.36, 0.035, 0.36], [0, y, (rr + rf) / 2], black);
    details.box([W * 0.32, 0.15, 0.26], [0, y + 0.09, (rr + rf) / 2], light);
    for (const end of [-1, 1])
      details.text(
        f.roofSign,
        [0, y + 0.09, (rr + rf) / 2 + end * 0.132],
        0.07,
        end < 0 ? Math.PI : 0,
        black,
      );
  }
  // Number plate holders: plateSize 'us' (0.31 x 0.15 m, the default) or 'eu' (0.52 x 0.11; or
  // [front, rear]), centred frontPlateY / rearPlateY (m above the sill; default 0.13, on the
  // bumper). A holder given any of these keys lies on the skin itself (a centimetre proud above
  // the low strip and bumper fittings); plateRecess ('body' or 'black') sets the rear holder in
  // a lid or tailgate recess: a body-colour pocket read from its dark upper lip and sides, or a
  // black panel round it. A holder is a blank dark mount: the geometry carries no plate face or
  // lettering, and a host draws its own plate on it (vehicle.visual.plates, from the mounts
  // recorded here; see plate-mounts.mjs). Mounts are the holder face's centre before the ends
  // lean (leanEnds moves them with the fascia).
  const plateMounts = [];
  const plateGiven = (end) =>
    (end > 0 ? f.frontPlateY : f.rearPlateY) !== undefined ||
    perEnd(f.plateSize)[end > 0 ? 0 : 1] !== undefined ||
    (end < 0 && f.plateRecess !== undefined);
  for (const end of [-1, 1]) {
    const i = end > 0 ? 0 : 1,
      plateY = end > 0 ? f.frontPlateY : f.rearPlateY,
      plateSize = perEnd(f.plateSize)[i],
      plateRecess = end > 0 ? undefined : f.plateRecess;
    if (!plateGiven(end)) continue;
    const [pw, ph] = plateSize === 'eu' ? [0.52, 0.11] : [0.31, 0.15],
      y = clearance + (plateY ?? 0.13),
      lift = y - ph / 2 > clearance + 0.17 ? 0.01 : 0.045,
      rect = (w, h, cy = y, cx = 0) => [
        [cx - w / 2, cy - h / 2],
        [cx + w / 2, cy - h / 2],
        [cx + w / 2, cy + h / 2],
        [cx - w / 2, cy + h / 2],
      ];
    if (plateRecess === 'black') fasciaFace(end, rect(pw + 0.08, ph + 0.06), black, lift - 0.006);
    else if (plateRecess === 'body') {
      const rw = pw + 0.08,
        rh = ph + 0.06;
      fasciaFace(end, rect(rw, 0.018, y + rh / 2 - 0.009), black, 0.003);
      for (const x of [-1, 1])
        fasciaFace(end, rect(0.006, rh - 0.018, y - 0.009, (x * (rw - 0.006)) / 2), black, 0.003);
    }
    fasciaFace(end, rect(pw, ph), black, lift);
    // fasciaFace lays the face on the skin; the fascia conform then moves it by the plan setback
    // at x = 0.
    plateMounts.push({
      end,
      at: [0, y, end * (L / 2 - endOffset(0, end, y) + lift) - end * endOffset(0, end)],
      size: [pw, ph],
    });
  }
  for (const end of [-1, 1]) {
    const d = end > 0 ? front : rear,
      z = end * (L / 2 + 0.045),
      y = clearance + 0.13;
    // A holder placed by its height, size or recess is drawn above.
    if (plateGiven(end)) continue;
    d.box([0.31, 0.15, 0.018], [0, y, z], black);
    // The box's outer face; its middle strip is conformed at x = 0.
    plateMounts.push({
      end,
      at: [0, y, z + end * 0.009 - end * endOffset(0, end)],
      size: [0.31, 0.15],
    });
  }
  // Wheels have separate steering/spin/caliper transforms, bevelled tires and open alloy spokes.
  function wheel(name, x, z) {
    const pivot = new T.Group();
    pivot.name = name;
    pivot.position.set(x, R, z);
    root.add(pivot);
    const spin = new T.Group();
    spin.name = `${name}-spin`;
    pivot.add(spin);
    const d = detailKit(spin, 'wheel-surfaces');
    const fixed = detailKit(pivot, `${name}-brakes`);
    // Road tires have a smooth crown and a rounded shoulder; all-terrain and mud-terrain tires
    // keep a squarer shoulder and carry tread blocks (form.tread).
    const profile =
      tread === 'road'
        ? [
            [-0.5, beadK],
            [-0.51, 0.82],
            [-0.47, 0.92],
            [-0.38, 0.975],
            [-0.22, 1],
            [0.22, 1],
            [0.38, 0.975],
            [0.47, 0.92],
            [0.51, 0.82],
            [0.5, beadK],
          ].map(([x, r]) => [tireW * x, R * r])
        : [
            [-tireW * 0.5, R * beadK],
            [-tireW * 0.5, R * 0.87],
            [-tireW * 0.38, R * 0.97],
            [-tireW * 0.26, R],
            [tireW * 0.26, R],
            [tireW * 0.38, R * 0.97],
            [tireW * 0.5, R * 0.87],
            [tireW * 0.5, R * beadK],
          ];
    const tire = new T.LatheGeometry(
      profile.map(([x, r]) => new T.Vector2(r, x)),
      tread === 'road' ? 36 : 32,
    ).rotateZ(Math.PI / 2);
    // A dually's rear axle carries a second tire just inboard of the outer one.
    const dual = f.dually && z === axleRear ? tire.clone() : undefined;
    d.add(tire, rubber);
    // Rim, spokes, lugs and caliper face outboard. The inboard face is only seen from under the
    // car, so it is a dark disc that closes the tire rather than a second detailed wheel.
    const outboard = Math.sign(x) || 1;
    d.add(new T.CircleGeometry(R * beadK, 16).rotateY((-outboard * Math.PI) / 2), black, [
      -outboard * tireW * 0.5,
      0,
      0,
    ]);
    if (dual) {
      d.add(dual.translate(-outboard * tireW * 1.2, 0, 0), rubber);
      d.add(new T.CircleGeometry(R * beadK, 16).rotateY((-outboard * Math.PI) / 2), black, [
        -outboard * tireW * 1.7,
        0,
        0,
      ]);
    }
    if (alloyStyles.includes(wheelStyle)) alloyRim(outboard);
    else commercialRim(outboard, !!dual);
    // Alloy rims: a bright lip round a dark inner barrel with the brake disc and caliper behind
    // the face, so the openings read dark and the design reads at three-quarter distance.
    // wheelStyle 'alloy' N straight spokes (spokes), 'split' N twin spokes, 'multi' N slim
    // spokes (default 15), 'mesh' cross-laced spokes, 'dial' a dished face pierced by N round
    // holes, 'aero' a flat cover with N slots near the rim; wheelFinish 'silver', 'dark'
    // (graphite) or 'machined' (bright faces on dark-painted spokes and lip).
    function alloyRim(side) {
      const xx = side * (tireW * 0.51),
        rim = R * rimK,
        hub = R * 0.18,
        design = f.aeroWheels && wheelStyle === 'alloy' ? 'aero' : wheelStyle,
        // wheelFinish 'chrome' is polished plating over the whole face (SSR, truck options).
        bright = wheelFinish === 'dark' ? darkAlloy : wheelFinish === 'chrome' ? polished : chrome,
        flank =
          wheelFinish === 'silver'
            ? chrome
            : wheelFinish === 'dark'
              ? darkAlloy
              : wheelFinish === 'chrome'
                ? polished
                : black;
      // Rim point at radius r, angle a, inset behind the face (m).
      const at = (r, a, inset = 0) => [xx - side * inset, Math.cos(a) * r, Math.sin(a) * r];
      d.ring(
        rim,
        0.013,
        [xx, 0, 0],
        wheelFinish === 'machined'
          ? black
          : design === 'aero' && f.spokeTwist && wheelFinish === 'dark'
            ? chrome
            : bright,
        'x',
      );
      d.add(
        new T.LatheGeometry(
          [
            [rim * 0.99, 0.006],
            [rim * 0.9, 0.045],
            [rim * 0.62, 0.062],
          ].map(([r, inset]) => new T.Vector2(r, side * inset)),
          20,
        ).rotateZ(Math.PI / 2),
        black,
        [xx, 0, 0],
      );
      // Brake disc behind the spokes (it turns with the wheel; the caliper does not).
      d.add(new T.CircleGeometry(rim * 0.62, 18).rotateY((side * Math.PI) / 2), chrome, [
        xx - side * 0.052,
        0,
        0,
      ]);
      // A spoke from the hub at angle a0 to the rim at angle a1, wHub and wRim wide (m), with a
      // face standing `depth` proud of its flanks; the face rises from inset 0.012 at the hub.
      const spoke = (a0, a1, wHub, wRim, depth = 0.022) => {
        const r0 = hub * 0.95,
          r1 = rim * 0.96,
          h0 = wHub / 2 / r0,
          h1 = wRim / 2 / r1;
        const top = [
          at(r0, a0 - h0, 0.012),
          at(r1, a1 - h1),
          at(r1, a1 + h1),
          at(r0, a0 + h0, 0.012),
        ];
        const foot = [
          at(r0, a0 - h0, 0.012 + depth),
          at(r1, a1 - h1, depth),
          at(r1, a1 + h1, depth),
          at(r0, a0 + h0, 0.012 + depth),
        ];
        face(d, top, bright, [side, 0, 0]);
        for (const [i, j] of [
          [0, 1],
          [2, 3],
        ])
          face(d, [top[i], top[j], foot[j], foot[i]], flank, [0, 0, 0]);
      };
      const count =
        f.spokes ??
        (design === 'multi'
          ? 15
          : design === 'propeller'
            ? 4
            : design === 'mesh'
              ? 10
              : f.aeroWheels
                ? 5
                : s.make === 'Toyota'
                  ? 6
                  : s.make === 'Honda'
                    ? 10
                    : 5);
      const pitch = (Math.PI * 2) / count;
      if (design === 'dial' || (design === 'aero' && !f.spokeTwist)) {
        // A dished face (dial) or a flat cover (aero), pierced near the rim.
        const dish = design === 'dial' ? 0.026 : 0.008;
        const profile = [
          [rim * 0.97, 0.004],
          [rim * 0.55, dish],
          [hub, dish * 0.4],
        ];
        d.add(
          new T.LatheGeometry(
            profile.map(([r, inset]) => new T.Vector2(r, side * inset)),
            Math.max(20, count * 4),
          ).rotateZ(Math.PI / 2),
          bright,
          [xx, 0, 0],
        );
        for (let i = 0; i < count; i++) {
          const a = (i + 0.5) * pitch,
            r = design === 'dial' ? rim * 0.68 : rim * 0.8,
            inset = design === 'dial' ? dish * 0.62 - 0.003 : dish * 0.45 - 0.003;
          d.add(
            new T.CircleGeometry(1, design === 'dial' ? 12 : 8)
              .scale(
                design === 'dial' ? rim * 0.2 : Math.min(rim * 0.22, (r * pitch) / 3),
                design === 'dial' ? rim * 0.2 : rim * 0.075,
                1,
              )
              .rotateY((side * Math.PI) / 2)
              .rotateX(a),
            black,
            at(r, a, inset),
          );
        }
      } else if (
        design === 'propeller' ||
        (f.spokeTwist && ['alloy', 'split', 'multi', 'aero'].includes(design))
      ) {
        // Twisted spokes (spokeTwist: the rim end leads the hub end by that fraction of the
        // pitch, the same way round on both sides, curving through a midpoint) for 'alloy',
        // 'split' and 'multi'; 'propeller' is N (default 4) broad blades swept from a large hub.
        // An 'aero' cover with spokeTwist is a turbine cover: low swept ribs on a flat disc (a
        // dark one is a black disc under graphite ribs inside a bright lip, Model Y).
        if (design === 'aero') {
          d.add(
            new T.LatheGeometry(
              [
                [rim * 0.97, 0.004],
                [rim * 0.55, 0.012],
                [hub, 0.008],
              ].map(([r, inset]) => new T.Vector2(r, side * inset)),
              Math.max(20, count * 4),
            ).rotateZ(Math.PI / 2),
            wheelFinish === 'dark' ? black : bright,
            [xx, 0, 0],
          );
        }
        const blades = design === 'propeller',
          sweep = side * pitch * (f.spokeTwist ?? (blades ? 0.4 : 0)),
          r0 = blades ? R * 0.26 : hub * 0.95,
          r1 = rim * 0.96;
        const swept = (a0, a1, wHub, wRim, depth = 0.022) => {
          const knots = [0, 0.5, 1].map((k) => {
            const r = r0 + (r1 - r0) * k,
              a = a0 + (a1 - a0) * (k === 0.5 ? 0.3 : k),
              h = (wHub + (wRim - wHub) * k) / 2 / r,
              inset = design === 'aero' ? 0 : 0.012 * (1 - k);
            return [
              at(r, a - h, inset),
              at(r, a + h, inset),
              at(r, a - h, inset + depth),
              at(r, a + h, inset + depth),
            ];
          });
          for (let k = 1; k < 3; k++) {
            const [p, q] = [knots[k - 1], knots[k]];
            face(d, [p[0], q[0], q[1], p[1]], bright, [side, 0, 0]);
            for (const [i, j] of [
              [0, 2],
              [1, 3],
            ])
              face(d, [p[i], q[i], q[j], p[j]], flank, [0, 0, 0]);
          }
        };
        for (let i = 0; i < count; i++) {
          const a = i * pitch,
            wide = (rim * pitch * (count > 6 ? 0.3 : 0.36)) / (design === 'split' ? 1.9 : 1);
          if (blades) swept(a, a + sweep, r0 * pitch * 0.72, rim * pitch * 0.5, 0.026);
          else if (design === 'split')
            for (const k of [-1, 1])
              swept(a + k * pitch * 0.05, a + k * pitch * 0.13 + sweep, wide * 0.8, wide);
          else if (design === 'aero')
            swept(a, a + sweep, hub * pitch * 0.5, rim * pitch * 0.26, 0.012);
          else swept(a, a + sweep, Math.min(wide, hub * pitch * 0.75), wide);
        }
        if (blades)
          d.add(new T.CylinderGeometry(r0, r0 * 1.05, 0.02, 16).rotateZ(Math.PI / 2), bright, [
            xx - side * 0.014,
            0,
            0,
          ]);
      } else
        for (let i = 0; i < count; i++) {
          const a = i * pitch,
            wide = (rim * pitch * (count > 6 ? 0.3 : 0.36)) / (design === 'split' ? 1.9 : 1);
          if (design === 'split')
            for (const k of [-1, 1])
              spoke(a + k * pitch * 0.05, a + k * pitch * 0.13, wide * 0.8, wide);
          else if (design === 'mesh')
            for (const k of [-1, 1]) spoke(a, a + k * pitch, 0.016, 0.014, 0.014);
          else spoke(a, a, Math.min(wide, hub * pitch * 0.75), wide);
        }
      d.add(new T.CylinderGeometry(hub, hub, 0.018, 12).rotateZ(Math.PI / 2), bright, [
        xx - side * 0.012,
        0,
        0,
      ]);
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        d.add(new T.CylinderGeometry(0.009, 0.009, 0.012, 6).rotateZ(Math.PI / 2), black, [
          xx,
          Math.cos(a) * R * 0.12,
          Math.sin(a) * R * 0.12,
        ]);
      }
      // caliper ('red', 'black', 'silver' or 'none'): a painted caliper block lying along the
      // disc's edge at the rear of its top, so it shows through open spokes (GTI).
      if (f.caliper === undefined && rimRatio !== undefined)
        // Inside a smaller rim the caliper shrinks with it.
        fixed.box(
          [0.02, rim * 0.37, rim * 0.19],
          [xx - side * 0.038, rim * 0.57, 0],
          s.bodyStyle === 'coupe' ? red : chrome,
        );
      else if (f.caliper === undefined)
        fixed.box(
          [0.02, R * 0.26, R * 0.13],
          [xx - side * 0.038, R * 0.4, 0],
          s.bodyStyle === 'coupe' ? red : chrome,
        );
      else if (f.caliper !== 'none') {
        const caliperAngle = 0.6,
          caliperR = rim * 0.56;
        fixed.box(
          [0.03, R * 0.16, R * 0.38],
          [
            xx - side * 0.038,
            Math.cos(caliperAngle) * caliperR,
            -Math.sin(caliperAngle) * caliperR,
          ],
          { red, black, silver: chrome }[f.caliper],
        ).rotation.x = -caliperAngle;
      }
    }
    // Commercial rims (wheelStyle): 'steel' is a pressed disc dished in from the rim to a raised
    // bolt flange, with hand holes round it, lug nuts and a hub (a dually's hub-piloted wheels:
    // oval holes, eight or ten lugs and a hub standing proud); 'hubcap' a domed full cover with
    // vent slots and a centre cap. The outer rear disc of a dually pair is dished deep toward its
    // hub, as that wheel is mounted.
    function commercialRim(side, outerDual) {
      const xx = side * (tireW * 0.51),
        rim = R * rimK,
        styledCover = wheelStyle === 'cover',
        cover = wheelStyle === 'hubcap' || styledCover,
        piloted = !!f.dually,
        dish = outerDual ? 0.075 : 0.02;
      d.ring(rim, 0.013, [xx, 0, 0], wheelFinish === 'chrome' ? polished : chrome, 'x');
      // Disc profile as [radius, inset behind the tire face].
      const profile = cover
        ? [
            [rim * 0.99, 0.008],
            [rim * 0.82, -0.004],
            [rim * 0.45, -0.014],
            [R * 0.12, -0.018],
            [0, -0.018],
          ]
        : [
            [rim * 0.99, 0.01],
            [rim * 0.86, 0.03],
            [rim * 0.62, 0.02 + dish * 0.55],
            [R * 0.3, dish],
            [R * 0.05, dish],
          ];
      const insetAt = (r) => {
        let i = 1;
        while (i < profile.length - 1 && profile[i][0] > r) i++;
        const [r0, a0] = profile[i - 1],
          [r1, a1] = profile[i];
        return a0 + ((a1 - a0) * (r0 - r)) / (r0 - r1);
      };
      // wheelFinish on a commercial rim: 'dark' paints a steel disc graphite, or a hubcap cover
      // graphite inside a bright outer ring (kei and van covers); 'chrome' plates either.
      const discFinish =
          wheelFinish === 'dark' ? darkAlloy : wheelFinish === 'chrome' ? polished : chrome,
        discParts =
          cover && wheelFinish === 'dark'
            ? [
                [0, 2, chrome],
                [1, profile.length, discFinish],
              ]
            : [[0, profile.length, discFinish]];
      for (const [from, to, material] of discParts)
        d.add(
          new T.LatheGeometry(
            profile.slice(from, to).map(([r, inset]) => new T.Vector2(r, side * inset)),
            24,
          ).rotateZ(Math.PI / 2),
          material,
          [xx, 0, 0],
        );
      // wheelStyle 'cover' is a styled plastic cover over the steel wheel: N (spokes, default
      // 10) spoke-like openings from the hub ring to near the rim, swept by spokeTwist, instead
      // of a plain hubcap's vent slots (Corolla LE).
      if (styledCover) {
        const openings = f.spokes ?? 10,
          pitch = (Math.PI * 2) / openings,
          sweep = side * pitch * (f.spokeTwist ?? 0),
          at = (r, a) => [xx - side * (insetAt(r) - 0.004), Math.cos(a) * r, Math.sin(a) * r];
        for (let i = 0; i < openings; i++) {
          const a = (i + 0.5) * pitch,
            ring = [
              [rim * 0.36, 0.12, 0],
              [rim * 0.62, 0.22, 0.35],
              [rim * 0.88, 0.3, 1],
            ].map(([r, half, k]) => [
              at(r, a + sweep * k - pitch * half),
              at(r, a + sweep * k + pitch * half),
            ]);
          for (let k = 1; k < ring.length; k++)
            face(d, [ring[k - 1][0], ring[k][0], ring[k][1], ring[k - 1][1]], black, [side, 0, 0]);
        }
      }
      // Hand holes (or the cover's vent slots), dark ovals lying on the disc.
      const holes = styledCover ? 0 : cover ? 8 : piloted ? 5 : 6,
        rh = rim * (cover ? 0.62 : 0.74),
        [along, across] = cover
          ? [R * 0.07, R * 0.025]
          : piloted
            ? [R * 0.11, R * 0.055]
            : [R * 0.06, R * 0.06];
      for (let i = 0; i < holes; i++) {
        const a = ((i + 0.5) * Math.PI * 2) / holes;
        d.add(
          new T.CircleGeometry(1, 12)
            .scale(along, across, 1)
            .rotateY((side * Math.PI) / 2)
            .rotateX(a),
          black,
          [xx - side * (insetAt(rh) - 0.004), Math.cos(a) * rh, Math.sin(a) * rh],
        );
      }
      if (cover)
        d.add(
          new T.CylinderGeometry(R * 0.12, R * 0.13, 0.016, 12).rotateZ(Math.PI / 2),
          wheelFinish === 'chrome' ? polished : chrome,
          [xx + side * 0.024, 0, 0],
        );
      else {
        // Lug nuts on the flange round a hub: hub-piloted hubs stand out past the tire face.
        const lugs = piloted ? (R > 0.47 ? 10 : 8) : 5,
          bolt = R * (piloted ? 0.235 : 0.19),
          face = xx - side * (dish - 0.012),
          hub = piloted ? dish + (outerDual ? 0.005 : 0.04) : 0.016;
        for (let i = 0; i < lugs; i++) {
          const a = (i * Math.PI * 2) / lugs;
          d.add(new T.CylinderGeometry(0.014, 0.014, 0.026, 6).rotateZ(Math.PI / 2), black, [
            face,
            Math.cos(a) * bolt,
            Math.sin(a) * bolt,
          ]);
        }
        d.add(
          // Wider at the flange (the cylinder's top turns inboard), narrower at its cap.
          new T.CylinderGeometry(R * 0.17, R * (piloted ? 0.13 : 0.11), hub, 12).rotateZ(
            (side * Math.PI) / 2,
          ),
          chrome,
          [xx - side * (dish - hub / 2), 0, 0],
        );
      }
      if (rimRatio !== undefined)
        fixed.box(
          [0.025, rim * 0.37, rim * 0.19],
          [xx - side * (dish + 0.06), rim * 0.5, 0],
          black,
        );
      else fixed.box([0.025, R * 0.26, R * 0.13], [xx - side * (dish + 0.06), R * 0.35, 0], black);
    }
    // Tread blocks, merged with the tire material rather than individual draw calls: small
    // all-terrain blocks, or staggered mud-terrain lugs, each one bent prism from the crown over
    // the shoulder with only its visible faces.
    const lugs = f.lite || tread === 'road' ? 0 : tread === 'mt' ? 18 : 32;
    if (tread === 'mt' && lugs) {
      const vertices = [],
        h = 0.013,
        quad = (a, b, c, e) => vertices.push(...a, ...b, ...c, ...a, ...c, ...e);
      for (let i = 0; i < lugs; i++)
        for (const sign of [-1, 1]) {
          const a = ((i + (sign > 0 ? 0.5 : 0)) * Math.PI * 2) / lugs,
            spread = 0.027 / R;
          // Across the tire as [x, radius]: on the tire, and raised h along its outward normal.
          const base = [
              [0.06, R],
              [0.3, R],
              [0.5, R * 0.86],
            ],
            top = [
              [0.06, R + h],
              [0.31, R + h],
              [0.5 + h / tireW, R * 0.86],
            ];
          const at = ([x, r], da) => [sign * tireW * x, Math.cos(a + da) * r, Math.sin(a + da) * r];
          for (let k = 1; k < 3; k++) {
            quad(
              at(top[k - 1], -spread),
              at(top[k], -spread),
              at(top[k], spread),
              at(top[k - 1], spread),
            );
            for (const da of [-spread, spread])
              quad(at(base[k - 1], da), at(base[k], da), at(top[k], da), at(top[k - 1], da));
          }
          for (const k of [0, 2])
            quad(
              at(base[k], -spread),
              at(base[k], spread),
              at(top[k], spread),
              at(top[k], -spread),
            );
        }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
      geometry.computeVertexNormals();
      d.add(geometry, rubber);
    } else
      for (let i = 0; i < lugs; i++)
        for (const sign of [-1, 1]) {
          const a = (i * Math.PI * 2) / lugs;
          const block = d.box(
            [tireW * 0.32, 0.005, 0.035],
            [sign * tireW * 0.2, Math.cos(a) * (R + 0.001), Math.sin(a) * (R + 0.001)],
            rubber,
          );
          block.rotation.x = a;
        }
    d.finish();
    fixed.finish();
    return pivot;
  }
  for (const side of [-1, 1])
    for (const [axle, z] of [
      ['front', axleFront],
      ['rear', axleRear],
    ])
      wheel(`wheel-${axle}-${side > 0 ? 'left' : 'right'}`, (side * track) / 2, z);
  if (f.spare) {
    // Carried on the tailgate by a short bracket, not hovering behind it.
    const d = detailKit(root, 'rear-spare');
    const z = -L / 2 - R * 0.21 - 0.045,
      x = f.spareX ?? 0,
      y = f.spareY !== undefined ? H * f.spareY : belt * 0.85;
    // spareY (/H) and spareX (m, + toward the left) place its hub. spareCover: 'body', 'silver' or 'black' a full cover with a dark centre; 'ring' a black
    // cover over the tire only, leaving the alloy face with its openings.
    const cover = f.spareCover;
    if (['body', 'silver', 'black'].includes(cover)) {
      d.add(
        new T.CylinderGeometry(R * 1.01, R * 1.01, R * 0.44, 24).rotateX(Math.PI / 2),
        { body: paint, silver: chrome, black }[cover],
        [x, y, z],
      );
      d.add(
        new T.CircleGeometry(R * 0.36, 16).rotateY(Math.PI),
        cover === 'black' ? chrome : black,
        [x, y, z - R * 0.22 - 0.015],
      );
    } else
      d.add(
        new T.TorusGeometry(R * 0.79, R * (cover === 'ring' ? 0.23 : 0.21), 8, 24),
        cover === 'ring' ? black : rubber,
        [x, y, z],
      );
    // The alloy fills the tire's opening.
    d.add(new T.CylinderGeometry(R * 0.6, R * 0.6, 0.13, 20).rotateX(Math.PI / 2), chrome, [
      x,
      y,
      z,
    ]);
    if (cover === 'ring')
      for (let i = 0; i < 6; i++) {
        const a = ((i + 0.5) * Math.PI) / 3;
        d.add(
          new T.CircleGeometry(1, 10)
            .scale(R * 0.09, R * 0.13, 1)
            .rotateY(Math.PI)
            .rotateZ(-a),
          black,
          [x + Math.sin(a) * R * 0.33, y + Math.cos(a) * R * 0.33, z - 0.068],
        );
      }
    d.box([0.16, 0.16, -z - L / 2 + 0.02], [x, y, (z - L / 2) / 2], black);
    // It hangs from one bracket: the whole wheel follows the panel's setback at its hub.
    d.root.traverse((mesh) => {
      if (mesh.isMesh) mesh.userData.leanAt = [x, y];
    });
    d.finish();
  }
  // The eye and controls are authored together so the driver can actually see out.
  const eye = s.driverEye ?? [W * 0.23, H - 0.32, cowl - 0.66],
    dashY = f.fitCabin
      ? Math.max(eye[1] - 0.36, Math.min(eye[1] - 0.27, belt - 0.055))
      : eye[1] - 0.27,
    dashZ = eye[2] + 0.57;
  const seatY = eye[1] - 0.59;
  const cabinWidth =
    Math.min(...zs.filter((z) => z >= eye[2] - 0.7 && z <= cowl).map(widthAt)) * 1.8 - 0.035;
  const headroomAt = (x, z) => {
    if (f.openTop) return H + 0.3;
    if (z >= rr && z <= rf) return roofEdge(z) + roofCrown * (1 - (x / roofWAt(z)) ** 2);
    const front = z > rf;
    const base = front ? cowl : rb;
    const top = front ? rf : rr;
    const t = Math.max(0, Math.min(1, (z - base) / (top - base)));
    const halfWidth =
      (front ? sill : W * rearGlassWidth) * (1 - t) + (front ? roofW : roofWAt(rr)) * t;
    return (
      belt + ((front ? frontGlassY : rearY) - belt) * t + roofCrown * (1 - (x / halfWidth) ** 2) * t
    );
  };
  // Seat colours from the cabin profile (interiors.json): `seatInsert` the centre panels of the
  // cushion and backrest, `seatAccent` the side bolsters (black without it), `seatStitch` contrast
  // stitching down the panels' edges (a GTI's tartan centres, a Civic Sport's red stitching).
  const seatProfile = interiorProfile(s.id);
  const release = mat('upholstery-buckle', '#b74338', 0, 0.7);
  const seatInsert = seatProfile.seatInsert
    ? mat('upholstery-insert', seatProfile.seatInsert, 0, 0.92)
    : undefined;
  const seatAccent = seatProfile.seatAccent
    ? mat('upholstery-accent', seatProfile.seatAccent, 0, 0.9)
    : undefined;
  const seatStitch = seatProfile.seatStitch
    ? mat('upholstery-stitch', seatProfile.seatStitch, 0, 0.8)
    : undefined;
  // The seats' family (`seats`, `rearSeats`; road/cabin.mjs): a shared bench behind, or a pair.
  const seatStyle = seatsFor(seatProfile, s),
    rearStyle = rearSeatsFor(seatProfile, s);
  for (let row = 0; row < (f.rows ?? 2); row++) {
    const z = eye[2] - 0.14 - row * 0.77;
    if (z < rb + 0.17) continue;
    const bench = row > 0 && (rearStyle === 'bench' || (rearStyle === 'captain' && row > 1)),
      places = bench ? [0] : [-W * 0.23, W * 0.23];
    for (const x of places) {
      const seatRoot = new T.Group();
      seatRoot.name = bench ? `seat-${row}` : `seat-${row}-${x > 0 ? 'left' : 'right'}`;
      root.add(seatRoot);
      const upholstery = detailKit(seatRoot, 'upholstery');
      const reach = bench ? W * 0.23 + 0.2 : 0.215;
      const ceiling =
        Math.min(
          ...[-reach, reach].flatMap((dx) =>
            [-0.29, 0.225].map((dz) => headroomAt(x + dx, z + dz)),
          ),
        ) - 0.055;
      // Rear seats in a fastback have less headroom than the front row. Fit the complete seat,
      // including its headrest and belt, beneath the actual roof/rear-glass profile.
      seatRoot.position.y = seatY;
      seatRoot.scale.y = Math.min(1, Math.max(0.4, (ceiling - seatY) / 0.7));
      const cloth = {
        black,
        metal: chrome,
        buckle: release,
        seat,
        insert: seatInsert,
        accent: seatAccent,
        stitch: seatStitch,
      };
      if (bench)
        rearBench(upholstery, {
          half: Math.min(cabinWidth * 0.405, W * 0.23 + 0.26),
          y: 0,
          z,
          places: [-W * 0.23, 0, W * 0.23],
          ...cloth,
        });
      else {
        const style = row > 0 && rearStyle === 'captain' ? 'lounge' : seatStyle;
        carSeat(upholstery, style, { x, y: 0, z, side: Math.sign(x), ...cloth });
        if (rearStyle === 'captain' && row < 2)
          seatArm(upholstery, { x: x - Math.sign(x) * 0.29, y: 0, z, material: seat });
      }
      upholstery.finish();
      seatRoot.updateMatrixWorld(true);
      seatRoot.traverse((mesh) => {
        if (!mesh.isMesh) return;
        cabin.add(mesh.geometry.clone().applyMatrix4(mesh.matrixWorld), mesh.material);
        mesh.geometry.dispose();
      });
      root.remove(seatRoot);
    }
  }
  addRoadDashboard(
    root,
    s,
    {
      eye,
      width: cabinWidth,
      doorTop: belt - 0.025,
      dashY,
      dashZ,
      seatY,
      clearance,
      shallowDash: f.fitCabin && belt - 0.055 < eye[1] - 0.36,
      cabin,
      black,
      chrome,
      pixel,
      screen,
      red,
      upholstery: seat,
    },
    detailKit,
  );
  // The front door cards run up and out to the trim at the glass, with no slot between them.
  for (const side of [-1, 1]) {
    const cardX = cabinWidth * 0.425 - 0.0175,
      cardTop = Math.min(seatY + 0.43, belt - 0.025),
      ends = [eye[2] - 0.37, dashZ + 0.15],
      sills = [ends[0], ...panelCuts(zs).filter((z) => z > ends[0] && z < ends[1]), ends[1]];
    for (let i = 1; i < sills.length; i++) {
      const upper = (z) => {
        const y = beltLine(z) - 0.03,
          x = Math.min(widthAt(z) * 0.91 - 0.025, sideX(z, y) - 0.02, glassX(z) - 0.005);
        return [side * (x - 0.002), Math.max(y, cardTop), z];
      };
      face(
        cabin,
        [
          [side * cardX, cardTop, sills[i - 1]],
          [side * cardX, cardTop, sills[i]],
          upper(sills[i]),
          upper(sills[i - 1]),
        ],
        black,
        [-side, 1, 0],
      );
    }
  }
  // Match the bowed windshield base and the fascia with one continuous, tapered cowl.
  // A rotated rectangular box left open strips at its edges and around the lower A-pillars.
  const nearZ = dashZ - (f.fitCabin && belt - 0.055 < eye[1] - 0.36 ? 0.075 : 0);
  const nearY = dashY + 0.064;
  const cowlY = (lines.belt ? beltLine(cowl) : belt) + 0.004;
  const cowlPoint = (u) => [u * sill, cowlY, cowl + 0.008];
  for (let i = 1; i < across.length; i++) {
    const a = across[i - 1],
      b = across[i];
    face(
      cabin,
      [
        [a * cabinWidth * 0.425, nearY, nearZ],
        [b * cabinWidth * 0.425, nearY, nearZ],
        cowlPoint(b),
        cowlPoint(a),
      ],
      black,
      [0, 1, 0],
    );
  }
  for (const side of [-1, 1]) {
    face(
      cabin,
      [
        [side * cabinWidth * 0.425, nearY, nearZ],
        cowlPoint(side),
        [side * (sill - 0.01 * W), clearance + 0.035, cowl],
        [side * cabinWidth * 0.425, clearance + 0.035, nearZ],
      ],
      black,
      [-side, 0, 0],
    );
  }
  const dressing = {
    T,
    s,
    f,
    L,
    W,
    H,
    R,
    lines,
    root,
    kits: { shell, details, windows, cabin, front, rear },
    materials: {
      paint,
      roofPaint,
      black,
      rubber,
      chrome,
      polished,
      light,
      reversing,
      red,
      amber,
      glass,
      greyTrim,
      darkAlloy,
    },
    mat,
    lacquer,
    face,
    path,
    quadMesh,
    skinPatch,
    skinAt,
    arcAt,
    onSkin,
    fasciaFace,
    fasciaLine,
    infill,
    skin,
    sideX,
    topX,
    widthAt,
    endWidth,
    endOffset,
    beltAt,
    beltLine,
    deckBase,
    deckLift,
    glassOn,
    roofPoint,
    roofEdge,
    roofWAt,
    glassX,
    screenPoint,
    screens,
    cowl,
    rf,
    rr,
    rb,
    bz,
    rearShut,
    coupeShut,
    axleFront,
    axleRear,
    arch,
    archRise,
    clearance,
    belt,
    lampX,
    lampY,
    zf,
    // Arc length from the centre line to the plan corner at height y.
    cornerAt: (end, y) => endOutline(end, y).corner,
    // Heights where a drawn nose or tail turns, so what is laid on it can turn there too.
    endRows: (end) => (end > 0 ? lines.noseRows : lines.tailRows) ?? [],
  };
  if (car) {
    const fit = fittings(dressing);
    // A painted square filler flap: its shut line, rounded at the corners, on the skin.
    if ((f.fuelDoor ?? 'rect') === 'rect' && ['body', undefined].includes(f.fuelDoorFinish)) {
      const z = f.fuelDoorZ !== undefined ? L * f.fuelDoorZ : axleRear - 0.3,
        y = beltAt(z) - (f.fuelDoorDrop ?? 0.22),
        corner = 0.025,
        loop = [];
      for (const [sz, sy, turn] of [
        [1, 1, 0],
        [-1, 1, 1],
        [-1, -1, 2],
        [1, -1, 3],
      ])
        for (const k of [0, 0.5, 1]) {
          const a = ((turn + k) * Math.PI) / 2;
          loop.push([
            (z + sz * (0.08 - corner) + Math.cos(a) * corner) / L,
            (y + sy * (0.065 - corner) + Math.sin(a) * corner) / H,
          ]);
        }
      fit.sideLine(f.fuelDoorSide === 'right' ? -1 : 1, [...loop, loop[0]], 0.005, black, 0.002);
    }
    car.dress?.({ ...dressing, ...fit, ellipse });
  }
  // Each wheel well has an inner wall down to the sill; an open arch otherwise exposes the
  // far-side sky over and beside the tire.
  for (const axle of [axleFront, axleRear])
    for (const side of [-1, 1]) {
      const x = side * (track / 2 - tireW / 2 - 0.015);
      const rim = Array.from({ length: 25 }, (_, i) => {
        const z = axle - arch + (i * arch) / 12;
        return [x, R + archRise(z - axle), z];
      });
      face(cabin, [...rim, [x, R, axle + arch], [x, R, axle - arch]], black, [-side, 0, 0]);
      const foot = Math.min(R, clearance + 0.015);
      face(
        cabin,
        [
          [x, R, axle + arch],
          [x, foot, axle + arch],
          [x, foot, axle - arch],
          [x, R, axle - arch],
        ],
        black,
        [-side, 0, 0],
      );
    }
  // Interior mirror mounted inside the top of the windscreen.
  cabin.box([0.2, 0.06, 0.025], [0, frontGlassY - 0.11, rf + 0.12], black);
  cabin.box([0.18, 0.043, 0.005], [0, frontGlassY - 0.11, rf + 0.105], chrome);
  for (const d of [shell, details, windows, cabin, front, rear]) d.finish();
  angleCabinStack(root);
  addCabinLiner(root, {
    paints: [paint, roofPaint],
    // A black roof is drawn in the shell's black trim: line it too, or the cabin ceiling is black.
    meshes: f.blackRoof ? ['body-shell-rubber-and-trim'] : [],
    color: interiorProfile(s.id).headliner ?? '#b3b0a8',
    // A drawn hood or lid starts at the glass foot and may stand above the belt: line nothing
    // beyond it.
    zFront: lines.hood ? cowl : cowl + 0.05,
    zRear: lines.deck ? rb : rb - 0.05,
    beltAt,
    halfWidth: W * 0.5,
    panels: pillarTrim,
  });
  // Engine bay under the opening hood (road-articulation.mjs): a dark tray that follows the
  // hood's fall and stays inset from the plan outline, section and nose, built before the end
  // lean so it leans with the nose and never shows through a rounded or low front.
  if (s.articulate !== false) {
    const bayFront = (hw, y) => L / 2 - endOffset(hw, 1, y) - 0.05;
    // A hood that dips between raised wings (hoodSculpt below the fender rise) lowers the
    // tray with its centre, or the tray's top shows through as a black patch.
    const top = (z) =>
        beltAt(z) +
        Math.min(
          0,
          ...(lines.hoodSections
            ? lines.hoodSections(z).map(([, lift]) => lift)
            : [(f.hoodSculpt ?? 0.045) - fenderRise(z) + cowlLift(z)]),
        ) -
        0.035,
      bottom = (z) => Math.max(clearance + 0.06, top(z) - 0.12),
      half = (z) => Math.max(0.05, Math.min(W * 0.325, widthAt(z) * sectionAt(z, top(z)) - 0.05));
    const z0 = cowl + 0.08;
    let z1 = L / 2 - 0.1;
    for (let k = 0; k < 4; k++)
      z1 = Math.min(z1, bayFront(half(z1), bottom(z1)), bayFront(half(z1), top(z1)));
    if (z1 > z0 + 0.1) {
      const cuts = Array.from({ length: 7 }, (_, i) => z0 + ((z1 - z0) * i) / 6);
      const ring = (z) => [
        [-half(z), bottom(z), z],
        [half(z), bottom(z), z],
        [half(z), top(z), z],
        [-half(z), top(z), z],
      ];
      const vertices = [];
      const quad = (a, b, c, d) => vertices.push(...a, ...b, ...c, ...a, ...c, ...d);
      for (let i = 1; i < cuts.length; i++) {
        const a = ring(cuts[i - 1]),
          b = ring(cuts[i]);
        for (let k = 0; k < 4; k++) quad(a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k]);
      }
      for (const [z, flip] of [
        [z0, true],
        [z1, false],
      ]) {
        const r = ring(z);
        if (flip) quad(r[3], r[2], r[1], r[0]);
        else quad(...r);
      }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
      geometry.computeVertexNormals();
      const bay = new T.Mesh(geometry, black);
      bay.name = 'engine-bay';
      root.add(bay);
    }
  }
  root.userData.molenPlates = leanEnds(root, {
    L,
    clearance,
    plates: plateMounts,
    ends: [
      {
        sign: 1,
        start: axleFront + arch + 0.02,
        bumper: clearance + (H * f.nose - clearance) * (f.bumperLine ?? (boxy ? 0.3 : 0.5)),
        top: H * f.nose,
        lean: f.noseSlope ?? (boxy ? 0.06 : sedanLike ? 0.2 : style === 'van' ? 0.13 : 0.15),
        chin: f.chin ?? (boxy ? 0.05 : 0.1),
        rake: f.noseRake ?? 0,
        profile: lines.nose,
      },
      {
        sign: -1,
        start: axleRear - arch - 0.02,
        bumper: clearance + (deckEnd - clearance) * (f.rearBumperLine ?? (boxy ? 0.3 : 0.5)),
        top: deckEnd,
        lean: f.tailSlope ?? (boxy ? 0.02 : sedanLike ? 0.12 : 0.07),
        chin: f.tailTuck ?? (boxy ? 0.06 : sedanLike ? 0.1 : 0.08),
        lip: tailLip,
        profile: lines.tail,
      },
    ],
  });
  return s.articulate === false
    ? root
    : articulateRoadVehicle(root, s, {
        cowl,
        bz,
        rearShut,
        coupeShut,
        clearance,
        belt,
        roofY,
        rb,
        rr,
        paint,
        black,
        // The drawn tail's setback at height y, as leanEnds eases it in toward the axle.
        tailSet: lines.tail
          ? (y, z = -L / 2) => {
              const start = axleRear - arch - 0.02;
              return (
                lines.tail(y) *
                Math.pow(Math.max(0, Math.min(1, (start - z) / (start + L / 2))), 1.5)
              );
            }
          : undefined,
        tailRows: lines.tailRows,
      });
}

/**
 * Lean the body ends in side view. The bumper line stays the longest point; above it the
 * fascia leans back to the hood or deck edge, below it the valance tucks under. Every finished
 * surface but the wheels moves with it, so lamps, grille and plate stay on the fascia. Points
 * are only drawn toward the axles, never past each other, so no face folds.
 *
 * Returns the plate holder mounts (`plates`: { end, at, size } before the lean) as they stand
 * after it: centred on the holder's leaned face, `pitch` its normal's angle up from level.
 */
function leanEnds(root, { L, clearance, ends, plates = [] }) {
  const setback = (end, y) =>
    lean(end, y) +
    // A rake (m; noseRake) leans the whole face forward at the top, a shark nose: the setback
    // grows evenly from nothing at the top edge to the rake at the sill, under the lean and chin.
    (end.rake ? end.rake * Math.max(0, Math.min(1, (end.top - y) / (end.top - clearance))) : 0);
  const lean = (end, y) => {
    if (end.profile) return end.profile(y);
    // A rolled lip (quarter circle of radius end.lip) turns the top of the fascia into the deck.
    const lip = end.lip ?? 0,
      roll = Math.min(y, end.top) - (end.top - lip);
    if (y >= end.bumper)
      return (
        end.lean * Math.pow(Math.min(1, (y - end.bumper) / (end.top - end.bumper)), 1.5) +
        (lip > 0 && roll > 0 ? lip - Math.sqrt(Math.max(0, lip * lip - roll * roll)) : 0)
      );
    return end.chin * Math.pow(Math.min(1, (end.bumper - y) / (end.bumper - clearance)), 1.4);
  };
  const warp = (x, y, z) => {
    for (const end of ends) {
      const span = L / 2 - end.sign * end.start,
        u = (end.sign * z - end.sign * end.start) / span;
      if (span <= 0 || u <= 0) continue;
      // Fittings standing proud of the tip (plates, lamps) move with the tip, not further.
      return [
        x,
        y,
        z - end.sign * Math.min(setback(end, y), span * 0.6) * Math.pow(Math.min(1, u), 1.5),
      ];
    }
    return [x, y, z];
  };
  const p = new T.Vector3(),
    n = new T.Vector3(),
    jacobian = new T.Matrix3(),
    columns = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
  const h = 1e-4;
  root.updateMatrixWorld(true);
  const toRoot = root.matrixWorld.clone().invert();
  root.traverse((mesh) => {
    if (!mesh.isMesh) return;
    for (let o = mesh; o && o !== root; o = o.parent) if (o.name.startsWith('wheel-')) return;
    const matrix = toRoot.clone().multiply(mesh.matrixWorld),
      inverse = matrix.clone().invert(),
      normalMatrix = new T.Matrix3().getNormalMatrix(matrix),
      backMatrix = new T.Matrix3().getNormalMatrix(inverse),
      geometry = mesh.geometry,
      position = geometry.getAttribute('position'),
      normal = geometry.getAttribute('normal');
    const moved = [],
      rigid = rigidRuns.get(mesh) ?? [];
    // Under a drawn profile (a bumper shelf, a lid's edge) a facet's corners turn by different
    // amounts, so note which triangles were flat before the warp rather than after it.
    const profiled = ends.some((end) => end.profile),
      flat = [];
    if (normal && !geometry.index && profiled)
      for (let i = 0; i + 2 < position.count; i += 3)
        flat.push(
          [1, 2].every((k) =>
            [normal.getX, normal.getY, normal.getZ].every(
              (get) => Math.abs(get.call(normal, i) - get.call(normal, i + k)) < 1e-4,
            ),
          ),
        );
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(matrix);
      const q = warp(p.x, p.y, p.z);
      // A round pipe or a spare wheel moves as one piece, by the setback at its own centre.
      const run = rigid.find(({ start, count }) => i >= start && i < start + count);
      if (run) {
        moved.push([p.x, p.y, warp(run.at[0], run.at[1], p.z)[2]]);
        continue;
      }
      moved.push(q);
      if (normal) {
        // Normals transform by the inverse transpose of the warp's Jacobian.
        for (let k = 0; k < 3; k++) {
          const a = [p.x, p.y, p.z],
            b = [p.x, p.y, p.z];
          a[k] += h;
          b[k] -= h;
          const fa = warp(...a),
            fb = warp(...b);
          columns[k].set(
            (fa[0] - fb[0]) / (2 * h),
            (fa[1] - fb[1]) / (2 * h),
            (fa[2] - fb[2]) / (2 * h),
          );
        }
        jacobian.set(
          columns[0].x,
          columns[1].x,
          columns[2].x,
          columns[0].y,
          columns[1].y,
          columns[2].y,
          columns[0].z,
          columns[1].z,
          columns[2].z,
        );
        jacobian.invert().transpose();
        n.fromBufferAttribute(normal, i).applyMatrix3(normalMatrix).applyMatrix3(jacobian);
        n.applyMatrix3(backMatrix).normalize();
        normal.setXYZ(i, n.x, n.y, n.z);
      }
    }
    for (const [i, q] of moved.entries()) {
      p.set(...q).applyMatrix4(inverse);
      position.setXYZ(i, p.x, p.y, p.z);
    }
    // Faceted triangles keep one face normal after the warp.
    if (normal && !geometry.index) {
      const a = new T.Vector3(),
        b = new T.Vector3(),
        c = new T.Vector3(),
        face = new T.Vector3(),
        na = new T.Vector3(),
        nb = new T.Vector3(),
        nc = new T.Vector3();
      for (let i = 0; i + 2 < position.count; i += 3) {
        na.fromBufferAttribute(normal, i);
        nb.fromBufferAttribute(normal, i + 1);
        nc.fromBufferAttribute(normal, i + 2);
        if (
          profiled
            ? !flat[i / 3]
            : na.distanceToSquared(nb) > 1e-6 || na.distanceToSquared(nc) > 1e-6
        )
          continue;
        a.fromBufferAttribute(position, i);
        b.fromBufferAttribute(position, i + 1);
        c.fromBufferAttribute(position, i + 2);
        face.subVectors(c, b).cross(a.sub(b)).normalize();
        if (face.lengthSq() < 0.5) continue;
        if (face.dot(na) < 0) face.negate();
        for (let k = 0; k < 3; k++) normal.setXYZ(i + k, face.x, face.y, face.z);
      }
    }
    position.needsUpdate = true;
    if (normal) normal.needsUpdate = true;
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
  });
  // A holder's centre line, warped: the mount leans with its chord, and stands where no point of
  // the line is ahead of it, so a flat plate laid on it never cuts into the leaned holder.
  return plates.map(({ end, at, size }) => {
    const [x, y, z] = at,
      half = size[1] / 2,
      line = [-1, -0.5, 0, 0.5, 1].map((k) => warp(x, y + k * half, z)),
      bottom = line[0],
      top = line[4],
      pitch = Math.atan2(-end * (top[2] - bottom[2]), top[1] - bottom[1]),
      ny = Math.sin(pitch),
      nz = end * Math.cos(pitch),
      centre = line[2];
    let ahead = 0;
    for (const q of line)
      ahead = Math.max(ahead, (q[1] - centre[1]) * ny + (q[2] - centre[2]) * nz);
    return {
      end: end > 0 ? 'front' : 'rear',
      at: [centre[0], centre[1] + ny * ahead, centre[2] + nz * ahead],
      pitch,
      size,
      material: 'rubber-and-trim',
    };
  });
}
