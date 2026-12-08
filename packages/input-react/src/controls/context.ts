import type { InputGamepad } from '@bendyline/molen-client';
import type {
  ControlAction,
  ControlDevice,
  ControllerReport,
  ControlMode,
  ControlsModel,
} from '@bendyline/molen-client/controllers';
import { type Context, createContext, useContext } from 'react';
import { type ControlSettingsStrings, controlSettingsText } from './strings';

/** Parts of the controls screen a host can leave out. */
export type ControlSettingsPart =
  | 'title'
  | 'devices'
  | 'advanced'
  | 'setup'
  | 'report'
  | 'search'
  | 'keys'
  | 'keyboard'
  | 'undo'
  | 'reset';

export interface ControlsShared {
  model: ControlsModel;
  text: (
    key: string,
    params?: Readonly<Record<string, string | number>>,
    fallback?: string,
  ) => string;
  pads: readonly InputGamepad[];
  status: 'available' | 'unavailable' | 'blocked';
  devices: ControlDevice[];
  mode: ControlMode;
  hidden: (part: ControlSettingsPart) => boolean;
  filter?: (row: ControlAction, mode: ControlMode) => boolean;
  onReport?: (report: ControllerReport) => void;
  /** Open a device's page (undefined closes it). */
  openDevice: (key: string | undefined, view?: 'page' | 'setup') => void;
  /** Say something in the status line. */
  announce: (message: string) => void;
}

export const ControlsContext: Context<ControlsShared | undefined> = createContext<
  ControlsShared | undefined
>(undefined);

/** The shared state of the enclosing `ControlSettings` (for host parts placed inside it). */
export function useControls(): ControlsShared {
  const shared = useContext(ControlsContext);
  if (shared === undefined) throw new Error('Controls parts must be inside ControlSettings.');
  return shared;
}

export function makeText(strings: ControlSettingsStrings | undefined): ControlsShared['text'] {
  return (key, params, fallback) => controlSettingsText(key, strings, params, fallback);
}
