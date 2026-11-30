/**
 * What kind of scene a diorama is, and the host's `config` applied to it. Import-free beyond
 * types, so a client decides how to build a scene before it loads any kernel code: a data-only
 * scene (no `scripts`) is built through `@bendyline/molen-kernel/data` and never loads SES; only a
 * scripted one loads the kernel root, which installs SES.
 */

import type { JsonObject, JsonValue, SceneManifest } from '@bendyline/molen-schema';

/** Whether a diorama's scene carries scripts (and so needs the SES-loading script runtime). */
export function dioramaHasScripts(scene: Pick<SceneManifest, 'scripts'>): boolean {
  return (scene.scripts ?? []).length > 0;
}

/** The entity a data-only scene declares for the host's `config`: its `vars` are the defaults. */
export const DIORAMA_CONFIG_ENTITY = 'config';

function scalar(value: JsonValue | undefined): value is number | string | boolean {
  return (
    typeof value === 'string' ||
    typeof value === 'boolean' ||
    (typeof value === 'number' && Number.isFinite(value))
  );
}

/**
 * A scene with the host's `config` applied. A scripted scene's scripts each get it merged over
 * their own `config` (its entries replace theirs of the same name). A data-only scene reads it
 * through the `vars` of an entity with id `config`, when it declares one: the number, string and
 * boolean entries replace the vars of the same name, and other entries are ignored. A scene with
 * neither ignores `config`. Returns `scene` itself when there is nothing to apply.
 */
export function applyDioramaConfig(
  scene: SceneManifest,
  config: JsonObject | undefined,
): SceneManifest {
  if (config === undefined || Object.keys(config).length === 0) return scene;
  if (dioramaHasScripts(scene))
    return {
      ...scene,
      scripts: (scene.scripts ?? []).map((script) => ({
        ...script,
        config: { ...(script.config ?? {}), ...config },
      })),
    };
  const index = (scene.entities ?? []).findIndex((entity) => entity.id === DIORAMA_CONFIG_ENTITY);
  if (index < 0) return scene;
  const entity = (scene.entities ?? [])[index] as NonNullable<SceneManifest['entities']>[number];
  const vars: Record<string, number | string | boolean> = {
    ...((entity.components?.vars as Record<string, number | string | boolean> | undefined) ?? {}),
  };
  let changed = false;
  for (const [key, value] of Object.entries(config))
    if (scalar(value)) {
      vars[key] = value;
      changed = true;
    }
  if (!changed) return scene;
  const entities = [...(scene.entities ?? [])];
  entities[index] = { ...entity, components: { ...(entity.components ?? {}), vars } };
  return { ...scene, entities };
}
