/** Build the canonical offline geographic source gallery without touching model bundles. */
import { mkdir, readFile } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  readStructurePlacements,
  readSymbolicLandmarks,
} from '../../worldgen-earth/scripts/placement-sources.mjs';
import {
  assertSourceRegistryCurrent,
  content,
  hashBytes,
  readOptionalJson,
  root,
  writeIndex,
} from './structure-model-files.mjs';
import { knownSourceEntries, structureSourceDirectory } from './structure-source-paths.mjs';

/** A model approval stands through rebuilds. A placement approval covers only the reviewed record. */
export function placeReviewLabel({
  asset,
  reusable,
  reviewed,
  heritage,
  sidecar,
  qa,
  placement,
  symbolic,
}) {
  if (symbolic) return symbolic.label;
  const pending = 'Imported model · review pending';
  if (reviewed && reviewed.readiness !== 'ready')
    return reviewed.geographic?.activePlacement
      ? 'World-viewer preview · further review pending'
      : 'Catalog review pending';
  if (reviewed?.geographic?.placementKind === 'native-water')
    return 'Portable relief and native Earth terrain and water reviewed';
  if (reviewed?.geographic?.placementKind === 'map-category')
    return 'Reusable map type · rendering and rule integration reviewed';

  if (!qa || qa.assetId !== asset || !qa.inputHash) return pending;
  if (!qa.visualReview && !qa.fidelityReview && qa.mediumFiReview?.status === 'passed')
    return 'Medium-fi review passed · no separate visual or fidelity review recorded';
  if (qa.visualReview?.status !== 'passed' || qa.fidelityReview?.status !== 'passed')
    return pending;

  const geo = qa.geographicReview;
  if (!placement) {
    if (reusable) return 'Reusable model reviewed';
    return geo?.status === 'pending' || geo?.status === 'pending-placement'
      ? 'Model reviewed · placement pending'
      : 'Model reviewed · no authored placement';
  }
  if (
    placement.asset !== asset ||
    placement.status === 'draft' ||
    geo?.status !== 'passed' ||
    (geo.placementId && geo.placementId !== placement.id) ||
    geo.placementHash !== hashBytes(JSON.stringify(placement))
  )
    return 'Model reviewed · placement review pending';

  if (placement.status === 'historical') {
    const date =
      placement.appearance?.representedDate ?? reviewed?.geographic?.appearance?.representedDate;
    return date ? `Historical placement · ${date}` : 'Historical placement reviewed';
  }
  if (placement.status === 'proposal') return 'Opt-in proposal · model and placement reviewed';
  if (reviewed) return 'Exterior, rendering and placement reviewed';
  if (qa.mediumFiReview?.status === 'pending')
    return 'Model and placement reviewed · medium-fi review pending';
  if (
    heritage &&
    qa.sourceHash === sidecar.sourceHash &&
    qa.runtimeHash === sidecar.hash &&
    qa.runtimeLodReview?.status === 'passed' &&
    qa.runtimeLodReview.recipeHash === sidecar.runtimeLods?.recipeHash &&
    geo.placementId === heritage.placementId
  )
    return 'World Heritage feature · rendering and placement reviewed';
  return 'Model and placement reviewed';
}

export function renderPlaceGallery(entries) {
  const data = JSON.stringify(entries).replaceAll('<', '\\u003c');
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Molen · geographic structure sources</title>
<style>
:root{color-scheme:dark;font-family:system-ui,sans-serif}body{margin:0;background:#111b25;color:#e9f1f5}
header{position:sticky;top:0;z-index:1;padding:1rem 1.5rem;background:#1a2b39;border-bottom:1px solid #456071}
h1{margin:0 0 .5rem;font-size:1.45rem}p{color:#bdd0dc;max-width:76rem}.filters{display:flex;gap:.6rem;flex-wrap:wrap;align-items:center}
input,select{padding:.6rem;background:#112330;color:inherit;border:1px solid #648095;border-radius:.35rem;font:inherit}
input{width:min(90%,28rem)}main{padding:1rem;display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:1rem}
article{background:#1d3040;border:1px solid #415c70;border-radius:.4rem;overflow:hidden}img{display:block;width:100%;aspect-ratio:4/3;object-fit:contain;background:#b7cdd7}
article div{padding:.8rem}h2{font-size:1.05rem;margin:0 0 .4rem}article p{margin:.35rem 0;font-size:.88rem}a{color:#9cdcff}.links{display:flex;gap:1rem;flex-wrap:wrap}#count{color:#a5d9ed}
</style>
<header><h1>Geographic structure sources</h1>
<p>Editable model bundles grouped by geohash, alongside reusable urban and infrastructure assets. Stable asset IDs and current review status are separate from folder location. Unlocated places have no recorded geographic anchor.</p>
<div class="filters"><input id="search" type="search" placeholder="Search name, ID or coordinates" aria-label="Search models"><select id="gh2" aria-label="Geohash region"><option value="">All geohash regions</option></select><select id="gh3" aria-label="Geohash cell"><option value="">All geohash cells</option></select><select id="bucket" aria-label="Asset category"><option value="">All categories</option></select><span id="count"></span></div></header>
<main id="gallery"></main>
<script>
const entries = ${data};
const search=document.getElementById('search'), gh2=document.getElementById('gh2'), gh3=document.getElementById('gh3'), bucket=document.getElementById('bucket'), gallery=document.getElementById('gallery'), count=document.getElementById('count');
function addOptions(select, values){for(const value of [...new Set(values)].sort()){const option=document.createElement('option');option.value=value;option.textContent=value;select.append(option);}}
const region=e=>e.geohash2||(e.reusable?'reusable':'unlocated'), cell=e=>e.geohash3||(e.reusable?'reusable':'unlocated');
addOptions(gh2,entries.map(region));addOptions(bucket,entries.map(e=>e.bucket));
function cells(){const prior=gh3.value;gh3.replaceChildren();const all=document.createElement('option');all.value='';all.textContent='All geohash cells';gh3.append(all);addOptions(gh3,entries.filter(e=>!gh2.value||region(e)===gh2.value).map(cell));if([...gh3.options].some(o=>o.value===prior))gh3.value=prior;}
function render(){const q=search.value.trim().toLowerCase();const matches=entries.filter(e=>(!gh2.value||region(e)===gh2.value)&&(!gh3.value||cell(e)===gh3.value)&&(!bucket.value||e.bucket===bucket.value)&&(!q||[e.id,e.asset,e.title,...(e.anchor||[])].join(' ').toLowerCase().includes(q)));count.textContent=\`\${matches.length} / \${entries.length} models\`;gallery.replaceChildren();for(const e of matches){const card=document.createElement('article'),imageLink=document.createElement('a'),image=document.createElement('img');imageLink.href=e.preview;image.src=e.preview;image.alt=e.title;image.loading='lazy';imageLink.append(image);const body=document.createElement('div'),title=document.createElement('h2');title.textContent=e.title;body.append(title);for(const text of [\`\${e.id} · \${cell(e)} · \${e.bucket}\`,e.review,e.anchor?\`Lon \${e.anchor[0].toFixed(5)} · Lat \${e.anchor[1].toFixed(5)}\`:e.bucket==='Symbolic'?'No world placement':'Geographic anchor pending']){const p=document.createElement('p');p.textContent=text;body.append(p);}const links=document.createElement('p');links.className='links';for(const [label,url] of [['Source notes',e.readme],['GLB master',e.model]]){const a=document.createElement('a');a.href=url;a.textContent=label;links.append(a);}body.append(links);card.append(imageLink,body);gallery.append(card);}}
gh2.addEventListener('change',()=>{cells();render();});for(const control of [gh3,bucket])control.addEventListener('change',render);search.addEventListener('input',render);cells();render();
</script></html>
`;
}

export async function buildPlaceGallery() {
  await assertSourceRegistryCurrent();
  const directory = resolve(content, 'source/places');
  const ledger = await readOptionalJson(resolve(root, 'content/earth/structures/readiness.json'));
  const project = await readOptionalJson(resolve(content, 'project.json'));
  const worldHeritage = await readOptionalJson(
    resolve(content, 'source/structure-catalog/WORLD-HERITAGE.json'),
  );
  const heritageReviews = new Map(
    (worldHeritage?.targets ?? [])
      .filter((target) => target.status === 'reviewed')
      .map((target) => [target.assetId, target]),
  );
  const reviews = new Map();
  for (const record of ledger?.candidates ?? []) {
    for (const model of record.collection?.members ?? [record]) reviews.set(model.asset, model);
  }
  // Match the review queue's first authored placement per asset, including historical records.
  const symbolic = new Map(
    readSymbolicLandmarks().map(([, record]) => [record.formerPlacement.asset, record]),
  );
  const placements = new Map();
  for (const placement of (await readStructurePlacements()).entries)
    if (!placements.has(placement.asset)) placements.set(placement.asset, placement);
  const entries = [];
  for (const entry of knownSourceEntries()) {
    const dir = structureSourceDirectory(entry.key);
    const spec = await readOptionalJson(resolve(dir, 'spec.json'));
    const source = await readOptionalJson(resolve(dir, 'source.json'));
    if (!spec || !source?.files?.models?.length) continue;
    const asset = spec.assetId ?? spec.id;
    const sidecarPath = project?.assets?.[asset];
    if (!sidecarPath) continue;
    const sidecar = await readOptionalJson(resolve(content, sidecarPath));
    if (sidecar?.id !== asset) continue;
    const reviewed = reviews.get(asset);
    const qa = await readOptionalJson(resolve(dir, 'qa.json'));
    const link = (path) => relative(directory, resolve(dir, path)).replaceAll('\\', '/');
    entries.push({
      id: entry.candidateId ?? spec.planId ?? spec.id,
      asset,
      title: spec.title,
      collection: entry.collection,
      reusable: entry.role === 'reusable',
      bucket: symbolic.has(asset)
        ? 'Symbolic'
        : entry.sourcePath.includes('/source/reusable/')
          ? `Reusable ${entry.sourcePath.split('/source/reusable/')[1].split('/')[0]}`
          : entry.role === 'reusable'
            ? 'Reusable map structures'
            : entry.geohash2
              ? 'Place'
              : 'Unlocated place',
      anchor: symbolic.has(asset) ? undefined : entry.anchor,
      geohash2: entry.geohash2,
      geohash3: entry.geohash3,
      review: placeReviewLabel({
        asset,
        reusable: entry.role === 'reusable',
        reviewed,
        heritage: heritageReviews.get(asset),
        sidecar,
        qa,
        placement: placements.get(asset),
        symbolic: symbolic.get(asset),
      }),
      preview: link(
        reviewed?.geographic?.placementKind === 'native-water'
          ? 'native-preview.webp'
          : source.files.documents?.includes('site-preview.png')
            ? 'site-preview.png'
            : reviewed?.sharedSurfaceQa?.hashBoundReviewPassed
              ? 'shots/shared/angle-0.png'
              : 'preview.png',
      ),
      readme: link('README.md'),
      model: link(source.files.models[0].path),
    });
  }
  entries.sort(
    (a, b) => (a.geohash3 ?? '~').localeCompare(b.geohash3 ?? '~') || a.id.localeCompare(b.id),
  );
  const html = renderPlaceGallery(entries);
  const path = resolve(directory, 'gallery.html');
  if (process.argv.includes('--check')) {
    if ((await readFile(path, 'utf8')).replaceAll('\r\n', '\n') !== html)
      throw new Error('Geographic source gallery is stale');
  } else {
    await mkdir(directory, { recursive: true });
    await writeIndex(path, html);
  }
  console.log(
    `${process.argv.includes('--check') ? 'Verified' : 'Wrote'} geographic gallery with ${entries.length} imported source bundles`,
  );
  return entries;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  await buildPlaceGallery();
