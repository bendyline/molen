/** Local building controls from the native mapped outline, mapped parts and steps, and generic rules. */
export const deckSections = [
  // Longitudinal station, left and right edge, and the roof heights at those edges. The edges are the
  // intersections of each station with the mapped venue outline (OSM way 547024399).
  [-159, -8.6, 8.5, 0.15, 0.15],
  [-124, -16.7, 7.4, 0.18, 0.18],
  [-97.5, -22.9, 6.5, 0.22, 0.22],
  [-71.7, -27.4, 6.6, 3.7, 1.0],
  [-42, -32, 13.2, 5.1, 2.5],
  [-13, -36.6, 19.4, 7.1, 4.4],
  [16.7, -40.2, 25.8, 13.4, 8.3],
  [34.3, -42.3, 29.5, 17.8, 11.9],
  [65, -45.1, 36.1, 18.1, 14.4],
  [94.5, -47.2, 42.4, 18.1, 14.8],
  [103.5, -47.8, 44.3, 18.0, 14.4],
  [105.5, -48, 44.8, 17.7, 14.1],
  [111.8, -48.3, 46.1, 15.23, 12.81],
  [116.7, -48.4, 47.1, 13.3, 11.8],
  [143.6, -48.7, 52.9, 3.0, 6.8],
];

// West stair: between the two mapped step lines (OSM ways 547024395 and 1253172423), from their
// lower ends to their upper ends. East stair (not mapped): a generic mirror of it about the deck
// centreline (x 0.7). Upper heights are the deck heights at the stair top.
export const entranceStairs = [
  { left: -37.1, right: -20.2, lowerZ: 154.2, upperZ: 111.8, lower: 0.14, upper: 15.23 },
  { left: 21.6, right: 38.5, lowerZ: 154.2, upperZ: 111.8, lower: 0.14, upper: 12.81 },
];

export const auditoriumShell = {
  // Centroid of the mapped auditorium part (OSM way 547024392).
  center: [-9.8, -32.5],
  width: 45,
  length: 70,
  base: 5.0,
  height: 27.5,
  rotation: 0.143,
};
