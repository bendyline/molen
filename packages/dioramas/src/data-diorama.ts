/**
 * A data-only diorama: a scene without scripts, built through `@bendyline/molen-kernel/data`.
 * Nothing here reaches the kernel root, so playing one never loads SES or evaluates code: its
 * motion is components alone (`cues`, `tween`, `path`, `parent`, figures). The client builds data
 * scenes here and imports kernel.ts (which loads SES) only for a scene that carries scripts.
 */

import { installFigures } from '@bendyline/molen-figures/kernel';
import { buildDataWorld } from '@bendyline/molen-kernel/data';
import { playDiorama, prepareDiorama } from './playback';
import { dioramaHasScripts } from './scene-kind';
import type { DioramaDefinition, DioramaPlayback } from './types';

/** Play a diorama whose scene has no scripts. Throws for a scripted scene. */
export function createDataDiorama(definition: DioramaDefinition): DioramaPlayback {
  if (dioramaHasScripts(definition.scene))
    throw new Error(
      `Diorama scene "${definition.scene.name}" has scripts; a data-only diorama is built without them`,
    );
  const prepared = prepareDiorama(definition);
  const build = () =>
    buildDataWorld(prepared.scene, {
      capabilities: [
        (built) => {
          installFigures(built);
        },
      ],
    });
  return playDiorama(build, prepared);
}
