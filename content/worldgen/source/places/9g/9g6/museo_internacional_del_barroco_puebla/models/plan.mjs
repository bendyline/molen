/**
 * Plan of the museum: the mapped outline (OpenStreetMap way 524277395) and the concrete walls that
 * stand on it. Vertices are named by their index in `outline`; the walls follow its order, so the
 * open air is on the left of each path.
 */
export const outline = [[-93.5383,18.314],[-87.326,-0.2153],[-92.4466,-1.4762],[-82.9128,-25.9103],[-91.5855,-29.4931],[-85.7114,-41.0874],[-85.7658,-41.1154],[-81.083,-50.4673],[-89.6172,-54.2962],[-78.2228,-78.0076],[-62.9688,-69.4272],[-60.8622,-73.7481],[-42.9941,-66.9361],[-38.5502,-72.5333],[-32.3686,-69.704],[-32.3359,-69.8933],[-26.7867,-67.5358],[-19.7595,-74.2709],[-14.5159,-70.3498],[-3.5675,-66.7823],[-0.8765,-72.7179],[21.1895,-66.4594],[19.5134,-50.2367],[26.1409,-48.7759],[21.2818,-6.1662],[27.6632,-4.8438],[27.3711,34.8289],[6.0124,34.7982],[4.567,38.5194],[-21.3433,38.5194],[-21.9891,41.3949],[-40.0571,41.2719],[-40.7029,44.1474],[-71.011,41.0259],[-65.9059,14.1007],[-31.8765,18.6677],[-25.4028,18.0987],[-23.6806,-1.6607],[-28.4628,-4.6746],[-26.633,-24.0496],[-46.4539,-29.693],[-48.2684,-23.5883],[-63.384,-27.2327],[-62.6459,-21.6354],[-64.6757,-16.2996],[-62.7843,-5.8433],[-65.014,0.9995],[-71.0571,23.8344]];

/**
 * One entry a wall. `path` lists outline vertices, `h` the height of the top at the start, along the
 * middle and at the end. An end is
 * - `plain`: cut straight, `gap` meters short of the vertex;
 * - `round`: curls round the corner toward vertex `to` and stops `slot` meters short of it, or
 *   after `curl` meters;
 * - `tip`: the top runs `top` meters past the vertex and the foot stands `foot` meters short of it;
 *   `lean` moves the top out of the wall's plane (toward the open air when positive).
 * `rise` is the length over which the top climbs to the end.
 * `flare` is how far the foot stands back at a rounded end (1 m unless given; less at sharp corners).
 * Heights of the walls from vertex 9 to 22 and from 36 to 42 come from photographs
 * (reference-rights/open-review.md), the others are estimates between them.
 */
export const walls = [
  { path: [0, 1], h: [15.4, 14.6, 15.6], start: { plain: true, gap: 3.6 }, end: { plain: true } },
  { path: [2, 3], h: [14.8, 14.6, 16.2], start: { round: true, to: 1 }, end: { plain: true } },
  { path: [4, 5, 7], h: [15.6, 14.8, 15.4], start: { round: true, to: 3 }, end: { plain: true } },
  { path: [8, 9], h: [14.2, 13.2, 12.4], start: { round: true, to: 7 }, end: { plain: true, gap: 3.6 } },
  { path: [9, 10], h: [11.6, 11.8, 12.3], start: { round: true, to: 8, curl: 2.7 }, end: { plain: true } },
  { path: [11, 12], h: [15.5, 15.3, 15.9], start: { round: true, to: 10 }, end: { plain: true } },
  {
    path: [13, 16],
    h: [15.6, 15.2, 18.2],
    start: { round: true, to: 12 },
    end: { tip: true, top: 3.6, foot: 0, rise: 8 },
  },
  {
    path: [17, 18, 19],
    h: [19.5, 15.1, 15.5],
    start: { tip: true, top: 0.9, foot: 2.9, rise: 11, open: 6.4 },
    end: { plain: true },
  },
  { path: [20, 21], h: [15.6, 16.3, 16.9], start: { round: true, to: 19 }, end: { plain: true } },
  { path: [21, 22], h: [16.6, 15.6, 16.2], start: { plain: true, gap: 1.1 }, end: { plain: true } },
  { path: [23, 24], h: [15.2, 14.6, 16.4], start: { round: true, to: 22 }, end: { plain: true } },
  {
    path: [25, 26],
    h: [15.8, 14.9, 16.8],
    start: { round: true, to: 24 },
    end: { round: true, to: 27, curl: 2.7 },
  },
  { path: [26, 27], h: [16, 14.2, 14.8], start: { plain: true, gap: 3.6 }, end: { plain: true } },
  { path: [28, 29], h: [14.8, 14.4, 16], start: { round: true, to: 27 }, end: { plain: true } },
  { path: [30, 31], h: [15.4, 14.8, 16.2], start: { round: true, to: 29 }, end: { plain: true } },
  {
    path: [32, 33],
    h: [15.6, 15, 16.6],
    start: { round: true, to: 31 },
    end: { round: true, to: 34, curl: 2.7 },
  },
  {
    path: [33, 34],
    h: [16, 14.8, 15.2],
    flare: 0.4,
    start: { plain: true, gap: 3.6 },
    end: { round: true, to: 35, curl: 2.7 },
  },
  { path: [34, 35], h: [15, 14.4, 15.2], start: { plain: true, gap: 3.6 }, end: { plain: true } },
  {
    path: [36, 37],
    h: [14.6, 14.8, 15.6],
    start: { plain: true },
    end: { tip: true, top: 4.4, foot: 0, rise: 9 },
  },
  {
    path: [38, 39],
    h: [15.9, 15.7, 15.8],
    start: { tip: true, top: 0, foot: 3.4, footLean: 4.5, rise: 11 },
    end: { plain: true, gap: 1.6 },
  },
  { path: [39, 40], h: [16.4, 16.8, 17.2], start: { plain: true, gap: 1.6 }, end: { plain: true } },
  {
    path: [41, 42],
    h: [16.9, 17.6, 17.2],
    start: { tip: true, top: 2.4, foot: 0, rise: 9 },
    end: { plain: true },
  },
  {
    path: [42, 43, 44, 45, 46, 47],
    h: [15.6, 14.6, 15.8],
    flare: 0.4,
    start: { plain: true, gap: 0.8 },
    end: { round: true, to: 0, curl: 2.7 },
  },
  {
    path: [47, 0],
    h: [15.6, 14.4, 15.4],
    start: { plain: true, gap: 3.6 },
    end: { round: true, to: 1, curl: 2.7 },
  },
];
export const roofBlocks = [{"height":12.9,"parts":[[[[-81,-59],[-64,-59],[-64,-18.0758],[-64.6757,-16.2996],[-64,-12.5641],[-64,-2.1124],[-65.014,0.9995],[-68.1899,13],[-81,13]]]]},{"height":13.2,"parts":[[[[-70,35.6937],[-68.3516,27],[-43,27],[-43,38],[-70,38]]]]},{"height":13.1,"parts":[[[[-12,-58],[17,-58],[17,18],[-12,18]]]]},{"height":13.2,"parts":[[[[-59,-59],[-20,-59],[-20,-36],[-59,-36]]]]}];
/** Lowest point of the walls; the ground falls about 2.7 m from the entrance to the south side. */
export const foundation = -3.4;
/** Height of the flat roof behind the walls. */
export const deck = 8.92;
/** The entrance hall's front, set back between the two horned walls. */
export const hall = { west: [-28.2, -64], east: [-14.4, -64.6], ceiling: 5.25, panel: 9.5 };
/** Canopy over the way to the doors: left and right rim from the plaza to the building. */
export const canopy = {
  left: [[-19, -96.9], [-21.6, -93.6], [-23.8, -90], [-25.4, -86], [-26.2, -81.5], [-26, -77], [-24.9, -73], [-23.4, -70]],
  right: [[-24.6, -98], [-26.4, -94], [-27.9, -89.8], [-29.2, -85.6], [-30.2, -81.4], [-31, -77.4], [-31.5, -73.6], [-31.6, -70.6]],
  bottom: 2.65,
  top: 2.95,
};
