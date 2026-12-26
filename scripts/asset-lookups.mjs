// Jobs that read the structure index only to find their own model's folder.
//
// content/worldgen/source/structure-index.json lists every place, so it changes with each one that
// is added. Hundreds of generators ask it where one model lives (`structureSourceDirectory(key)`),
// and the tracer records what they opened: the whole list. Every content change then reran all of
// them, the slowest generators there are among them, to make the same bytes.
//
// What such a job depends on is its folder, and its record already holds that: the files it read
// there and the models it wrote there. If the index moves the folder, those are gone and the job
// runs again. So the index is taken off the job's record. A job that goes through the list keeps it.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { replaceFile } from './replace-file.mjs';

const INDEX = 'content/worldgen/source/structure-index.json';
const JOBS = '.artifacts/asset-build/jobs';
/** They define the lookups beside the functions that return the list; loading them says nothing. */
const LIBRARY = new Set([
  'packages/worldgen/scripts/structure-source-paths.mjs',
  'packages/worldgen/scripts/structure-asset-paths.mjs',
  'packages/worldgen/scripts/structure-model-files.mjs',
]);
/** What a module names when it goes through the list, or opens the index itself. */
const WHOLE_LIST =
  /\b(?:knownSourceEntries|authoredModels|authoredModelDirectories|authoredPlaceEntries|assertSourceRegistryCurrent|checkSourceRegistry|structureSourceIndexPath)\b|structure-index/;

/** Take the index off the record of each job that only looked its folder up; returns their ids. */
export async function forgetIndexLookups(root, jobs) {
  const modules = new Map();
  const usesList = (path) => {
    if (LIBRARY.has(path)) return false;
    if (!modules.has(path))
      modules.set(
        path,
        readFile(join(root, path), 'utf8').then(
          (source) => WHOLE_LIST.test(source),
          // The job runs again without this module, whatever its record says.
          () => true,
        ),
      );
    return modules.get(path);
  };
  const changed = [];
  for (const job of jobs) {
    if (job.command[0] !== 'node') continue;
    const file = join(root, JOBS, `${job.id}.json`);
    let record;
    try {
      const text = await readFile(file, 'utf8');
      if (!text.includes(INDEX)) continue;
      record = JSON.parse(text);
    } catch (error) {
      if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error;
      continue;
    }
    if (!Array.isArray(record.dependencies)) continue;
    const loaded = record.dependencies.filter(
      ({ kind, path }) => kind === 'file' && /\.[cm]?js$/.test(path),
    );
    if ((await Promise.all(loaded.map(({ path }) => usesList(path)))).some(Boolean)) continue;
    record.dependencies = record.dependencies.filter(({ path }) => path !== INDEX);
    await replaceFile(file, `${JSON.stringify(record)}\n`);
    changed.push(job.id);
  }
  return changed;
}
