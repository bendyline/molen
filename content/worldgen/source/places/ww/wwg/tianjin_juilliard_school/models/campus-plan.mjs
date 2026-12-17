/** Pavilions and circulation on OpenStreetMap outlines with stated generic rules. Units are metres. */
// - roofs: OSM ways 1084060218 to 1084060221; the base is the outline scaled 0.92 about its centroid.
// - links: straight bridges on the centroid lines of pavilion pairs NW-SW, NE-SE, SW-SE and NW-NE,
//   clipped to the mapped outlines, and a fifth joining the midpoints of the N and S pairs.
// - lower lobby: the quadrilateral joining the four pavilion centroids; one skylight at half its size.
// - reflecting pools: none, as no open source maps them.
export const campus = {
  roofs: [
    {
      name: 'Southwest concert hall',
      heights: [25.9, 25.9, 24.2, 25.2, 25.2, 25.9, 28.6],
      windows: [
        [1, 0.2, 0.82, 0.4, 0.61],
        [6, 0.11, 0.89, 0.27, 0.56],
      ],
      roof: [
        [39.67, 35.112],
        [33.528, 37.149],
        [10.358, 26.258],
        [14.309, 3.628],
        [23.691, -3.604],
        [38.773, -8.689],
        [52.207, 30.961],
      ],
      base: [
        [38.96, 33.582],
        [33.309, 35.456],
        [11.993, 25.437],
        [15.628, 4.617],
        [24.26, -2.037],
        [38.135, -6.715],
        [50.494, 29.763],
      ],
    },
    {
      name: 'Northwest recital hall',
      heights: [24.2, 21.8, 21.8, 22.1, 22.1, 22.1, 25.1],
      windows: [
        [4, 0.15, 0.91, 0.47, 0.7],
        [3, 0.07, 0.93, 0.28, 0.52],
      ],
      roof: [
        [-52.233, 3.322],
        [-35.181, -1.831],
        [-30.493, 0.018],
        [-28.834, 21.813],
        [-35.459, 32.935],
        [-43.059, 33.164],
        [-57.001, 21.009],
      ],
      base: [
        [-51.379, 4.301],
        [-35.692, -0.439],
        [-31.378, 1.262],
        [-29.852, 21.313],
        [-35.948, 31.546],
        [-42.939, 31.756],
        [-55.766, 20.573],
      ],
    },
    {
      name: 'Northeast academic pavilion',
      heights: [28.9, 25.1, 22.4, 31.6],
      windows: [
        [3, 0.08, 0.92, 0.2, 0.61],
        [0, 0.12, 0.96, 0.07, 0.79, 0.3, 0.13],
        [2, 0.08, 0.91, 0.24, 0.56],
      ],
      roof: [
        [-64.161, -40.684],
        [-37.282, -49.767],
        [-33.648, -17.101],
        [-61.83, -7.32],
      ],
      base: [
        [-62.967, -39.715],
        [-38.238, -48.072],
        [-34.895, -18.019],
        [-60.823, -9.021],
      ],
    },
    {
      name: 'Southeast black box',
      heights: [23.2, 23.2, 22.6, 21.5, 22.4, 22.4],
      windows: [
        [2, 0.1, 0.92, 0.31, 0.54],
        [3, 0.09, 0.93, 0.39, 0.58],
      ],
      roof: [
        [-4.028, -33.883],
        [7.609, -43.174],
        [24.318, -48.974],
        [33.665, -24.096],
        [11.731, -16.148],
        [3.1, -16.884],
      ],
      base: [
        [-2.516, -33.675],
        [8.19, -42.222],
        [23.562, -47.559],
        [32.161, -24.671],
        [11.982, -17.359],
        [4.041, -18.035],
      ],
    },
  ],
  links: [
    {
      name: 'river bridge',
      width: 12.8,
      bottom: 7.5,
      height: 9.1,
      stations: [[-29.304, 15.637], [12.17, 15.88]],
    },
    {
      name: 'station bridge',
      width: 12.7,
      bottom: 7.6,
      height: 9.6,
      stations: [[-34.991, -29.179], [-2.626, -30.54]],
    },
    {
      name: 'south diagonal bridge',
      width: 8,
      bottom: 8,
      height: 8.6,
      stations: [[24.142, -3.756], [19.07, -18.808]],
    },
    {
      name: 'north diagonal bridge',
      width: 7.8,
      bottom: 7.9,
      height: 8.5,
      stations: [[-44.117, 0.869], [-46.467, -12.652]],
    },
    {
      name: 'internal academic bridge',
      width: 8.4,
      bottom: 7.9,
      height: 8.8,
      stations: [[-45.399, -6.507], [22.832, -7.643]],
    },
  ],
  lowerLobby: [[
    [30.795, 15.988],
    [-41.563, 15.566],
    [-49.235, -28.58],
    [14.868, -31.275],
  ]],
  roofGlazing: [[
    [9.756, 4.456],
    [-26.423, 4.245],
    [-30.259, -17.828],
    [1.792, -19.175],
  ]],
  poolEdges: [],
};
