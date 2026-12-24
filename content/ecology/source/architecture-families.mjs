// Ordinary building priors. These are deliberately broad material/construction families,
// not inferred age, ethnicity, or claims about any particular mapped building.
//
// A family says what an ordinary building there is made of and roofed with:
//   walls      weighted wall materials for homes, each with its own colors (brick colors stay on
//              brick). A third of a home palette's weight is clear hue; see the medium-fi guide.
//              `repeat` is meters per repeat where a family's stone is laid smaller than the
//              shared graph's own courses (a hill town's rough walling, not dressed blocks).
//   roofs      weighted pitched roof coverings, each with its own colors.
//   flat       share of homes with a flat roof (0 none, 1 all), and `flatRoof` its colors.
//   pitch      degrees; eaves in meters.
//   urban      'traditional': blocks of flats, shops and civic buildings are built like the
//              houses (an old town's fabric) and keep a pitched roof through `pitchedLevels`
//              storeys. 'modern': they are rendered concrete under flat roofs.
//   partyRidge ridge of a house in a row: 'between' the party walls (eaves to the street) or
//              'along' them (a gable to the street).
//   paint      colors of shutters and door leaves.
//   flatByUse  flat share for one use where it differs (a region's farmhouses keep their tile
//              while its town plots go flat).
//   roofForms  weights of the pitched forms a house takes (default gable 3, hip 2): hips where
//              storms and sun call for them, a clipped half-hip in Central Europe, the gablet
//              (hip-and-gable) of East and Southeast Asia, a gambrel in New England.
//   crossGable share of detached houses with a gable on one long wall: the front gable of a
//              suburban house, a Zwerchhaus.
//   glazing    the window a house is glazed with: 'sash', 'casement', 'louvre' or 'sliding'
//              (default a single framed pane).
// Colors are albedo in the medium-fi bands: walls a step light (tinting darkens them), slate and
// asphalt at 35-50% lightness, clay tile at 50-62%. A tint multiplies its graph, and the stone
// graphs are not white: sandstone is itself tan (mean #dccfb9), so a honey tint on it drew mustard
// blocks that read as timber or yellow brick. Stone tints are near-neutral greys that let the
// graph's own color through. How a family lays out the lots it invents is in architecture-lots.mjs.

/**
 * Fired clay tile as it lies on a town: orange-brown, mottled and weathered. Every clay palette here
 * was set in December 2026 from Sentinel-2 surface reflectance over Venice, Istanbul, Caracas and
 * Florianopolis, whose most tiled pixels read a* 9 to 12 and b* 12 to 16, once lifted to the
 * lightness roofs are drawn at. The palettes before it, matched to photographs (which a camera
 * saturates), drew them at a* 26 and b* 28: towns of new orange tile.
 */
const terracotta = [
  '#b38164',
  '#aa775c',
  '#a26c53',
  '#bb8e73',
  '#a57d69',
  '#c09a80',
  '#b08368',
  '#93644f',
];
/** Northern clay tile and concrete tile: redder brown, and dark engobe. */
const clayRed = ['#9c705e', '#8f6555', '#a57b68', '#816459', '#625e5c'];
const slate = ['#5f6468', '#6b6f72', '#565b60', '#5d6a75', '#656264'];
const asphalt = ['#64676b', '#716d64', '#5a5e63', '#7b7c78', '#6a5d52', '#76665a'];
/** Bare sheet, weathered from bright to dull, and some faded paint: oxide red, rust, green, blue. */
const sheet = [
  '#7b8387',
  '#868c8c',
  '#9a9f9e',
  '#8f9492',
  '#70777b',
  '#845850',
  '#846053',
  '#667a69',
  '#64768a',
];
/** Fiber-cement sheet, a common cheap roof in Brazil: pale grey new, dark with lichen old. */
const fiberCement = ['#9c9b95', '#8b8a84', '#a9a79f', '#75756f', '#7f7d76'];
const greyTile = ['#62686e', '#70767a', '#5a6066', '#7c8083', '#6b6660'];
const paleDeck = ['#e4e2da', '#d6d4cb', '#c9c6ba', '#b9b3a4', '#a9a698'];
const brightDeck = ['#f4f3ef', '#eae8e2', '#dfddd5', '#d3d1c9', '#c6c5be'];
const dustyDeck = ['#a8987c', '#988a73', '#b8a88d', '#82786a', '#c6b79c'];

export const architectureFamilies = [
  {
    id: 'neutral',
    title: 'Neutral render',
    regions: [],
    shopShells: true,
    walls: [{ material: 'stucco', weight: 1, colors: ['#d8d2c4', '#bcb5a7', '#ece6da'] }],
    roofs: [{ material: 'tile_pantile', weight: 1, colors: ['#716c65', '#8d7466'] }],
    pitch: [24, 34],
    eaves: [0.3, 0.5],
    bay: 3,
    window: 1.3,
  },
  {
    id: 'north_american',
    title: 'North American siding',
    roofForms: { gable: 5, hip: 3 },
    crossGable: 0.35,
    regions: ['library.north_america', 'us.pnw'],
    // Pacific Northwest and American suburbs: off-white, sage, slate blue, tan, butter and grey
    // siding, with the odd white, deep slate, muted barn-red or dark sage house, under charcoal,
    // weathered grey, brown and cedar asphalt. A street also has its shingled and brick houses.
    walls: [
      {
        material: 'siding_lap',
        weight: 8,
        colors: [
          '#d8d5ca',
          '#a9c399',
          '#9fbccf',
          '#c7b6a0',
          '#e4e1d6',
          '#e1d4a6',
          '#b9bdb9',
          '#f0eee6',
          '#7d8c99',
          '#9a6a5c',
          '#7f8f7c',
        ],
      },
      {
        material: 'wood_painted_shingle',
        weight: 1.5,
        colors: ['#a9896b', '#8f9a8a', '#c2b59b', '#7d8894', '#b9a58a'],
      },
      { material: 'brick', weight: 1.5, colors: ['#b0735a', '#a5644b', '#bb9a7c', '#9c6a58'] },
    ],
    roofs: [{ material: 'shingle_asphalt', weight: 1, colors: asphalt }],
    pitch: [27, 38],
    eaves: [0.45, 0.8],
    bay: 3.1,
    window: 1.4,
    // Shuttered windows and the odd dormer and chimney. No veranda: the kernel wraps one around
    // every wall, and lots here sit close enough to the street to put its posts on the sidewalk.
    shutters: true,
    dormers: true,
    porch: { probability: 0.6, depth: 1.3, canopy: 'pitched' },
    // Arterial shops are single-storey store shells, in a row or alone.
    shopShells: true,
    paint: ['#3b4248', '#2f4a5c', '#6b2f2a', '#3e5441', '#e9e6dc', '#4a3b33'],
    partyRidge: 'between',
    attachedLevels: [2, 3],
  },
  {
    id: 'northeastern',
    title: 'Northeastern brick and clapboard',
    roofForms: { gable: 6, hip: 1, gambrel: 1 },
    crossGable: 0.25,
    glazing: 'sash',
    regions: ['us.northeast'],
    // Brick rows and triple-deckers in the cities, white and colored clapboard beyond them.
    walls: [
      {
        material: 'brick',
        weight: 5,
        colors: ['#a5644b', '#b0735a', '#96584a', '#b98a70', '#8c5a4c'],
      },
      {
        material: 'siding_lap',
        weight: 5,
        colors: ['#ece9e0', '#d9d6c9', '#c9cfd2', '#e3d6a8', '#9fb0bd', '#a8b79a', '#8f6f63'],
      },
      {
        material: 'wood_painted_shingle',
        weight: 1,
        colors: ['#a9896b', '#8f9a8a', '#7d8894'],
      },
    ],
    roofs: [
      { material: 'shingle_asphalt', weight: 4, colors: asphalt },
      { material: 'slate', weight: 1, colors: slate },
    ],
    pitch: [30, 42],
    eaves: [0.3, 0.55],
    bay: 2.9,
    window: 1.25,
    shutters: true,
    dormers: true,
    porch: { probability: 0.55, depth: 1.2, canopy: 'pitched' },
    paint: ['#2e3338', '#27394a', '#5e2a27', '#34493a', '#ebe8de'],
    partyRidge: 'between',
    attachedLevels: [3, 4],
    urban: 'traditional',
    pitchedLevels: 3,
  },
  {
    id: 'northern',
    title: 'Northern timber',
    roofForms: { gable: 6, 'half-hip': 1, hip: 0.5 },
    regions: [
      'library.nordic',
      'library.iceland',
      'library.baltic',
      'site.stockholm.skogskyrkogarden',
    ],
    // Falu red, ochre yellow, white and grey boarding; dark tile and sheet above.
    walls: [
      {
        material: 'wood_painted_lap',
        weight: 6,
        colors: ['#ab6958', '#d6c18e', '#e4e2d8', '#929d98', '#c9a56a', '#9aa9b5', '#a05a4e'],
      },
      { material: 'stucco', weight: 2, colors: ['#e2dccb', '#d9c9a2', '#cfc9bc'] },
    ],
    roofs: [
      { material: 'tile_pantile', weight: 3, colors: ['#5e5a58', '#7e594d', '#55585c', '#71584e'] },
      {
        material: 'metal_standing_seam',
        weight: 3,
        colors: ['#626b70', '#55595d', '#845850', '#70777b'],
      },
    ],
    pitch: [34, 45],
    eaves: [0.4, 0.7],
    bay: 2.8,
    window: 1.25,
    porch: { probability: 0.45, depth: 1.1, canopy: 'pitched' },
    paint: ['#e9e6dc', '#33383d', '#7a3a33', '#2f4a5c'],
    partyRidge: 'along',
    attachedLevels: [2, 3],
    urban: 'traditional',
    pitchedLevels: 4,
  },
  {
    id: 'atlantic',
    title: 'Atlantic brick and slate',
    roofForms: { gable: 4, hip: 3 },
    crossGable: 0.25,
    glazing: 'sash',
    regions: ['library.britain', 'library.ireland'],
    // Red and yellow stock brick, grey stone and pale render in terraces under slate.
    walls: [
      {
        material: 'brick',
        weight: 6,
        colors: ['#a86a52', '#b98a6a', '#c4a57e', '#9c5f4e', '#b07a5f'],
      },
      { material: 'stucco', weight: 3, colors: ['#e3dfd2', '#d9d2bf', '#cfcabd', '#e6dcc0'] },
      // Millstone grit and buff sandstone in level courses: pale, greyed, some weathered dark.
      {
        material: 'masonry_rubble',
        weight: 1.5,
        colors: ['#dcd6ca', '#cdc7bb', '#c0bab0', '#e3ddd0'],
      },
    ],
    roofs: [
      { material: 'slate', weight: 5, colors: slate },
      { material: 'tile_pantile', weight: 2, colors: ['#71584e', '#7e594d', '#6b5a52'] },
    ],
    pitch: [34, 44],
    eaves: [0.12, 0.3],
    bay: 2.5,
    window: 1.2,
    chimneys: 0.85,
    porch: { probability: 0.3, depth: 0.9, canopy: 'flat' },
    paint: ['#2e3338', '#27394a', '#5e2a27', '#2f4a3a', '#1f2a44', '#e9e6dc'],
    partyRidge: 'between',
    attachedLevels: [2, 3],
    urban: 'traditional',
    pitchedLevels: 4,
  },
  {
    id: 'scottish',
    title: 'Scottish sandstone, harl and slate',
    roofForms: { gable: 6, hip: 1 },
    crossGable: 0.25,
    glazing: 'sash',
    regions: ['gb.scotland'],
    // Grey and buff sandstone tenements and terraces, some of it red in the west, and houses in
    // pale harl, all under slate. Brick is what is behind the harl, not what shows: the British
    // family's drew the Old Town of Edinburgh in orange.
    walls: [
      {
        material: 'stone_sandstone',
        weight: 6,
        colors: ['#dcdad5', '#cfcdc8', '#c2c0bb', '#e3dfd6', '#b9b6b0', '#d9cfc2', '#cfa79a'],
      },
      { material: 'stucco', weight: 4, colors: ['#e6e3da', '#d9d5ca', '#cbc8c0', '#e8dfca'] },
      { material: 'masonry_rubble', weight: 1.5, colors: ['#cfccc6', '#bfbcb6', '#d8d2c8'] },
    ],
    roofs: [
      { material: 'slate', weight: 8, colors: slate },
      { material: 'tile_pantile', weight: 1, colors: ['#7e594d', '#71584e', '#6b5a52'] },
    ],
    pitch: [36, 45],
    eaves: [0.1, 0.25],
    bay: 2.7,
    window: 1.15,
    dormers: true,
    chimneys: 0.9,
    paint: ['#2e3338', '#27394a', '#5e2a27', '#2f4a3a', '#e9e6dc'],
    partyRidge: 'between',
    attachedLevels: [2, 3],
    blockLevels: [3, 5],
    urban: 'traditional',
    pitchedLevels: 5,
  },
  {
    id: 'welsh',
    title: 'Welsh stone, render and slate',
    roofForms: { gable: 6, hip: 1 },
    crossGable: 0.2,
    glazing: 'sash',
    regions: ['gb.wales'],
    // Pebbledash and painted render, coloured in the harbour towns, over dark local stone: slate
    // country, so slate roofs almost without exception. Brick only as dressings.
    walls: [
      {
        material: 'stucco',
        weight: 6,
        colors: ['#ebe8de', '#dedacd', '#cfccc2', '#e9dfc4', '#c9d2d4', '#e3c9bb', '#d8d4a8'],
      },
      {
        material: 'masonry_rubble',
        weight: 4,
        colors: ['#c4c2be', '#b5b3b0', '#d0ccc4', '#a9a8a8'],
      },
      { material: 'brick', weight: 1.2, colors: ['#a86a52', '#9c5f4e', '#b98a6a'] },
    ],
    roofs: [
      {
        material: 'slate',
        weight: 9,
        colors: ['#5f6468', '#565b60', '#675f65', '#5a5860', '#6b6f72'],
      },
      { material: 'tile_pantile', weight: 0.7, colors: ['#6b5a52', '#5e5a58'] },
    ],
    pitch: [34, 43],
    eaves: [0.12, 0.3],
    bay: 2.6,
    window: 1.15,
    chimneys: 0.9,
    porch: { probability: 0.25, depth: 0.9, canopy: 'flat' },
    paint: ['#2e3338', '#27394a', '#5e2a27', '#2f4a3a', '#1f2a44', '#e9e6dc'],
    partyRidge: 'between',
    attachedLevels: [2, 2],
    urban: 'traditional',
    pitchedLevels: 4,
  },
  {
    id: 'federal',
    title: 'Washington limestone and marble',
    glazing: 'sash',
    regions: ['us.federal_core'],
    // The Mall and the Federal Triangle: limestone, marble and pale granite blocks of five to
    // seven floors under flat roofs. The Northeast's brick stops at the edge of the monumental
    // core.
    walls: [
      {
        material: 'stone_limestone',
        weight: 8,
        colors: ['#efeae0', '#e6e0d4', '#f3efe7', '#ded8cc', '#e9e4da'],
      },
      { material: 'stucco', weight: 1.5, colors: ['#dedad0', '#cfcbc2', '#e8e4da'] },
    ],
    // From above the great blocks are white and near white: 29 of 30 large roofs on the Mall's tiles
    // photograph light, and none is a dark deck.
    roofs: [{ material: 'membrane_coated', weight: 1, colors: brightDeck }],
    flatRoof: brightDeck,
    pitch: null,
    flat: 1,
    eaves: [0.1, 0.2],
    bay: 3.2,
    window: 1.3,
    paint: ['#2e3338', '#3b4248', '#4a4f45'],
    partyRidge: 'between',
    attachedLevels: [3, 4],
    blockLevels: [5, 7],
    urban: 'traditional',
  },
  {
    id: 'lowland',
    title: 'Low Countries brick and pantile',
    roofForms: { gable: 6, hip: 1 },
    glazing: 'sash',
    regions: ['library.low_countries'],
    // Dark red and brown brick, tall narrow fronts with their gables to the street.
    walls: [
      {
        material: 'brick',
        weight: 8,
        colors: ['#9c5f4e', '#8f5648', '#a86a52', '#b08a6c', '#7f5347'],
      },
      { material: 'stucco', weight: 2, colors: ['#e6e1d2', '#d8d0bb', '#cfc8b8'] },
    ],
    roofs: [
      // From above an old town is grey and brown, weathered tile, slate and roofing felt, with an
      // orange roof here and there: under a tenth of Antwerp's, where a third were drawn.
      {
        material: 'tile_pantile',
        weight: 5,
        colors: ['#9d7966', '#7a7470', '#6e7073', '#66686b', '#857a72', '#76706c', '#8c8580'],
      },
      { material: 'slate', weight: 2, colors: slate },
    ],
    // Behind its front a terrace is mostly a flat-roofed house, and its extensions all are.
    flat: 0.4,
    pitch: [38, 50],
    eaves: [0.1, 0.25],
    bay: 2.3,
    window: 1.25,
    paint: ['#1f3a2c', '#27394a', '#e9e6dc', '#5e2a27', '#2e3338'],
    partyRidge: 'along',
    attachedLevels: [2, 4],
    urban: 'traditional',
    pitchedLevels: 5,
  },
  {
    id: 'french',
    title: 'French limestone, render and slate',
    roofForms: { hip: 3, gable: 3, 'half-hip': 1 },
    glazing: 'casement',
    regions: ['library.france'],
    // Pale limestone and cream render; slate and zinc north of the Loire, mansards in the towns.
    walls: [
      {
        material: 'stucco',
        weight: 5,
        colors: ['#e8e0cb', '#e0d6bd', '#d9cfb8', '#ebe6d6', '#dccba6'],
      },
      { material: 'stone_limestone', weight: 4, colors: ['#ddd3b9', '#d4c9ad', '#e2d9c2'] },
    ],
    roofs: [
      { material: 'slate', weight: 5, colors: ['#5f6468', '#6b6f72', '#565b60', '#5d6a75'] },
      // Zinc: the pale blue-grey sheet of a town's mansards.
      { material: 'metal_standing_seam', weight: 3, colors: ['#7f8a92', '#77828a', '#8a9399'] },
      { material: 'tile_pantile', weight: 1, colors: ['#7e594d', '#71584e', '#8a6253'] },
    ],
    pitch: [38, 48],
    eaves: [0.15, 0.35],
    bay: 2.6,
    window: 1.15,
    shutters: true,
    dormers: true,
    balcony: 0.6,
    chimneys: 0.7,
    paint: ['#7f8f96', '#5f7a6c', '#8a8f93', '#3f4a52', '#e4e0d4', '#6b3a34'],
    partyRidge: 'between',
    attachedLevels: [2, 4],
    urban: 'traditional',
    // A mapped height includes the roof, so a seven-storey block under a mansard counts eight.
    pitchedLevels: 8,
    urbanRoof: 'mansard',
  },
  {
    id: 'continental',
    title: 'Central European render and clay tile',
    roofForms: { gable: 4, 'half-hip': 2, hip: 1.5 },
    glazing: 'casement',
    regions: ['library.eastern_europe'],
    // Pastel render under steep red clay tile; Germany's own family adds its half-timbering.
    walls: [
      {
        material: 'stucco',
        weight: 8,
        colors: [
          '#e6dcc0',
          '#e2c9a0',
          '#d9d2c0',
          '#ece7d9',
          '#d6c3a3',
          '#c9d2c2',
          '#e0bfa6',
          '#c7d0d6',
        ],
      },
      { material: 'brick', weight: 1.5, colors: ['#a86a52', '#9c5f4e', '#b08a6c'] },
    ],
    roofs: [
      { material: 'tile_pantile', weight: 6, colors: clayRed },
      { material: 'slate', weight: 1, colors: ['#565b60', '#5f6468'] },
    ],
    pitch: [38, 50],
    eaves: [0.35, 0.6],
    bay: 2.8,
    window: 1.3,
    shutters: true,
    dormers: true,
    paint: ['#5e3a2e', '#34493a', '#3b4248', '#6b2f2a', '#e9e6dc'],
    partyRidge: 'along',
    attachedLevels: [2, 4],
    urban: 'traditional',
    pitchedLevels: 5,
  },
  {
    id: 'east_slavic',
    title: 'Eastern timber, brick and sheet roofs',
    roofForms: { gable: 4, hip: 2.5, 'half-hip': 1 },
    regions: ['library.russia', 'library.central_asia', 'library.caucasus'],
    // Painted board and log houses under sheet-metal roofs; brick and panel blocks in the towns.
    walls: [
      {
        material: 'wood_painted_lap',
        weight: 5,
        colors: ['#8fa9b8', '#a9b78f', '#d9c68c', '#b5927a', '#d8d5ca', '#7f9a8a', '#a8785f'],
      },
      { material: 'brick', weight: 3, colors: ['#b3765d', '#c4a98a', '#a5644b'] },
      { material: 'stucco', weight: 2, colors: ['#e2dbc6', '#d9c9a2', '#cfd2c8'] },
    ],
    roofs: [{ material: 'metal_standing_seam', weight: 1, colors: sheet }],
    pitch: [28, 40],
    eaves: [0.35, 0.6],
    bay: 2.8,
    window: 1.2,
    shutters: true,
    paint: ['#e9e6dc', '#4f6f8f', '#3f6a55', '#7a3a33'],
    partyRidge: 'between',
    attachedLevels: [2, 3],
  },
  {
    id: 'mediterranean',
    title: 'Mediterranean render, stone and clay tile',
    roofForms: { gable: 3, hip: 3 },
    glazing: 'casement',
    regions: ['library.italy', 'library.iberia', 'library.greece', 'library.adriatic', 'fr.midi'],
    // Warm render and pale stone under low terracotta roofs, in towns as much as in the country.
    walls: [
      {
        material: 'stucco',
        weight: 7,
        colors: [
          '#e6dcc3',
          '#ece6d6',
          '#dcc08f',
          '#e6d39a',
          '#dfbda4',
          '#d6a98f',
          '#d9d4c8',
          '#e3cba0',
        ],
      },
      // Village walling: squared rubble in the local stone, pale and warm.
      {
        material: 'masonry_rubble',
        weight: 2,
        colors: ['#e4dccb', '#d9d0bd', '#eae3d3', '#d2c8b4'],
      },
    ],
    roofs: [{ material: 'tile_barrel', weight: 1, colors: terracotta }],
    pitch: [17, 26],
    eaves: [0.3, 0.6],
    bay: 2.7,
    window: 1.15,
    shutters: true,
    balcony: 0.9,
    paint: ['#4d6b55', '#5e3a2e', '#3f5f7a', '#6f7f6a', '#7a4a3a', '#3b4248'],
    partyRidge: 'between',
    attachedLevels: [2, 4],
    urban: 'traditional',
    pitchedLevels: 7,
    rooftop: 'solar',
  },
  {
    id: 'aegean',
    title: 'Aegean whitewashed flat roofs',
    glazing: 'casement',
    regions: ['gr.aegean'],
    // Limewashed cubes with flat or barely vaulted roofs, their woodwork painted blue.
    walls: [
      {
        material: 'plaster_lime',
        weight: 1,
        colors: ['#f2f1ec', '#f0eee8', '#eeece4', '#f1efe6', '#ebe8de', '#e9e4d6'],
      },
    ],
    roofs: [{ material: 'tile_barrel', weight: 1, colors: terracotta }],
    flat: 1,
    flatRoof: ['#e6e3da', '#dcd8cc', '#d2cdbf', '#c9c3b2'],
    pitch: [14, 20],
    eaves: [0.05, 0.15],
    bay: 2.9,
    window: 0.95,
    shutters: true,
    paint: ['#3f6f9e', '#2f5f8a', '#4a7fae', '#3a6a5a', '#7a3f3a'],
    partyRidge: 'between',
    attachedLevels: [1, 2],
    urban: 'traditional',
    pitchedLevels: 0,
    rooftop: 'solar',
    plainColor: true,
  },
  {
    id: 'southwestern',
    title: 'US Southwest stucco and tile',
    regions: ['us.southwest'],
    shopShells: true,
    // A low-rise region: ranch houses on one floor, strip shops on one, duplexes and townhomes
    // of one or two, garden apartments of two (one block in six of three), so no unmeasured
    // building is guessed over three storeys. Yuma's 4th Avenue drew half its houses and shops
    // with two floors and its apartment blocks with three to five.
    houseLevels: [
      [1, 1.6],
      [1, 1.75],
    ],
    shopLevels: [1, 1.6],
    attachedLevels: [1, 2],
    blockLevels: [2, 2.6],
    walls: [
      { material: 'stucco', weight: 1, colors: ['#e3cfaf', '#d4b99b', '#e8dcca', '#d7b5a1'] },
    ],
    roofs: [{ material: 'tile_barrel', weight: 1, colors: ['#946e5a', '#a4826d', '#856f5c'] }],
    pitch: [18, 28],
    eaves: [0.35, 0.6],
    bay: 3,
    window: 1.25,
  },
  {
    id: 'arid',
    title: 'Arid flat-roof masonry',
    regions: ['library.maghreb', 'library.iran', 'library.arabia', 'library.nile'],
    // Sand, ochre, rose and white render over block and brick; roofs are terraces.
    walls: [
      {
        material: 'stucco',
        weight: 6,
        colors: [
          '#efe9da',
          '#e9dfc8',
          '#e6d2b0',
          '#dcc39f',
          '#e3c1a4',
          '#d9ab8f',
          '#f0ece2',
          '#d6c0a0',
          '#cfe0e6',
        ],
      },
      { material: 'earth_adobe', weight: 2, colors: ['#c9ab84', '#bb9a7c', '#d2b48f'] },
    ],
    roofs: [{ material: 'membrane_coated', weight: 1, colors: ['#d6cbb4', '#c2b79f'] }],
    flat: 1,
    flatRoof: ['#e4dccb', '#d6ccb6', '#c8bda5', '#ece6d8', '#b9ad95'],
    pitch: null,
    eaves: [0.05, 0.2],
    bay: 3,
    window: 1.05,
    balcony: 0.6,
    paint: ['#3f6f7a', '#4a5f8a', '#5e3a2e', '#3f5a48', '#7a5a3a'],
    attachedLevels: [2, 3],
    urban: 'traditional',
    pitchedLevels: 0,
    rooftop: 'tanks',
  },
  {
    id: 'levantine',
    title: 'Levantine limestone',
    regions: ['library.levant'],
    // Pale dressed limestone on every front, flat roofs with tanks and collectors.
    walls: [
      {
        material: 'stone_limestone',
        weight: 6,
        colors: ['#e0d6bf', '#d8cdb4', '#e6dcc8', '#d2c6aa', '#dcceb0'],
      },
      { material: 'stucco', weight: 2, colors: ['#e6dfcd', '#dccfb2', '#ebe6d8'] },
    ],
    roofs: [{ material: 'tile_barrel', weight: 1, colors: terracotta }],
    flat: 0.85,
    flatRoof: ['#dcd6c6', '#cfc7b4', '#c2baa6', '#e4dfd2'],
    pitch: [17, 24],
    eaves: [0.1, 0.3],
    bay: 2.9,
    window: 1.1,
    balcony: 0.8,
    paint: ['#3f6f7a', '#4a6a5a', '#5e3a2e', '#3b4248'],
    attachedLevels: [2, 4],
    urban: 'traditional',
    pitchedLevels: 0,
    rooftop: 'solar',
    plainColor: true,
  },
  {
    id: 'tropical_masonry',
    title: 'African block, render and sheet roofs',
    roofForms: { hip: 3, gable: 3 },
    glazing: 'louvre',
    regions: [
      'library.west_africa',
      'library.east_africa',
      'library.central_africa',
      'library.madagascar',
    ],
    // Rendered block in cream, ochre and earth red under low corrugated roofs.
    walls: [
      {
        material: 'stucco',
        weight: 6,
        colors: ['#e0d6bd', '#d9c39a', '#d6b7a3', '#c4caba', '#e6dccb', '#c9a98a', '#c3cbd0'],
      },
      { material: 'earth_adobe', weight: 2, colors: ['#bf9a78', '#b58a6a', '#c9a784'] },
    ],
    roofs: [{ material: 'metal_corrugated', weight: 1, colors: sheet }],
    pitch: [14, 24],
    eaves: [0.5, 0.85],
    bay: 3,
    window: 1.3,
    balcony: 1.05,
    awning: 0.6,
    veranda: 1.3,
    paint: ['#3f6f8f', '#3f6a55', '#7a3a33', '#e9e6dc', '#5a4a3a'],
    partyRidge: 'between',
    attachedLevels: [1, 2],
    rooftop: 'tanks',
  },
  {
    id: 'south_african',
    title: 'Southern African brick, render and tile',
    roofForms: { hip: 4, gable: 2 },
    regions: ['library.south_africa'],
    walls: [
      {
        material: 'stucco',
        weight: 5,
        colors: ['#e6dfcd', '#d9cdb0', '#cfc9bc', '#e0cfa8', '#d6bfa6'],
      },
      { material: 'brick', weight: 4, colors: ['#b0735a', '#a5644b', '#bb9a7c', '#9c6a58'] },
    ],
    roofs: [
      {
        material: 'tile_pantile',
        weight: 4,
        colors: ['#7e594d', '#71584e', '#906b5c', '#6b5a52', '#5e5a58'],
      },
      { material: 'metal_corrugated', weight: 3, colors: sheet },
    ],
    pitch: [20, 30],
    eaves: [0.5, 0.8],
    bay: 3,
    window: 1.5,
    veranda: 1.3,
    paint: ['#e9e6dc', '#3b4248', '#3f5a48', '#5e3a2e'],
    partyRidge: 'between',
    attachedLevels: [1, 2],
  },
  {
    id: 'tropical_timber',
    title: 'Island timber and metal roofs',
    roofForms: { hip: 4, gable: 3 },
    glazing: 'louvre',
    regions: ['library.fiji', 'library.pacific', 'library.melanesia', 'library.caribbean'],
    // Boarded houses in strong pastels behind verandas, under steep sheet roofs.
    walls: [
      {
        material: 'wood_painted_lap',
        weight: 6,
        colors: [
          '#c3d8b4',
          '#b4c4be',
          '#dec8a4',
          '#c5ced4',
          '#e0b8a4',
          '#a9c8d6',
          '#e6d79a',
          '#d6a9a4',
        ],
      },
      { material: 'stucco', weight: 2, colors: ['#e6e0cf', '#d6c9a6', '#c9d6cf'] },
    ],
    roofs: [{ material: 'metal_corrugated', weight: 1, colors: sheet }],
    pitch: [24, 34],
    eaves: [0.85, 1.25],
    bay: 2.7,
    window: 1.5,
    veranda: 1.5,
    awning: 0.75,
    shutters: true,
    paint: ['#e9e6dc', '#3f6f8f', '#3f6a55', '#7a3a33', '#c9a23f'],
    partyRidge: 'between',
    attachedLevels: [1, 2],
    rooftop: 'tanks',
  },
  {
    id: 'latin',
    title: 'Latin American painted masonry',
    glazing: 'casement',
    regions: ['library.mexico', 'library.central_america', 'library.colombia'],
    // Painted render, strong in color, on flat concrete roofs and low clay tile.
    walls: [
      {
        material: 'stucco',
        weight: 1,
        colors: [
          '#e3c58f',
          '#dba98a',
          '#e6dccb',
          '#d99a82',
          '#c9d6c2',
          '#e6d08a',
          '#a9c8d0',
          '#e0b0a8',
          '#ece6d6',
          '#cfa07a',
        ],
      },
    ],
    roofs: [
      { material: 'tile_barrel', weight: 4, colors: terracotta },
      { material: 'metal_corrugated', weight: 2, colors: sheet },
    ],
    flat: 0.55,
    flatRoof: ['#c9c2b2', '#b9b1a0', '#d6d0c2', '#a8a092', '#bfa98f'],
    pitch: [16, 24],
    eaves: [0.3, 0.6],
    bay: 3,
    window: 1.2,
    balcony: 0.9,
    paint: ['#5e3a2e', '#3f5f7a', '#3f6a55', '#7a3a33', '#3b4248'],
    partyRidge: 'between',
    attachedLevels: [1, 3],
    urban: 'traditional',
    pitchedLevels: 4,
    rooftop: 'tanks',
  },
  {
    id: 'andean',
    title: 'Andean adobe, brick and clay tile',
    regions: ['library.andes'],
    // Whitewash, bare adobe, brick and block; clay tile in the old towns, sheet and slab elsewhere.
    walls: [
      {
        material: 'stucco',
        weight: 4,
        colors: ['#ece6d6', '#e6dccb', '#dcc9a3', '#d9b59a', '#c9d2d6'],
      },
      { material: 'earth_adobe', weight: 2, colors: ['#c2a07c', '#b8926f', '#cdb08a'] },
      { material: 'brick', weight: 1.5, colors: ['#b3765d', '#a86a52', '#bf8a6c'] },
      { material: 'concrete_plain', weight: 1, colors: ['#b1ada3', '#a5a198'] },
    ],
    roofs: [
      { material: 'tile_barrel', weight: 3, colors: terracotta },
      { material: 'metal_corrugated', weight: 4, colors: sheet },
    ],
    // Half a town's houses wait for another floor under a slab.
    flat: 0.45,
    flatRoof: ['#bdb3a0', '#aca290', '#cbc3b2', '#a0937f'],
    pitch: [20, 30],
    eaves: [0.45, 0.8],
    bay: 2.9,
    window: 1.1,
    balcony: 0.9,
    paint: ['#3f5f8a', '#3f6a55', '#5e3a2e', '#7a3a33'],
    partyRidge: 'between',
    attachedLevels: [1, 3],
    urban: 'traditional',
    pitchedLevels: 4,
  },
  {
    id: 'brazilian',
    title: 'Brazilian render and clay tile',
    roofForms: { hip: 3, gable: 2 },
    glazing: 'casement',
    regions: ['library.brazil'],
    // White and pastel render with colored frames under clay tile; slab roofs on the newer blocks.
    walls: [
      {
        material: 'stucco',
        weight: 1,
        colors: [
          '#ece8dc',
          '#e6dccb',
          '#e3cf9a',
          '#c9d6c2',
          '#d9b0a0',
          '#a9c8d6',
          '#e0c8a8',
          '#d6d2c6',
        ],
      },
    ],
    roofs: [
      { material: 'tile_barrel', weight: 5, colors: terracotta },
      { material: 'metal_corrugated', weight: 3, colors: fiberCement },
    ],
    flat: 0.2,
    flatRoof: ['#c6bfb0', '#b3ab9a', '#d2ccbf', '#a39a8a'],
    pitch: [18, 28],
    eaves: [0.4, 0.75],
    bay: 2.9,
    window: 1.25,
    balcony: 0.9,
    shutters: true,
    paint: ['#3f5f8a', '#3f6a55', '#7a3a33', '#c9a23f', '#5e3a2e'],
    partyRidge: 'between',
    attachedLevels: [1, 3],
    urban: 'traditional',
    pitchedLevels: 4,
    rooftop: 'tanks',
  },
  {
    id: 'southern_cone',
    title: 'Southern Cone render and terraces',
    regions: ['library.southern_south_america'],
    walls: [
      {
        material: 'stucco',
        weight: 5,
        colors: ['#e6e0cf', '#d9d2c0', '#e0cfa8', '#cfd2c8', '#d9b9a4', '#ece8dc'],
      },
      { material: 'brick', weight: 2, colors: ['#b3765d', '#a86a52', '#bf8a6c'] },
    ],
    roofs: [
      { material: 'tile_pantile', weight: 3, colors: terracotta },
      { material: 'metal_corrugated', weight: 2, colors: sheet },
    ],
    flat: 0.6,
    flatRoof: ['#cfc9bb', '#bdb6a6', '#dbd6ca', '#a9a294'],
    pitch: [18, 28],
    eaves: [0.3, 0.6],
    bay: 3,
    window: 1.3,
    balcony: 0.9,
    paint: ['#3b4248', '#3f5a48', '#5e3a2e', '#e9e6dc'],
    partyRidge: 'between',
    attachedLevels: [1, 3],
    urban: 'traditional',
    pitchedLevels: 2,
  },
  {
    id: 'east_asian',
    title: 'Japanese compact masonry',
    roofForms: { gable: 4, hip: 2, gablet: 2.5 },
    glazing: 'sliding',
    regions: ['jp'],
    // Render and panel in pale neutrals, and the dark boarding of an older house or a machiya.
    walls: [
      { material: 'stucco', weight: 6, colors: ['#dfcfac', '#abc5d2', '#b7b7af', '#e7e3d9'] },
      {
        material: 'wood_vertical',
        weight: 2,
        colors: ['#8a7460', '#77665a', '#96826c', '#6d6259'],
      },
    ],
    roofs: [{ material: 'tile_pantile', weight: 1, colors: ['#626a72', '#747b7b'] }],
    // Halls of dark weathered timber and white plaster under deep eaves; grey tile, a few of
    // copper gone green.
    temple: {
      walls: [
        {
          material: 'wood_vertical',
          weight: 3,
          colors: ['#6f5545', '#604a3b', '#7e6552', '#8a7460'],
        },
        { material: 'plaster_lime', weight: 1, colors: ['#e2ddd0', '#d8d2c3'] },
      ],
      roofs: [
        { material: 'tile_pantile', weight: 6, colors: ['#5d646a', '#696f74', '#545a5f'] },
        { material: 'metal_copper', weight: 1, colors: ['#7ba08c', '#86a893'] },
      ],
      roofForms: { gablet: 4, hip: 1, gable: 1 },
      pitch: [28, 34],
      eaves: [1.5, 2.1],
    },
    pitch: [20, 30],
    eaves: [0.5, 0.85],
    bay: 2.2,
    window: 1.5,
    balcony: 0.75,
    partyRidge: 'between',
  },
  {
    id: 'sinic',
    title: 'East Asian concrete and grey tile',
    roofForms: { gable: 4, gablet: 2, hip: 1 },
    glazing: 'sliding',
    regions: ['library.china', 'library.korea', 'library.taiwan'],
    // Rendered and tiled concrete walk-ups on flat roofs; grey tile on the older houses.
    walls: [
      {
        material: 'stucco',
        weight: 5,
        colors: ['#ece9e0', '#e2dccd', '#d6d2c6', '#dccdb0', '#c9d0d2', '#d9bfa8', '#e6e2d6'],
      },
      { material: 'brick', weight: 2, colors: ['#a9a59c', '#b3765d', '#9a958c'] },
    ],
    roofs: [{ material: 'tile_barrel', weight: 1, colors: greyTile }],
    // Halls between red and brown timber posts, plastered in ochre or red, grey tile over them.
    temple: {
      walls: [
        {
          material: 'wood_vertical',
          weight: 4,
          colors: ['#8b705c', '#7b6352', '#96785f', '#6f5d4e'],
        },
        { material: 'stucco', weight: 1, colors: ['#d3bd92', '#c9b28a', '#a56a55'] },
      ],
      roofs: [{ material: 'tile_barrel', weight: 1, colors: ['#5f666c', '#6b7177', '#585d62'] }],
      roofForms: { gablet: 4, gable: 2, hip: 1 },
      pitch: [29, 35],
      eaves: [1.5, 2.1],
      paint: ['#4a6f5d', '#5e3a2e', '#7a3a33'],
    },
    flat: 0.6,
    flatByUse: { detached: 0.2 },
    flatRoof: ['#b9bdb4', '#a9b3a2', '#c9c9c0', '#9aa89a', '#d6d6ce'],
    pitch: [22, 32],
    eaves: [0.45, 0.8],
    bay: 2.6,
    window: 1.5,
    balcony: 0.8,
    paint: ['#3b4248', '#5e3a2e', '#3f5a6a', '#7a3a33'],
    partyRidge: 'between',
    attachedLevels: [2, 4],
    rooftop: 'tanks',
  },
  {
    id: 'south_asian',
    title: 'South Asian concrete and render',
    regions: ['library.south_asia'],
    // Painted render on concrete frames, in every color, under flat roofs with their tanks.
    walls: [
      {
        material: 'stucco',
        weight: 1,
        colors: [
          '#f1ede2',
          '#efe2c2',
          '#e6d6b4',
          '#b3cce8',
          '#c9dcee',
          '#e9bfae',
          '#c6dcc6',
          '#ecd893',
          '#d6cbe0',
        ],
      },
    ],
    roofs: [{ material: 'membrane_coated', weight: 1, colors: ['#a8a795', '#c1b9a5'] }],
    flat: 1,
    flatRoof: dustyDeck,
    pitch: null,
    eaves: [0.15, 0.35],
    bay: 2.8,
    window: 1.35,
    balcony: 1,
    awning: 0.7,
    paint: ['#3f5f8a', '#3f6a55', '#7a3a33', '#5e3a2e'],
    attachedLevels: [2, 4],
    rooftop: 'tanks',
  },
  {
    id: 'southeast_asian',
    title: 'Southeast Asian masonry, tile and sheet',
    roofForms: { hip: 4, gable: 3, gablet: 2 },
    glazing: 'louvre',
    regions: [
      'library.mainland_southeast_asia',
      'library.maritime_southeast_asia',
      'library.philippines',
    ],
    // Narrow rendered houses in yellows and pastels; clay tile and painted sheet above.
    walls: [
      {
        material: 'stucco',
        weight: 1,
        colors: [
          '#e6d08a',
          '#e1d9c5',
          '#c2cec5',
          '#d3b9a2',
          '#b6c4cb',
          '#e3c59a',
          '#ece6d6',
          '#d9aa9a',
        ],
      },
    ],
    roofs: [
      // Pressed clay tile (genteng): orange when new, weathering to red-brown and, under the
      // rains, to a dark mossy brown. It was all at the dark end, which the tile texture and the
      // roof's shading drew as brown-black; most of a town's roofs are still plainly clay.
      {
        material: 'tile_pantile',
        weight: 5,
        colors: ['#aa775c', '#a26c53', '#b38164', '#93644f', '#a57d69', '#846153', '#71584e'],
      },
      { material: 'metal_corrugated', weight: 4, colors: sheet },
    ],
    // White halls under steep roofs of orange and green glazed tile.
    temple: {
      walls: [{ material: 'stucco', weight: 1, colors: ['#efe9dc', '#e8dfca', '#ebe5d6'] }],
      roofs: [
        {
          material: 'tile_ceramic',
          weight: 1,
          colors: ['#b8673f', '#c27748', '#a95a3d', '#b36a44', '#5c7a5e'],
        },
      ],
      roofForms: { gable: 1 },
      pitch: [42, 50],
      eaves: [0.9, 1.3],
      paint: ['#7a3a33', '#3f6a55', '#8a6a34'],
    },
    flat: 0.15,
    flatRoof: ['#bdb6a6', '#aaa294', '#c9c3b6'],
    pitch: [24, 34],
    eaves: [0.7, 1],
    bay: 2.6,
    window: 1.5,
    balcony: 1.05,
    awning: 0.8,
    paint: ['#5e3a2e', '#3f6a55', '#3f5f8a', '#7a3a33'],
    partyRidge: 'along',
    attachedLevels: [2, 4],
    rooftop: 'tanks',
  },
  {
    id: 'australian',
    title: 'Australian brick and tile',
    roofForms: { hip: 5, gable: 2 },
    crossGable: 0.2,
    glazing: 'sash',
    regions: ['library.australia'],
    // Red, brown and cream brick and painted board under terracotta and concrete tile or sheet.
    walls: [
      {
        material: 'brick',
        weight: 5,
        colors: ['#a86a52', '#b98a6a', '#c9b08c', '#9c5f4e', '#b3765d'],
      },
      {
        material: 'wood_weatherboard',
        weight: 3,
        colors: ['#e6e3d8', '#cfd6d0', '#d9cfae', '#a9bccb', '#b9c7a8'],
      },
      { material: 'stucco', weight: 2, colors: ['#e6e0cf', '#d9d2c0', '#cfc9bc'] },
    ],
    roofs: [
      {
        material: 'tile_pantile',
        weight: 5,
        colors: ['#966d59', '#8b6553', '#7e594d', '#6b5a52', '#62686e'],
      },
      {
        material: 'metal_corrugated',
        weight: 4,
        colors: ['#7b8387', '#868c8c', '#70777b', '#845850', '#5f6f66'],
      },
    ],
    pitch: [22, 32],
    eaves: [0.5, 0.8],
    bay: 3,
    window: 1.6,
    veranda: 1.2,
    paint: ['#e9e6dc', '#3b4248', '#3f5a48', '#5e3a2e'],
    partyRidge: 'between',
    attachedLevels: [1, 2],
  },
  {
    id: 'oceanian',
    title: 'Southern temperate weatherboard and sheet',
    roofForms: { hip: 3, gable: 3 },
    glazing: 'sash',
    regions: ['library.new_zealand', 'library.chile', 'library.remote_islands'],
    walls: [
      {
        material: 'wood_weatherboard',
        weight: 6,
        colors: [
          '#dbd8ca',
          '#b2c99e',
          '#a4c0d0',
          '#ccbda6',
          '#e6e3d8',
          '#d9cf9e',
          '#9aa9b5',
          '#c9a99a',
        ],
      },
      { material: 'stucco', weight: 2, colors: ['#e6e0cf', '#d6cfbc', '#cfd2c8'] },
    ],
    roofs: [
      {
        material: 'metal_corrugated',
        weight: 1,
        colors: ['#758589', '#958679', '#845850', '#5f7a66', '#70777b', '#5f6f80'],
      },
    ],
    pitch: [22, 34],
    eaves: [0.6, 0.9],
    bay: 3,
    window: 1.6,
    veranda: 1.2,
    paint: ['#e9e6dc', '#3b4248', '#3f5a48', '#7a3a33'],
    partyRidge: 'between',
    attachedLevels: [1, 2],
  },
  {
    id: 'alpine',
    title: 'Alpine timber and render',
    roofForms: { gable: 6, 'half-hip': 1 },
    regions: ['library.alps'],
    // White and cream render below dark boarded upper storeys, under broad low roofs with deep
    // eaves; balconies along the gable.
    walls: [
      { material: 'stucco', weight: 5, colors: ['#eeeade', '#e6dfcc', '#e2d3b0', '#d9cdb6'] },
      {
        material: 'wood_vertical',
        weight: 4,
        colors: ['#8a6a4f', '#7a5a44', '#96785a', '#6e5443', '#a58a68'],
      },
    ],
    roofs: [
      { material: 'slate', weight: 3, colors: ['#5f6468', '#6b665f', '#565b60', '#6f6a62'] },
      { material: 'tile_pantile', weight: 2, colors: ['#71584e', '#816459', '#625e5c'] },
    ],
    pitch: [22, 32],
    eaves: [0.9, 1.4],
    bay: 2.9,
    window: 1.2,
    shutters: true,
    balcony: 1.1,
    chimneys: 0.5,
    paint: ['#3f5a48', '#5e3a2e', '#6b2f2a', '#3b4248'],
    partyRidge: 'along',
    attachedLevels: [2, 3],
    urban: 'traditional',
    pitchedLevels: 5,
  },
  {
    id: 'cotswold',
    title: 'English limestone and stone slate',
    crossGable: 0.3,
    glazing: 'casement',
    regions: ['gb.limestone'],
    // Honey and grey oolite in every wall, under stone slates and slate: Bath and the Cotswolds.
    walls: [
      {
        material: 'stone_limestone',
        weight: 8,
        colors: ['#ecd9a4', '#e6d19a', '#f0e0b3', '#e2cc96', '#ead7a8'],
      },
      { material: 'stucco', weight: 1, colors: ['#f0e8d2', '#e8dfc6'] },
    ],
    roofs: [
      {
        material: 'slate',
        weight: 5,
        colors: ['#7d7668', '#8a8272', '#746e62', '#6f6a60', '#5f646a', '#565b61'],
      },
      { material: 'tile_pantile', weight: 1, colors: ['#71584e', '#6b5a52'] },
    ],
    pitch: [42, 52],
    eaves: [0.1, 0.25],
    bay: 2.6,
    window: 1.1,
    dormers: true,
    chimneys: 0.9,
    paint: ['#2e3338', '#3f5a48', '#27394a', '#e9e6dc', '#5e2a27'],
    partyRidge: 'between',
    attachedLevels: [2, 3],
    urban: 'traditional',
    pitchedLevels: 5,
    plainColor: true,
  },
  {
    id: 'tuscan',
    title: 'Central Italian stone, brick and clay tile',
    roofForms: { gable: 3, hip: 3 },
    glazing: 'casement',
    regions: ['it.central'],
    // Rough grey-brown sandstone and warm ochre render, some pale brick, under low terracotta:
    // hill towns. The stone is the hill's own (pietra serena, pietra forte), laid as coursed
    // rubble and weathered grey; it was honey-tinted dressed block, which read as yellow brick.
    walls: [
      {
        material: 'masonry_rubble',
        weight: 4,
        colors: ['#d9d3c7', '#cdc7ba', '#c4beb2', '#dfd8ca', '#bdb7ab', '#d6cdbd'],
      },
      {
        material: 'stucco',
        weight: 5,
        colors: ['#ead6a6', '#e6c98f', '#efe3c6', '#e2bd9c', '#f0e8d4', '#dfb586', '#e9d9b4'],
      },
      // Sienese brick: a pale orange-tan, never the red of a northern terrace.
      { material: 'brick', weight: 1.5, colors: ['#cf9c7c', '#c58f6e', '#d6a888'] },
    ],
    roofs: [{ material: 'tile_barrel', weight: 1, colors: terracotta }],
    pitch: [16, 24],
    eaves: [0.3, 0.55],
    bay: 2.8,
    window: 1.05,
    shutters: true,
    paint: ['#4d6b55', '#5e3a2e', '#6f7f6a', '#7a4a3a', '#3b4248'],
    partyRidge: 'between',
    attachedLevels: [2, 4],
    urban: 'traditional',
    pitchedLevels: 7,
  },
  {
    id: 'sahelian',
    title: 'Sahel earth and flat roofs',
    regions: ['sahel.west', 'sahel.central'],
    // Banco: walls of sun-dried earth, their plaster the color of the ground, under flat roofs.
    walls: [
      {
        material: 'earth_adobe',
        weight: 7,
        colors: ['#c2a078', '#b8946c', '#cdae86', '#ae8a64', '#c9a57a'],
      },
      { material: 'stucco', weight: 2, colors: ['#e3d6bd', '#d9c7a6', '#e9e0cc'] },
    ],
    roofs: [{ material: 'membrane_coated', weight: 1, colors: ['#c2a882', '#b59a74'] }],
    flat: 1,
    flatRoof: ['#c7ae88', '#b9a07a', '#d2bb96', '#ad946e'],
    pitch: null,
    eaves: [0.05, 0.15],
    bay: 3.2,
    window: 0.85,
    paint: ['#3f6f7a', '#4a5f8a', '#5e3a2e', '#3f5a48'],
    attachedLevels: [1, 2],
    urban: 'traditional',
    pitchedLevels: 0,
    plainColor: true,
  },
  {
    id: 'rif',
    title: 'Rif limewash, blue wash and tile',
    regions: ['ma.rif'],
    // White and blue-washed walls on a hillside, half of them under low clay tile.
    walls: [
      {
        material: 'plaster_lime',
        weight: 1,
        colors: ['#f0eee8', '#e9e6dc', '#bcd3ea', '#a9c6e6', '#8fb2de', '#cfe0f0', '#e6dccb'],
      },
    ],
    roofs: [{ material: 'tile_barrel', weight: 1, colors: terracotta }],
    flat: 0.5,
    flatRoof: ['#e4dccb', '#d6ccb6', '#ece6d8', '#c8bda5'],
    pitch: [16, 24],
    eaves: [0.15, 0.35],
    bay: 2.9,
    window: 0.95,
    paint: ['#3f6f9e', '#2f5f8a', '#4a7fae', '#5e3a2e'],
    partyRidge: 'between',
    attachedLevels: [2, 3],
    urban: 'traditional',
    pitchedLevels: 3,
  },
  {
    id: 'german',
    title: 'German render, half-timber and clay tile',
    regions: ['library.germany', 'fr.alsace'],
    // Pastel render and half-timbered fronts under steep clay roofs, many with a clipped gable;
    // red brick toward the north. Alsace builds the same way.
    roofForms: { gable: 5, 'half-hip': 2.5, hip: 0.5 },
    crossGable: 0.2,
    glazing: 'casement',
    walls: [
      {
        material: 'stucco',
        weight: 6,
        colors: ['#ece7d9', '#e6dcc0', '#e2c9a0', '#d9d2c0', '#c9d2c2', '#e0bfa6', '#c7d0d6'],
      },
      {
        material: 'timber_frame',
        weight: 2.5,
        colors: ['#f0ead8', '#ebe2c8', '#e6cf9c', '#e2c2b0', '#eef0e6'],
      },
      { material: 'brick', weight: 1.5, colors: ['#a86a52', '#9c5f4e', '#b08a6c'] },
    ],
    roofs: [
      { material: 'tile_pantile', weight: 6, colors: clayRed },
      { material: 'slate', weight: 1.5, colors: ['#565b60', '#5f6468'] },
    ],
    pitch: [40, 52],
    eaves: [0.3, 0.55],
    bay: 2.8,
    window: 1.25,
    shutters: true,
    dormers: true,
    paint: ['#5e3a2e', '#34493a', '#3b4248', '#6b2f2a', '#e9e6dc'],
    partyRidge: 'along',
    attachedLevels: [2, 4],
    urban: 'traditional',
    pitchedLevels: 5,
  },
  {
    id: 'sienese',
    title: 'Sienese brick and clay tile',
    regions: ['it.siena'],
    // Siena and its towns are brick: a pale orange-tan, with ochre render and a little tufa.
    roofForms: { gable: 3, hip: 3 },
    glazing: 'casement',
    walls: [
      {
        material: 'brick',
        weight: 6,
        colors: ['#cf9c7c', '#c58f6e', '#d6a888', '#bd8566', '#c9977a'],
      },
      { material: 'stucco', weight: 3, colors: ['#ead6a6', '#e6c98f', '#efe3c6', '#e2bd9c'] },
      { material: 'masonry_rubble', weight: 1, colors: ['#e2dac8', '#d6cdb9'] },
    ],
    roofs: [{ material: 'tile_barrel', weight: 1, colors: terracotta }],
    pitch: [16, 24],
    eaves: [0.3, 0.55],
    bay: 2.8,
    window: 1.05,
    shutters: true,
    paint: ['#4d6b55', '#5e3a2e', '#6f7f6a', '#7a4a3a', '#3b4248'],
    partyRidge: 'between',
    attachedLevels: [2, 4],
    urban: 'traditional',
    pitchedLevels: 7,
  },
  {
    id: 'portuguese',
    title: 'Portuguese whitewash, tile fronts and clay tile',
    regions: ['library.portugal'],
    // White render with colored bands and frames, fronts faced in glazed tile, granite in the
    // north, all under orange clay; iron balconies rather than shutters.
    roofForms: { gable: 3, hip: 3 },
    glazing: 'casement',
    walls: [
      {
        material: 'stucco',
        weight: 7,
        colors: ['#f2f0e8', '#eeeadf', '#f4f1e6', '#ecd98f', '#e6b9a8', '#bcd0e0', '#e0b860'],
      },
      // Azulejo: 14 cm tiles, a dozen to the repeat.
      {
        material: 'tile_mosaic',
        weight: 1.5,
        colors: ['#a9c2de', '#cfdbe6', '#9fbcae', '#e6dab0', '#b6c9e0'],
        repeat: [1.68, 1.68],
      },
      { material: 'masonry_rubble', weight: 1, colors: ['#cfccc6', '#c2bfb8', '#d9d5cc'] },
    ],
    roofs: [{ material: 'tile_barrel', weight: 1, colors: terracotta }],
    pitch: [18, 26],
    eaves: [0.2, 0.45],
    bay: 2.7,
    window: 1.1,
    balcony: 0.8,
    paint: ['#2f5f8a', '#3f6a55', '#7a3a33', '#c9a23f', '#3b4248', '#e9e6dc'],
    partyRidge: 'between',
    attachedLevels: [2, 4],
    urban: 'traditional',
    pitchedLevels: 6,
  },
  {
    id: 'sunbelt',
    title: 'US Sunbelt stucco, tile and shingle',
    regions: ['us.california', 'us.florida'],
    // California, Nevada and Florida: stucco in pale earth colors and pastels, low hipped roofs
    // in asphalt shingle, barrel tile or concrete S-tile, a garage to the street.
    roofForms: { hip: 5, gable: 3 },
    crossGable: 0.3,
    glazing: 'sliding',
    shopShells: true,
    walls: [
      {
        material: 'stucco',
        weight: 9,
        colors: [
          '#ece4d0',
          '#e0d2b6',
          '#d6c2a0',
          '#f0ede4',
          '#e6c9ae',
          '#eadfae',
          '#d9d6cc',
          '#e8cfc4',
          '#cfd6c0',
        ],
      },
      {
        material: 'siding_lap',
        weight: 1.5,
        colors: ['#e4e1d6', '#c7b6a0', '#b9bdb9', '#9fbccf', '#a9c399'],
      },
    ],
    roofs: [
      { material: 'shingle_asphalt', weight: 5, colors: asphalt },
      {
        material: 'tile_barrel',
        weight: 3,
        colors: ['#aa775c', '#a57d69', '#bb8e73', '#9a7d6b', '#b59a82'],
      },
      {
        material: 'tile_pantile',
        weight: 1.5,
        colors: ['#8f8a82', '#a39a8c', '#7b756d', '#a0806a'],
      },
    ],
    // Duplexes, courts and small flats of the close-built blocks under a coated deck.
    flatByUse: { attached: 0.5, detached: 0.15 },
    pitch: [18, 26],
    eaves: [0.45, 0.75],
    bay: 3.1,
    window: 1.5,
    porch: { probability: 0.35, depth: 1.2, canopy: 'pitched' },
    paint: ['#3b4248', '#5e3a2e', '#2f4a5c', '#e9e6dc', '#4a3b33'],
    partyRidge: 'between',
    attachedLevels: [2, 3],
  },
  {
    id: 'hawaiian',
    title: 'Hawaiian board, block and hipped roofs',
    regions: ['us.hawaii'],
    // Single-wall plantation houses in board and batten, concrete block and render, under broad
    // hipped roofs with deep eaves; jalousie windows and a lanai.
    roofForms: { hip: 6, gable: 2 },
    glazing: 'louvre',
    shopShells: true,
    walls: [
      {
        material: 'wood_board_batten',
        weight: 4,
        colors: ['#e2dfd2', '#cfd6c6', '#e6d9b8', '#c2cdd4', '#d6c4a6', '#b6c2a6', '#ece6d8'],
      },
      {
        material: 'stucco',
        weight: 3,
        colors: ['#e6e0cf', '#d6cdb8', '#cfd2c8', '#e6d6b4', '#c9d6cf'],
      },
      {
        material: 'siding_lap',
        weight: 1.5,
        colors: ['#e4e1d6', '#c7b6a0', '#a9c399', '#9fbccf'],
      },
    ],
    roofs: [
      { material: 'shingle_asphalt', weight: 4, colors: asphalt },
      {
        material: 'metal_corrugated',
        weight: 2.5,
        colors: ['#5f7a66', '#845850', '#7b8387', '#868c8c', '#5f7791'],
      },
      { material: 'metal_standing_seam', weight: 1.5, colors: ['#626b70', '#5f7a66', '#70777b'] },
    ],
    pitch: [18, 26],
    eaves: [0.9, 1.3],
    bay: 3,
    window: 1.5,
    veranda: 1.3,
    paint: ['#e9e6dc', '#3f6a55', '#3b4248', '#5e3a2e', '#2f4a5c'],
    partyRidge: 'between',
    attachedLevels: [2, 3],
    rooftop: 'solar',
  },
  {
    id: 'balinese',
    title: 'Balinese brick, render and clay tile',
    regions: ['id.bali'],
    // Compounds of red brick and grey paras stone, rendered houses and shop rows, under steep
    // hipped clay roofs with deep eaves; a thatched pavilion here and there.
    roofForms: { hip: 5, gablet: 2, gable: 2 },
    glazing: 'louvre',
    walls: [
      {
        material: 'stucco',
        weight: 5,
        colors: ['#ece6d6', '#e6d9b4', '#e1d9c5', '#d9c7a6', '#d6d2c6', '#e3c59a'],
      },
      { material: 'brick', weight: 3, colors: ['#c07a58', '#b56f50', '#c98a66', '#ad6a4e'] },
      { material: 'masonry_rubble', weight: 1.5, colors: ['#bdbab3', '#aeaba4', '#c9c5bc'] },
    ],
    roofs: [
      {
        material: 'tile_pantile',
        weight: 7,
        colors: ['#aa775c', '#a26c53', '#93644f', '#846153', '#71584e', '#b38164'],
      },
      { material: 'metal_corrugated', weight: 1.5, colors: sheet },
      { material: 'thatch', weight: 0.6, colors: ['#a3957a', '#958870', '#8a7e68'] },
    ],
    flat: 0.08,
    flatRoof: ['#bdb6a6', '#aaa294', '#c9c3b6'],
    pitch: [28, 38],
    eaves: [0.8, 1.2],
    bay: 2.6,
    window: 1.4,
    awning: 0.8,
    veranda: 1.2,
    paint: ['#5e3a2e', '#7a4a3a', '#3f6a55', '#c9a23f', '#3b4248'],
    partyRidge: 'along',
    attachedLevels: [1, 3],
    rooftop: 'tanks',
  },
  {
    id: 'malabar',
    title: 'Malabar and Sri Lankan render under clay tile',
    regions: ['in.malabar', 'library.sri_lanka'],
    // The wet coast of South India and Sri Lanka: lime-washed and painted render, laterite, and
    // pitched roofs of red interlocking tile with deep eaves over verandas, where the north of
    // the subcontinent builds terraces.
    roofForms: { hip: 4, gable: 3, gablet: 1.5 },
    glazing: 'casement',
    walls: [
      {
        material: 'stucco',
        weight: 7,
        colors: ['#f1ede2', '#efe2c2', '#e6d6b4', '#c9dcee', '#e9bfae', '#c6dcc6', '#ecd893'],
      },
      { material: 'masonry_rubble', weight: 1.5, colors: ['#cf9f82', '#c49176', '#d6ab8e'] },
    ],
    roofs: [
      {
        material: 'tile_pantile',
        weight: 6,
        colors: ['#a26c53', '#93644f', '#aa775c', '#8b6553', '#7e594d'],
      },
      { material: 'metal_corrugated', weight: 1.5, colors: sheet },
    ],
    flat: 0.25,
    flatRoof: dustyDeck,
    pitch: [24, 32],
    eaves: [0.7, 1.1],
    bay: 2.8,
    window: 1.3,
    veranda: 1.4,
    paint: ['#3f5f8a', '#3f6a55', '#7a3a33', '#5e3a2e'],
    partyRidge: 'between',
    attachedLevels: [1, 3],
    rooftop: 'tanks',
  },
];

// Turkey builds as its western neighbors do, with less of their clay: blocks of flats painted white,
// cream and pastel, some under a terrace and some under sheet. Seen from orbit, Istanbul's old
// districts have a third of the red of Venice's and half the yellow (Sentinel-2, December 2026), and
// drawn as one more Italian town they were a carpet of orange tile.
const mediterranean = architectureFamilies.find(({ id }) => id === 'mediterranean');
architectureFamilies.push({
  ...mediterranean,
  id: 'anatolian',
  title: 'Anatolian painted render, tile and terrace',
  regions: ['library.anatolia'],
  walls: [
    {
      material: 'stucco',
      weight: 8,
      colors: [
        '#ece8de',
        '#e6e2d8',
        '#e6dcc3',
        '#dfd2b4',
        '#d9d4c8',
        '#dcc3b0',
        '#cfd6cf',
        '#c9c4b8',
        '#d6b9a4',
      ],
    },
    { material: 'masonry_rubble', weight: 1, colors: ['#e4dccb', '#d9d0bd', '#d2c8b4'] },
  ],
  roofs: [
    { material: 'tile_barrel', weight: 5, colors: terracotta },
    { material: 'metal_standing_seam', weight: 2, colors: sheet },
  ],
  flat: 0.3,
  flatRoof: ['#c6c2b8', '#b3aea3', '#d4d0c6', '#a09b90'],
});

export { asphalt, clayRed, dustyDeck, paleDeck, slate, terracotta };
