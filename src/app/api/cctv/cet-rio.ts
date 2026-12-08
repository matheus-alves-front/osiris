import { cachedSource } from '@/lib/sourceCache';
import type { CctvCamera } from './types';

/**
 * OSIRIS — CET-Rio traffic cameras (Rio de Janeiro city).
 *
 * Source: CET-Rio (Centro de Operações Rio).
 * API at https://appcor.cor-rio.work/api/cameras/ returns ~7,000 cameras.
 * Each camera uses WHEP/WebRTC streaming via the player endpoint.
 *
 * Required headers: Origin: https://appcor.cor-rio.work, Referer: https://appcor.cor-rio.work/
 * Player endpoint: https://appcor.cor-rio.work/api/camera/player
 *
 * Reference page: https://appcor.cor-rio.work/
 */

const UA = 'OSIRIS/5.0 (+https://osirisai.live)';
export const CAMERAS_URL = 'https://appcor.cor-rio.work/api/cameras/';
export const PLAYER_URL = 'https://appcor.cor-rio.work/api/camera/player';
const REQUIRED_ORIGIN = 'https://appcor.cor-rio.work';

/** One row of /api/cameras/ (only the fields we read). */
export interface CetRioCameraRow {
  apiId: string;
  cameraId: number;
  nome: string;
  lat: number;
  lon: number;
}

/** Rio de Janeiro bounds. */
const RIO_BOUNDS = { minLat: -23.1, maxLat: -22.7, minLng: -43.8, maxLng: -43.0 };

/** Build WHEP player URL for a camera. */
function playerUrl(apiId: string): string {
  return `${PLAYER_URL}?camera=${apiId}`;
}

/** Map one CET-Rio row to a CCTV camera. */
export function mapCetRioCamera(row: CetRioCameraRow): CctvCamera | null {
  const lat = row.lat;
  const lng = row.lon;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < RIO_BOUNDS.minLat || lat > RIO_BOUNDS.maxLat || lng < RIO_BOUNDS.minLng || lng > RIO_BOUNDS.maxLng) return null;

  return {
    id: `cet-rio-${row.apiId}`,
    lat: Math.round(lat * 1e6) / 1e6,
    lng: Math.round(lng * 1e6) / 1e6,
    name: row.nome.trim() || `CET-Rio camera ${row.apiId}`,
    city: 'Rio de Janeiro',
    country: 'BR',
    stream_url: playerUrl(row.apiId),
    stream_type: 'webrtc',
    source: 'CET-Rio',
    external_url: 'https://appcor.cor-rio.work/',
  };
}

/** Fetch and map all CET-Rio cameras. */
export async function fetchCetRioCameras(): Promise<CctvCamera[]> {
  const res = await fetch(CAMERAS_URL, {
    headers: {
      'User-Agent': UA,
      Accept: 'application/json',
      Origin: REQUIRED_ORIGIN,
      Referer: REQUIRED_ORIGIN + '/',
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`CET-Rio cameras HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error('CET-Rio cameras: response is not an array');

  const seen = new Set<string>();
  return data
    .map(mapCetRioCamera)
    .filter((c): c is CctvCamera => !!c && !seen.has(c.id) && !!seen.add(c.id));
}

export const fetchCetRioCamerasCached = cachedSource('cet-rio', fetchCetRioCameras, 10 * 60 * 1000);