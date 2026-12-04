import type { InputGamepad } from '@bendyline/molen-client';
import type { ControlsModel } from '@bendyline/molen-client/controllers';
import { useEffect, useState } from 'react';

/** Re-render on every change to the model's settings, devices or database; returns a counter. */
export function useControlsModel(model: ControlsModel): number {
  const [revision, setRevision] = useState(0);
  useEffect(() => model.subscribe(() => setRevision((value) => value + 1)), [model]);
  return revision;
}

export interface ControllerReadingsOptions {
  /** Pause gameplay input while mounted (default true). */
  suspend?: boolean;
  /** Milliseconds between readings (default 50). */
  pollMs?: number;
}

export interface ControllerReadings {
  pads: InputGamepad[];
  status: 'available' | 'unavailable' | 'blocked';
}

// Readings change in the third decimal place with sensor noise; a screen only needs two.
const signature = (pads: readonly InputGamepad[]): string =>
  pads
    .map(
      (pad) =>
        `${pad.index}|${pad.id}|${pad.axes.map((v) => (Number.isFinite(v) ? v.toFixed(2) : 'x')).join(',')}|${pad.buttons.map((b) => (b.pressed || b.value >= 0.5 ? 1 : 0)).join('')}`,
    )
    .join(';');

/**
 * Live controller readings for a controls screen: polls the model's input and, by default,
 * suspends gameplay while the screen is mounted (unmounting resumes it).
 */
export function useControllerReadings(
  model: ControlsModel,
  options: ControllerReadingsOptions = {},
): ControllerReadings {
  const { suspend = true, pollMs = 50 } = options;
  const [readings, setReadings] = useState<ControllerReadings>(() => ({
    pads: model.input.devices(),
    status: model.input.gamepadStatus,
  }));
  useEffect(() => {
    const resume = suspend ? model.input.suspend() : undefined;
    let last = '';
    const poll = (): void => {
      model.input.update();
      const pads = model.input.devices();
      const status = model.input.gamepadStatus;
      const next = `${status}#${signature(pads)}`;
      if (next === last) return;
      last = next;
      setReadings({ pads, status });
    };
    poll();
    const handle = setInterval(poll, pollMs);
    return () => {
      clearInterval(handle);
      resume?.();
    };
  }, [model, suspend, pollMs]);
  return readings;
}
