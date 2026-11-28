import type { ControlsModel } from '@bendyline/molen-client/controllers';
import { ControlSettings } from '@bendyline/molen-input-react';
import controlsCss from '@bendyline/molen-input-react/style.css?inline';
import { createRoot } from 'react-dom/client';

/** The explorer's panel colors, through the controls screen's own theme properties. */
const THEME = `
:host {
  --molen-controls-color: #deedf6;
  --molen-controls-muted: #a9c2d1;
  --molen-controls-surface: #162733;
  --molen-controls-surface-raised: #243746;
  --molen-controls-border: rgb(255 255 255 / 22%);
  --molen-controls-accent: #bde5c8;
  --molen-controls-accent-contrast: #102230;
  --molen-controls-focus-ring: #bde5c8;
  --molen-controls-danger: #ffb4a6;
  --molen-controls-meter-track: rgb(255 255 255 / 14%);
  display: block;
  color-scheme: dark;
}
`;

/**
 * Put the controls screen in `host`, in a shadow tree: its stylesheet yields to any host rule, and
 * this page styles bare `button` and `label` elements. Returns the function that takes it away.
 */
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
