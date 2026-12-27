// Model axes +X east, +Z south. Footprints use PMTiles; see pmtiles-context.json.
const entranceShaft = [-7.2683, 8.0672];
// The exit cutaway places the shaft in the right-hand room off the street passage.
const exitShaft = [154.0341, 484.0256];

export const site = {
  anchor: [2.3323984359767334, 48.833829420885976],
  modelDatum: 66.29842,
  coordinateSpace: 'east-south-metres',
  entrance: {
    point: [0, 0],
    heading: -2.08128560281,
    width: 16.8945,
    depth: 12.2377,
    floor: 0.205,
    stair: entranceShaft,
    steps: 131,
    landingPad: [8.76, 0.6, 13.74, 5.26],
  },
  exit: {
    point: [152.6081, 480.2365],
    heading: -1.3296982633,
    width: 12.3471,
    depth: 8.96,
    floor: -2.2434,
    stair: exitShaft,
    steps: 112,
    landingPad: [2.02, -2.8, 5.89, 2.12],
    landingDoor: [-1.17, 0.21],
    landingRotation: Math.PI / 2,
  },
  routeDepth: -20,

  // Approximate public itinerary. The 1857 IGC plan gives 650 m for the historic
  // ossuary network. These original bends suggest its scale, with a longer
  // approach and a return to Avenue René-Coty to total about 1.5 km.
  routeCenterlineMeters: 1500.076,
  route: [
    { point: entranceShaft, kind: 'entry-stair' },
    { point: [-7.27, 55], kind: 'quarry' },
    { point: [32, 70], kind: 'quarry' },
    { point: [48, 125], kind: 'quarry' },
    { point: [-34, 155], kind: 'quarry' },
    { point: [-57, 225], kind: 'quarry' },
    { point: [36, 240], kind: 'quarry' },
    { point: [43, 282], kind: 'quarry' },
    { point: [5, 298], kind: 'quarry' },
    { point: [-42, 292], kind: 'quarry' },
    { point: [-55, 327], kind: 'ossuary' },
    { point: [80, 332], kind: 'ossuary' },
    { point: [106, 350], kind: 'ossuary' },
    { point: [48, 360], kind: 'ossuary' },
    { point: [-30, 352], kind: 'ossuary' },
    { point: [-62, 371], kind: 'ossuary' },
    { point: [-65, 409], kind: 'passion' },
    { point: [-40, 410.315789], kind: 'passion' },
    { point: [-11, 411.842105], kind: 'passion' },
    { point: [11, 413], kind: 'passion' },
    { point: [29, 392], kind: 'ossuary' },
    { point: [63, 393], kind: 'ossuary' },
    { point: [83, 415], kind: 'ossuary' },
    { point: [56, 442], kind: 'ossuary' },
    { point: [-23, 442], kind: 'ossuary' },
    { point: [-44, 460], kind: 'quarry' },
    { point: [-11, 473], kind: 'quarry' },
    { point: [54, 469], kind: 'quarry' },
    { point: [97, 460], kind: 'quarry' },
    { point: [123, 442], kind: 'quarry' },
    { point: [140, 441], kind: 'quarry' },
    { point: exitShaft, kind: 'exit-stair' },
  ],
};
