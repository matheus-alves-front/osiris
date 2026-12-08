import { cachedSource } from '@/lib/sourceCache';
import type { CctvCamera } from './types';

/**
 * OSIRIS — DER-SP highway cameras (São Paulo state roads).
 *
 * Source: DER-SP (Departamento de Estradas de Rodagem do Estado de São Paulo).
 * Public API at http://200.144.30.103:8084/api/cameras returns 32 cameras
 * on state highways. Each camera serves an HLS stream at
 * /hls/cam_<id>/stream.m3u8.
 *
 * The main DER website is blocked by WAF, but the API and HLS endpoints on
 * the direct IP (200.144.30.103:8084) are accessible.
 *
 * Reference page: http://200.144.30.103:8084/
 */

const UA = 'OSIRIS/5.0 (+https://osirisai.live)';
export const CAMERAS_URL = 'http://200.144.30.103:8084/api/cameras';
const HLS_BASE = 'http://200.144.30.103:8084/hls';

/** One row of /api/cameras (only the fields we read). */
export interface DerSpCameraRow {
  id: number;
  rodovia: string;
  km: string;
  nome: string;
  local: string;
  lat: number;
  lng: number;
  status: number;
  sentido: string;
}

/** São Paulo state bounds. */
const SP_BOUNDS = { minLat: -25.4, maxLat: -19.8, minLng: -53.2, maxLng: -44.0 };

/** Build HLS stream URL for a camera. */
function hlsUrl(cameraId: number): string {
  return `${HLS_BASE}/cam_${cameraId}/stream.m3u8`;
}

/** Map one DER-SP row to a CCTV camera. */
export function mapDerSpCamera(row: DerSpCameraRow): CctvCamera | null {
  if (row.status !== 1) return null;
  const lat = row.lat;
  const lng = row.lng;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < SP_BOUNDS.minLat || lat > SP_BOUNDS.maxLat || lng < SP_BOUNDS.minLng || lng > SP_BOUNDS.maxLng) return null;

  const nameParts = [row.rodovia, row.km, row.nome, row.local, row.sentido].filter(Boolean);
  const name = nameParts.join(' — ') || `DER-SP camera ${row.id}`;

  return {
    id: `der-sp-${row.id}`,
    lat: Math.round(lat * 1e6) / 1e6,
    lng: Math.round(lng * 1e6) / 1e6,
    name,
    city: row.local,
    country: 'BR',
    stream_url: hlsUrl(row.id),
    stream_type: 'hls',
    source: 'DER-SP',
    external_url: 'http://200.144.30.103:8084/',
  };
}

/** Fetch and map all DER-SP cameras. */
export async function fetchDerSpCameras(): Promise<CctvCamera[]> {
  const res = await fetch(CAMERAS_URL, {
    headers: { 'User-Agent': UA, Accept: 'application/json' },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`DER-SP cameras HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error('DER-SP cameras: response is not an array');

  const seen = new Set<string>();
  return data
    .map(mapDerSpCamera)
    .filter((c): c is CctvCamera => !!c && !seen.has(c.id) && !!seen.add(c.id));
}

export const fetchDerSpCamerasCached = cachedSource('der-sp', fetchDerSpCameras, 10 * 60 * 1000);