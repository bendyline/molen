import type { InputGamepad } from '@bendyline/molen-client';
import {
  type ControlAction,
  type ControlCapture,
  type ControlDevice,
  captureControlChange,
  capturedControl,
  controlBindingFromCapture,
  controlModeActions,
  controlModeProgressive,
  evaluateInputProfile,
  findDeviceControl,
  keyLabel,
  snapshotGamepad,
} from '@bendyline/molen-client/controllers';
import type { InputControlBinding } from '@bendyline/molen-schema';
import {
  type KeyboardEvent,
  type ReactElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useControls } from './context';
import { Meter } from './meter';

/** A device binding as a row shows it. */
interface DeviceChip {
  device: ControlDevice;
  binding: InputControlBinding;
  /** Its index in the device's bindings for this mode. */
  index: number;
}

type Editing = { kind: 'key'; code: string } | { kind: 'control'; device: string; index: number };

interface Capture {
  row: string;
  /** For a two-sided row bound by keys or buttons: which side is being captured. */
  side: 'negative' | 'positive';
  /** A second step is waiting for the positive side. */
  second: boolean;
  baseline: Map<string, InputGamepad>;
  pending?:
    | {
        kind: 'control';
        device: string;
        binding: InputControlBinding;
        name: string;
        others: string[];
      }
    | { kind: 'key'; code: string; action: string; other: string };
  message?: string;
}

const padKey = (pad: Pick<InputGamepad, 'id' | 'index'>): string => `${pad.index}|${pad.id}`;

/** The mode's action rows grouped, with live meters, binding chips and capture. */
export function ActionList(): ReactElement {
  const { model, text, pads, devices, mode, hidden, filter, announce } = useControls();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<{ row: string; target: Editing } | undefined>();
  const [capture, setCapture] = useState<Capture | undefined>();
  const searchId = useId();
  const keyboardMode = controlModeProgressive(mode);

  // Live values from the profile the mode runs, over raw readings (gameplay is suspended).
  const compiled = model.compiled(mode.id);
  const values = useMemo(
    () => (compiled ? evaluateInputProfile(compiled, pads) : new Map<string, number>()),
    [compiled, pads],
  );
  const chipsByRow = useMemo(() => {
    const byRow = new Map<string, DeviceChip[]>();
    for (const device of devices)
      model.deviceBindings(mode.id, device.key).forEach((binding, index) => {
        const list = byRow.get(binding.action) ?? [];
        list.push({ device, binding, index });
        byRow.set(binding.action, list);
      });
    return byRow;
  }, [model, mode, devices]);

  const label = (row: ControlAction): string => text(`action.${row.id}`, undefined, row.label);
  const rowById = (id: string): ControlAction | undefined =>
    controlModeActions(mode).find((row) => row.id === id);
  /** An action as the screen names it: its row, or the side of a two-sided row it drives. */
  const actionLabel = (action: string): string => {
    for (const row of controlModeActions(mode)) {
      if (row.action === action) return label(row);
      const side = [row.negative, row.positive].find((candidate) => candidate?.action === action);
      if (side) return text(`side.${side.label}`, undefined, side.label);
    }
    return action;
  };

  const finish = (message?: string): void => {
    setCapture(undefined);
    if (message) announce(message);
  };

  const bindControl = (device: string, binding: InputControlBinding, replace: boolean): void => {
    model.bindControl(mode.id, device, binding, { replace });
  };

  const afterBinding = (current: Capture, row: ControlAction, viaSide: boolean): void => {
    // A two-sided row bound by a key or button asks for the other side next.
    if (viaSide && row.negative && row.positive && !current.second)
      setCapture({
        ...current,
        side: 'positive',
        second: true,
        baseline: new Map(pads.map((pad) => [padKey(pad), snapshotGamepad(pad)])),
      });
    else finish();
  };

  // Follow controller movement while capturing: new readings run this, and a change to the
  // capture itself starts again from a fresh baseline.
  // biome-ignore lint/correctness/useExhaustiveDependencies: readings drive the capture.
  useEffect(() => {
    if (capture === undefined || capture.pending) return;
    const row = rowById(capture.row);
    if (row === undefined) return;
    const baseline = new Map(capture.baseline);
    let grew = false;
    for (const pad of pads) {
      const key = padKey(pad);
      const before = baseline.get(key);
      if (before === undefined) {
        baseline.set(key, snapshotGamepad(pad));
        grew = true;
        continue;
      }
      const moved: ControlCapture | undefined = captureControlChange(before, pad);
      if (moved === undefined) continue;
      const device = devices.find((d) => d.pad && padKey(d.pad) === key);
      if (device === undefined) continue;
      const control = capturedControl(device, moved);
      const pairByButton = moved.type === 'button' && row.negative !== undefined;
      const binding = controlBindingFromCapture(
        moved,
        control,
        row,
        pairByButton || capture.second ? capture.side : undefined,
      );
      if (binding === undefined) {
        setCapture({
          ...capture,
          baseline: new Map(pads.map((p) => [padKey(p), snapshotGamepad(p)])),
          message: text('capture.cannot', { control: control.label, action: label(row) }),
        });
        return;
      }
      const others = model
        .controlUses(mode.id, device.key, binding.control, binding.direction)
        .filter((use) => use.action !== row.id)
        .map((use) => {
          const other = rowById(use.action);
          return other ? label(other) : use.action;
        });
      if (others.length) {
        setCapture({
          ...capture,
          pending: {
            kind: 'control',
            device: device.key,
            binding,
            name: text('chip.control', { device: device.name, control: control.label }),
            others,
          },
        });
        return;
      }
      bindControl(device.key, binding, false);
      afterBinding(capture, row, pairByButton);
      return;
    }
    if (grew) setCapture({ ...capture, baseline });
  }, [pads]);

  const onCaptureKey = (event: KeyboardEvent<HTMLElement>): void => {
    if (capture === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.code === 'Escape') {
      finish();
      return;
    }
    if (event.repeat || capture.pending || hidden('keys')) return;
    const row = rowById(capture.row);
    if (row === undefined || row.kind === 'lever') return;
    const action =
      row.negative && row.positive
        ? capture.side === 'negative'
          ? row.negative.action
          : row.positive.action
        : row.action;
    if (action === undefined) return;
    const other = model.keyAction(mode.id, event.code);
    if (other !== undefined && other !== action) {
      setCapture({
        ...capture,
        pending: { kind: 'key', code: event.code, action, other: actionLabel(other) },
      });
      return;
    }
    model.bindKey(mode.id, action, event.code);
    afterBinding(capture, row, true);
  };

  const startCapture = (row: ControlAction): void => {
    setEditing(undefined);
    setCapture({
      row: row.id,
      side: 'negative',
      second: false,
      baseline: new Map(pads.map((pad) => [padKey(pad), snapshotGamepad(pad)])),
    });
  };

  const needle = query.trim().toLowerCase();
  const groups = mode.groups
    .map((group) => ({
      group,
      rows: group.actions.filter(
        (row) =>
          (filter === undefined || filter(row, mode)) &&
          (needle === '' ||
            label(row).toLowerCase().includes(needle) ||
            text(`group.${group.id}`, undefined, group.label).toLowerCase().includes(needle)),
      ),
    }))
    .filter(({ rows }) => rows.length > 0);

  const renderRow = (row: ControlAction): ReactElement => {
    const pair = row.negative !== undefined && row.positive !== undefined;
    const value = pair
      ? (values.get(row.positive?.action ?? '') ?? 0) -
        (values.get(row.negative?.action ?? '') ?? 0)
      : (values.get(row.action ?? '') ?? 0);
    const sides = pair
      ? [row.negative, row.positive].flatMap((side) => (side ? [side] : []))
      : row.action !== undefined && row.kind !== 'lever'
        ? [{ action: row.action, label: '' }]
        : [];
    const keyChips = hidden('keys')
      ? []
      : sides.flatMap((side) =>
          model.keys(mode.id, side.action).map((code) => ({ code, side: side.label })),
        );
    const chips = chipsByRow.get(row.id) ?? [];
    const editTarget = editing?.row === row.id ? editing.target : undefined;
    const capturing = capture?.row === row.id;
    return (
      <li key={row.id} data-part="row" data-kind={row.kind} data-capturing={capturing || undefined}>
        <div data-part="row-head">
          <span data-part="row-label">
            {label(row)}
            {row.hint && (
              <small data-part="row-hint">{text(`hint.${row.id}`, undefined, row.hint)}</small>
            )}
          </span>
          <Meter value={value} signed={row.kind === 'axis'} />
          <button
            type="button"
            data-part="add"
            aria-label={text('row.add', { action: label(row) })}
            onClick={() => startCapture(row)}
          >
            +
          </button>
        </div>
        <ul data-part="chips">
          {keyChips.map(({ code, side }, position) => (
            <li
              key={`key:${code}`}
              data-part="key"
              data-first={position === 0 || keyChips[position - 1]?.side !== side || undefined}
            >
              {side && (position === 0 || keyChips[position - 1]?.side !== side) && (
                <small data-part="chip-side">{text(`side.${side}`, undefined, side)}</small>
              )}
              <button
                type="button"
                data-part="chip"
                data-chip="key"
                aria-expanded={editTarget?.kind === 'key' && editTarget.code === code}
                aria-label={text('chip.edit', {
                  binding: side
                    ? `${text(`side.${side}`, undefined, side)}, ${text('chip.key', { key: keyLabel(code) })}`
                    : text('chip.key', { key: keyLabel(code) }),
                })}
                onClick={() => setEditing({ row: row.id, target: { kind: 'key', code } })}
              >
                <kbd>{keyLabel(code)}</kbd>
              </button>
            </li>
          ))}
          {chips.map(({ device, binding, index }) => {
            const control = findDeviceControl(device, binding.control);
            const name = text('chip.control', {
              device: device.name,
              control: control?.label ?? binding.control,
            });
            const direction =
              binding.direction === 'negative' || binding.direction === 'positive'
                ? row.negative && row.positive
                  ? (binding.direction === 'negative' ? row.negative : row.positive).label
                  : text(`chip.direction.${binding.direction}`)
                : binding.direction;
            return (
              <li key={`${device.key}:${index}`}>
                <button
                  type="button"
                  data-part="chip"
                  data-chip="control"
                  data-connected={device.connected || undefined}
                  aria-expanded={
                    editTarget?.kind === 'control' &&
                    editTarget.device === device.key &&
                    editTarget.index === index
                  }
                  aria-label={text('chip.edit', { binding: name })}
                  onClick={() =>
                    setEditing({
                      row: row.id,
                      target: { kind: 'control', device: device.key, index },
                    })
                  }
                >
                  <span data-part="chip-device">{device.name}</span>
                  <span data-part="chip-control">
                    {control?.label ?? binding.control}
                    {direction ? ` · ${direction}` : ''}
                    {binding.invert ? ' ↺' : ''}
                  </span>
                </button>
              </li>
            );
          })}
          {keyChips.length === 0 && chips.length === 0 && (
            <li data-part="unbound">{text('row.unbound')}</li>
          )}
        </ul>
        {editTarget && (
          <ChipEditor
            row={row}
            target={editTarget}
            onClose={() => setEditing(undefined)}
            label={label(row)}
          />
        )}
        {capturing && capture && (
          <CapturePanel
            row={row}
            capture={capture}
            label={label(row)}
            onKey={onCaptureKey}
            onCancel={() => finish()}
            onResolve={(choice) => {
              const pending = capture.pending;
              if (pending === undefined) return;
              if (choice === 'cancel') {
                setCapture({
                  ...capture,
                  pending: undefined,
                  baseline: new Map(pads.map((pad) => [padKey(pad), snapshotGamepad(pad)])),
                });
                return;
              }
              if (pending.kind === 'key') model.bindKey(mode.id, pending.action, pending.code);
              else bindControl(pending.device, pending.binding, choice === 'replace');
              const viaSide =
                pending.kind === 'key' ||
                (pending.binding.direction === 'negative' && row.negative !== undefined);
              afterBinding({ ...capture, pending: undefined }, row, viaSide);
            }}
          />
        )}
      </li>
    );
  };

  return (
    <div data-part="actions">
      {!hidden('keyboard') && keyboardMode && (
        <label data-part="keyboard-option">
          <input
            type="checkbox"
            checked={model.progressiveKeys()}
            onChange={(event) => model.setProgressiveKeys(event.target.checked)}
          />
          <span>
            <span data-part="option-label">{text('keyboard.progressive')}</span>
            <small data-part="row-hint">{text('keyboard.progressiveHint')}</small>
          </span>
        </label>
      )}
      {!hidden('search') && (
        <div data-part="search">
          <label htmlFor={searchId}>{text('search.label')}</label>
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      )}
      {groups.length === 0 && <p data-part="empty">{text('search.empty', { query })}</p>}
      {groups.map(({ group, rows }) => {
        const shown = needle ? rows : rows.filter((row) => !row.advanced);
        const more = needle ? [] : rows.filter((row) => row.advanced);
        return (
          <section key={group.id} data-part="group" aria-labelledby={`${searchId}-${group.id}`}>
            <h3 id={`${searchId}-${group.id}`}>
              {text(`group.${group.id}`, undefined, group.label)}
            </h3>
            <ul data-part="rows">{shown.map(renderRow)}</ul>
            {more.length > 0 && (
              <details data-part="more">
                <summary>{text('group.moreCount', { count: more.length })}</summary>
                <ul data-part="rows">{more.map(renderRow)}</ul>
              </details>
            )}
          </section>
        );
      })}
    </div>
  );
}

function CapturePanel({
  row,
  capture,
  label,
  onKey,
  onCancel,
  onResolve,
}: {
  row: ControlAction;
  capture: Capture;
  label: string;
  onKey: (event: KeyboardEvent<HTMLElement>) => void;
  onCancel: () => void;
  onResolve: (choice: 'replace' | 'both' | 'cancel') => void;
}): ReactElement {
  const { text, mode } = useControls();
  const ref = useRef<HTMLDivElement>(null);
  // Keys go to the panel: focus it whenever the capture changes, including a click on the row's
  // + while the panel already shows (the click leaves focus on the +, and the prompt is the same).
  // biome-ignore lint/correctness/useExhaustiveDependencies: refocus when the capture changes.
  useEffect(() => {
    ref.current?.focus();
  }, [capture]);
  const sideLabel = (side: 'negative' | 'positive'): string => {
    const value = side === 'negative' ? row.negative : row.positive;
    return value ? text(`side.${value.label}`, undefined, value.label) : '';
  };
  const prompt =
    row.kind === 'lever'
      ? text('capture.prompt.lever')
      : row.negative && row.positive
        ? capture.second
          ? text('capture.prompt.axisSecond', { side: sideLabel('positive') })
          : text('capture.prompt.axis', { side: sideLabel('negative') })
        : row.kind === 'axis'
          ? text('capture.prompt.axisSingle', { side: label })
          : text('capture.prompt.button');
  const pending = capture.pending;
  return (
    <div
      ref={ref}
      data-part="capture"
      role="dialog"
      aria-label={text('capture.title', { action: label })}
      tabIndex={-1}
      onKeyDown={onKey}
    >
      <p data-part="capture-title">{text('capture.title', { action: label })}</p>
      {pending === undefined ? (
        <>
          <p role="status">{prompt}</p>
          {capture.message && <p data-part="capture-message">{capture.message}</p>}
          <p data-part="capture-hint">{text('capture.escape')}</p>
          <button type="button" onClick={onCancel}>
            {text('capture.cancel')}
          </button>
        </>
      ) : (
        <>
          <p role="alert">
            {pending.kind === 'key'
              ? text('capture.keyConflict', {
                  key: keyLabel(pending.code),
                  other: pending.other,
                  mode: text(`mode.${mode.id}`, undefined, mode.label),
                })
              : text('capture.conflict', {
                  binding: pending.name,
                  other: pending.others.join(', '),
                })}
          </p>
          <div data-part="capture-choices">
            <button type="button" onClick={() => onResolve('replace')}>
              {pending.kind === 'key'
                ? text('capture.moveKey', { key: keyLabel(pending.code) })
                : text('capture.replace', { action: label })}
            </button>
            {pending.kind === 'control' && (
              <button type="button" onClick={() => onResolve('both')}>
                {text('capture.keepBoth')}
              </button>
            )}
            <button type="button" onClick={() => onResolve('cancel')}>
              {text('capture.cancel')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function ChipEditor({
  row,
  target,
  label,
  onClose,
}: {
  row: ControlAction;
  target: Editing;
  label: string;
  onClose: () => void;
}): ReactElement | null {
  const { model, text, mode, devices, openDevice } = useControls();
  const id = useId();
  if (target.kind === 'key') {
    return (
      <fieldset data-part="editor">
        <legend>{text('chip.key', { key: keyLabel(target.code) })}</legend>
        <button
          type="button"
          onClick={() => {
            model.unbindKey(mode.id, target.code);
            onClose();
          }}
        >
          {text('chip.remove')}
        </button>
        <button type="button" onClick={onClose}>
          {text('chip.done')}
        </button>
      </fieldset>
    );
  }
  const device = devices.find((d) => d.key === target.device);
  const binding = device ? model.deviceBindings(mode.id, device.key)[target.index] : undefined;
  if (device === undefined || binding === undefined) return null;
  const control = findDeviceControl(device, binding.control);
  const axis = control?.axis !== undefined && control.type !== 'hat';
  const asButton = row.kind === 'button' || row.kind === 'hold';
  const update = (patch: Partial<InputControlBinding>, commit = true): void =>
    model.updateDeviceBinding(mode.id, device.key, target.index, patch, { commit });
  const slider = (
    field: 'deadZone' | 'curve' | 'threshold',
    min: number,
    max: number,
    step: number,
    fallback: number,
  ): ReactElement => (
    <label htmlFor={`${id}-${field}`} data-part="field">
      <span>{text(`chip.${field}`)}</span>
      <input
        id={`${id}-${field}`}
        type="range"
        min={min}
        max={max}
        step={step}
        value={binding[field] ?? fallback}
        onChange={(event) => update({ [field]: Number(event.target.value) }, false)}
        onPointerUp={(event) => update({ [field]: Number(event.currentTarget.value) })}
        onKeyUp={(event) => update({ [field]: Number(event.currentTarget.value) })}
      />
      <output>{(binding[field] ?? fallback).toFixed(2)}</output>
    </label>
  );
  return (
    <fieldset data-part="editor">
      <legend data-part="editor-title">
        {text('chip.control', { device: device.name, control: control?.label ?? binding.control })}
        {' → '}
        {label}
      </legend>
      {axis && (
        <label data-part="field">
          <input
            type="checkbox"
            checked={binding.invert ?? false}
            onChange={(event) => update({ invert: event.target.checked || undefined })}
          />
          <span>{text('chip.reverse')}</span>
        </label>
      )}
      {axis && !asButton && slider('deadZone', 0, 0.5, 0.01, row.kind === 'lever' ? 0 : 0.12)}
      {axis && !asButton && (
        <>
          {slider('curve', 0.5, 3, 0.05, 1)}
          <small data-part="field-hint">{text('chip.curveHint')}</small>
        </>
      )}
      {asButton && axis && slider('threshold', 0.05, 0.95, 0.05, row.kind === 'hold' ? 0.15 : 0.5)}
      <div data-part="editor-actions">
        {axis && (
          <button type="button" onClick={() => openDevice(device.key)}>
            {text('chip.calibrate')}
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            model.removeDeviceBinding(mode.id, device.key, target.index);
            onClose();
          }}
        >
          {text('chip.remove')}
        </button>
        <button type="button" onClick={onClose}>
          {text('chip.done')}
        </button>
      </div>
    </fieldset>
  );
}
