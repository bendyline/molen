/**
 * Historic centres that still stand: walled towns, medinas, colonial grids.
 *
 * A style mix (architecture-mix.mjs) works from the age of a whole region's housing, and most of
 * the world's housing is young: of Portugal's dwellings 4 in a hundred are older than 1919, of
 * Mexico's 3, of China's 1. That is right for a street picked at random and wrong inside Évora's
 * walls, in Puebla's grid or on Lijiang's lanes, where the old houses are what the town is known
 * for. Before this table those centres were drawn mostly as recent apartment blocks.
 *
 * Each group names the mix its towns already belong to (`mix`, an id in architecture-mix.mjs or
 * architecture-mix-cities.mjs) and the atlas region whose construction family builds there
 * (`within`). `oldTownMixes` makes a mix of its own from it: the same repertoire for old, interwar,
 * tall and detached buildings, the ages of a preserved centre, and little that is plainly modern
 * among what was built since. So a town needs no styles listed here; if one looks wrong, correct
 * its region's mix. Only where the old houses of a few towns are another kind than their region's
 * does a group say so (`old`, and a `name` of its own if its mix has another group).
 *
 * **Which towns.** Places inscribed as historic centres on UNESCO's World Heritage List (positions
 * from the list as published at data.unesco.org, read 28 December 2026, moved by hand to the middle
 * of the mapped old streets where the list's point stood elsewhere), and other centres of the same
 * kind that are widely described as preserved. It is not a register of every old town. A city whose
 * old quarter is small beside its mapped circle belongs here with the quarter's own reach.
 *
 * **How a town is written.** `[name, longitude, latitude, reach]`, the reach in kilometers from the
 * middle to about the walls or the edge of the old grid. Keep it tight: the ground just outside is
 * the region's ordinary mix. A town inside a wider city circle answers first (regional-styles.ts).
 *
 * **What "local" means.** In a mix it is the region's own row house, as a town builds it today. Over
 * most of Europe that is still the old house; where it is not (China's is a modern terrace, Central
 * Asia's a Russian one) the group names its old houses itself in `old`, and in `since` what has been
 * built there from 1946 where rules or rebuilding kept that to the old form too.
 *
 * **The ages** are an estimate, the same for all: near the Dutch count of old centres (63, 10, 7
 * and 20 in a hundred, `dutch_old_towns`), the only one read from a register, with fewer recent
 * buildings, since most of these places are protected as a whole.
 *
 * **Larger plots.** A mix's oldest `block` table is about a whole city, whose larger old buildings
 * are the boulevards and apartment houses of the nineteenth century: Spain's is two thirds
 * `spanish_ensanche`. Inside old walls a large outline is mostly old houses built together, so there
 * it takes three quarters of its styles from the region's old house plots (`JOINED_HOUSES`).
 */

/** Buildings from before 1919, 1919-1945, 1946-1980 and since, percent (estimate, see above). */
export const OLD_TOWN_AGES = [66, 12, 11, 11];

/** Of an old centre's larger old buildings, how many are built like the old houses beside them. */
export const JOINED_HOUSES = 0.75;

/** Two tables of shares as one, the first with weight `share`, percent. */
function blend(first, second, share) {
  const styles = new Set([...Object.keys(first), ...Object.keys(second)]);
  return Object.fromEntries(
    [...styles]
      .map((style) => [
        style,
        Math.round((first[style] ?? 0) * share + (second[style] ?? 0) * (1 - share)),
      ])
      .filter(([, percent]) => percent > 0),
  );
}

/**
 * The old tables of an old centre: its larger buildings as `JOINED_HOUSES` says, and half of its
 * public ones (a convent, a hotel, a town hall in a merchant's house) built like the houses too.
 */
function joined({ row, block, grand }) {
  return {
    block: blend(row, block, JOINED_HOUSES),
    ...(grand !== undefined ? { grand: blend(row, grand, 0.5) } : {}),
  };
}

/** What was built since 1945 keeps to the old streets: mostly the region's own way of building. */
const infill = {
  post: {
    block: { local: 55, postwar_modern: 45 },
    row: { local: 85, postwar_modern: 15 },
  },
  late: {
    block: { local: 65, contemporary_infill: 35 },
    row: { local: 90, contemporary_infill: 10 },
  },
};

export const oldTowns = [
  {
    mix: 'baltic',
    within: 'library.baltic',
    towns: [
      ['Kuldīga', 21.972, 56.968, 0.5],
      ['Tallinn', 24.746, 59.437, 0.5],
      ['Vilnius', 25.287, 54.68, 1],
    ],
  },
  {
    mix: 'riga',
    within: 'library.baltic',
    towns: [['Riga', 24.107, 56.949, 0.5]],
  },
  {
    mix: 'eastern_europe',
    within: 'library.eastern_europe',
    towns: [
      ['Odesa', 30.738, 46.485, 1.2],
      ['Zamość', 23.252, 50.717, 0.4],
      ['Český Krumlov', 14.316, 48.811, 0.45],
      ['Telč', 15.454, 49.184, 0.4],
      ['Kutná Hora', 15.268, 49.948, 0.6],
      ['Olomouc', 17.253, 49.594, 0.6],
      ['Banská Štiavnica', 18.893, 48.459, 0.5],
      ['Levoča', 20.589, 49.026, 0.45],
      ['Bardejov', 21.276, 49.293, 0.35],
      ['Sighișoara', 24.793, 46.219, 0.4],
      ['Brașov', 25.589, 45.642, 0.6],
      ['Sibiu', 24.151, 45.798, 0.7],
      ['Nessebar', 27.731, 42.66, 0.35],
      ['Plovdiv', 24.752, 42.148, 0.5],
      ['Veliko Tarnovo', 25.65, 43.083, 0.6],
      ['Ohrid', 20.795, 41.113, 0.6],
      ['Berat', 19.948, 40.706, 0.5],
      ['Gjirokastër', 20.139, 40.074, 0.6],
    ],
  },
  {
    mix: 'krakow_lviv',
    within: 'library.eastern_europe',
    towns: [
      ['Lviv', 24.032, 49.841, 0.7],
      ['Kraków', 19.937, 50.061, 0.8],
      ['Wrocław', 17.032, 51.11, 0.7],
    ],
  },
  {
    mix: 'gdansk',
    within: 'library.eastern_europe',
    towns: [
      ['Gdańsk, the Main Town', 18.654, 54.35, 0.7],
      ['Toruń', 18.606, 53.011, 0.5],
    ],
  },
  {
    mix: 'warsaw',
    within: 'library.eastern_europe',
    towns: [['Warsaw, the Old Town', 21.012, 52.249, 0.35]],
  },
  {
    mix: 'prague',
    within: 'library.eastern_europe',
    towns: [['Prague', 14.42, 50.086, 1.3]],
  },
  {
    mix: 'budapest',
    within: 'library.eastern_europe',
    towns: [['Budapest, Castle Hill', 19.033, 47.502, 0.6]],
  },
  {
    mix: 'adriatic',
    within: 'library.adriatic',
    towns: [
      ['Mostar', 17.815, 43.338, 0.45],
      ['Sarajevo, Baščaršija', 18.431, 43.859, 0.4],
      ['Dubrovnik', 18.111, 42.641, 0.4],
      ['Split', 16.44, 43.508, 0.4],
      ['Trogir', 16.251, 43.517, 0.35],
      ['Šibenik', 15.891, 43.736, 0.4],
      ['Zadar', 15.225, 44.115, 0.4],
      ['Korčula', 17.135, 42.962, 0.3],
      ['Kotor', 18.771, 42.424, 0.35],
      ['Piran', 13.568, 45.528, 0.35],
      ['Ljubljana', 14.507, 46.049, 0.6],
    ],
  },
  {
    mix: 'alps',
    within: 'library.alps',
    towns: [
      ['Graz', 15.439, 47.071, 0.7],
      ['Salzburg', 13.045, 47.8, 0.8],
      ['Hallstatt', 13.649, 47.562, 0.35],
    ],
  },
  {
    mix: 'vienna',
    within: 'library.alps',
    towns: [['Vienna within the Ring', 16.37, 48.208, 0.9]],
  },
  {
    mix: 'swiss_cities',
    within: 'library.alps',
    towns: [['Bern', 7.448, 46.948, 0.7]],
  },
  {
    mix: 'germany',
    within: 'library.germany',
    towns: [
      ['Regensburg', 12.097, 49.019, 0.8],
      ['Bamberg', 10.887, 49.892, 0.8],
      ['Quedlinburg', 11.146, 51.789, 0.5],
      ['Goslar', 10.427, 51.906, 0.7],
      ['Weimar', 11.329, 50.98, 0.5],
      ['Naumburg', 11.808, 51.152, 0.5],
      ['Marburg', 8.77, 50.809, 0.5],
      ['Heidelberg', 8.708, 49.412, 0.6],
      ['Rothenburg ob der Tauber', 10.179, 49.377, 0.5],
    ],
  },
  {
    mix: 'hanse',
    within: 'library.germany',
    towns: [
      ['Lübeck', 10.685, 53.867, 0.8],
      ['Stralsund', 13.091, 54.315, 0.6],
      ['Wismar', 11.465, 53.891, 0.6],
    ],
  },
  {
    mix: 'alsace',
    within: 'fr.alsace',
    towns: [
      ['Strasbourg', 7.75, 48.582, 0.8],
      ['Colmar', 7.358, 48.077, 0.6],
    ],
  },
  {
    mix: 'low_countries',
    within: 'library.low_countries',
    towns: [['Luxembourg', 6.131, 49.611, 0.5]],
  },
  {
    mix: 'flanders',
    within: 'library.low_countries',
    towns: [
      ['Bruges', 3.225, 51.209, 1.3],
      ['Ghent', 3.723, 51.054, 0.9],
    ],
  },
  {
    mix: 'france',
    within: 'library.france',
    towns: [
      ['Provins', 3.293, 48.56, 0.7],
      ['Bordeaux', -0.574, 44.84, 1.3],
      ["Lyon, Vieux Lyon and the Presqu'île", 4.832, 45.764, 1],
      ['Dijon', 5.041, 47.322, 0.7],
      ['Rouen', 1.094, 49.441, 0.8],
      ['Saint-Malo', -2.026, 48.649, 0.4],
    ],
  },
  {
    mix: 'midi',
    within: 'fr.midi',
    towns: [
      ['Albi', 2.143, 43.928, 0.6],
      ['Avignon within the walls', 4.808, 43.949, 0.8],
      ['Carcassonne, the Cité', 2.364, 43.206, 0.3],
      ['Carcassonne, the Bastide', 2.351, 43.213, 0.5],
    ],
  },
  {
    mix: 'britain',
    within: 'library.britain',
    towns: [
      ['York', -1.082, 53.96, 0.8],
      ['Chester', -2.891, 53.191, 0.6],
      ['Rye', 0.734, 50.95, 0.35],
    ],
  },
  {
    mix: 'english_limestone',
    within: 'gb.limestone',
    towns: [['Bath', -2.361, 51.383, 0.9]],
  },
  {
    mix: 'edinburgh_glasgow',
    within: 'gb.scotland',
    towns: [['Edinburgh', -3.195, 55.952, 1.1]],
  },
  {
    mix: 'nordic',
    within: 'library.nordic',
    towns: [
      ['Visby', 18.296, 57.641, 0.6],
      ['Bergen, Bryggen', 5.324, 60.397, 0.4],
      ['Røros', 11.386, 62.576, 0.4],
      ['Rauma', 21.511, 61.128, 0.4],
      ['Christiansfeld', 9.487, 55.356, 0.4],
    ],
  },
  {
    mix: 'russia',
    within: 'library.russia',
    towns: [
      ['Yaroslavl', 39.894, 57.626, 0.8],
      ['Derbent', 48.283, 42.057, 0.5],
    ],
  },
  {
    mix: 'petersburg',
    within: 'library.russia',
    towns: [['Saint Petersburg', 30.32, 59.935, 2.5]],
  },
  {
    // Stone and limewashed houses stepped up a hill, two or three storeys, and few palaces.
    mix: 'italy',
    name: 'southern_hill_towns',
    within: 'library.italy',
    old: { block: { local: 100 }, row: { local: 100 } },
    towns: [
      ['Matera', 16.611, 40.666, 0.6],
      ['Ostuni', 17.578, 40.732, 0.5],
    ],
  },
  {
    mix: 'italy',
    within: 'library.italy',
    towns: [
      ['Bologna', 11.343, 44.494, 0.9],
      ['Verona', 10.998, 45.44, 0.9],
      ['Vicenza', 11.546, 45.548, 0.8],
      ['Mantua', 10.794, 45.158, 0.7],
      ['Sabbioneta', 10.49, 44.999, 0.35],
      ['Ferrara', 11.622, 44.834, 1],
      ['Bergamo, Città Alta', 9.663, 45.704, 0.6],
      ['Naples', 14.256, 40.85, 1.2],
      ['Lecce', 18.17, 40.352, 0.7],
      ['Noto', 15.07, 36.892, 0.6],
      ['Ragusa Ibla', 14.742, 36.926, 0.5],
      ['Modica', 14.761, 36.859, 0.7],
      ['Scicli', 14.703, 36.792, 0.6],
      ['Caltagirone', 14.512, 37.237, 0.7],
      ['Valletta', 14.512, 35.899, 0.6],
      ['Mdina', 14.403, 35.886, 0.35],
    ],
  },
  {
    mix: 'turin',
    within: 'library.italy',
    towns: [['Genoa', 8.931, 44.41, 0.8]],
  },
  {
    mix: 'central_italy',
    within: 'it.central',
    towns: [
      ['Florence', 11.256, 43.771, 1.2],
      ['San Gimignano', 11.042, 43.468, 0.4],
      ['Pienza', 11.679, 43.077, 0.3],
      ['Lucca', 10.504, 43.843, 0.8],
      ['Urbino', 12.636, 43.725, 0.4],
      ['Assisi', 12.614, 43.07, 0.6],
      ['Perugia', 12.389, 43.111, 0.8],
      ['Orvieto', 12.111, 42.718, 0.6],
      ['San Marino', 12.447, 43.936, 0.45],
    ],
  },
  {
    mix: 'central_italy',
    within: 'it.siena',
    towns: [['Siena', 11.331, 43.319, 0.8]],
  },
  {
    mix: 'rome',
    within: 'library.italy',
    towns: [['Rome', 12.475, 41.898, 1.6]],
  },
  {
    mix: 'spain',
    within: 'library.iberia',
    towns: [
      ['Toledo', -4.024, 39.858, 0.7],
      ['Segovia', -4.123, 40.95, 0.7],
      ['Ávila', -4.7, 40.656, 0.5],
      ['Salamanca', -5.665, 40.964, 0.7],
      ['Alcalá de Henares', -3.366, 40.482, 0.6],
      ['Cuenca', -2.13, 40.078, 0.4],
      ['Cáceres', -6.37, 39.474, 0.4],
      ['Santiago de Compostela', -8.545, 42.88, 0.5],
      ['Girona', 2.825, 41.986, 0.6],
      ['Ibiza, Dalt Vila', 1.437, 38.907, 0.4],
      ['San Cristóbal de La Laguna', -16.315, 28.488, 0.6],
      ['Úbeda', -3.368, 38.011, 0.6],
      ['Baeza', -3.469, 37.993, 0.5],
      ['Ronda', -5.166, 36.739, 0.6],
    ],
  },
  {
    mix: 'andalusia',
    within: 'library.iberia',
    towns: [
      ['Córdoba', -4.779, 37.881, 0.9],
      ['Granada, the Albaicín', -3.594, 37.181, 0.7],
    ],
  },
  {
    mix: 'portugal',
    name: 'alentejo',
    within: 'library.portugal',
    old: {
      block: { alentejo_whitewash: 78, local: 14, pombaline: 8 },
      row: { alentejo_whitewash: 86, local: 14 },
    },
    towns: [
      ['Évora', -7.908, 38.571, 0.75],
      ['Elvas', -7.163, 38.881, 0.45],
      ['Óbidos', -9.157, 39.361, 0.35],
    ],
  },
  {
    mix: 'portugal',
    within: 'library.portugal',
    towns: [
      ['Lisbon, Alfama and the Baixa', -9.134, 38.712, 1.1],
      ['Coimbra', -8.427, 40.209, 0.6],
      ['Porto', -8.614, 41.143, 1],
      ['Guimarães', -8.293, 41.443, 0.4],
      ['Braga', -8.426, 41.55, 0.6],
      ['Angra do Heroísmo', -27.22, 38.656, 0.6],
    ],
  },
  {
    mix: 'greece',
    within: 'library.greece',
    towns: [
      ['Corfu', 19.923, 39.624, 0.5],
      ['Rhodes', 28.227, 36.445, 0.5],
      ['Chania', 24.018, 35.516, 0.6],
      ['Rethymno', 24.474, 35.369, 0.5],
      ['Nafplio', 22.797, 37.566, 0.4],
    ],
  },
  {
    mix: 'istanbul',
    within: 'library.anatolia',
    towns: [['Istanbul, the old peninsula', 28.965, 41.012, 1.6]],
  },
  {
    mix: 'anatolia',
    within: 'library.anatolia',
    towns: [
      ['Safranbolu', 32.692, 41.245, 0.6],
      ['Mardin', 40.737, 37.313, 0.7],
    ],
  },
  {
    mix: 'anatolian_cities',
    within: 'library.anatolia',
    towns: [['Şanlıurfa', 38.79, 37.152, 0.8]],
  },
  {
    mix: 'azerbaijani_cities',
    within: 'library.caucasus',
    towns: [['Baku, Icherisheher', 49.834, 40.366, 0.35]],
  },
  {
    mix: 'caucasus',
    within: 'library.caucasus',
    towns: [['Sheki', 47.197, 41.204, 0.7]],
  },
  {
    mix: 'georgian_cities',
    within: 'library.caucasus',
    towns: [['Tbilisi', 44.808, 41.691, 0.7]],
  },
  {
    mix: 'levant',
    within: 'library.levant',
    towns: [
      ['Acre', 35.07, 32.922, 0.4],
      ['Hebron', 35.107, 31.525, 0.5],
      ['As-Salt', 35.728, 32.039, 0.5],
    ],
  },
  {
    mix: 'jerusalem',
    within: 'library.levant',
    towns: [['Jerusalem within the walls', 35.231, 31.777, 0.6]],
  },
  {
    mix: 'syrian_cities',
    within: 'library.levant',
    towns: [
      ['Damascus', 36.307, 33.511, 0.8],
      ['Aleppo', 37.158, 36.2, 0.9],
    ],
  },
  {
    mix: 'iranian_cities',
    within: 'library.iran',
    old: {
      block: { iranian_brick: 90, local: 10 },
      row: { iranian_brick: 92, local: 8 },
    },
    towns: [['Yazd', 54.368, 31.9, 0.9]],
  },
  {
    mix: 'hejaz',
    within: 'library.arabia',
    towns: [['Jeddah, Al-Balad', 39.187, 21.484, 0.6]],
  },
  {
    mix: 'sanaa',
    within: 'library.arabia',
    towns: [
      ["Sana'a", 44.215, 15.354, 0.9],
      ['Shibam', 48.627, 15.927, 0.3],
    ],
  },
  {
    mix: 'arabia',
    within: 'library.arabia',
    towns: [['Zabid', 43.316, 14.196, 0.6]],
  },
  {
    mix: 'islamic_cairo',
    within: 'library.nile',
    towns: [['Cairo, the Fatimid city', 31.262, 30.046, 1.2]],
  },
  {
    mix: 'medinas',
    within: 'library.maghreb',
    towns: [
      ['Fez el-Bali', -4.975, 34.063, 0.9],
      ['Meknes', -5.565, 33.895, 0.7],
      ['Marrakesh', -7.987, 31.63, 1.5],
      ['Tétouan', -5.366, 35.571, 0.45],
      ['Ghardaïa', 3.673, 32.49, 0.5],
      ['Kairouan', 10.101, 35.677, 0.8],
    ],
  },
  {
    mix: 'casablanca',
    within: 'library.maghreb',
    towns: [
      ['Rabat', -6.836, 34.026, 0.6],
      ['Tunis', 10.171, 36.799, 0.8],
    ],
  },
  {
    mix: 'maghreb',
    within: 'ma.rif',
    towns: [['Chefchaouen', -5.263, 35.169, 0.5]],
  },
  {
    mix: 'maghreb',
    within: 'library.maghreb',
    towns: [
      ['Essaouira', -9.77, 31.513, 0.45],
      ['El Jadida', -8.502, 33.256, 0.3],
      ['Taroudant', -8.877, 30.471, 0.8],
      ['Sousse', 10.638, 35.825, 0.4],
      ['Ghadames', 9.496, 30.131, 0.5],
    ],
  },
  {
    mix: 'algiers',
    within: 'library.maghreb',
    towns: [['Algiers, the Kasbah', 3.06, 36.785, 0.45]],
  },
  {
    mix: 'sahel_cities',
    within: 'sahel.west',
    towns: [
      ['Agadez', 7.991, 16.974, 0.6],
      ['Djenné', -4.555, 13.906, 0.6],
      ['Timbuktu', -3.007, 16.773, 0.8],
    ],
  },
  {
    mix: 'french_west_africa',
    within: 'library.west_africa',
    towns: [
      ['Saint-Louis', -16.504, 16.026, 0.8],
      ['Gorée', -17.399, 14.667, 0.35],
    ],
  },
  {
    mix: 'west_africa',
    within: 'library.west_africa',
    towns: [['Grand-Bassam', -3.737, 5.197, 0.6]],
  },
  {
    mix: 'ethiopian_cities',
    within: 'library.east_africa',
    towns: [['Harar Jugol', 42.138, 9.31, 0.5]],
  },
  {
    mix: 'swahili_coast',
    within: 'library.east_africa',
    towns: [
      ['Lamu', 40.902, -2.271, 0.5],
      ['Stone Town of Zanzibar', 39.188, -6.162, 0.5],
    ],
  },
  {
    mix: 'portuguese_africa',
    within: 'library.east_africa',
    towns: [['Island of Mozambique', 40.735, -15.036, 0.8]],
  },
  {
    mix: 'uzbek_cities',
    within: 'library.central_asia',
    // Flat earthen roofs, where the region's houses since are under painted sheet metal.
    old: {
      block: { iranian_brick: 62, sahel: 34, local: 4 },
      row: { iranian_brick: 48, sahel: 48, local: 4 },
    },
    towns: [
      ['Bukhara', 64.419, 39.776, 0.9],
      ['Khiva, Itchan Kala', 60.36, 41.378, 0.45],
      ['Samarkand', 66.98, 39.655, 0.8],
    ],
  },
  {
    // Mud brick and, since the old town was rebuilt from 2009, yellow brick on the same plan: the
    // region's own houses are Russian ones.
    mix: 'kashgar',
    within: 'library.central_asia',
    old: {
      block: { sahel: 55, iranian_brick: 41, local: 4 },
      row: { sahel: 62, iranian_brick: 34, local: 4 },
    },
    since: { iranian_brick: 50, sahel: 30, local: 20 },
    towns: [['Kashgar', 75.991, 39.473, 0.7]],
  },
  {
    mix: 'haveli_towns',
    within: 'library.south_asia',
    towns: [
      ['Jaipur, the pink city', 75.826, 26.924, 1.4],
      ['Jaisalmer', 70.913, 26.913, 0.6],
      ['Jodhpur', 73.022, 26.297, 0.9],
      ['Udaipur', 73.683, 24.58, 0.8],
      ['Ahmedabad within the walls', 72.587, 23.025, 1.3],
      ['Old Delhi', 77.23, 28.656, 1.6],
      ['Lahore within the walls', 74.318, 31.583, 1.1],
    ],
  },
  {
    mix: 'old_northern_cities',
    within: 'library.south_asia',
    towns: [['Varanasi', 83.012, 25.308, 1]],
  },
  {
    mix: 'kathmandu',
    within: 'library.south_asia',
    towns: [
      ['Kathmandu', 85.307, 27.705, 0.8],
      ['Patan', 85.325, 27.673, 0.7],
      ['Bhaktapur', 85.428, 27.672, 0.8],
    ],
  },
  {
    mix: 'ceylon',
    within: 'library.sri_lanka',
    towns: [
      ['Galle Fort', 80.217, 6.028, 0.4],
      ['Kandy', 80.638, 7.293, 0.6],
    ],
  },
  {
    // Courtyard houses under grey tiles. New ones there keep to the form, by local rule; the
    // region's own terraces are a modern town's.
    mix: 'china',
    within: 'library.china',
    old: {
      block: { jiangnan: 58, siheyuan: 38, local: 4 },
      row: { jiangnan: 60, siheyuan: 40 },
    },
    since: { jiangnan: 50, siheyuan: 30, local: 20 },
    towns: [
      ['Lijiang', 100.234, 26.873, 0.8],
      ['Dali', 100.164, 25.694, 0.8],
      ['Fenghuang', 109.601, 27.947, 0.5],
    ],
  },
  {
    mix: 'walled_cities',
    within: 'library.china',
    towns: [['Pingyao', 112.175, 37.202, 1.1]],
  },
  {
    mix: 'macau',
    within: 'library.china',
    towns: [['Macau', 113.54, 22.194, 0.6]],
  },
  {
    mix: 'vietnam',
    within: 'library.mainland_southeast_asia',
    towns: [['Hội An', 108.328, 15.877, 0.5]],
  },
  {
    mix: 'mekong_capitals',
    within: 'library.mainland_southeast_asia',
    towns: [['Luang Prabang', 102.138, 19.894, 0.7]],
  },
  {
    mix: 'straits',
    within: 'library.maritime_southeast_asia',
    towns: [
      ['Melaka', 102.247, 2.196, 0.6],
      ['George Town', 100.338, 5.417, 0.8],
    ],
  },
  {
    mix: 'vigan',
    within: 'library.philippines',
    towns: [['Vigan', 120.387, 17.574, 0.4]],
  },
  {
    mix: 'pacific_towns',
    within: 'library.pacific',
    towns: [['Levuka', 178.835, -17.682, 0.5]],
  },
  {
    mix: 'quebec',
    within: 'us.northeast',
    towns: [['Québec, Vieux-Québec', -71.208, 46.813, 0.8]],
  },
  {
    mix: 'atlantic_canada',
    within: 'us.northeast',
    towns: [['Lunenburg', -64.31, 44.377, 0.45]],
  },
  {
    mix: 'north_america',
    within: 'library.north_america',
    towns: [["St George's, Bermuda", -64.678, 32.381, 0.5]],
  },
  {
    mix: 'havana',
    within: 'library.caribbean',
    towns: [
      ['Havana', -82.353, 23.138, 1],
      ['Santo Domingo', -69.885, 18.474, 0.6],
    ],
  },
  {
    mix: 'caribbean',
    within: 'library.caribbean',
    towns: [
      ['Trinidad', -79.984, 21.804, 0.7],
      ['Cienfuegos', -80.452, 22.146, 0.7],
      ['Camagüey', -77.918, 21.38, 0.8],
    ],
  },
  {
    mix: 'dutch_caribbean',
    within: 'library.caribbean',
    towns: [['Willemstad', -68.935, 12.106, 0.6]],
  },
  {
    mix: 'mexico_city',
    within: 'library.mexico',
    towns: [['Mexico City', -99.133, 19.433, 1.5]],
  },
  {
    mix: 'mexican_colonial',
    within: 'library.mexico',
    towns: [
      ['Puebla', -98.198, 19.044, 1.3],
      ['Oaxaca', -96.725, 17.061, 1],
      ['Guanajuato', -101.254, 21.017, 0.8],
      ['San Miguel de Allende', -100.743, 20.914, 0.8],
      ['Querétaro', -100.392, 20.593, 1],
      ['Zacatecas', -102.572, 22.774, 0.7],
      ['Morelia', -101.19, 19.702, 1.2],
      ['Campeche', -90.536, 19.845, 0.6],
      ['Mérida', -89.624, 20.967, 1.2],
      ['Izamal', -89.018, 20.932, 0.6],
    ],
  },
  {
    // The wetter south and the pine country kept their tiles.
    mix: 'mexico',
    within: 'library.mexico',
    old: {
      block: { spanish_colonial: 80, spanish_portales: 20 },
      row: { spanish_colonial: 88, local: 12 },
    },
    towns: [
      ['Taxco', -99.605, 18.556, 0.7],
      ['San Cristóbal de las Casas', -92.637, 16.737, 1],
      ['Pátzcuaro', -101.609, 19.515, 0.6],
      ['Tlacotalpan', -95.659, 18.613, 0.6],
    ],
  },
  {
    mix: 'central_american_colonial',
    within: 'library.central_america',
    towns: [
      ['Antigua Guatemala', -90.734, 14.557, 0.9],
      ['Granada', -85.956, 11.93, 0.9],
      ['León', -86.878, 12.435, 0.9],
    ],
  },
  {
    mix: 'caribbean_spanish_main',
    within: 'library.colombia',
    towns: [
      ['Panama City, Casco Viejo', -79.535, 8.952, 0.45],
      ['Cartagena', -75.549, 10.424, 0.8],
      ['Coro', -69.679, 11.408, 0.6],
    ],
  },
  {
    mix: 'central_america',
    within: 'library.colombia',
    towns: [
      ['Santa Cruz de Mompox', -74.426, 9.242, 0.6],
      ['Barichara', -73.223, 6.635, 0.5],
    ],
  },
  {
    mix: 'andean_colonial',
    within: 'library.andes',
    towns: [
      ['Villa de Leyva', -73.525, 5.633, 0.6],
      ['Popayán', -76.606, 2.442, 0.7],
      ['Quito', -78.512, -0.22, 0.9],
      ['Cuenca, Ecuador', -79.004, -2.897, 0.9],
      ['Cusco', -71.979, -13.517, 0.8],
      ['Arequipa', -71.536, -16.399, 0.8],
      ['Ayacucho', -74.224, -13.16, 0.8],
      ['Sucre', -65.26, -19.047, 0.8],
      ['Potosí', -65.753, -19.588, 0.9],
    ],
  },
  {
    mix: 'peruvian_coast',
    within: 'library.andes',
    towns: [['Lima', -77.031, -12.047, 1]],
  },
  {
    mix: 'brazilian_coast',
    within: 'library.brazil',
    towns: [
      ['Salvador', -38.508, -12.973, 0.8],
      ['Olinda', -34.854, -8.013, 0.7],
      ['São Luís', -44.303, -2.529, 0.6],
      ['Ouro Preto', -43.506, -20.387, 0.8],
      ['Diamantina', -43.6, -18.244, 0.5],
      ['Paraty', -44.713, -23.219, 0.5],
    ],
  },
  {
    mix: 'brazil',
    within: 'library.brazil',
    towns: [
      ['Tiradentes', -44.178, -21.11, 0.5],
      ['Goiás', -50.14, -15.934, 0.5],
    ],
  },
  {
    mix: 'british_caribbean',
    within: 'library.caribbean',
    towns: [['Paramaribo', -55.155, 5.826, 0.7]],
  },
  {
    mix: 'sheet_iron_ports',
    within: 'library.chile',
    towns: [['Valparaíso', -71.628, -33.042, 0.7]],
  },
  {
    mix: 'southern_cone',
    within: 'library.southern_south_america',
    towns: [['Colonia del Sacramento', -57.851, -34.472, 0.4]],
  },
];

/**
 * The style mixes of those towns, built from the mixes they are part of.
 * @param {Array<object>} mixes every mix of architecture-mix.mjs and architecture-mix-cities.mjs
 */
export function oldTownMixes(mixes) {
  const byId = new Map(mixes.map((mix) => [mix.id, mix]));
  const seen = new Set();
  return oldTowns.map(({ mix: id, name, within, old, since, towns }) => {
    const mix = byId.get(id);
    if (mix === undefined) throw new Error(`Old towns: no style mix is called ${id}`);
    // A mix may have several groups (its families, or towns built their own way): each needs a name.
    const own = name ?? (seen.has(id) ? `${id}_${within.split('.').pop()}` : id);
    if (seen.has(own)) throw new Error(`Old towns: two groups are called ${own}`);
    seen.add(own);
    const { regions: _regions, places: _places, ...rest } = mix;
    return {
      ...rest,
      id: `${own}_old_towns`,
      title: `Old centres: ${mix.title}`,
      within,
      // All of it is `centre`: inside the walls every plot is one of the old houses, however small,
      // and wherever the map has a gap. Without it a plan for modern towns leaves a small house to
      // its region (architecture-rules.mjs), which is what Kathmandu, Lijiang and Havana are made of.
      places: towns.map(([title, longitude, latitude, reach]) => [
        title,
        longitude,
        latitude,
        reach,
        reach,
      ]),
      ages: OLD_TOWN_AGES,
      counted: true,
      source: 'estimate',
      ...(old !== undefined
        ? { old: { ...mix.old, ...old } }
        : mix.old.block && mix.old.row
          ? { old: { ...mix.old, ...joined(mix.old) } }
          : {}),
      post: { ...mix.post, ...(since ? { block: since, row: since } : infill.post) },
      late: { ...mix.late, ...(since ? { block: since, row: since } : infill.late) },
    };
  });
}
