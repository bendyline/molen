// The explorer's controls: one settings document (keys and controllers per mode) applied to the
// navigation input from the first frame, recognized controllers mapped by the engine's database,
// and the "Controls" button that opens the controls screen. React and the screen load the first
// time it opens; the database loads in the background.

import {
  type ControlsModel,
  createControlsModel,
  migrateNavigationControlsV1,
  navigationControlCatalog,
} from '@bendyline/molen-client/controllers';
import type { NavigationInputSource } from '@bendyline/molen-client/navigation';
import type { InputSettings } from '@bendyline/molen-schema';

/** Where the settings live in this browser. */
export const CONTROL_SETTINGS_KEY = 'molen:input-settings:v1';
/** The retired controller dialog's save, converted once. */
const OLD_KEY = 'molen:navigation-controls:v1';

type SettingsStorage = Pick<Storage, 'getItem' | 'setItem'>;

function storage(): SettingsStorage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/** Stored settings, converting the old dialog's save the first time. */
export function loadControlSettings(store: SettingsStorage | undefined): unknown {
  if (store === undefined) return undefined;
  try {
    const saved = store.getItem(CONTROL_SETTINGS_KEY);
    if (saved !== null) return JSON.parse(saved);
    const old = store.getItem(OLD_KEY);
    if (old === null) return undefined;
    const migrated = migrateNavigationControlsV1(JSON.parse(old), navigationControlCatalog());
    if (migrated) store.setItem(CONTROL_SETTINGS_KEY, JSON.stringify(migrated));
    return migrated;
  } catch {
    // Unreadable storage or junk: play with the defaults.
    return undefined;
  }
}

export interface ExplorerControls {
  readonly model: ControlsModel;
  dispose(): void;
}

/**
 * Apply stored settings to `input` and add the "Controls" button to `container`. `mode` names
 * the controls screen's tab for what the player is doing now.
 */
export function createExplorerControls(
  input: NavigationInputSource,
  options: {
    container: HTMLElement;
    focusTarget: HTMLElement;
    mode: () => string;
    /** Progressive keys on or off whatever the settings say (`?progressive=`). */
    progressiveKeys?: boolean;
  },
): ExplorerControls {
  const store = storage();
  if (options.progressiveKeys !== undefined) input.setProgressiveKeys(options.progressiveKeys);
  const model = createControlsModel(input.map, {
    settings: loadControlSettings(store),
    // The saved choice of progressive keys applies, unless the page pinned it.
    ...(options.progressiveKeys === undefined ? { navigation: input } : {}),
    onChange: (settings: InputSettings, change) => {
      if (!change.committed) return;
      try {
        store?.setItem(CONTROL_SETTINGS_KEY, JSON.stringify(settings));
      } catch {
        // Full or blocked storage: the change still applies for this visit.
      }
    },
  });
  let disposed = false;
  void import('@bendyline/molen-client/controllers/database').then(({ CONTROLLER_DATABASE }) => {
    if (!disposed) model.setDatabase(CONTROLLER_DATABASE);
  });

  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Controls';
  button.title = 'Keys, joysticks and controllers';
  options.container.append(button);
  const count = (): void => {
    const connected = model.devices().filter((device) => device.connected).length;
    button.textContent = connected ? `Controls (${connected})` : 'Controls';
  };
  const unsubscribe = model.subscribe(count);
  count();

  const dialog = document.createElement('dialog');
  dialog.id = 'controls-dialog';
  dialog.setAttribute('aria-label', 'Controls');
  const host = document.createElement('div');
  dialog.append(host);
  document.body.append(dialog);
  let unmount: (() => void) | undefined;
  const open = async (): Promise<void> => {
    if (dialog.open) return;
    document.exitPointerLock?.();
    host.textContent = 'Loading the controls…';
    dialog.showModal();
    try {
      const { mountControlsPanel } = await import('./controls-panel.js');
      if (!dialog.open || unmount !== undefined) return;
      host.textContent = '';
      // The screen suspends gameplay input while it is mounted.
      unmount = mountControlsPanel(host, {
        model,
        mode: options.mode(),
        onDone: () => dialog.close(),
      });
    } catch (error) {
      host.textContent = `The controls could not load: ${String(error)}`;
    }
  };
  button.addEventListener('click', () => void open());
  dialog.addEventListener('close', () => {
    unmount?.();
    unmount = undefined;
    options.focusTarget.focus();
  });

  return {
    model,
    dispose() {
      disposed = true;
      unsubscribe();
      unmount?.();
      model.dispose();
      dialog.remove();
      button.remove();
    },
  };
}
