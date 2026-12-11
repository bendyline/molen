// molen.dev/models/: a browsable catalog of every model the content packs ship, so someone
// building on Molen can find one to reuse. It covers the landmark and reusable-structure models of
// the default style pack (`molen.worldgen.default` and its regional model archives) and the
// vehicles, aircraft and nature models of `molen.entities`.
//
//   /models/                 the page: docs-site/model-library/, plain static files
//   /models/catalog.json     one entry per model: title, kind, type, country, size, detail, the
//                            pack and archive that carry its GLB, and its source bundle
//   /models/t/<hash>.webp    640×400 card thumbnails cut from each bundle's tracked preview
//
// stage-hosted.mjs runs this after it stages the content packs, because an entry names the
// archive that carries its model, and those names come from that build: the worldgen core's
// model-archives routes say which archive holds a model, and the index the Site workflow publishes
// as the rolling `packs` release (examples/world-explorer/public/packs/index.json) names its zip.
//
// Full-size previews and source links point at GitHub at the deployed commit: the previews
// total over 500 MB, and Pages publishes at most 1 GB. At run time the page asks the hosted pack
// index (qualla.com/_a) whether an archive is served unzipped, which gives a direct GLB link; the
// release zip is always offered. The 3D view is the world-explorer sample's model.html, which reads
// those same hosted packs.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { copyFile, cp, mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { availableParallelism } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { openFilePack } from '@bendyline/molen-pack/node';

export const REPO_URL = 'https://github.com/bendyline/molen';
export const RELEASE_INDEX = `${REPO_URL}/releases/download/packs/index.json`;
export const CORE_INDEX = 'https://molen.dev/packs/index.json';
const RELEASE_BASE = `${REPO_URL}/releases/download/packs/`;
const STYLE_PACK = 'molen.worldgen.default';
const ENTITIES_PACK = 'molen.entities';

/** Card thumbnails. Bump `version` to recut every thumbnail. */
const THUMB = { width: 640, height: 400, quality: 72, effort: 4, version: 2 };
/** The exterior half of an entity preview (packages/entities/scripts/preview-fleet.mjs). */
const ENTITY_EXTERIOR = { left: 0, top: 0, width: 536, height: 360 };
const PREVIEWS = ['preview.png', 'site-preview.png', 'native-preview.webp'];

/** The kinds a reader filters by, in display order. */
export const KINDS = [
  { id: 'landmark', label: 'Landmarks' },
  { id: 'structure', label: 'Reusable structures' },
  { id: 'vehicle', label: 'Road vehicles' },
  { id: 'transit', label: 'Transit' },
  { id: 'rail', label: 'Rail' },
  { id: 'aircraft', label: 'Aircraft' },
  { id: 'watercraft', label: 'Watercraft' },
  { id: 'cycle', label: 'Cycles' },
  { id: 'nature', label: 'Nature' },
];
const ENTITY_KINDS = {
  vehicles: 'vehicle',
  transit: 'transit',
  rail: 'rail',
  aircraft: 'aircraft',
  watercraft: 'watercraft',
  cycles: 'cycle',
  nature: 'nature',
};

/**
 * Landmark types, tried in order against the title. A name is evidence, not a survey: "Tower
 * Bridge" is a bridge because bridges are tried first. A structure-catalog candidate's own
 * category wins over its title (CATALOG_TYPES).
 */
export const LANDMARK_TYPES = [
  {
    id: 'bridge',
    label: 'Bridges',
    test: /\b(bridges?|viaduct|aqueduct|causeway|footbridge|pont|puente|ponte|brücke)\b/i,
  },
  {
    id: 'industry',
    label: 'Industry and infrastructure',
    test: /\b(power|generating|pumping|sewage|water)\s+(station|works|plant)\b/i,
  },
  {
    id: 'transport',
    label: 'Stations and transport',
    test: /\b(station|terminal|terminus|airport|depot|railway|metro|subway|funicular|bahnhof|hauptbahnhof|gare|estación|stazione)\b/i,
  },
  {
    id: 'stadium',
    label: 'Stadiums and arenas',
    test: /\b(stadium|stadion|estadio|stade|arena|ballpark|field|coliseum|colosseum|amphitheat(re|er)|velodrome|racecourse|speedway|bullring)\b/i,
  },
  {
    id: 'maritime',
    label: 'Lighthouses and harbours',
    test: /\b(lighthouse|light|lightship|harbou?r|pier|wharf|docks?|quay|marina|breakwater|locks?|canal|jetty|seawall)\b/i,
  },
  {
    id: 'industry',
    label: 'Industry and infrastructure',
    test: /\b(dam|barrage|reservoir|power|plant|mill|mine|colliery|factory|works|brewery|distillery|refinery|silo|grain elevator|chimney|gasometer|gasholder|water tower|windmill|watermill|kiln|foundry|warehouse|antenna|telescope|observatory|radar|transmitter|mast|engine house|cooling tower)\b/i,
  },
  {
    id: 'religious',
    label: 'Places of worship',
    test: /\b(church|cathedral|chapel|abbey|basilica|minster|kirk|priory|convent|monastery|mosque|masjid|jami|camii?|temple|shrine|synagogue|pagoda|stupa|gurdwara|mandir|wat|mission|oratory|baptistery|sanctuary|kirche|dom|église|eglise|iglesia|chiesa|catedral|duomo|tempel|gompa|dzong|lavra|sobor|kloster)\b/i,
  },
  {
    id: 'castle',
    label: 'Castles and forts',
    test: /\b(castles?|castello|castillo|fort|fortress|fortifications?|citadel|citadelle|kremlin|kasbah|alcazaba|bastion|ramparts?|city walls?|walls|gate|gatehouse|keep|burg|schloss)\b/i,
  },
  {
    id: 'civic',
    label: 'Culture and civic',
    test: /\b(museum|museo|musée|gallery|library|biblioteca|theat(re|er)|opera|concert|auditorium|university|college|school|academy|institute|hospital|city hall|town hall|rathaus|capitol|parliament|legislative|courthouse|law courts|market|bazaar|souk|hotel|bank|exchange|post office|custom ?house|embassy|ministry|senate|pavilion|exhibition|conservatory|planetarium|aquarium|casino|arcade|baths?|hammam)\b/i,
  },
  {
    id: 'palace',
    label: 'Palaces and houses',
    test: /\b(palace|palacio|palazzo|palais|château|chateau|manor|mansion|villa|house|hall|residence|lodge|cottage|homestead|farmhouse|estate)\b/i,
  },
  {
    id: 'monument',
    label: 'Monuments and memorials',
    test: /\b(monument|memorial|statue|obelisk|arch|triumphal|column|mausoleum|tomb|pyramid|cenotaph|fountain|cross|pillar|stele|sphinx|colossus)\b/i,
  },
  {
    id: 'archaeology',
    label: 'Archaeological sites',
    test: /\b(archaeological|ruins?|excavations?|henge|cairn|barrow|acropolis|forum|agora)\b/i,
  },
  {
    id: 'tower',
    label: 'Towers and skyscrapers',
    test: /\b(towers?|torre|tour|turm|skyscraper|needle|spire|building|campanile|belfry|minaret)\b/i,
  },
];
const OTHER_TYPE = { id: 'other', label: 'Other landmarks' };
const CATALOG_TYPES = {
  bridge: 'bridge',
  skyscraper: 'tower',
  tower: 'tower',
  castle: 'castle',
  cathedral: 'religious',
  mosque: 'religious',
  temple: 'religious',
  lighthouse: 'maritime',
  stadium: 'stadium',
  museum: 'civic',
  railway_station: 'transport',
  dam: 'industry',
  palace: 'palace',
  monument: 'monument',
};
const STRUCTURE_TYPES = {
  urban: 'Urban',
  infrastructure: 'Infrastructure',
  'map-structures': 'Map structures',
};

/** The type of a named landmark: its catalog category if it has one, else its title's. */
export function landmarkType(title, catalogCategory) {
  const byCatalog = CATALOG_TYPES[catalogCategory];
  if (byCatalog !== undefined) return byCatalog;
  return LANDMARK_TYPES.find((type) => type.test.test(title))?.id ?? OTHER_TYPE.id;
}

/** Every landmark type id with its label, once each, in display order. */
export function landmarkTypes() {
  const seen = new Map();
  for (const type of LANDMARK_TYPES) if (!seen.has(type.id)) seen.set(type.id, type.label);
  seen.set(OTHER_TYPE.id, OTHER_TYPE.label);
  return [...seen].map(([id, label]) => ({ id, label }));
}

/** UN M49 subregions (Natural Earth's SUBREGION) by the continent a reader looks under. */
const CONTINENTS = {
  'Northern Africa': 'Africa',
  'Eastern Africa': 'Africa',
  'Middle Africa': 'Africa',
  'Southern Africa': 'Africa',
  'Western Africa': 'Africa',
  'Northern America': 'North America',
  'Central America': 'North America',
  Caribbean: 'North America',
  'South America': 'South America',
  'Central Asia': 'Asia',
  'Eastern Asia': 'Asia',
  'South-Eastern Asia': 'Asia',
  'Southern Asia': 'Asia',
  'Western Asia': 'Asia',
  'Eastern Europe': 'Europe',
  'Northern Europe': 'Europe',
  'Southern Europe': 'Europe',
  'Western Europe': 'Europe',
  'Australia and New Zealand': 'Oceania',
  Melanesia: 'Oceania',
  Micronesia: 'Oceania',
  Polynesia: 'Oceania',
  'Seven seas (open ocean)': 'Oceans',
};
export const CONTINENT_ORDER = [
  'Africa',
  'Asia',
  'Europe',
  'North America',
  'South America',
  'Oceania',
  'Oceans',
];

function ringArea(ring) {
  let area = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++)
    area += (ring[j][0] - ring[i][0]) * (ring[j][1] + ring[i][1]);
  return Math.abs(area / 2);
}

function insideRing(ring, x, y) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Squared distance in degrees of longitude scaled to latitude, from a point to a ring's edges. */
function ringDistance2(ring, x, y, scale) {
  let best = Number.POSITIVE_INFINITY;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const ax = ring[j][0] * scale;
    const ay = ring[j][1];
    const bx = ring[i][0] * scale;
    const by = ring[i][1];
    const px = x * scale;
    const dx = bx - ax;
    const dy = by - ay;
    const length2 = dx * dx + dy * dy;
    const t =
      length2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (y - ay) * dy) / length2));
    const ex = ax + t * dx - px;
    const ey = ay + t * dy - y;
    best = Math.min(best, ex * ex + ey * ey);
  }
  return best;
}

/**
 * A point-to-country lookup over Natural Earth's simplified outlines
 * (content/earth/source/architecture-countries.json). The smallest outline containing the point
 * wins, so an enclave (Vatican City, Lesotho) beats the country around it. A point just off a
 * simplified coast (a lighthouse, a pier) takes the nearest country within `maxDegrees`.
 */
export function createCountryLocator(countries, { maxDegrees = 1 } = {}) {
  const rings = [];
  for (const country of countries) {
    for (const ring of country.polygons ?? []) {
      let minX = Number.POSITIVE_INFINITY;
      let minY = Number.POSITIVE_INFINITY;
      let maxX = Number.NEGATIVE_INFINITY;
      let maxY = Number.NEGATIVE_INFINITY;
      for (const [x, y] of ring) {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
      rings.push({ code: country.code, ring, box: [minX, minY, maxX, maxY], area: ringArea(ring) });
    }
  }
  return (longitude, latitude) => {
    if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return undefined;
    let found;
    for (const entry of rings) {
      const [minX, minY, maxX, maxY] = entry.box;
      if (longitude < minX || longitude > maxX || latitude < minY || latitude > maxY) continue;
      if (
        (found === undefined || entry.area < found.area) &&
        insideRing(entry.ring, longitude, latitude)
      )
        found = entry;
    }
    if (found !== undefined) return found.code;
    const scale = Math.cos((latitude * Math.PI) / 180);
    const limit2 = maxDegrees * maxDegrees;
    let nearest;
    let nearest2 = limit2;
    for (const entry of rings) {
      const [minX, minY, maxX, maxY] = entry.box;
      if (
        longitude < minX - maxDegrees / Math.max(scale, 0.05) ||
        longitude > maxX + maxDegrees / Math.max(scale, 0.05) ||
        latitude < minY - maxDegrees ||
        latitude > maxY + maxDegrees
      )
        continue;
      const distance2 = ringDistance2(entry.ring, longitude, latitude, scale);
      if (distance2 < nearest2) {
        nearest2 = distance2;
        nearest = entry.code;
      }
    }
    return nearest;
  };
}

/** Markdown inline syntax reduced to its text. */
function plainText(markdown) {
  return markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/(^|[\s(])[*_]([^*_]+)[*_](?=[\s).,;:]|$)/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Shorten to whole sentences within `max` characters, or to a word boundary with an ellipsis. */
export function clip(text, max = 360) {
  if (text.length <= max) return text;
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [];
  let out = '';
  for (const sentence of sentences) {
    if ((out + sentence).trim().length > max) break;
    out += sentence;
  }
  if (out.trim().length >= max * 0.4) return out.trim();
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:\s]+$/, '')}…`;
}

/**
 * The first descriptive paragraph of a source bundle's README: after the title, skipping images,
 * headings, lists, tables and authoring notes (the prompt a model was made from, the command
 * that built it).
 */
export function readmeSummary(markdown) {
  const paragraphs = markdown.replace(/\r\n/g, '\n').split(/\n\s*\n/);
  for (const raw of paragraphs) {
    const paragraph = raw.trim();
    if (
      paragraph === '' ||
      /^(#|!\[|\||[-*+]\s|\d+\.\s|>|```|<)/.test(paragraph) ||
      /^(Prompt|Built by|Generated by|Source|Selected configuration|Reference|Status|Run|Regenerate)\b/i.test(
        paragraph,
      )
    )
      continue;
    const text = plainText(paragraph);
    if (text.length >= 40) return clip(text);
  }
  return undefined;
}

const round = (value) => (Math.abs(value) >= 100 ? Math.round(value) : Math.round(value * 10) / 10);

/** Width (x), depth (z) and height (y) in meters, from a sidecar's axis-aligned bounds. */
export function sidecarSize(sidecar) {
  const box = sidecar?.bounds?.aabb;
  if (!box?.min || !box?.max) return undefined;
  return [
    round(box.max[0] - box.min[0]),
    round(box.max[2] - box.min[2]),
    round(box.max[1] - box.min[1]),
  ];
}

/**
 * World Explorer camera parameters that frame a placed model from the south-east, the way the
 * explorer's diorama sites are framed: `lat`/`lon` place the camera, `alt` is its height above
 * the datum in meters (so the placement's ground elevation is added), `yaw`/`pitch` in radians.
 */
export function explorerView(placement, sidecar) {
  const [longitude, latitude] = placement.anchor;
  const radius = Math.max(sidecar?.bounds?.sphere?.radius ?? 30, 8);
  const height = sidecarSize(sidecar)?.[2] ?? radius;
  const pitch = 0.42;
  const distance = Math.min(Math.max(radius * 2.6, 140), 4000);
  const horizontal = distance * Math.cos(pitch);
  const east = horizontal * 0.67;
  const south = horizontal * 0.74;
  const lon = longitude + east / (111_320 * Math.cos((latitude * Math.PI) / 180));
  const lat = latitude - south / 110_540;
  const alt = placement.elevation + height * 0.35 + distance * Math.sin(pitch);
  return `lat=${lat.toFixed(6)}&lon=${lon.toFixed(6)}&alt=${Math.round(alt)}&yaw=-2.3&pitch=-${pitch}`;
}

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

async function readOptionalJson(path) {
  try {
    return await readJson(path);
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  }
}

async function readOptionalText(path) {
  try {
    return await readFile(path, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  }
}

/** Run `fn` over `items`, at most `limit` at a time. */
async function eachLimit(items, limit, fn) {
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next++;
      await fn(items[index], index);
    }
  });
  await Promise.all(workers);
}

function git(repoRoot, args) {
  try {
    return execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8', maxBuffer: 1 << 28 });
  } catch {
    return undefined;
  }
}

/** Tracked files under `paths`, or undefined outside a Git checkout (then existence decides). */
function trackedFiles(repoRoot, paths) {
  const listed = git(repoRoot, ['ls-files', '-z', '--', ...paths]);
  return listed === undefined ? undefined : new Set(listed.split('\0').filter(Boolean));
}

/** The first tracked preview image in a bundle directory (repository-relative, `/`-separated). */
function previewOf(repoRoot, sourcePath, tracked) {
  for (const name of PREVIEWS) {
    const path = `${sourcePath}/${name}`;
    if (tracked ? tracked.has(path) : existsSync(join(repoRoot, path))) return path;
  }
  return undefined;
}

/** The pack a molen/pack-index@1 lists under `id`, opened from the files beside the index. */
async function openIndexedPack(indexPath, id) {
  const index = await readJson(indexPath);
  const entry = index.packs?.[id];
  if (entry === undefined) throw new Error(`${indexPath} lists no ${id} pack`);
  const file = join(dirname(indexPath), ...entry.file.split('/'));
  if (entry.file.endsWith('/molen-pack.json')) return { entry, manifest: await readJson(file) };
  const pack = await openFilePack(file, { expect: { contentHash: entry.contentHash } });
  return { entry, pack, manifest: pack.manifest };
}

/**
 * Placements the Earth view draws (`preview` status), by asset id. `elevation` is the ground
 * height at the anchor when the placement records one.
 */
async function placementsByAsset(repoRoot) {
  const root = join(repoRoot, 'content/earth/source/placements');
  const out = new Map();
  if (!existsSync(root)) return out;
  const files = (await readdir(root, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();
  await eachLimit(files, 32, async (file) => {
    const doc = await readJson(file);
    if (
      doc.status !== 'preview' ||
      typeof doc.asset !== 'string' ||
      !Array.isArray(doc.anchor) ||
      out.has(doc.asset)
    )
      return;
    out.set(doc.asset, {
      anchor: doc.anchor,
      ...(typeof doc.elevation === 'number' ? { elevation: doc.elevation } : {}),
    });
  });
  return out;
}

/**
 * Read every shipped model's metadata. `routes` is the worldgen core's model-archives document;
 * `styleRoot` its stylepack root; `entityIds` the entities pack manifest's `ids`; `archiveZips`
 * maps an archive id to its release zip `{ url, size }`; `coreZip` is the entities pack zip on
 * molen.dev. Models a pack does not carry are left out: the catalog lists what someone can fetch.
 */
export async function collectModels({
  repoRoot,
  routes,
  styleRoot,
  entityIds,
  archiveZips,
  entitiesZip,
  commit,
}) {
  const tracked = trackedFiles(repoRoot, ['content/worldgen/source', 'content/entities/source']);
  const countries = await readJson(
    join(repoRoot, 'content/earth/source/architecture-countries.json'),
  );
  const locate = createCountryLocator(countries.countries);
  const registry = await readJson(join(repoRoot, 'content/worldgen/source/structure-index.json'));
  const candidates = await readOptionalJson(
    join(repoRoot, 'content/worldgen/source/structure-catalog/candidates.json'),
  );
  const categories = new Map(
    (candidates?.candidates ?? candidates?.entries ?? [])
      .filter((candidate) => candidate.modelRef)
      .map((candidate) => [candidate.modelRef, candidate.category]),
  );
  const placements = await placementsByAsset(repoRoot);
  const models = [];
  const skipped = { unshipped: 0, noPreview: 0 };

  await eachLimit(registry.entries, 24, async (entry) => {
    if (!entry.hasModel || typeof entry.assetId !== 'string') return;
    const asset = entry.assetId;
    const path = routes.ids[asset];
    const archive = path === undefined ? undefined : routes.files[path];
    const sidecarPath = styleRoot.assets[asset];
    if (archive === undefined || sidecarPath === undefined) {
      skipped.unshipped++;
      return;
    }
    const dir = join(repoRoot, ...entry.sourcePath.split('/'));
    const [spec, readme, sidecar] = await Promise.all([
      readOptionalJson(join(dir, 'spec.json')),
      readOptionalText(join(dir, 'README.md')),
      readOptionalJson(join(repoRoot, 'content/worldgen', ...sidecarPath.split('/'))),
    ]);
    const reusable = entry.role === 'reusable';
    const bucket = entry.sourcePath.includes('/source/reusable/')
      ? entry.sourcePath.split('/source/reusable/')[1].split('/')[0]
      : 'map-structures';
    const title = spec?.title ?? entry.title ?? asset;
    const preview = previewOf(repoRoot, entry.sourcePath, tracked);
    if (preview === undefined) skipped.noPreview++;
    const placement = groundedPlacement(placements.get(asset), spec?.geographicFrame);
    const country = entry.anchor ? locate(entry.anchor[0], entry.anchor[1]) : undefined;
    models.push({
      id: asset,
      title,
      kind: reusable ? 'structure' : 'landmark',
      type: reusable
        ? (STRUCTURE_TYPES[bucket] ?? 'Map structures')
        : landmarkType(title, categories.get(asset)),
      ...(country ? { country } : {}),
      ...(entry.anchor && !reusable
        ? { at: [Number(entry.anchor[0].toFixed(5)), Number(entry.anchor[1].toFixed(5))] }
        : {}),
      ...modelFacts(sidecar),
      pack: archive,
      ...(spec?.wikidataId ? { wikidata: spec.wikidataId } : {}),
      ...(placement && !reusable ? { explore: explorerView(placement, sidecar) } : {}),
      detail: {
        ...summaryOf(readmeSummary(readme ?? '')),
        source: entry.sourcePath,
        ...(preview ? { preview } : {}),
        path,
      },
    });
  });

  const entityRoot = join(repoRoot, 'content/entities/source');
  for (const [collection, kind] of Object.entries(ENTITY_KINDS)) {
    const collectionDir = join(entityRoot, collection);
    if (!existsSync(collectionDir)) continue;
    for (const name of (await readdir(collectionDir)).sort()) {
      const dir = join(collectionDir, name);
      const source = await readOptionalJson(join(dir, 'source.json'));
      const model = source?.files?.models?.find((file) => file.assetId && file.output);
      if (!model) continue;
      const asset = model.assetId;
      const path = entityIds[asset];
      if (path === undefined) {
        skipped.unshipped++;
        continue;
      }
      const sourcePath = relative(repoRoot, dir).replaceAll('\\', '/');
      const [types, sidecar] = await Promise.all([
        readOptionalJson(join(dir, 'entity.types.json')),
        readOptionalJson(join(repoRoot, 'content/entities', ...model.output.split('/'))),
      ]);
      const [typeId, type] =
        Object.entries(types?.types ?? {}).find(
          ([, value]) => value.components?.renderable?.ref === asset,
        ) ??
        Object.entries(types?.types ?? {})[0] ??
        [];
      const components = type?.components ?? {};
      const spec = (components.vehicle ?? components.aircraft ?? components.boat)?.spec ?? {};
      const preview = previewOf(repoRoot, sourcePath, tracked);
      if (preview === undefined) skipped.noPreview++;
      models.push({
        id: asset,
        title: source.title ?? spec.label ?? asset,
        kind,
        type: KINDS.find((k) => k.id === kind).label,
        ...(spec.genericLabel ? { subtitle: spec.genericLabel } : {}),
        ...modelFacts(sidecar),
        pack: ENTITIES_PACK,
        detail: {
          ...summaryOf(type?.doc ? clip(type.doc) : undefined),
          source: sourcePath,
          ...(preview ? { preview } : {}),
          path,
          ...(typeId ? { entityType: typeId } : {}),
        },
      });
    }
  }
  models.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const archives = {};
  for (const id of new Set(models.map((model) => model.pack))) {
    const zip = id === ENTITIES_PACK ? entitiesZip : archiveZips.get(id);
    archives[id] = {
      index: id === ENTITIES_PACK ? CORE_INDEX : RELEASE_INDEX,
      fetch: id === ENTITIES_PACK ? [ENTITIES_PACK] : [STYLE_PACK, id],
      ...(zip ? { zip: zip.url, bytes: zip.size } : {}),
    };
  }
  return { models, archives, skipped, countries: countryTable(countries.countries), commit };
}

function summaryOf(text) {
  return text ? { summary: text } : {};
}

/**
 * A placement with the ground height at its anchor: its own `elevation`, or the source bundle's
 * `geographicFrame.groundAtAnchor` when the frame is anchored within a few meters of it.
 * Undefined without either, since a camera height cannot be chosen without the ground's.
 */
function groundedPlacement(placement, frame) {
  if (placement === undefined) return undefined;
  if (typeof placement.elevation === 'number') return placement;
  const ground = frame?.groundAtAnchor;
  const anchor = frame?.anchor;
  if (typeof ground !== 'number' || !Array.isArray(anchor)) return undefined;
  const near =
    Math.abs(anchor[0] - placement.anchor[0]) < 0.0005 &&
    Math.abs(anchor[1] - placement.anchor[1]) < 0.0005;
  return near ? { ...placement, elevation: ground } : undefined;
}

function modelFacts(sidecar) {
  if (!sidecar) return {};
  const size = sidecarSize(sidecar);
  const stats = sidecar.stats ?? {};
  return {
    ...(size ? { size } : {}),
    ...(Number.isFinite(stats.triangles) ? { triangles: stats.triangles } : {}),
    ...(Number.isFinite(stats.materials) ? { materials: stats.materials } : {}),
    ...(Number.isFinite(stats.sizeBytes) ? { bytes: stats.sizeBytes } : {}),
    ...(sidecar.runtimeLods?.levels?.length
      ? { lods: sidecar.runtimeLods.levels.map((level) => level.name) }
      : {}),
  };
}

/** The names people look for, where Natural Earth's is the formal one. */
const COUNTRY_NAMES = {
  US: 'United States',
  CN: 'China',
  CZ: 'Czechia',
  CD: 'DR Congo',
  CG: 'Congo',
  FM: 'Micronesia',
};

/**
 * Country names and continents by code. Natural Earth gives a few territories their sovereign's
 * code (Ashmore and Cartier Islands are `AU`); the code names the largest country that has it.
 */
export function countryTable(countries) {
  const table = {};
  const areas = {};
  for (const country of countries) {
    const area = (country.polygons ?? []).reduce((sum, ring) => sum + ringArea(ring), 0);
    if (areas[country.code] !== undefined && areas[country.code] >= area) continue;
    areas[country.code] = area;
    table[country.code] = {
      name: COUNTRY_NAMES[country.code] ?? country.name,
      region: country.subregion,
      continent: CONTINENTS[country.subregion] ?? 'Oceans',
    };
  }
  return table;
}

/** sharp, resolved from this package (a devDependency), loaded only when thumbnails are cut. */
function loadSharp() {
  return createRequire(import.meta.url)('sharp');
}

/**
 * Cut one card thumbnail. A landmark preview is mostly sky: trim the sky (its top-left colour),
 * then fit what remains into the frame with a margin, so a slender tower fills its card the way
 * a wide stadium does. An entity preview is an exterior and an operator view side by side; the
 * card shows the exterior.
 */
async function cutThumbnail(sharp, input, mode) {
  const { width, height, quality, effort } = THUMB;
  if (mode === 'entity') {
    const meta = await sharp(input).metadata();
    const crop =
      meta.width >= ENTITY_EXTERIOR.width && meta.height >= ENTITY_EXTERIOR.height
        ? ENTITY_EXTERIOR
        : { left: 0, top: 0, width: meta.width, height: meta.height };
    return sharp(input)
      .extract(crop)
      .resize(width, height, { fit: 'cover', position: 'centre' })
      .webp({ quality, effort })
      .toBuffer();
  }
  // Pixels stay raw between steps: re-encoding the full-size trimmed image as PNG made each
  // thumbnail ten times slower.
  const image = sharp(input);
  const { data: corner } = await image
    .clone()
    .extract({ left: 0, top: 0, width: 1, height: 1 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const background = { r: corner[0], g: corner[1], b: corner[2] };
  let trimmed;
  try {
    trimmed = await image
      .clone()
      .removeAlpha()
      .trim({ background, threshold: 18 })
      .raw()
      .toBuffer({ resolveWithObject: true });
  } catch {
    trimmed = undefined;
  }
  if (!trimmed || trimmed.info.width < 8 || trimmed.info.height < 8)
    return image
      .clone()
      .resize(width, height, { fit: 'cover' })
      .webp({ quality, effort })
      .toBuffer();
  const { info } = trimmed;
  const scale = Math.min((width * 0.86) / info.width, (height * 0.84) / info.height, 1.6);
  const w = Math.max(1, Math.min(width, Math.round(info.width * scale)));
  const h = Math.max(1, Math.min(height, Math.round(info.height * scale)));
  return sharp(trimmed.data, {
    raw: { width: info.width, height: info.height, channels: info.channels },
  })
    .resize(w, h)
    .extend({
      top: Math.floor((height - h) / 2),
      bottom: Math.ceil((height - h) / 2),
      left: Math.floor((width - w) / 2),
      right: Math.ceil((width - w) / 2),
      background,
    })
    .webp({ quality, effort })
    .toBuffer();
}

/**
 * Write a thumbnail for every model with a preview into `outDir`, named by a hash of the preview
 * and the recipe, and set each model's `thumb`. Cut thumbnails are kept in `cacheDir`, so a
 * later build cuts only the previews that changed.
 */
export async function writeThumbnails(repoRoot, models, outDir, cacheDir) {
  const sharp = loadSharp();
  await mkdir(outDir, { recursive: true });
  await mkdir(cacheDir, { recursive: true });
  let cut = 0;
  let reused = 0;
  const written = new Set();
  await eachLimit(
    models.filter((model) => model.detail.preview),
    Math.max(2, Math.min(8, availableParallelism())),
    async (model) => {
      const mode = model.kind === 'landmark' || model.kind === 'structure' ? 'landmark' : 'entity';
      const input = await readFile(join(repoRoot, ...model.detail.preview.split('/')));
      const key = createHash('sha256')
        .update(JSON.stringify({ ...THUMB, mode }))
        .update(input)
        .digest('hex')
        .slice(0, 16);
      const name = `${key}.webp`;
      const cached = join(cacheDir, name);
      if (!existsSync(cached)) {
        const bytes = await cutThumbnail(sharp, input, mode);
        const temporary = `${cached}.${process.pid}.tmp`;
        await writeFile(temporary, bytes);
        await rename(temporary, cached);
        cut++;
      } else reused++;
      if (!written.has(name)) {
        written.add(name);
        await copyFile(cached, join(outDir, name));
      }
      model.thumb = `t/${name}`;
    },
  );
  return { cut, reused, files: written.size };
}

/**
 * Stage /models/ into the built site. `packsDir` is the staged /packs/ (the worldgen core and the
 * entities pack, read for their routes and ids); `releaseIndexPath` is the index the Site workflow
 * publishes as the `packs` release.
 */
export async function stageModelLibrary({
  repoRoot,
  siteDir,
  outDir,
  packsDir,
  releaseIndexPath,
  cacheDir = join(repoRoot, '.artifacts/model-library/thumbs'),
  log = console.log,
}) {
  const style = await openIndexedPack(join(packsDir, 'index.json'), STYLE_PACK);
  let routes;
  let styleRoot;
  try {
    const routesPath = style.manifest.provides['model-archives']?.[0];
    if (routesPath === undefined) throw new Error(`${STYLE_PACK} has no model-archives routes`);
    routes = await style.pack.readJson(routesPath);
    styleRoot = await style.pack.readJson(
      style.manifest.provides.stylepack?.[0] ?? 'stylepack.json',
    );
  } finally {
    style.pack?.close();
  }
  const entities = await openIndexedPack(join(packsDir, 'index.json'), ENTITIES_PACK);
  entities.pack?.close();
  const entitiesZip = entities.entry.file.endsWith('.zip')
    ? { url: `/packs/${entities.entry.file}`, size: entities.entry.size }
    : undefined;

  // The release zip of each archive, as publish-pack-release.mjs uploads it: the file the index
  // names, flat beside it.
  const archiveZips = new Map();
  let staleArchives = 0;
  const release = await readOptionalJson(releaseIndexPath);
  for (const [id, { contentHash }] of Object.entries(routes.archives)) {
    const entry = release?.packs?.[id];
    if (entry === undefined || !/^[A-Za-z0-9._-]+\.zip$/.test(entry.file)) continue;
    if (entry.contentHash !== contentHash) staleArchives++;
    archiveZips.set(id, { url: `${RELEASE_BASE}${entry.file}`, size: entry.size });
  }

  const commit = git(repoRoot, ['rev-parse', 'HEAD'])?.trim() || 'main';
  const { models, archives, skipped, countries } = await collectModels({
    repoRoot,
    routes,
    styleRoot,
    entityIds: entities.manifest.ids ?? {},
    archiveZips,
    entitiesZip,
    commit,
  });

  if (relative(dirname(outDir), outDir).startsWith('..') || outDir === dirname(outDir))
    throw new Error(`Refusing to clean ${outDir}`);
  await rm(outDir, { recursive: true, force: true });
  await cp(join(siteDir, 'model-library'), outDir, { recursive: true });
  const fonts = join(siteDir, '.vitepress/theme/fonts');
  await cp(fonts, join(outDir, 'fonts'), { recursive: true });
  const thumbs = await writeThumbnails(repoRoot, models, join(outDir, 't'), cacheDir);

  // The grid needs only the index; summaries, paths and source links load after it, for search
  // and the detail view.
  const used = new Set(models.map((model) => model.country).filter(Boolean));
  const details = {};
  const index = models.map(({ detail, ...model }) => {
    details[model.id] = detail;
    return model;
  });
  const catalog = {
    format: 'molen/model-library@1',
    commit,
    repository: REPO_URL,
    hostedIndex: 'https://qualla.com/_a/index.json',
    kinds: KINDS.filter((kind) => models.some((model) => model.kind === kind.id)),
    landmarkTypes: landmarkTypes(),
    continents: CONTINENT_ORDER,
    countries: Object.fromEntries(Object.entries(countries).filter(([code]) => used.has(code))),
    archives,
    models: index,
  };
  await writeFile(join(outDir, 'catalog.json'), `${JSON.stringify(catalog)}\n`);
  await writeFile(join(outDir, 'details.json'), `${JSON.stringify(details)}\n`);
  const located = models.filter((model) => model.country).length;
  log(
    `model-library: /models/ (${models.length} models, ${located} located in ${used.size} ` +
      `countries; ${thumbs.files} thumbnails, ${thumbs.cut} cut, ${thumbs.reused} reused` +
      `${skipped.unshipped ? `; ${skipped.unshipped} source bundles not in a pack` : ''}` +
      `${skipped.noPreview ? `; ${skipped.noPreview} without a preview` : ''}` +
      `${staleArchives ? `; ${staleArchives} archives differ from the release index` : ''})`,
  );
  return { models: models.length, thumbnails: thumbs.files };
}
