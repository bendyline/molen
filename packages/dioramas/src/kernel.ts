import { figuresScriptApi, installFigures } from '@bendyline/molen-figures/kernel';
import { buildWorld } from '@bendyline/molen-kernel';
import { createDataDiorama } from './data-diorama';
import { playDiorama, prepareDiorama } from './playback';
import { dioramaHasScripts } from './scene-kind';
import type { DioramaDefinition, DioramaPlayback } from './types';

export { validateDioramaBounds } from './playback';
export { applyDioramaConfig, DIORAMA_CONFIG_ENTITY, dioramaHasScripts } from './scene-kind';
export type {
  DioramaBounds,
  DioramaDefinition,
  DioramaMoment,
  DioramaPlayback,
  DioramaSeek,
} from './types';

/**
 * A diorama is a normal scene world in local meters. It owns its RNG, entity ids, timers,
 * script state and figures. Discarding one cannot leave systems in the surrounding world.
 * Scripts use the normal trust contract; bounds and budgets are authoring guards, not a sandbox.
 * A scene without scripts is built through the kernel's data entry (`buildDataWorld`); this
 * module itself imports the kernel root, which loads SES, for the scripted ones.
 */
export function createDiorama(definition: DioramaDefinition): DioramaPlayback {
  if (!dioramaHasScripts(definition.scene)) return createDataDiorama(definition);
  const prepared = prepareDiorama(definition);
  const build = () =>
    buildWorld(prepared.scene, undefined, {
      capabilities: [(w) => ({ figures: figuresScriptApi(installFigures(w)) })],
    });
  return playDiorama(build, prepared);
}
