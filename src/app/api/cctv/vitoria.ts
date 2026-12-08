import { cachedSource } from '@/lib/sourceCache';
import type { CctvCamera } from './types';

/**
 * OSIRIS — Vitória cameras (Espírito Santo, via OpenCCTV aggregator).
 *
 * Source: opencctv.org aggregator, 3 cameras in Vitória.
 * Each camera provides a JPEG via the OpenCCTV feed API.
 *
 * Reference page: https://opencctv.org/cameras/brazil/espirito-santo/vitoria
 */

const UA = 'OSIRIS/5.0 (+https://osirisai.live)';

const VITORIA_CAMERAS = [
  {
    id: 'terceira-ponte-descida-vix',
    name: 'Terceira Ponte KM 0, Vila Velha toward Vitória',
    lat: -20.312762,
    lng: -40.292822,
    feed_url: 'https://opencctv.org/api/feed/terceira-ponte-descida-vix?src=seo',
  },
  {
    id: 'terceira-ponte-subida-vix',
    name: 'Terceira Ponte KM 0, Vitória toward Vila Velha',
    lat: -20.312762,
    lng: -40.292822,
    feed_url: 'https://opencctv.org/api/feed/terceira-ponte-subida-vix?src=seo',
  },
  {
    id: 'cav-1150',
    name: 'Vitória - Terceira Ponte (alt)',
    lat: -20.315673,
    lng: -40.296025,
    feed_url: 'https://opencctv.org/api/feed/cav-1150?src=seo',
  },
];

const VITORIA_BOUNDS = { minLat: -21.0, maxLat: -19.8, minLng: -41.0, maxLng: -39.5 };

export async function fetchVitoriaCameras(): Promise<CctvCamera[]> {
  const seen = new Set<string>();
  return VITORIA_CAMERAS.map(cam => {
    if (!seen.has(cam.id)) {
      seen.add(cam.id);
      return {
        id: `vix-${cam.id}`,
        lat: Math.round(cam.lat * 1e6) / 1e6,
        lng: Math.round(cam.lng * 1e6) / 1e6,
        name: cam.name,
        city: 'Vitória',
        country: 'BR',
        feed_url: cam.feed_url,
        stream_type: 'jpg' as const,
        source: 'OpenCCTV Vitória',
        external_url: 'https://opencctv.org/cameras/brazil/espirito-santo/vitoria',
      };
    }
    return null;
  }).filter((c): c is CctvCamera => !!c);
}

export const fetchVitoriaCamerasCached = cachedSource('vitoria', fetchVitoriaCameras, 10 * 60 * 1000);