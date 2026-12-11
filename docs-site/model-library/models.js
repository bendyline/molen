// molen.dev/models/: browse the models Molen's content packs ship. catalog.json, written by
// docs-site/scripts/model-library.mjs, is the index the grid draws; details.json (summaries,
// source paths, pack paths) loads after it, for search and the detail view.
//
// State lives in the URL: ?q=&kind=&type=&region=&sort= for the filters (replaced as they change)
// and #<asset id> for the open model (pushed, so Back closes it).

const PAGE = 120;
const VIEWER = '/play/world-explorer/model.html';
const EXPLORER = '/play/world-explorer/';
const RAW = 'https://raw.githubusercontent.com/bendyline/molen/';
const SINGULAR = {
  landmark: 'Landmark',
  structure: 'Reusable structure',
  vehicle: 'Road vehicle',
  transit: 'Transit vehicle',
  rail: 'Rail vehicle',
  aircraft: 'Aircraft',
  watercraft: 'Watercraft',
  cycle: 'Cycle',
  nature: 'Nature',
};
const SORTS = new Set(['region', 'name', 'tallest', 'footprint', 'detail', 'light']);

const $ = (id) => document.getElementById(id);
const ui = {
  lede: $('lede'),
  search: $('search'),
  kinds: $('kinds'),
  type: $('type'),
  region: $('region'),
  sort: $('sort'),
  count: $('count'),
  loading: $('loading'),
  results: $('results'),
  more: $('more'),
  empty: $('empty'),
  built: $('built'),
  dialog: $('detail'),
  image: $('detail-image'),
  noImage: $('detail-noimage'),
  tabPreview: $('tab-preview'),
  tab3d: $('tab-3d'),
  panelPreview: $('panel-preview'),
  panel3d: $('panel-3d'),
  eyebrow: $('detail-eyebrow'),
  title: $('detail-title'),
  place: $('detail-place'),
  summary: $('detail-summary'),
  actions: $('detail-actions'),
  facts: $('detail-facts'),
  use: $('detail-use'),
  command: $('detail-command'),
  prev: $('prev'),
  next: $('next'),
  close: $('close'),
};

const number = new Intl.NumberFormat('en');
const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
/** Lowercase without accents, so "musee" finds "Musée". */
const fold = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  const mb = bytes / (1024 * 1024);
  return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
}

function formatMeters(value) {
  return `${value >= 100 ? Math.round(value) : value.toFixed(1).replace(/\.0$/, '')} m`;
}

function element(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key in node && typeof value !== 'string') node[key] = value;
    else node.setAttribute(key, value);
  }
  node.append(...children.filter((child) => child !== undefined && child !== null));
  return node;
}

let catalog;
let models = [];
const byId = new Map();
let details;
let detailsLoad;
let view = [];
let rendered = 0;
const state = { q: '', kind: 'all', type: '', region: '', sort: 'region' };

// ---- Loading ----------------------------------------------------------------------------------

async function loadCatalog() {
  const response = await fetch('./catalog.json');
  if (!response.ok) throw new Error(`catalog.json: HTTP ${response.status}`);
  catalog = await response.json();
  const typeLabels = new Map(catalog.landmarkTypes.map((type) => [type.id, type.label]));
  const kindLabels = new Map(catalog.kinds.map((kind) => [kind.id, kind.label]));
  const continentOrder = new Map(catalog.continents.map((name, index) => [name, index]));
  models = catalog.models.map((model) => {
    const country = model.country ? catalog.countries[model.country] : undefined;
    const typeLabel =
      model.kind === 'landmark' ? (typeLabels.get(model.type) ?? model.type) : model.type;
    const entry = {
      ...model,
      typeKey: `${model.kind}:${model.type}`,
      typeLabel,
      kindLabel: kindLabels.get(model.kind) ?? model.kind,
      countryName: country?.name,
      continent: country?.continent,
      continentRank: country ? (continentOrder.get(country.continent) ?? 99) : 100,
    };
    entry.haystack = fold(
      [
        model.title,
        model.id,
        typeLabel,
        model.subtitle,
        country?.name,
        country?.region,
        country?.continent,
        model.country,
        model.pack,
      ]
        .filter(Boolean)
        .join(' '),
    );
    byId.set(model.id, entry);
    return entry;
  });
}

function loadDetails() {
  detailsLoad ??= fetch('./details.json')
    .then((response) => {
      if (!response.ok) throw new Error(`details.json: HTTP ${response.status}`);
      return response.json();
    })
    .then((loaded) => {
      details = loaded;
      for (const model of models) {
        const summary = details[model.id]?.summary;
        if (summary) model.haystack += ` ${fold(summary)}`;
      }
      if (state.q) update({ keepScroll: true });
      return details;
    })
    .catch((error) => {
      console.warn(error);
      details = {};
      return details;
    });
  return detailsLoad;
}

/** The hosted pack index (qualla.com/_a), read once, to find directly downloadable GLBs. */
let hostedIndex;
function hosted() {
  hostedIndex ??= fetch(catalog.hostedIndex)
    .then((response) => (response.ok ? response.json() : undefined))
    .catch(() => undefined);
  return hostedIndex;
}

/**
 * A direct GLB URL when the hosted copy of the model's pack is unzipped (one file per path);
 * undefined when it is served as a zip, or when the hosted index is out of reach (it answers
 * molen.dev only).
 */
async function directGlb(model, path) {
  const index = await hosted();
  const entry = index?.packs?.[model.pack];
  if (!entry || !path || !entry.file.endsWith('/molen-pack.json')) return undefined;
  return new URL(path, new URL(entry.file, catalog.hostedIndex)).href;
}

// ---- Filtering --------------------------------------------------------------------------------

function readState() {
  const params = new URLSearchParams(location.search);
  state.q = params.get('q') ?? '';
  const kind = params.get('kind');
  state.kind = kind && catalog.kinds.some((k) => k.id === kind) ? kind : 'all';
  state.type = params.get('type') ?? '';
  state.region = params.get('region') ?? '';
  const sort = params.get('sort');
  state.sort = sort && SORTS.has(sort) ? sort : 'region';
}

function writeState() {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.kind !== 'all') params.set('kind', state.kind);
  if (state.type) params.set('type', state.type);
  if (state.region) params.set('region', state.region);
  if (state.sort !== 'region') params.set('sort', state.sort);
  const query = params.toString();
  history.replaceState(
    history.state,
    '',
    `${location.pathname}${query ? `?${query}` : ''}${location.hash}`,
  );
}

const typeFilterApplies = () =>
  state.kind === 'all' || state.kind === 'landmark' || state.kind === 'structure';

function matchKind(model) {
  return state.kind === 'all' || model.kind === state.kind;
}
function matchType(model) {
  return !state.type || model.typeKey === state.type;
}
function matchRegion(model) {
  const region = state.region;
  if (!region) return true;
  if (region === 'none') return !model.country;
  if (region.startsWith('c:')) return model.continent === region.slice(2);
  if (region.startsWith('n:')) return model.country === region.slice(2);
  return true;
}
let tokens = [];
function matchQuery(model) {
  return tokens.every((token) => model.haystack.includes(token));
}

const compareTitle = (a, b) => collator.compare(a.title, b.title);
const SORTERS = {
  region: (a, b) =>
    a.continentRank - b.continentRank ||
    collator.compare(a.countryName ?? '', b.countryName ?? '') ||
    compareTitle(a, b),
  name: compareTitle,
  tallest: (a, b) => (b.size?.[2] ?? -1) - (a.size?.[2] ?? -1) || compareTitle(a, b),
  footprint: (a, b) =>
    (b.size ? b.size[0] * b.size[1] : -1) - (a.size ? a.size[0] * a.size[1] : -1) ||
    compareTitle(a, b),
  detail: (a, b) => (b.triangles ?? -1) - (a.triangles ?? -1) || compareTitle(a, b),
  light: (a, b) =>
    (a.bytes ?? Number.POSITIVE_INFINITY) - (b.bytes ?? Number.POSITIVE_INFINITY) ||
    compareTitle(a, b),
};

/** Each control's options count what the other filters leave, so a choice never leads nowhere. */
function renderFacets() {
  const kindCounts = new Map();
  const typeCounts = new Map();
  const continentCounts = new Map();
  const countryCounts = new Map();
  let regionTotal = 0;
  let unlocated = 0;
  let typeTotal = 0;
  for (const model of models) {
    if (!matchQuery(model)) continue;
    const kind = matchKind(model);
    const type = matchType(model);
    const region = matchRegion(model);
    if (type && region) kindCounts.set(model.kind, (kindCounts.get(model.kind) ?? 0) + 1);
    if (kind && region && (model.kind === 'landmark' || model.kind === 'structure')) {
      typeCounts.set(model.typeKey, (typeCounts.get(model.typeKey) ?? 0) + 1);
      typeTotal++;
    }
    if (kind && type) {
      regionTotal++;
      if (model.country) {
        continentCounts.set(model.continent, (continentCounts.get(model.continent) ?? 0) + 1);
        countryCounts.set(model.country, (countryCounts.get(model.country) ?? 0) + 1);
      } else unlocated++;
    }
  }

  const kindTotal = [...kindCounts.values()].reduce((sum, value) => sum + value, 0);
  const buttons = [{ id: 'all', label: 'All models', count: kindTotal }].concat(
    catalog.kinds.map((kind) => ({ ...kind, count: kindCounts.get(kind.id) ?? 0 })),
  );
  ui.kinds.querySelectorAll('button').forEach((button) => {
    button.remove();
  });
  for (const kind of buttons) {
    const button = element(
      'button',
      {
        type: 'button',
        'aria-pressed': String(state.kind === kind.id),
        'aria-controls': 'results',
        disabled: kind.count === 0 && state.kind !== kind.id,
      },
      kind.label,
      element('span', { text: number.format(kind.count) }),
    );
    button.addEventListener('click', () => {
      state.kind = kind.id;
      if (!typeFilterApplies()) state.type = '';
      update();
    });
    ui.kinds.append(button);
  }

  ui.type.closest('label').hidden = !typeFilterApplies();
  const typeOptions = [
    element('option', { value: '', text: `All types (${number.format(typeTotal)})` }),
  ];
  const landmarkTypes = catalog.landmarkTypes.map((type) => ({
    key: `landmark:${type.id}`,
    label: type.label,
  }));
  const structureTypes = [
    ...new Set(models.filter((m) => m.kind === 'structure').map((m) => m.type)),
  ]
    .sort()
    .map((type) => ({ key: `structure:${type}`, label: `${type} structures` }));
  for (const type of [...landmarkTypes, ...structureTypes]) {
    const count = typeCounts.get(type.key) ?? 0;
    if (count === 0 && state.type !== type.key) continue;
    typeOptions.push(
      element('option', { value: type.key, text: `${type.label} (${number.format(count)})` }),
    );
  }
  ui.type.replaceChildren(...typeOptions);
  ui.type.value = state.type;

  const regionOptions = [
    element('option', { value: '', text: `All regions (${number.format(regionTotal)})` }),
  ];
  const byContinent = new Map();
  for (const [code, country] of Object.entries(catalog.countries)) {
    const list = byContinent.get(country.continent) ?? [];
    list.push({ code, ...country });
    byContinent.set(country.continent, list);
  }
  for (const continent of catalog.continents) {
    const count = continentCounts.get(continent) ?? 0;
    if (count === 0 && state.region !== `c:${continent}`) continue;
    regionOptions.push(
      element('option', {
        value: `c:${continent}`,
        text: `${continent} (${number.format(count)})`,
      }),
    );
    const countries = (byContinent.get(continent) ?? []).sort((a, b) =>
      collator.compare(a.name, b.name),
    );
    for (const country of countries) {
      const n = countryCounts.get(country.code) ?? 0;
      if (n === 0 && state.region !== `n:${country.code}`) continue;
      regionOptions.push(
        element('option', {
          value: `n:${country.code}`,
          text: ` ${country.name} (${number.format(n)})`,
        }),
      );
    }
  }
  if (unlocated > 0 || state.region === 'none')
    regionOptions.push(
      element('option', { value: 'none', text: `No location (${number.format(unlocated)})` }),
    );
  ui.region.replaceChildren(...regionOptions);
  ui.region.value = state.region;
  ui.sort.value = state.sort;
}

function update({ keepScroll = false } = {}) {
  tokens = fold(state.q).split(/\s+/).filter(Boolean);
  if (!typeFilterApplies()) state.type = '';
  view = models.filter(
    (model) => matchKind(model) && matchType(model) && matchRegion(model) && matchQuery(model),
  );
  view.sort(SORTERS[state.sort]);
  renderFacets();
  writeState();
  ui.count.textContent = `${number.format(view.length)} of ${number.format(models.length)} models`;
  ui.empty.hidden = view.length > 0;
  ui.results.replaceChildren();
  rendered = 0;
  groupCounts = state.sort === 'region' ? countGroups(view) : undefined;
  lastGroup = { continent: undefined, country: undefined };
  appendPage();
  if (!keepScroll && window.scrollY > ui.results.offsetTop)
    window.scrollTo({ top: ui.kinds.offsetTop - 12 });
}

// ---- The grid ---------------------------------------------------------------------------------

let groupCounts;
let lastGroup = { continent: undefined, country: undefined };

function countGroups(list) {
  const counts = new Map();
  for (const model of list) {
    const continent = model.continent ?? 'No location';
    counts.set(continent, (counts.get(continent) ?? 0) + 1);
    if (model.country)
      counts.set(`n:${model.country}`, (counts.get(`n:${model.country}`) ?? 0) + 1);
  }
  return counts;
}

function groupHeaders(model) {
  const headers = [];
  const continent = model.continent ?? 'No location';
  if (continent !== lastGroup.continent) {
    lastGroup = { continent, country: undefined };
    headers.push(
      element(
        'li',
        { class: 'group continent' },
        element('h2', { text: continent }),
        element('span', { text: `${number.format(groupCounts.get(continent) ?? 0)} models` }),
      ),
    );
  }
  if (model.country && model.country !== lastGroup.country) {
    lastGroup.country = model.country;
    headers.push(
      element(
        'li',
        { class: 'group' },
        element('h2', { text: model.countryName }),
        element('span', { text: number.format(groupCounts.get(`n:${model.country}`) ?? 0) }),
      ),
    );
  }
  return headers;
}

function cardMeta(model) {
  if (model.kind === 'landmark')
    return model.countryName ? `${model.typeLabel} · ${model.countryName}` : model.typeLabel;
  if (model.kind === 'structure') return `${model.type} structure`;
  return model.subtitle ?? SINGULAR[model.kind] ?? model.kindLabel;
}

function card(model) {
  const thumb = model.thumb
    ? element('img', {
        src: model.thumb,
        alt: '',
        loading: 'lazy',
        decoding: 'async',
        width: '640',
        height: '400',
      })
    : element('span', { class: 'placeholder', text: 'No preview yet' });
  return element(
    'li',
    {},
    element(
      'a',
      { class: 'card', href: `#${model.id}` },
      element('span', { class: 'thumb' }, thumb),
      element(
        'span',
        { class: 'card-copy' },
        element('h3', { text: model.title }),
        element('p', { text: cardMeta(model) }),
      ),
    ),
  );
}

function appendPage() {
  const end = Math.min(view.length, rendered + PAGE);
  const fragment = document.createDocumentFragment();
  for (let index = rendered; index < end; index++) {
    const model = view[index];
    if (groupCounts) fragment.append(...groupHeaders(model));
    fragment.append(card(model));
  }
  ui.results.append(fragment);
  rendered = end;
}

new IntersectionObserver(
  (entries) => {
    if (entries.some((entry) => entry.isIntersecting) && rendered < view.length) appendPage();
  },
  { rootMargin: '1200px 0px' },
).observe(ui.more);

// ---- The detail view --------------------------------------------------------------------------

let current;
let media = 'preview';
let openedByClick = false;
let detailRevision = 0;

function setMedia(mode) {
  media = mode;
  ui.tabPreview.setAttribute('aria-selected', String(mode === 'preview'));
  ui.tab3d.setAttribute('aria-selected', String(mode === '3d'));
  ui.panelPreview.hidden = mode !== 'preview';
  ui.panel3d.hidden = mode !== '3d';
  if (mode === '3d' && current) {
    const src = `${VIEWER}?asset=${encodeURIComponent(current.id)}&embed=1`;
    let frame = ui.panel3d.querySelector('iframe');
    if (!frame) {
      frame = element('iframe', { title: '3D view', allow: 'fullscreen' });
      ui.panel3d.append(frame);
    }
    if (frame.getAttribute('src') !== src) frame.setAttribute('src', src);
  }
  if (current) renderActions(current, details?.[current.id]);
}

function copyButton(text, label = 'Copy') {
  const button = element('button', { type: 'button', class: 'inline-copy', text: label });
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Copy failed';
    }
    setTimeout(() => {
      button.textContent = label;
    }, 1600);
  });
  return button;
}

function fact(label, ...value) {
  return [element('dt', { text: label }), element('dd', {}, ...value)];
}

function link(href, text, props = {}) {
  return element('a', { href, ...props }, text);
}

function coordinates([longitude, latitude]) {
  const lat = `${Math.abs(latitude).toFixed(4)}° ${latitude >= 0 ? 'N' : 'S'}`;
  const lon = `${Math.abs(longitude).toFixed(4)}° ${longitude >= 0 ? 'E' : 'W'}`;
  return link(
    `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`,
    `${lat}, ${lon}`,
  );
}

function renderActions(model, detail) {
  const revision = detailRevision;
  const archive = catalog.archives[model.pack] ?? {};
  const actions = [];
  if (media === 'preview')
    actions.push(
      element('button', {
        type: 'button',
        class: 'button primary',
        text: 'View in 3D',
        onclick: () => setMedia('3d'),
      }),
    );
  else
    actions.push(
      link(`${VIEWER}?asset=${encodeURIComponent(model.id)}`, 'Open the viewer ↗', {
        class: 'button primary',
        target: '_blank',
        rel: 'noopener',
      }),
    );
  // Hidden until the hosted index says the model's pack is unzipped (a direct file URL).
  const glb = link('#', 'Download GLB', { class: 'button', hidden: true, download: '' });
  actions.push(glb);
  if (archive.zip) {
    const zip = link(archive.zip, 'Archive zip', { class: 'button' });
    if (archive.bytes) zip.append(' ', element('small', { text: formatBytes(archive.bytes) }));
    actions.push(zip);
  }
  if (model.explore)
    actions.push(link(`${EXPLORER}?${model.explore}`, 'See it in the world', { class: 'button' }));
  ui.actions.replaceChildren(...actions);
  void directGlb(model, detail?.path).then((url) => {
    if (!url || revision !== detailRevision) return;
    glb.href = url;
    glb.hidden = false;
    if (model.bytes) glb.append(' ', element('small', { text: formatBytes(model.bytes) }));
  });
}

function renderDetail(model, detail) {
  const repo = catalog.repository;
  const commit = catalog.commit;
  ui.eyebrow.textContent =
    model.kind === 'landmark'
      ? `Landmark · ${model.typeLabel}`
      : (SINGULAR[model.kind] ?? model.kindLabel);
  ui.title.textContent = model.title;
  const place = [];
  if (model.countryName)
    place.push(`${model.countryName} · ${catalog.countries[model.country].region}`);
  else if (model.subtitle) place.push(model.subtitle);
  ui.place.replaceChildren(
    place.join(''),
    ...(model.at ? [place.length ? ' · ' : '', coordinates(model.at)] : []),
  );
  ui.place.hidden = ui.place.textContent === '';
  ui.summary.textContent = detail?.summary ?? (details ? '' : 'Loading…');
  ui.summary.hidden = ui.summary.textContent === '';

  // Preview: the thumbnail at once, the full-size image from GitHub when it arrives.
  const preview = detail?.preview;
  ui.noImage.hidden = Boolean(preview || model.thumb);
  ui.image.hidden = !(preview || model.thumb);
  ui.image.alt = `Preview of ${model.title}`;
  if (model.thumb) ui.image.src = model.thumb;
  else ui.image.removeAttribute('src');
  if (preview) {
    const full = new Image();
    const revision = detailRevision;
    full.onload = () => {
      if (revision === detailRevision) ui.image.src = full.src;
    };
    full.src = `${RAW}${commit}/${preview}`;
  }

  renderActions(model, detail);

  const facts = [];
  if (model.size) {
    const [width, depth, height] = model.size;
    facts.push(
      ...fact(
        'Size',
        `${formatMeters(width)} wide · ${formatMeters(depth)} deep · ${formatMeters(height)} tall`,
      ),
    );
  }
  if (model.triangles)
    facts.push(
      ...fact(
        'Detail',
        `${number.format(model.triangles)} triangles${model.materials ? ` · ${model.materials} materials` : ''}`,
      ),
    );
  if (model.bytes) facts.push(...fact('GLB', formatBytes(model.bytes)));
  if (model.lods?.length)
    facts.push(...fact('Detail levels', [...model.lods].reverse().join(', ')));
  facts.push(...fact('Asset ID', element('code', { text: model.id }), copyButton(model.id)));
  if (detail?.entityType && detail.entityType !== model.id)
    facts.push(
      ...fact(
        'Entity type',
        element('code', { text: detail.entityType }),
        copyButton(detail.entityType),
      ),
    );
  else if (detail?.entityType) facts.push(...fact('Entity type', 'Same as the asset ID'));
  facts.push(...fact('Pack', element('code', { text: model.pack })));
  if (model.wikidata)
    facts.push(
      ...fact('Wikidata', link(`https://www.wikidata.org/wiki/${model.wikidata}`, model.wikidata)),
    );
  const sources = [];
  if (detail?.source)
    sources.push(link(`${repo}/tree/${commit}/${detail.source}`, 'Source bundle'));
  if (preview) sources.push(' · ', link(`${RAW}${commit}/${preview}`, 'Full-size preview'));
  if (sources.length) facts.push(...fact('Source', ...sources));
  ui.facts.replaceChildren(...facts);

  const archive = catalog.archives[model.pack] ?? {};
  const entity = model.pack === 'molen.entities';
  ui.use.replaceChildren(
    ...(entity
      ? [
          'Fetch the entities pack; it adds this model and its entity type to your project. See ',
          link('/guide/entities', 'reusable entities'),
          '.',
        ]
      : [
          'Fetch the default style pack with the archive that holds this model; the model loads from the archive when a scene uses it. See ',
          link('/guide/project', 'projects'),
          '.',
        ]),
  );
  ui.command.textContent = `npx molen pack fetch ${archive.index ?? ''} ${(archive.fetch ?? [model.pack]).join(' ')}`;

  const index = view.indexOf(model);
  ui.prev.disabled = index <= 0;
  ui.next.disabled = index < 0 || index >= view.length - 1;
}

async function openModel(id) {
  const model = byId.get(id);
  if (!model) {
    if (ui.dialog.open) ui.dialog.close();
    return;
  }
  current = model;
  detailRevision++;
  document.title = `${model.title} · Molen models`;
  renderDetail(model, details?.[id]);
  if (media === '3d') setMedia('3d');
  if (!ui.dialog.open) ui.dialog.showModal();
  if (!details) {
    const revision = detailRevision;
    await loadDetails();
    if (revision === detailRevision) renderDetail(model, details[id]);
  }
}

function step(offset) {
  if (!current) return;
  const index = view.indexOf(current);
  const next = view[index + offset];
  if (!next) return;
  history.replaceState(history.state, '', `#${next.id}`);
  void openModel(next.id);
}

function closeModel() {
  if (ui.dialog.open) ui.dialog.close();
}

ui.dialog.addEventListener('close', () => {
  current = undefined;
  media = 'preview';
  setMedia('preview');
  ui.panel3d.replaceChildren();
  document.title = 'Molen models';
  if (location.hash) {
    if (openedByClick) history.back();
    else history.replaceState(history.state, '', `${location.pathname}${location.search}`);
  }
  openedByClick = false;
});
ui.dialog.addEventListener('click', (event) => {
  if (event.target === ui.dialog) closeModel();
});
ui.dialog.addEventListener('keydown', (event) => {
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
  if (event.key === 'ArrowLeft') step(-1);
  else if (event.key === 'ArrowRight') step(1);
});
ui.close.addEventListener('click', closeModel);
ui.prev.addEventListener('click', () => step(-1));
ui.next.addEventListener('click', () => step(1));
ui.tabPreview.addEventListener('click', () => setMedia('preview'));
ui.tab3d.addEventListener('click', () => setMedia('3d'));
for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const text = $(button.dataset.copy).textContent;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Copy failed';
    }
    setTimeout(() => {
      button.textContent = 'Copy';
    }, 1600);
  });
}

ui.results.addEventListener('click', (event) => {
  if (event.target.closest('a.card')) openedByClick = true;
});
window.addEventListener('hashchange', () => {
  const id = decodeURIComponent(location.hash.slice(1));
  if (id) void openModel(id);
  else closeModel();
});

// ---- Controls ---------------------------------------------------------------------------------

let searchTimer;
ui.search.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.q = ui.search.value.trim();
    if (state.q) void loadDetails();
    update();
  }, 120);
});
ui.type.addEventListener('change', () => {
  state.type = ui.type.value;
  update();
});
ui.region.addEventListener('change', () => {
  state.region = ui.region.value;
  update();
});
ui.sort.addEventListener('change', () => {
  state.sort = ui.sort.value;
  update();
});

function describe() {
  const count = (...kinds) => models.filter((model) => kinds.includes(model.kind)).length;
  const parts = [
    [count('landmark'), 'landmarks'],
    [count('structure'), 'reusable structures'],
    [count('vehicle', 'transit', 'rail', 'cycle', 'watercraft'), 'vehicles and boats'],
    [count('aircraft'), 'aircraft'],
    [count('nature'), 'trees and rocks'],
  ]
    .filter(([n]) => n > 0)
    .map(([n, label]) => `${number.format(n)} ${label}`);
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0];
  ui.lede.textContent =
    `${list} from Molen's content packs. Look at any of them in 3D, download its GLB, ` +
    'or fetch its pack into your project.';
  ui.built.replaceChildren(
    'Catalog built from ',
    link(`${catalog.repository}/tree/${catalog.commit}`, catalog.commit.slice(0, 10)),
    '.',
  );
}

async function main() {
  try {
    await loadCatalog();
  } catch (error) {
    ui.loading.textContent = `The catalog could not be loaded (${error.message}). Reload to try again.`;
    return;
  }
  readState();
  ui.search.value = state.q;
  describe();
  ui.loading.hidden = true;
  ui.results.setAttribute('aria-busy', 'false');
  update({ keepScroll: true });
  const id = decodeURIComponent(location.hash.slice(1));
  if (id) void openModel(id);
  // Summaries make search richer; read them once the grid is up.
  if ('requestIdleCallback' in window)
    requestIdleCallback(() => void loadDetails(), { timeout: 3000 });
  else setTimeout(() => void loadDetails(), 1500);
}

void main();
