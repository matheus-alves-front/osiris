import { cachedSource } from '@/lib/sourceCache';
import type { CctvCamera } from './types';

/**
 * OSIRIS — Belo Horizonte cameras (Minas Gerais, via OpenCCTV aggregator).
 *
 * Source: opencctv.org aggregator, 4 cameras in Belo Horizonte.
 * Each camera provides a JPEG via the OpenCCTV feed API.
 *
 * Reference page: https://opencctv.org/cameras/brazil/minas-gerais/belo-horizonte
 */

const UA = 'OSIRIS/5.0 (+https://osirisai.live)';

const BELO_HORIZONTE_CAMERAS = [
  {
    id: 'cav-915',
    name: 'Belo Horizonte - Esuites Transamérica Virginia Luxemburgo',
    lat: -19.9461,
    lng: -43.952261111111,
    feed_url: 'https://opencctv.org/api/feed/cav-915?src=seo',
  },
  {
    id: 'cav-913',
    name: 'Belo Horizonte - Hotel Ouro Minas',
    lat: -19.876814,
    lng: -43.929097,
    feed_url: 'https://opencctv.org/api/feed/cav-913?src=seo',
  },
  {
    id: 'cav-824',
    name: 'Belo Horizonte - Hotel Ouro Minas (alt)',
    lat: -19.876085,
    lng: -43.92888,
    feed_url: 'https://opencctv.org/api/feed/cav-824?src=seo',
  },
  {
    id: 'windy-1793904953',
    name: 'Belo Horizonte › South: Palmares',
    lat: -19.87328,
    lng: -43.92841,
    feed_url: 'https://opencctv.org/api/feed/windy-1793904953?src=seo',
  },
];

const BH_BOUNDS = { minLat: -20.5, maxLat: -19.5, minLng: -44.5, maxLng: -43.5 };

export async function fetchBeloHorizonteCameras(): Promise<CctvCamera[]> {
  const seen = new Set<string>();
  return BELO_HORIZONTE_CAMERAS.map(cam => {
    if (!seen.has(cam.id)) {
      seen.add(cam.id);
      return {
        id: `bh-${cam.id}`,
        lat: Math.round(cam.lat * 1e6) / 1e6,
        lng: Math.round(cam.lng * 1e6) / 1e6,
        name: cam.name,
        city: 'Belo Horizonte',
        country: 'BR',
        feed_url: cam.feed_url,
        stream_type: 'jpg' as const,
        source: 'OpenCCTV Belo Horizonte',
        external_url: 'https://opencctv.org/cameras/brazil/minas-gerais/belo-horizonte',
      };
    }
    return null;
  }).filter((c): c is CctvCamera => !!c);
}

export const fetchBeloHorizonteCamerasCached = cachedSource('belohorizonte', fetchBeloHorizonteCameras, 10 * 60 * 1000);