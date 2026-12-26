/**
 * Style mixes as a regional catalog holds them: architecture-mix.mjs's shares of each architectural
 * style as weighted tables (`styleMixes`), and the conditions that say which buildings read which
 * table (`stylePlans`), written once for every place (molen-worldgen-earth's regional-styles.ts
 * puts the two together, ahead of a region's construction family).
 *
 * A share is worked out here: a period's share of the dwellings, weighted for a dense core or the
 * rest of the town (`SETTING_FACTORS`), times the style's share of what that period built. In a
 * core (`setting: 'core'`, decided on the building density round a footprint) nearly every
 * building reads a table; elsewhere it is the blocks of flats, the tall, the public and the rows,
 * and houses stay their family's.
 *
 * The middle of a city that lists a `centre` is `downtown`: it reads the core's tables, and there
 * every plot is a shop or a tenement, touching its neighbours or not.
 *
 * Gotchas:
 * - A small free-standing building in a core is matched only in a town of masonry. The dense
 *   suburbs of Japan are as built-up as an old European centre, and what tells them apart is that
 *   their houses stand clear of each other: a core's plots are read by their party walls, storeys
 *   or size.
 * - A slim tall building has too little ground to be read as a tower, so the bands for tall
 *   buildings come first and name the `storeys` a style must have been built to.
 * - `local` is the region's family. A mix of regions of several families is written once per
 *   family, since a mix names its local styles.
 */
import { SETTING_FACTORS } from './architecture-mix.mjs';
import { precedentStyles, SMALL_PLOT, worldStyleId } from './architecture-styles.mjs';

const PERIODS = ['old', 'mid', 'post', 'late'];
/** A style below this share of a table is left out: it would cost an entry and never be seen. */
const LEAST_SHARE = 0.015;

/** The styles of a kind of building in a setting, as shares of 1. */
export function mixTable(mix, kind, setting) {
  const table = {};
  PERIODS.forEach((period, index) => {
    const styles = mix[period]?.[kind];
    const weight = mix.ages[index] * (mix.counted ? 1 : SETTING_FACTORS[setting][index]);
    if (styles === undefined || !(weight > 0)) return;
    const total = Object.values(styles).reduce((sum, share) => sum + share, 0);
    for (const [style, share] of Object.entries(styles))
      table[style] = (table[style] ?? 0) + (weight * share) / total;
  });
  const sum = Object.values(table).reduce((total, share) => total + share, 0);
  return Object.fromEntries(Object.entries(table).map(([style, share]) => [style, share / sum]));
}

/** A table's style by its archstyle id: a world style, or a named precedent of the style catalog. */
const styleId = (style) => precedentStyles[style] ?? worldStyleId(style);

/** A table for the catalog: whole percents, largest first, without what nobody would see. */
function written(table) {
  const sum = Object.values(table).reduce((total, share) => total + share, 0);
  const kept = Object.entries(table).filter(([, share]) => share / sum >= LEAST_SHARE);
  const total = kept.reduce((all, [, share]) => all + share, 0);
  return Object.fromEntries(
    kept
      .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
      .map(([style, share]) => [
        style === 'local' ? style : styleId(style),
        Math.round((100 * share) / total),
      ]),
  );
}

/** The tables of a mix, named as `stylePlan`'s rules ask for them. */
export function mixTables(mix) {
  return {
    ...Object.fromEntries(
      ['core', 'town'].flatMap((setting) =>
        ['block', 'row', 'grand'].map((kind) => [
          `${setting}.${kind}`,
          written(mixTable(mix, kind, setting)),
        ]),
      ),
    ),
    ...(mix.tower !== undefined ? { tower: written(mix.tower) } : {}),
    ...(mix.house !== undefined ? { house: written(mix.house) } : {}),
  };
}

/** The building types a plan's rules name for a region's own styles. */
export const LOCAL_TYPES = ['tower', 'civic', 'commercial', 'attached', 'apartments', 'detached'];

/**
 * The kinds of town. They differ where family rules do: in a town of the older kind
 * (`traditional`) a tower starts higher, and an unexplained large footprint is a block of flats,
 * not a shop or an office. `highrise` towns build their flats as slim towers: of ten buildings of
 * nine storeys or more in São Paulo or Istanbul four are towers, where in Barcelona or Paris they
 * are the tallest of the ordinary blocks.
 */
export const STYLE_PLANS = {
  traditional: { title: 'Towns built in masonry', traditional: true, highrise: false },
  highrise: { title: 'Towns of masonry with towers of flats', traditional: true, highrise: true },
  modern: { title: 'Towns built since steel and concrete', traditional: false, highrise: true },
};

/** Families of masonry towns that build high. */
const HIGHRISE_FAMILIES = [
  'anatolian',
  'andean',
  'arid',
  'brazilian',
  'latin',
  'levantine',
  'sahelian',
  'southern_cone',
];

/** The plan of a family's towns. */
export const stylePlanOf = (family) =>
  family.urban !== 'traditional'
    ? 'modern'
    : HIGHRISE_FAMILIES.includes(family.id)
      ? 'highrise'
      : 'traditional';

/** Which buildings read which table, in a kind of town (`STYLE_PLANS`). */
export function stylePlan({ traditional, highrise }, kit) {
  const { classes, untyped, attachedLabel, towerArea } = kit;
  const large = traditional ? 'apartments' : 'commercial';
  const residential = [...classes.detached, ...classes.attached];
  // Everything whose use has a building type of its own, which a party wall does not change.
  const special = [...classes.civic, ...classes.industrial, ...classes.farm, ...classes.worship];
  const apart = ['industrial', 'farmyard', 'railway', 'port', ...kit.civicLand, ...kit.parkLand];
  const rule = (shares, local, when, storeys) => ({
    when,
    shares: typeof shares === 'string' ? { [shares]: 1 } : shares,
    ...(storeys !== undefined ? { storeys } : {}),
    local,
  });
  const DENSE = ['core', 'downtown'];
  const core = (shares, local, when) => rule(shares, local, { setting: DENSE, ...when });
  // Buildings of flats or offices in bands of height, tallest first: `[storeys, meters, share of
  // them that is a tower's]`. Where few flats are towers, those are told by their size alone.
  const bands = [
    [14, 45, 0.7],
    [9, 30, 0.4],
    [6, 21, 0],
  ];
  const tall = (setting, table) =>
    bands.flatMap(([storeys, height, share]) =>
      [{ levelsMin: storeys }, { heightMin: height }].map((high) =>
        rule(
          !highrise || share === 0
            ? table
            : { [table]: Math.round((1 - share) * 10) / 10, tower: share },
          'apartments',
          {
            ...setting,
            class: [
              ...new Set([
                ...classes.commercial,
                ...residential,
                ...classes.apartments,
                ...untyped,
                attachedLabel,
              ]),
            ],
            notClass: special,
            notContextClass: apart,
            ...high,
          },
          storeys,
        ),
      ),
    );
  const grandBlock = { 'core.grand': 0.5, 'core.block': 0.5 };
  return [
    ...[{ heightMin: traditional ? 50 : 35 }, { levelsMin: traditional ? 15 : 11 }].map((tall) =>
      rule('tower', 'tower', { class: classes.tower, ...tall, areaMin: towerArea }),
    ),
    ...tall({ setting: DENSE }, 'core.block'),
    ...tall({}, 'town.block'),
    // A dense core. A public building of many storeys is an office block with a public name.
    ...(!highrise
      ? []
      : [{ levelsMin: 7 }, { heightMin: 32 }].map((high) =>
          rule(
            { 'core.grand': 0.5, 'core.block': 0.5 },
            'civic',
            { setting: DENSE, class: classes.civic, areaMin: 150, ...high },
            7,
          ),
        )),
    core('core.grand', 'civic', { class: classes.civic, areaMin: 150 }),
    core('core.grand', 'civic', { class: untyped, contextClass: kit.civicLand, areaMin: 150 }),
    // Banks, head offices, exchanges and grand hotels.
    ...[{ levelsMin: 3 }, { heightMin: 12 }].map((tall) =>
      core(grandBlock, 'commercial', { class: classes.commercial, areaMin: 900, ...tall }),
    ),
    // A mapped single storey over more than a house plot is a market hall, a supermarket or a
    // yard's shed; no style here is built that way.
    ...[{ levelsMax: 1 }, { heightMax: 5 }].map((low) =>
      core('local', 'commercial', {
        class: [...untyped, ...classes.commercial],
        ...low,
        areaMin: SMALL_PLOT,
      }),
    ),
    core('core.row', 'attached', { class: classes.attached, areaMax: 450 }),
    core('core.row', 'attached', {
      class: [attachedLabel],
      notClass: special,
      notContextClass: apart,
      areaMax: SMALL_PLOT,
    }),
    core('core.block', 'commercial', { class: classes.commercial, areaMin: 60 }),
    core('core.block', 'apartments', { class: ['apartments', 'dormitory'] }),
    core('core.block', large, {
      class: [attachedLabel],
      notClass: special,
      notContextClass: apart,
    }),
    ...[{ levelsMin: 3 }, { heightMin: 10 }, { areaMin: 250 }].map((big) =>
      core('core.block', large, {
        class: [...residential, ...untyped],
        notContextClass: apart,
        ...big,
      }),
    ),
    // In a town of masonry what is left is a wing or a court building of its blocks. Elsewhere it
    // is a house among houses, however close (Tokyo's suburbs), and stays its family's, except
    // downtown.
    rule('core.row', 'attached', {
      setting: traditional ? DENSE : ['downtown'],
      class: [...residential, ...untyped],
      notContextClass: apart,
      areaMin: traditional ? 60 : 35,
    }),
    // The rest of the town. Half its public buildings and three in five of its rows are plain
    // ones, of no style a passer-by would name.
    rule({ 'town.grand': 0.5, local: 0.5 }, 'civic', { class: classes.civic, areaMin: 300 }),
    rule('town.block', 'apartments', { class: ['apartments', 'dormitory'] }),
    ...[{ levelsMin: 4 }, { heightMin: 12 }].flatMap((tall) => [
      rule('town.block', 'commercial', { class: classes.commercial, ...tall }),
      rule('town.block', large, {
        class: [...residential, ...untyped, attachedLabel],
        notClass: special,
        notContextClass: apart,
        ...tall,
      }),
    ]),
    rule({ 'town.row': 0.4, local: 0.6 }, 'attached', {
      class: [...classes.attached, attachedLabel],
      notClass: [...special, ...classes.commercial],
      notContextClass: [...apart, 'commercial', 'retail'],
      areaMax: 450,
    }),
    rule('house', 'detached', { class: classes.detached, areaMax: 500 }),
    rule('house', 'detached', { class: untyped, contextClass: ['residential'], areaMax: 400 }),
  ];
}
