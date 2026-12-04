import type { InputGamepad } from '@bendyline/molen-client';
import {
  type ControlDevice,
  type ControlDeviceControl,
  type ControllerSetup,
  confirmationSteps,
  controllerReport,
  controllerSetupSteps,
  createControllerSetup,
  findDeviceControl,
} from '@bendyline/molen-client/controllers';
import type { ControllerKind } from '@bendyline/molen-schema';
import { type ReactElement, useEffect, useId, useRef, useState } from 'react';
import { useControls } from './context';
import { Meter } from './meter';

const KINDS: readonly ControllerKind[] = [
  'flight-gamepad',
  'stick',
  'hotas',
  'yoke',
  'throttle',
  'pedals',
  'wheel',
  'gamepad',
  'other',
];

/** Whether any of a pad's controls moved away from rest since the last reading. */
function useActivity(pad: InputGamepad | undefined): boolean {
  const last = useRef<string>('');
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (pad === undefined) return;
    const now = `${pad.axes.map((v) => v.toFixed(2)).join(',')}|${pad.buttons.map((b) => (b.pressed ? 1 : 0)).join('')}`;
    const moved = last.current !== '' && last.current !== now;
    last.current = now;
    if (!moved) return;
    setActive(true);
    const timer = setTimeout(() => setActive(false), 400);
    return () => clearTimeout(timer);
  }, [pad]);
  return active;
}

function DeviceItem({
  device,
  open,
  onOpen,
}: {
  device: ControlDevice;
  open: boolean;
  onOpen: () => void;
}): ReactElement {
  const { text } = useControls();
  const active = useActivity(device.pad);
  return (
    <li>
      <button
        type="button"
        data-part="device"
        data-status={device.status}
        data-connected={device.connected || undefined}
        data-active={active || undefined}
        aria-current={open || undefined}
        onClick={onOpen}
      >
        <span data-part="device-dot" aria-hidden="true" />
        <span data-part="device-name">{device.name}</span>
        <small data-part="device-status">
          {device.connected
            ? text(`devices.status.${device.status}`)
            : text('devices.disconnected')}
        </small>
      </button>
    </li>
  );
}

/** The devices rail: keyboard, each controller with its status, and help finding one. */
export function DeviceList({ open }: { open: string | undefined }): ReactElement {
  const { text, devices, status, openDevice } = useControls();
  return (
    <nav data-part="devices" aria-label={text('devices.title')}>
      <h3>{text('devices.title')}</h3>
      <ul>
        <li>
          <button
            type="button"
            data-part="device"
            data-status="keyboard"
            data-connected
            aria-current={open === undefined || undefined}
            onClick={() => openDevice(undefined)}
          >
            <span data-part="device-dot" aria-hidden="true" />
            <span data-part="device-name">{text('devices.keyboard')}</span>
          </button>
        </li>
        {devices.map((device) => (
          <DeviceItem
            key={device.key}
            device={device}
            open={open === device.key}
            onOpen={() => openDevice(device.key)}
          />
        ))}
      </ul>
      {status === 'blocked' ? (
        <p data-part="devices-note">{text('devices.blocked')}</p>
      ) : status === 'unavailable' ? (
        <p data-part="devices-note">{text('devices.unavailable')}</p>
      ) : (
        devices.every((device) => !device.connected) && (
          <p data-part="devices-note">{text('devices.none')}</p>
        )
      )}
      <details data-part="devices-help">
        <summary>{text('devices.help.summary')}</summary>
        <p>{text('devices.help.body')}</p>
      </details>
    </nav>
  );
}

function controlValue(pad: InputGamepad | undefined, control: ControlDeviceControl): number {
  if (pad === undefined) return 0;
  if (control.axis !== undefined) {
    const raw = pad.axes[control.axis] ?? 0;
    return Number.isFinite(raw) && Math.abs(raw) <= 1.01 ? raw : 0;
  }
  if (control.button !== undefined) {
    const button = pad.buttons[control.button];
    return button && (button.pressed || button.value >= 0.5) ? 1 : 0;
  }
  return 0;
}

/** Travel from rest for display: a lever resting at either end reads 0 there. */
function travel(control: ControlDeviceControl, raw: number): number {
  if (control.rest === 'max') return (1 - raw) / 2;
  if (control.rest === 'min') return (raw + 1) / 2;
  return raw;
}

/** One device: what Molen knows of it, its controls live, setup, calibration and its report. */
export function DevicePage({
  device,
  view,
  onView,
}: {
  device: ControlDevice;
  view: 'page' | 'setup';
  onView: (view: 'page' | 'setup') => void;
}): ReactElement {
  const { model, text, mode, hidden, onReport, openDevice, announce } = useControls();
  const [calibrating, setCalibrating] = useState<
    { control: string; min: number; max: number } | undefined
  >();
  const [report, setReport] = useState<string | undefined>();
  const headingId = useId();
  // The kind's name inside a sentence (`device.kindInSentence.*` for languages that differ).
  const kind = text(
    `device.kindInSentence.${device.kind}`,
    undefined,
    text(`device.kind.${device.kind}`).toLocaleLowerCase(),
  );
  const pad = device.pad;
  const bindings = model.deviceBindings(mode.id, device.key);
  const rowLabel = (id: string): string => {
    const row = mode.groups.flatMap((g) => g.actions).find((r) => r.id === id);
    return row ? text(`action.${row.id}`, undefined, row.label) : id;
  };

  useEffect(() => {
    if (calibrating === undefined || pad === undefined) return;
    const control = findDeviceControl(device, calibrating.control);
    if (control?.axis === undefined) return;
    const value = pad.axes[control.axis];
    if (value === undefined || !Number.isFinite(value) || Math.abs(value) > 1.01) return;
    if (value < calibrating.min || value > calibrating.max)
      setCalibrating({
        ...calibrating,
        min: Math.min(calibrating.min, value),
        max: Math.max(calibrating.max, value),
      });
  }, [pad, calibrating, device]);

  if (view === 'setup' && !hidden('setup'))
    return <SetupPanel device={device} onDone={() => onView('page')} />;

  const copyReport = async (): Promise<void> => {
    const result = controllerReport(device, model.platform);
    if (onReport) {
      onReport(result);
      return;
    }
    const json = JSON.stringify(result, null, 2);
    try {
      await navigator.clipboard.writeText(json);
      setReport(undefined);
      announce(text('device.reportCopied'));
    } catch {
      setReport(json);
      announce(text('device.reportFailed'));
    }
  };

  const drivesOf = (control: ControlDeviceControl): string[] =>
    bindings
      .filter((binding) => findDeviceControl(device, binding.control)?.id === control.id)
      .map((binding) => rowLabel(binding.action));
  // Bare axes and buttons nothing drives stay in a compact panel.
  const shown = device.controls.filter((c) => !c.raw || drivesOf(c).length > 0);
  const spare = device.controls.filter((c) => c.raw && drivesOf(c).length === 0);

  return (
    <section data-part="device-page" aria-labelledby={headingId}>
      <button type="button" data-part="back" onClick={() => openDevice(undefined)}>
        {text('device.back')}
      </button>
      <h3 id={headingId}>{device.name}</h3>
      <p data-part="device-about">{text(`device.about.${device.status}`, { kind })}</p>
      <div data-part="device-actions">
        {!hidden('setup') && device.status === 'confirm' && (
          <button type="button" data-part="primary" onClick={() => onView('setup')}>
            {text('device.check')}
          </button>
        )}
        {!hidden('setup') && device.status !== 'confirm' && device.status !== 'standard' && (
          <button
            type="button"
            data-part={device.status === 'unknown' ? 'primary' : undefined}
            onClick={() => onView('setup')}
          >
            {text(device.status === 'unknown' ? 'device.setup' : 'device.setupAgain')}
          </button>
        )}
        {(device.status === 'verified' || device.status === 'custom') && (
          <label data-part="field">
            <input
              type="checkbox"
              checked={device.mapping === 'recommended'}
              onChange={(event) => model.setRecommended(device.key, event.target.checked)}
            />
            <span>{text('device.recommended')}</span>
          </label>
        )}
        <button type="button" onClick={() => model.resetDevice(device.key)}>
          {text('device.reset')}
        </button>
        {!hidden('report') && device.connected && (
          <button type="button" onClick={() => void copyReport()}>
            {text('device.report')}
          </button>
        )}
      </div>
      {report && <pre data-part="report">{report}</pre>}
      <h4>{text('device.controls')}</h4>
      <ul data-part="controls">
        {shown.map((control) => {
          const value = controlValue(pad, control);
          const drives = drivesOf(control);
          const isAxis = control.axis !== undefined && control.type !== 'hat';
          const calibration = model.settings().devices?.[device.key]?.calibration?.[control.id];
          const here = calibrating?.control === control.id ? calibrating : undefined;
          return (
            <li key={control.id} data-part="control" data-raw={control.raw || undefined}>
              <span data-part="control-label">{control.label}</span>
              <Meter
                value={travel(control, value)}
                signed={isAxis && control.rest !== 'min' && control.rest !== 'max'}
              />
              <small data-part="control-drives">
                {text('device.drives', {
                  mode: text(`mode.${mode.id}`, undefined, mode.label),
                  actions: drives.length ? drives.join(', ') : text('device.drivesNothing'),
                })}
              </small>
              {isAxis && device.connected && here === undefined && (
                <button
                  type="button"
                  onClick={() => setCalibrating({ control: control.id, min: value, max: value })}
                >
                  {text('device.calibrate')}
                </button>
              )}
              {isAxis && calibration && here === undefined && (
                <button
                  type="button"
                  onClick={() => model.setCalibration(device.key, control.id, undefined)}
                >
                  {text('device.calibrateClear')}
                </button>
              )}
              {here && (
                <fieldset data-part="calibrate">
                  <legend>{text('device.calibrate')}</legend>
                  <p role="status">{text('device.calibrating', { control: control.label })}</p>
                  <p>
                    {here.min.toFixed(2)} … {here.max.toFixed(2)}
                  </p>
                  <button
                    type="button"
                    disabled={here.max - here.min < 0.2}
                    onClick={() => {
                      const centred = control.rest === 'center' || control.type === 'stick';
                      model.setCalibration(device.key, control.id, {
                        min: here.min,
                        max: here.max,
                        ...(centred && value > here.min && value < here.max
                          ? { center: value }
                          : {}),
                      });
                      setCalibrating(undefined);
                    }}
                  >
                    {text('device.calibrateSave')}
                  </button>
                  <button type="button" onClick={() => setCalibrating(undefined)}>
                    {text('device.calibrateCancel')}
                  </button>
                </fieldset>
              )}
            </li>
          );
        })}
      </ul>
      {spare.length > 0 && (
        <details data-part="spare">
          <summary>{text('device.spare', { count: spare.length })}</summary>
          <ul data-part="spare-list">
            {spare.map((control) => {
              const value = controlValue(pad, control);
              return (
                <li
                  key={control.id}
                  data-part="spare-control"
                  data-active={
                    (control.axis !== undefined ? Math.abs(value) > 0.5 : value > 0) || undefined
                  }
                >
                  {control.label}
                </li>
              );
            })}
          </ul>
        </details>
      )}
    </section>
  );
}

/** Guided setup, or the check of a description from specifications. */
export function SetupPanel({
  device,
  onDone,
}: {
  device: ControlDevice;
  onDone: () => void;
}): ReactElement {
  const { model, text, announce } = useControls();
  const confirming = device.status === 'confirm';
  const [kind, setKind] = useState<ControllerKind | undefined>(
    confirming ? device.kind : undefined,
  );
  const [choice, setChoice] = useState<ControllerKind>(
    device.kind === 'other' ? 'flight-gamepad' : device.kind,
  );
  const [, setTick] = useState(0);
  const setup = useRef<ControllerSetup | undefined>(undefined);
  const kindId = useId();
  if (kind !== undefined && setup.current === undefined)
    setup.current = createControllerSetup(
      confirming
        ? { kind, steps: confirmationSteps(device.controls), base: device.controls }
        : { kind, steps: controllerSetupSteps(kind) },
    );
  const running = setup.current;
  // Read on a timer, not on change: a lever held still at full completes its step by time.
  const padIndex = device.pad?.index;
  const padId = device.pad?.id;
  useEffect(() => {
    if (running === undefined || padId === undefined) return;
    const read = (): void => {
      const pad = model.input.devices().find((p) => p.id === padId && p.index === padIndex);
      if (pad && running.observe(pad, performance.now())) setTick((n) => n + 1);
    };
    read();
    const timer = setInterval(read, 50);
    return () => clearInterval(timer);
  }, [model, padId, padIndex, running]);

  if (running === undefined) {
    return (
      <section data-part="setup">
        <h3>{text('setup.title', { device: device.name })}</h3>
        <label htmlFor={kindId}>{text('setup.kind')}</label>
        <select
          id={kindId}
          value={choice}
          onChange={(event) => setChoice(event.target.value as ControllerKind)}
        >
          {KINDS.map((option) => (
            <option key={option} value={option}>
              {text(`device.kind.${option}`)}
            </option>
          ))}
        </select>
        <div data-part="setup-actions">
          <button type="button" data-part="primary" onClick={() => setKind(choice)}>
            {text('setup.start')}
          </button>
          <button type="button" onClick={onDone}>
            {text('setup.cancel')}
          </button>
        </div>
      </section>
    );
  }

  const state = running.state();
  const step = running.steps[state.step];
  const found = running.findings();
  const save = (): void => {
    const result = running.result();
    model.setDeviceDescription(device.key, {
      kind: result.kind,
      controls: result.controls,
      layout: result.layout,
    });
    for (const [control, calibration] of Object.entries(result.calibration))
      model.setCalibration(device.key, control, calibration);
    announce(text('setup.done'));
    onDone();
  };
  const following =
    state.axis !== undefined
      ? `Axis ${state.axis + 1}`
      : state.button !== undefined
        ? `Button ${state.button + 1}`
        : '';
  const finding = found[state.step];
  return (
    <section data-part="setup" aria-live="polite">
      <h3>{text('setup.title', { device: device.name })}</h3>
      {step ? (
        <>
          <p data-part="setup-step">
            {text('setup.step', { index: state.step + 1, count: running.steps.length })}
          </p>
          <p data-part="setup-prompt">{text(step.prompt, { label: step.label })}</p>
          <p role="status" data-part="setup-status">
            {state.phase === 'done'
              ? text('setup.found', {
                  control:
                    finding?.axis !== undefined
                      ? `Axis ${finding.axis + 1}`
                      : finding?.button !== undefined
                        ? `Button ${finding.button + 1}`
                        : step.label,
                })
              : state.phase === 'moving'
                ? text('setup.following', { control: following })
                : text('setup.waiting')}
          </p>
          {state.value !== undefined && (
            <Meter value={state.value} signed={step.expect === 'centered'} />
          )}
          <div data-part="setup-actions">
            <button
              type="button"
              disabled={state.step === 0}
              onClick={() => {
                running.back();
                setTick((n) => n + 1);
              }}
            >
              {text('setup.back')}
            </button>
            {state.phase !== 'waiting' && (
              <button
                type="button"
                onClick={() => {
                  running.retry();
                  setTick((n) => n + 1);
                }}
              >
                {text('setup.retry')}
              </button>
            )}
            {step.optional && state.phase === 'waiting' && (
              <button
                type="button"
                onClick={() => {
                  running.skip();
                  setTick((n) => n + 1);
                }}
              >
                {text('setup.skip')}
              </button>
            )}
            <button
              type="button"
              data-part="primary"
              disabled={state.phase === 'waiting' && !step.optional}
              onClick={() => {
                running.next();
                setTick((n) => n + 1);
              }}
            >
              {text('setup.next')}
            </button>
            <button type="button" onClick={onDone}>
              {text('setup.cancel')}
            </button>
          </div>
        </>
      ) : (
        <>
          <p role="status">
            {text('setup.summary', { count: found.filter((f) => f !== undefined).length })}
          </p>
          <div data-part="setup-actions">
            <button
              type="button"
              onClick={() => {
                running.back();
                setTick((n) => n + 1);
              }}
            >
              {text('setup.back')}
            </button>
            <button type="button" data-part="primary" onClick={save}>
              {text('setup.finish')}
            </button>
            <button type="button" onClick={onDone}>
              {text('setup.cancel')}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
