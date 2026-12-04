import {
  type ControlAction,
  type ControllerReport,
  type ControlMode,
  type ControlsModel,
  controlModeActionNames,
  findControlAction,
} from '@bendyline/molen-client/controllers';
import type { InputProfile } from '@bendyline/molen-schema';
import {
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from 'react';
import { InputRemapper } from '../remapper';
import { ActionList } from './actions';
import {
  type ControlSettingsPart,
  ControlsContext,
  type ControlsShared,
  makeText,
  useControls,
} from './context';
import { DeviceList, DevicePage } from './devices';
import { useControllerReadings, useControlsModel } from './hooks';
import type { ControlSettingsStrings } from './strings';

export interface ControlSettingsProps {
  /** The controls model (`createControlsModel` from `@bendyline/molen-client/controllers`). */
  model: ControlsModel;
  /** The mode shown first (default the model's first, or `pilot` while flying, say). */
  mode?: string;
  /** Rename or translate any text. */
  strings?: ControlSettingsStrings;
  className?: string;
  /** Extra controls in the toolbar (a host's close button). */
  actions?: ReactNode;
  /** Parts to leave out (`title` when the host has its own heading). */
  hide?: readonly ControlSettingsPart[];
  /** Leave rows out (actions the current vehicle lacks, say). */
  filter?: (row: ControlAction, mode: ControlMode) => boolean;
  /** Pause gameplay input while the screen is mounted (default true). */
  suspend?: boolean;
  /** Milliseconds between controller readings (default 50). */
  pollMs?: number;
  /** Receive a device's report instead of copying it to the clipboard. */
  onReport?: (report: ControllerReport) => void;
  /** Extra content after the action list (host parts can `useControls()`). */
  children?: ReactNode;
}

const ADVANCED = '#advanced';

/**
 * Every control in one place: tabs per mode (on foot, driving, flying, camera and a host's own),
 * each action with its keys and controller bindings, live meters, "+" to bind by pressing or
 * moving something, the connected devices with guided setup and calibration, and a raw profile
 * for experts. Edits go to the model, which applies them at once and reports settings for the
 * host to store.
 */
export function ControlSettings({
  model,
  mode: initialMode,
  strings,
  className,
  actions,
  hide = [],
  filter,
  suspend = true,
  pollMs = 50,
  onReport,
  children,
}: ControlSettingsProps): ReactElement {
  const revision = useControlsModel(model);
  const { pads, status } = useControllerReadings(model, { suspend, pollMs });
  const text = useMemo(() => makeText(strings), [strings]);
  const [modeId, setModeId] = useState(
    initialMode && model.catalog.modes.some((m) => m.id === initialMode)
      ? initialMode
      : (model.catalog.modes[0]?.id ?? ''),
  );
  const [device, setDevice] = useState<{ key: string; view: 'page' | 'setup' } | undefined>();
  const [message, setMessage] = useState('');
  const tabsId = useId();
  const advanced = modeId === ADVANCED;
  const [advancedMode, setAdvancedMode] = useState(model.catalog.modes[0]?.id ?? '');
  const mode =
    model.catalog.modes.find((m) => m.id === (advanced ? advancedMode : modeId)) ??
    (model.catalog.modes[0] as ControlMode);
  // Devices change with readings (connected, live values) and with the model.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `revision` and `pads` invalidate the list.
  const devices = useMemo(() => model.devices(), [model, revision, pads]);
  const hidden = (part: ControlSettingsPart): boolean => hide.includes(part);
  const shared: ControlsShared = {
    model,
    text,
    pads,
    status,
    devices,
    mode,
    hidden,
    ...(filter ? { filter } : {}),
    ...(onReport ? { onReport } : {}),
    openDevice: (key, view = 'page') => setDevice(key === undefined ? undefined : { key, view }),
    announce: setMessage,
  };
  const tabs = [
    ...model.catalog.modes.map((m) => ({
      id: m.id,
      label: text(`mode.${m.id}`, undefined, m.label),
    })),
    ...(hidden('advanced') ? [] : [{ id: ADVANCED, label: text('modes.advanced') }]),
  ];
  const onTabKey = (event: KeyboardEvent<HTMLDivElement>): void => {
    const index = tabs.findIndex((tab) => tab.id === modeId);
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const next = tabs[(index + step + tabs.length) % tabs.length];
    if (next) {
      setModeId(next.id);
      const button = event.currentTarget.querySelector<HTMLButtonElement>(
        `[data-tab="${CSS.escape(next.id)}"]`,
      );
      button?.focus();
    }
  };
  const open = device ? devices.find((d) => d.key === device.key) : undefined;
  const modeLabel = text(`mode.${mode.id}`, undefined, mode.label);

  return (
    <ControlsContext.Provider value={shared}>
      <div className={className} data-molen-controls="" data-molen-input-editor="">
        <header data-part="header">
          {!hidden('title') && <h2>{text('title')}</h2>}
          <div data-part="toolbar">
            {!hidden('undo') && (
              <>
                <button type="button" disabled={!model.canUndo()} onClick={() => model.undo()}>
                  {text('toolbar.undo')}
                </button>
                <button type="button" disabled={!model.canRedo()} onClick={() => model.redo()}>
                  {text('toolbar.redo')}
                </button>
              </>
            )}
            {!hidden('reset') && !advanced && (
              <button
                type="button"
                disabled={!model.isCustomized(mode.id)}
                onClick={() => model.resetMode(mode.id)}
              >
                {text('toolbar.resetMode', { mode: modeLabel })}
              </button>
            )}
            {actions}
          </div>
        </header>
        <div role="tablist" aria-label={text('modes.label')} data-part="modes" onKeyDown={onTabKey}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`${tabsId}-${tab.id}`}
              data-tab={tab.id}
              aria-selected={tab.id === modeId}
              aria-controls={`${tabsId}-panel`}
              tabIndex={tab.id === modeId ? 0 : -1}
              onClick={() => setModeId(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div data-part="layout">
          {!hidden('devices') && <DeviceList open={open?.key} />}
          <div
            data-part="panel"
            role="tabpanel"
            id={`${tabsId}-panel`}
            aria-labelledby={`${tabsId}-${modeId}`}
          >
            {advanced ? (
              <AdvancedPanel mode={advancedMode} onMode={setAdvancedMode} />
            ) : open ? (
              <DevicePage
                device={open}
                view={device?.view ?? 'page'}
                onView={(view) => setDevice({ key: open.key, view })}
              />
            ) : (
              <ActionList key={mode.id} />
            )}
            {children}
          </div>
        </div>
        <p role="status" data-part="status">
          {message}
        </p>
      </div>
    </ControlsContext.Provider>
  );
}

/** The raw profile of a mode, for experts: the original remapper over axis and button numbers. */
function AdvancedPanel({
  mode,
  onMode,
}: {
  mode: string;
  onMode: (mode: string) => void;
}): ReactElement {
  const { model, text, pads, status } = useControls();
  const selectId = useId();
  const catalogMode = model.mode(mode);
  const raw = model.settings().modes?.[mode]?.raw;
  const label = text(`mode.${mode}`, undefined, catalogMode.label);
  const options = controlModeActionNames(catalogMode).map((action) => {
    const row = findControlAction(catalogMode, action);
    const side =
      row?.negative?.action === action
        ? row.negative
        : row?.positive?.action === action
          ? row.positive
          : undefined;
    return {
      id: action,
      label: side?.label ?? (row ? text(`action.${row.id}`, undefined, row.label) : action),
    };
  });
  const unique = options.filter(
    (option, index) => options.findIndex((o) => o.id === option.id) === index,
  );
  return (
    <section data-part="advanced">
      <label htmlFor={selectId}>{text('modes.label')}</label>
      <select id={selectId} value={mode} onChange={(event) => onMode(event.target.value)}>
        {model.catalog.modes.map((m) => (
          <option key={m.id} value={m.id}>
            {text(`mode.${m.id}`, undefined, m.label)}
          </option>
        ))}
      </select>
      <h3>{text('advanced.title', { mode: label })}</h3>
      <p>{text('advanced.about', { mode: label })}</p>
      {raw ? (
        <>
          <button type="button" onClick={() => model.setRaw(mode, undefined)}>
            {text('advanced.back')}
          </button>
          <InputRemapper
            value={raw}
            onChange={(next: InputProfile) => model.setRaw(mode, next)}
            actions={unique}
            devices={pads}
            status={status}
          />
        </>
      ) : (
        <button
          type="button"
          onClick={() => {
            const compiled = model.compiled(mode);
            if (compiled) model.setRaw(mode, compiled);
          }}
        >
          {text('advanced.use')}
        </button>
      )}
    </section>
  );
}
