import { cachedSource } from '@/lib/sourceCache';
import type { CctvCamera } from './types';

/**
 * OSIRIS — OpenCCTV Brazil Southeast cameras scraper.
 *
 * Scrapes opencctv.org for all cameras in the Southeast states:
 * - São Paulo (cameras.cetsp.com.br + others)
 * - Rio de Janeiro (CET-Rio + EcoRodovias + others)
 * - Minas Gerais (Belo Horizonte + interior)
 * - Espírito Santo (Vitória + interior)
 *
 * Each camera provides a JPEG via the OpenCCTV feed API.
 * The pages contain JSON-LD structured data with camera positions and feed URLs.
 */

const UA = 'OSIRIS/5.0 (+https://osirisai.live)';

const SE_STATES = [
  { state: 'sao-paulo', name: 'São Paulo', bounds: { minLat: -25.4, maxLat: -19.8, minLng: -53.2, maxLng: -44.0 } },
  { state: 'rio-de-janeiro', name: 'Rio de Janeiro', bounds: { minLat: -23.5, maxLat: -21.0, minLng: -45.0, maxLng: -41.0 } },
  { state: 'minas-gerais', name: 'Minas Gerais', bounds: { minLat: -23.0, maxLat: -14.5, minLng: -51.5, maxLng: -39.5 } },
  { state: 'espirito-santo', name: 'Espírito Santo', bounds: { minLat: -21.5, maxLat: -17.5, minLng: -42.0, maxLng: -39.0 } },
];

interface OpenCctvCamera {
  id: string;
  name: string;
  lat: number;
  lng: number;
  feed_url: string;
  city: string;
  source: string;
}

export function parseOpenCctvPage(html: string, stateName: string): OpenCctvCamera[] {
  const cameras: OpenCctvCamera[] = [];

  // Extract all JSON-LD scripts
  const scriptMatches = html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/g);
  if (!scriptMatches) return cameras;

  for (const script of scriptMatches) {
    try {
      const jsonStr = script.replace(/^<script type="application\/ld\+json">/, '').replace(/<\/script>$/, '');
      const data = JSON.parse(jsonStr);

      // Look for ItemList type with camera items
      if (data['@type'] === 'ItemList' && Array.isArray(data.itemListElement)) {
        for (const element of data.itemListElement) {
          const item = element.item;
          if (item && item['@type'] === 'ImageObject') {
            const contentUrl = item.contentUrl;
            const name = item.name || 'Unknown camera';
            const geo = item.contentLocation?.geo;
            if (geo && typeof geo.latitude === 'number' && typeof geo.longitude === 'number' && contentUrl) {
              // Clean up feed URL - remove tracking params
              const cleanUrl = contentUrl.split('?')[0] + '?src=seo';
              cameras.push({
                id: contentUrl.split('/').pop()?.split('?')[0] || `opencctv-${cameras.length}`,
                name,
                lat: geo.latitude,
                lng: geo.longitude,
                feed_url: cleanUrl,
                city: stateName,
                source: `OpenCCTV ${stateName}`,
              });
            }
          }
        }
      }
    } catch {
      // Ignore parse errors
    }
  }

  return cameras;
}

async function fetchStateCameras(stateSlug: string, stateName: string, bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number }): Promise<OpenCctvCamera[]> {
  const url = `https://opencctv.org/cameras/brazil/${stateSlug}`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA, Accept: 'text/html' },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      console.warn(`[OSIRIS] OpenCCTV ${stateName}: HTTP ${res.status}`);
      return [];
    }
    const html = await res.text();
    const cameras = parseOpenCctvPage(html, stateName);

    // Also fetch city sub-pages for major cities
    const cityMatches = html.match(/href="\/cameras\/brazil\/[^"]+"/g);
    if (cityMatches) {
      const cityUrls = [...new Set(cityMatches.map(m => m.replace(/href="/, '').replace(/"/, '')))];
      for (const cityUrl of cityUrls.slice(0, 10)) { // Limit to avoid too many requests
        if (cityUrl.includes(`/cameras/brazil/${stateSlug}/`) && !cityUrl.endsWith(`/${stateSlug}`)) {
          try {
            const cityRes = await fetch(`https://opencctv.org${cityUrl}`, {
              headers: { 'User-Agent': UA, Accept: 'text/html' },
              signal: AbortSignal.timeout(10000),
            });
            if (cityRes.ok) {
              const cityHtml = await cityRes.text();
              const cityCameras = parseOpenCctvPage(cityHtml, stateName);
              cameras.push(...cityCameras);
            }
          } catch {
            // Ignore individual city errors
          }
        }
      }
    }

    // Filter by bounds
    return cameras.filter(cam =>
      cam.lat >= bounds.minLat && cam.lat <= bounds.maxLat &&
      cam.lng >= bounds.minLng && cam.lng <= bounds.maxLng
    );
  } catch (err) {
    console.warn(`[OSIRIS] OpenCCTV ${stateName} fetch failed:`, err instanceof Error ? err.message : err);
    return [];
  }
}

export async function fetchOpencctvSudesteCameras(): Promise<CctvCamera[]> {
  const allCameras: CctvCamera[] = [];
  const seen = new Set<string>();

  for (const state of SE_STATES) {
    const stateCameras = await fetchStateCameras(state.state, state.name, state.bounds);
    for (const cam of stateCameras) {
      if (!seen.has(cam.id)) {
        seen.add(cam.id);
        allCameras.push({
          id: `opencctv-${cam.id}`,
          lat: Math.round(cam.lat * 1e6) / 1e6,
          lng: Math.round(cam.lng * 1e6) / 1e6,
          name: cam.name,
          city: cam.city,
          country: 'BR',
          feed_url: cam.feed_url,
          stream_type: 'jpg',
          source: cam.source,
          external_url: `https://opencctv.org/cameras/brazil/${state.state}`,
        });
      }
    }
  }

  console.log(`[OSIRIS] OpenCCTV Southeast: ${allCameras.length} cameras`);
  return allCameras;
}

export const fetchOpencctvSudesteCamerasCached = cachedSource('opencctv-sudeste', fetchOpencctvSudesteCameras, 30 * 60 * 1000);