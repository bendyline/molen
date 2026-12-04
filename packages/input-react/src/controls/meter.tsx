import type { CSSProperties, ReactElement } from 'react';

/**
 * A live value bar: 0..1 fills from the left, a signed -1..1 value from the middle. Decorative
 * (values change many times a second); rows name their action in text.
 */
export function Meter({ value, signed }: { value: number; signed: boolean }): ReactElement {
  const clamped = Math.max(signed ? -1 : 0, Math.min(1, Number.isFinite(value) ? value : 0));
  const style = {
    '--molen-controls-value': String(clamped),
  } as CSSProperties;
  return (
    <span
      data-part="meter"
      data-signed={signed || undefined}
      data-active={clamped !== 0 || undefined}
      aria-hidden="true"
      style={style}
    >
      <span data-part="meter-fill" />
    </span>
  );
}
