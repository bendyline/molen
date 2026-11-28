import type { ControlsModel } from '@bendyline/molen-client/controllers';
import { ControlSettings } from '@bendyline/molen-input-react';
import controlsCss from '@bendyline/molen-input-react/style.css?inline';
import { createRoot } from 'react-dom/client';

/** This page's colors, through the controls screen's theme properties. */
const THEME = `
:host {
  --molen-controls-color: #e8eef2;
  --molen-controls-muted: #a8b8c4;
  --molen-controls-surface: #16222c;
  --molen-controls-surface-raised: #22313d;
  --molen-controls-border: rgb(255 255 255 / 20%);
  --molen-controls-accent: #7cc4ff;
  --molen-controls-accent-contrast: #0b1a26;
  --molen-controls-focus-ring: #7cc4ff;
  --molen-controls-meter-track: rgb(255 255 255 / 14%);
  display: block;
  color-scheme: dark;
}
`;

/** Mount the controls screen in `host`'s shadow tree; returns the function that removes it. */
export function mountControlsPanel(
  host: HTMLElement,
  options: { model: ControlsModel; mode: string; onDone: () => void },
): () => void {
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = `${THEME}${controlsCss}`;
  const container = document.createElement('div');
  shadow.replaceChildren(style, container);
  const root = createRoot(container);
  root.render(
    <ControlSettings
      model={options.model}
      mode={options.mode}
      actions={
        <button type="button" data-part="primary" onClick={options.onDone}>
          Done
        </button>
      }
    />,
  );
  return () => {
    root.unmount();
    shadow.replaceChildren();
  };
}
