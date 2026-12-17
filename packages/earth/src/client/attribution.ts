// Required credits for real-world data. ODbL and the OSM Foundation guidelines require the map
// credit to stay visible without interaction. The Earth view does not draw them itself: its host
// shows `EarthView.credits` (both samples keep a corner line), and a video exported with
// `createClipVideoSource({ credits: true })` carries them in its frames. This turns a package's
// attribution records into short, ordered credits a host can render as text or links.

import type { TerrainPackageAttribution } from '@bendyline/molen-terrain/kernel';
import type { RegionalEnvironmentDocs } from '@bendyline/molen-worldgen-earth/kernel';

export interface EarthCredit {
  /**
   * The party to credit: the attribution text up to its first ';', plus the copyright holder the
   * rest names when that part names none (`Daylight Landcover, © ESA WorldCover project`).
   */
  label: string;
  /** Full attribution text, for an expanded credits panel. */
  text: string;
  license: string;
  /** Link for the label; OpenStreetMap credits link to its copyright page. */
  url?: string;
}

const OSM_COPYRIGHT = 'https://www.openstreetmap.org/copyright';

function isOpenStreetMap(text: string): boolean {
  return text.includes('OpenStreetMap');
}

/**
 * The credited party of `text` ("party; details"). A record whose party is a product
 * ("Daylight Landcover; © ESA WorldCover project, modified Copernicus Sentinel data") keeps the
 * copyright holder named after the ';', up to the next ',' or ';': a CC BY credit names the
 * holder, and a label without it would drop the one name the licence asks for.
 */
function creditLabel(text: string): string {
  const cut = text.indexOf(';');
  if (cut < 0) return text.trim();
  const party = text.slice(0, cut).trim();
  const rest = text.slice(cut + 1);
  const mark = rest.indexOf('©');
  if (party.includes('©') || mark < 0) return party;
  const holder = rest.slice(mark).split(/[,;]/)[0]?.trim();
  return holder ? `${party}, ${holder}` : party;
}

/** Short credits for a package's attribution records, OpenStreetMap first. */
export function earthCredits(attribution: readonly TerrainPackageAttribution[]): EarthCredit[] {
  return [...attribution]
    .sort((left, right) => Number(isOpenStreetMap(right.text)) - Number(isOpenStreetMap(left.text)))
    .map((entry) => {
      const osm = isOpenStreetMap(entry.text);
      const url = osm ? (entry.sourceUrl ?? OSM_COPYRIGHT) : (entry.sourceUrl ?? entry.licenseUrl);
      return {
        label: creditLabel(entry.text),
        text: entry.text,
        license: entry.license,
        ...(url !== undefined ? { url } : {}),
      };
    });
}

/** One line of plain-text credits, e.g. for a canvas overlay or an accessible label. */
export function formatEarthCredits(credits: readonly EarthCredit[]): string {
  return credits.map((credit) => credit.label).join(' · ');
}

/** The part of a 2D context the credit line draws with. */
type CreditContext = Pick<
  CanvasRenderingContext2D,
  | 'save'
  | 'restore'
  | 'font'
  | 'textAlign'
  | 'textBaseline'
  | 'fillStyle'
  | 'measureText'
  | 'fillRect'
  | 'fillText'
>;

/**
 * Draw `credits` in the bottom-right corner of a `width` × `height` picture, as the samples show
 * them on screen: dark text on a light band, wrapped between credits to at most 60% of the width,
 * sized to the picture's height so a 720p and a 1440p video read alike. Not exported from the
 * package: `createClipVideoSource({ credits: true })` uses it.
 */
export function drawEarthCredits(
  context: CreditContext,
  credits: readonly EarthCredit[],
  width: number,
  height: number,
): void {
  const labels = credits.map((credit) => credit.label).filter((label) => label.length > 0);
  if (labels.length === 0) return;
  const size = Math.max(11, Math.round(height / 60));
  const pad = Math.round(size * 0.5);
  const lineHeight = Math.round(size * 1.3);
  context.save();
  context.font = `${size}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
  const fit = width * 0.6;
  const lines: string[] = [];
  let line = '';
  for (const label of labels) {
    const joined = line === '' ? label : `${line} · ${label}`;
    if (line !== '' && context.measureText(joined).width > fit) {
      lines.push(line);
      line = label;
    } else line = joined;
  }
  lines.push(line);
  const textWidth = Math.max(...lines.map((text) => context.measureText(text).width));
  const boxWidth = Math.min(width, Math.ceil(textWidth) + pad * 2);
  const boxHeight = lines.length * lineHeight + pad;
  context.fillStyle = 'rgba(255, 255, 255, 0.78)';
  context.fillRect(width - boxWidth, height - boxHeight, boxWidth, boxHeight);
  context.fillStyle = '#1b1f22';
  context.textAlign = 'right';
  context.textBaseline = 'alphabetic';
  for (const [index, text] of lines.entries()) {
    const baseline =
      height - boxHeight + pad / 2 + (index + 1) * lineHeight - (lineHeight - size) / 2;
    context.fillText(text, width - pad, baseline);
  }
  context.restore();
}

/** Runtime regional data carries its own provenance, including when supplied by a host pack. */
export function regionalEarthAttribution(
  environment: RegionalEnvironmentDocs | undefined,
): TerrainPackageAttribution[] {
  const sources = [
    ...(environment?.atlas !== undefined ? [environment.atlas.source] : []),
    ...(environment?.wildlifeRanges?.sources ?? []),
  ];
  return [
    ...new Map(
      sources.map((source) => [
        source.url,
        {
          text: `${source.title}; ${source.interpretation}`,
          license: source.license,
          sourceUrl: source.url,
          ...(source.license === 'CC-BY-4.0'
            ? { licenseUrl: 'https://creativecommons.org/licenses/by/4.0/' }
            : {}),
        },
      ]),
    ).values(),
  ];
}
