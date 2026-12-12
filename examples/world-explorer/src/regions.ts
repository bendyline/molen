import type { TerrainSurfaceStyle } from '@bendyline/molen-terrain/client';

export interface WorldRegion {
  id: string;
  label: string;
  longitude: number;
  latitude: number;
  /**
   * Catalog airport/runway used for aircraft selection; coordinates locate its geographic cell.
   * The aircraft starts at the runway's first-named end unless `from` names the other one.
   */
  airport: { id: string; runway: string; from?: string };
  /** West, south, east, north; street detail and wider coarse elevation coverage. */
  detailBounds: [number, number, number, number];
  coverageBounds: [number, number, number, number];
  /**
   * Further places inside the coverage with fine elevation (through `elevationMaxLevel`) and map
   * features of their own, away from the main detail window or widening it. A window's map tiles
   * come from whichever Protomaps release it was added from; tiles the main extract already holds
   * are kept.
   */
  detailWindows?: readonly {
    id: string;
    label: string;
    bounds: [number, number, number, number];
    elevationMaxLevel?: number;
  }[];
  /**
   * Snow line in meters above sea level: lying snow begins here unless `?snow=` says otherwise.
   * Absent, the region opens without snow on the ground.
   */
  snowLevel?: number;
  /**
   * Open-water color seen from above, from matched orthophotos: deep or turbid water is far
   * darker than the sky it reflects at a glance. Defaults to the shared Earth water color.
   */
  water?: string;
  /**
   * Surface colors over the selected street style, where local paving reads differently, dirt
   * back alleys where most are unpaved (`unpavedAlleys`), and the railways:
   * `railElectrification: 'all'` where main lines run under catenary too, and the main lines'
   * gauge where it is not standard.
   */
  surfaces?: Partial<
    Pick<
      TerrainSurfaceStyle,
      | 'road'
      | 'parking'
      | 'sidewalk'
      | 'curb'
      | 'unpavedAlleys'
      | 'railElectrification'
      | 'railGauge'
    >
  >;
  /**
   * Further content packs the region opens, such as the glyphs its storefront names are set in;
   * other regions never download them.
   */
  packs?: readonly string[];
}

export const DEFAULT_WORLD_REGION: WorldRegion = {
  id: 'seattle-bellevue-sammamish',
  label: 'Seattle, Bellevue, and Sammamish, Washington',
  longitude: -122.310997,
  latitude: 47.540501,
  airport: { id: 'KBFI', runway: '14R/32L' },
  // Include Boeing Field and the neighborhoods south of its runway start.
  detailBounds: [-122.46, 47.49, -121.95, 47.7],
  // East past the Cascade crest and south past Mount Rainier and the Tatoosh Range.
  coverageBounds: [-123.15, 46.6, -120.9, 48.3],
  detailWindows: [
    // The summit, Paradise and Sunrise: about 13 m between elevation samples.
    {
      id: 'mount-rainier',
      label: 'Mount Rainier',
      bounds: [-121.93, 46.73, -121.58, 46.95],
      elevationMaxLevel: 13,
    },
  ],
  // Rainier's glaciers and the high Cascades keep their snow above about 2,000 m all year.
  snowLevel: 2000,
  // Puget Sound and Lake Washington read near-black navy in summer NAIP imagery.
  water: '#071f2b',
};

/** Shared by the viewer and the regional PMTiles builder. */
export const WORLD_REGIONS: readonly WorldRegion[] = [
  DEFAULT_WORLD_REGION,
  {
    id: 'sydney',
    label: 'Sydney, Australia',
    longitude: 151.171997,
    latitude: -33.929401,
    airport: { id: 'YSSY', runway: '16R/34L' },
    detailBounds: [151.04, -33.99, 151.31, -33.77],
    coverageBounds: [150.3, -34.5, 151.8, -33.2],
    // Port Jackson's harbour water is a dark green-teal in NSW imagery.
    water: '#22493f',
    // Sydney Trains' suburban network is electrified (1500 V DC overhead).
    surfaces: { railElectrification: 'all' },
  },
  {
    id: 'kyoto',
    label: 'Kyoto, Japan',
    // Itami is inside the wider Kyoto package, southwest of the city detail window.
    longitude: 135.429001,
    latitude: 34.791302,
    airport: { id: 'RJOO', runway: '14R/32L' },
    detailBounds: [135.66, 34.88, 135.88, 35.09],
    coverageBounds: [135.15, 34.5, 136.4, 35.7],
    detailWindows: [
      // Widens the city window southwest to Itami and on south to central Osaka (Umeda, Namba):
      // the starter runway, Toyonaka, Suita, Ibaraki, Takatsuki and Hirakata, so streets run
      // unbroken from the airport to Kyoto and the runway's view south ends in the city, not at a
      // hard edge. Its map tiles are a later release's; the city's own tiles stay as they were.
      { id: 'itami', label: 'Osaka and Itami to Kyoto', bounds: [135.4, 34.66, 135.88, 35.09] },
    ],
    // JR and private railways around Kyoto run under overhead catenary, on 1,067 mm gauge.
    surfaces: { railElectrification: 'all', railGauge: 1.067 },
    // Japanese letters for the city's storefront names (content/glyphs-kyoto).
    packs: ['molen.glyphs.kyoto'],
  },
  {
    id: 'yuma',
    label: 'Yuma, Arizona',
    longitude: -114.628998,
    latitude: 32.636799,
    airport: { id: 'KNYL', runway: '03L/21R' },
    detailBounds: [-114.78, 32.57, -114.47, 32.81],
    coverageBounds: [-115.4, 32.1, -113.8, 33.5],
    // The Colorado and its canals run dark olive-green under algae and silt.
    water: '#0c2416',
    // Most of Yuma's residential back alleys are graded dirt, not paved.
    surfaces: { unpavedAlleys: true },
  },
  {
    id: 'new-delhi',
    label: 'New Delhi, India',
    longitude: 77.084801,
    latitude: 28.5672,
    airport: { id: 'VIDP', runway: '10/28' },
    detailBounds: [77.08, 28.49, 77.34, 28.75],
    coverageBounds: [76.4, 27.9, 78, 29.4],
    // Dust settles on Delhi's roads and footpaths: Sentinel-2 reads them warm grey-brown.
    // Indian Railways' main lines through Delhi are electrified (25 kV AC overhead).
    surfaces: {
      road: '#625a4e',
      parking: '#685f52',
      sidewalk: '#94876f',
      curb: '#ab9d85',
      railElectrification: 'all',
      railGauge: 1.676,
    },
  },
  {
    id: 'oahu',
    label: 'Oʻahu, Hawaii',
    // The west end of Honolulu's runway 8L, looking east along the shore to downtown Honolulu
    // and Diamond Head.
    longitude: -157.942993,
    latitude: 21.325199,
    airport: { id: 'PHNL', runway: '08L/26R' },
    // The whole island, Kaʻena Point to Makapuʻu and Barbers Point to Kahuku: Honolulu and
    // Waikīkī, Pearl Harbor, the Koʻolau and Waiʻanae ranges and the North Shore.
    detailBounds: [-158.29, 21.24, -157.64, 21.73],
    // Molokaʻi, Lānaʻi, Kahoʻolawe and Maui, with Haleakalā, on the southeastern horizon. Most
    // of it is open sea, which costs next to nothing in the elevation archive.
    coverageBounds: [-158.9, 20.45, -155.9, 22.1],
  },
  {
    id: 'las-vegas',
    label: 'Las Vegas, Nevada',
    // The south end of Harry Reid's runway 1L, looking north-northeast: the Strip runs up the
    // left of the view from Mandalay Bay to the Strat, with downtown beyond it.
    longitude: -115.169998,
    latitude: 36.075298,
    airport: { id: 'KLAS', runway: '01L/19R' },
    // The Strip, the airport, the Sphere and UNLV, Chinatown, and downtown's Fremont Street.
    detailBounds: [-115.26, 36.04, -115.1, 36.2],
    // The Spring Mountains and Red Rock Canyon to the west, Frenchman Mountain, Lake Mead and
    // Hoover Dam to the east.
    coverageBounds: [-115.9, 35.6, -114.5, 36.6],
  },
  {
    id: 'amsterdam',
    label: 'Amsterdam, Netherlands',
    // The southwest end of Schiphol's runway 04, which points straight at the old city center.
    longitude: 4.78348,
    latitude: 52.3004,
    airport: { id: 'EHAM', runway: '04/22' },
    // The canal ring and the IJ waterfront with the south of Noord, Oost, Zuid and Amstelveen,
    // and all of Schiphol, the Polderbaan included.
    detailBounds: [4.7, 52.28, 4.96, 52.4],
    // Flat polder from the North Sea dunes at Zandvoort to the Markermeer and Almere.
    coverageBounds: [4.35, 52.05, 5.35, 52.65],
    // Dutch main lines run under overhead catenary (1,500 V DC).
    surfaces: { railElectrification: 'all' },
  },
  {
    id: 'rome',
    label: 'Rome, Italy',
    // The south end of Ciampino's runway, taking off on 33 toward the city: the Colosseum is a
    // little left of the nose 14 km out, with St Peter's beyond it.
    longitude: 12.601,
    latitude: 41.790401,
    airport: { id: 'LIRA', runway: '15/33', from: '33' },
    // The Vatican and the historic center, Trastevere, the Aventine and the Appian Way, EUR,
    // Stadio Olimpico, and the suburbs southeast along the Via Tuscolana to Ciampino.
    detailBounds: [12.42, 41.785, 12.61, 41.94],
    // The Alban Hills, the Tiburtini and Prenestini ranges, Lake Bracciano and the coast at Ostia.
    coverageBounds: [11.95, 41.5, 13.05, 42.25],
    // Italian main lines run under overhead catenary (3 kV DC).
    surfaces: { railElectrification: 'all' },
  },
];

export function regionPackagePath(region: WorldRegion): string {
  return `terrain/${region.id}/terrain-package.json`;
}

/** Explicit custom packages and synthetic fixtures retain their existing URL behavior. */
export function selectedRegion(params: URLSearchParams): WorldRegion | undefined {
  if (params.has('synthetic')) return undefined;
  const packagePath = params.get('package');
  if (packagePath !== null)
    return WORLD_REGIONS.find((region) => regionPackagePath(region) === packagePath);
  const id = params.get('region');
  if (id === null) return DEFAULT_WORLD_REGION;
  const region = WORLD_REGIONS.find((candidate) => candidate.id === id);
  if (!region) throw new Error(`Unknown region: ${id}`);
  return region;
}

/** Keep rendering preferences, but reset location-specific startup state on a region change. */
export function regionUrl(current: URL, region: WorldRegion): URL {
  const next = new URL(current);
  for (const key of [
    'package',
    'synthetic',
    'lat',
    'lon',
    'alt',
    'yaw',
    'pitch',
    'level',
    'diorama',
    'navigation',
    'aircraft',
    'boat',
    // Each region opens on its own snow line.
    'snow',
  ])
    next.searchParams.delete(key);
  next.searchParams.set('region', region.id);
  return next;
}

/** Curated walks are ordinary deep links. The URL carries the complete pose so a
 * shared view still works after the suggested walks change. Times are UTC. */
export const REGION_WALKS = [
  {
    label: 'Waikīkī · midday surf',
    region: 'oahu',
    lat: 21.2765837,
    lon: -157.8276946,
    alt: 2.74,
    yaw: 0.78,
    date: '2026-06-20T22:30:00Z',
    weather: 'sunny',
  },
  {
    label: 'Pike Place · afternoon rain',
    region: DEFAULT_WORLD_REGION.id,
    lat: 47.6095474,
    lon: -122.3419972,
    alt: 52,
    yaw: -2.415,
    date: '2026-06-20T22:00:00Z',
    weather: 'rain',
  },
  {
    label: 'Connaught Place · afternoon',
    region: 'new-delhi',
    lat: 28.633615,
    lon: 77.218941,
    alt: 240,
    yaw: 2.466,
    date: '2026-06-20T10:00:00Z',
    weather: 'fair',
  },
] as const;

export function regionWalkUrl(current: URL, walk: (typeof REGION_WALKS)[number]): URL {
  const region = WORLD_REGIONS.find((entry) => entry.id === walk.region);
  if (!region) throw new Error(`Unknown walk region: ${walk.region}`);
  const next = regionUrl(current, region);
  const { lat, lon, alt, yaw, date, weather } = walk;
  for (const key of ['stop', 'autopilot', 'aerialOrtho', 'sky', 'month', 'freeze'])
    next.searchParams.delete(key);
  for (const [key, value] of Object.entries({
    lat,
    lon,
    alt,
    yaw,
    pitch: 0,
    date,
    weather,
    mode: 'human',
    navigation: 'walk',
    walkView: 'first',
  }))
    next.searchParams.set(key, String(value));
  return next;
}

export function createRegionControls(select: HTMLSelectElement): void {
  const params = new URLSearchParams(location.search);
  const selected = selectedRegion(params);
  if (!selected) {
    const option = new Option(params.has('synthetic') ? 'Synthetic demo' : 'Custom package', '');
    option.disabled = true;
    select.add(option);
  }
  for (const region of WORLD_REGIONS) select.add(new Option(region.label, region.id));
  const walks = document.createElement('optgroup');
  walks.label = 'Walks';
  for (const walk of REGION_WALKS) walks.append(new Option(walk.label, `walk-${walk.region}`));
  select.append(walks);
  select.value = selected?.id ?? '';
  select.addEventListener('change', () => {
    const walk = REGION_WALKS.find((entry) => select.value === `walk-${entry.region}`);
    if (walk) {
      location.assign(regionWalkUrl(new URL(location.href), walk));
      return;
    }
    const region = WORLD_REGIONS.find((candidate) => candidate.id === select.value);
    if (region) location.assign(regionUrl(new URL(location.href), region));
  });
}
