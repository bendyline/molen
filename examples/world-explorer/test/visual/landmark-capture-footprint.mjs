import assert from 'node:assert/strict';
import { matchesEvidenceText } from '../../../../packages/worldgen/scripts/evidence-text-hash.mjs';

/** Use the attributed source-local frame when authoring corrected the shared map evidence. */
export function sourceLocalFootprint(spec, bytes) {
  if (spec.geographicProposal?.mapGeometrySource !== 'map-frame.json') return undefined;
  assert(bytes, `${spec.id}: source-local footprint evidence is missing`);
  const hash = spec.geographicProposal.mapGeometryHash;
  assert(matchesEvidenceText(bytes, hash), `${spec.id}: map frame changed`);
  const frame = JSON.parse(bytes.toString('utf8'));
  assert(frame.geometryLabel === undefined || typeof frame.geometryLabel === 'string');
  // Keep the complete, hashed source description; only the viewer caption is bounded.
  const label =
    frame.geometryLabel?.length >= 200
      ? `${frame.geometryLabel.slice(0, 196)}…`
      : frame.geometryLabel;
  const evidenceUrl = frame.sourceUrl ?? frame.source;
  assert(
    typeof evidenceUrl === 'string' && /^https?:\/\//.test(evidenceUrl),
    'Source-local footprint needs an absolute evidence URL',
  );
  assert(frame.anchor?.length === 2 && Number.isFinite(frame.heading));
  assert(frame.anchor.every(Number.isFinite));
  const polygon = frame.geometry?.outline;
  // A ruin's frame may give the outlines of its standing walls instead of one footprint.
  const polygons =
    frame.geometry?.polygons ?? frame.geometry?.standingFabric?.map(({ rings }) => rings[0]);
  const centerlines = frame.geometry?.centerlines;
  const point = frame.geometry?.point;
  assert(
    polygon?.length >= 3 ||
      (Array.isArray(polygons) &&
        polygons.length > 0 &&
        polygons.every((ring) => Array.isArray(ring) && ring.length >= 3)) ||
      (centerlines?.length && centerlines.every((line) => line.length >= 2)) ||
      point?.length === 2,
    'Source-local evidence needs an outline, separate polygons, open centerlines or an explicit mapped point',
  );
  const [longitude, latitude] = frame.anchor;
  const meters = 111319.49079327358;
  const cosineLatitude = Math.cos((latitude * Math.PI) / 180);
  const c = Math.cos(frame.heading),
    s = Math.sin(frame.heading);
  const project = (p) => {
    assert(p.length === 2 && p.every(Number.isFinite), 'Invalid source-local footprint point');
    const [x, z] = p;
    return [
      longitude + (x * c + z * s) / (meters * cosineLatitude),
      latitude - (-x * s + z * c) / meters,
    ];
  };
  if (point) return { point: project(point), hash, label };
  if (polygons?.length) {
    // Draw each original boundary independently; joining wings would invent a courtyard footprint.
    const lines = polygons.map((ring) => {
      const line = ring.map(project);
      if (line[0].some((value, i) => value !== line.at(-1)[i])) line.push(line[0]);
      return line;
    });
    return { lines, hash, label };
  }
  if (!polygon?.length) return { lines: centerlines.map((line) => line.map(project)), hash, label };
  const footprint = polygon.map(project);
  if (footprint[0].some((value, i) => value !== footprint.at(-1)[i])) footprint.push(footprint[0]);
  return { footprint, hash, label };
}
