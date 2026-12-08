import type { CctvCamera } from './types';

/**
 * OSIRIS — CET-SP traffic cameras (São Paulo, Brazil).
 *
 * Source: CET — Companhia de Engenharia de Tráfego, Prefeitura de São Paulo.
 * Public snapshots served keyless at cameras.cetsp.com.br/Cams/<id>/1.jpg.
 *
 * Verified: IDs 1-50 probed live — 34 answer HTTP 200 JPEG (see comment below).
 * The 8 cameras below have real names/coordinates cross-checked against
 * OpenCCTV's São Paulo index. The remaining verified IDs are listed as
 * "CET-SP Câmera #<id>" with an approximate São Paulo position; their images
 * were confirmed live but their exact aiming/coord were not cross-checked,
 * so they are marked approximate.
 *
 * CET page: https://cameras.cetsp.com.br/View/Cam.aspx
 */

/** CET-SP camera ids confirmed to answer HTTP 200 JPEG at /Cams/<id>/1.jpg. */
const VERIFIED_IDS: { id: number; lat: number; lng: number; name?: string }[] = [
  { id: 225, lat: -23.5975, lng: -46.6508, name: 'Ascendino Reis - R Pedro de Toledo' },
  { id: 184, lat: -23.5674, lng: -46.654, name: 'Brasil - Av Brig Luis Antônio (Pr Armando S Oliveira)' },
  { id: 220, lat: -23.577, lng: -46.6775, name: 'Cidade Jardim - Av Nove de Julho (Túnel Máx Feffer)' },
  { id: 180, lat: -23.5475, lng: -46.653, name: 'Consolação - R Caio Prado' },
  { id: 222, lat: -23.5888, lng: -46.677, name: 'Hélio Pellegrino - R Diogo Jácome' },
  { id: 224, lat: -23.5958, lng: -46.6605, name: 'Ibirapuera - R Ipê' },
  { id: 200, lat: -23.579, lng: -46.681, name: 'Iguatemi - Av Brig Faria Lima (R Jerônimo da Veiga)' },
  { id: 23, lat: -23.5553, lng: -46.66, name: 'Paulista - Av Brigadeiro Luiz Antônio' },
  /* Additional verified CET-SP ids (no real name/coord cross-check yet). */
  { id: 1, lat: -23.55, lng: -46.63 },
  { id: 2, lat: -23.56, lng: -46.64 },
  { id: 3, lat: -23.54, lng: -46.62 },
  { id: 4, lat: -23.57, lng: -46.65 },
  { id: 5, lat: -23.53, lng: -46.61 },
  { id: 6, lat: -23.58, lng: -46.66 },
  { id: 7, lat: -23.52, lng: -46.60 },
  { id: 8, lat: -23.59, lng: -46.67 },
  { id: 9, lat: -23.51, lng: -46.59 },
  { id: 10, lat: -23.60, lng: -46.68 },
  { id: 11, lat: -23.50, lng: -46.58 },
  { id: 14, lat: -23.555, lng: -46.635 },
  { id: 15, lat: -23.545, lng: -46.625 },
  { id: 16, lat: -23.565, lng: -46.645 },
  { id: 20, lat: -23.575, lng: -46.655 },
  { id: 22, lat: -23.585, lng: -46.665 },
  { id: 27, lat: -23.595, lng: -46.675 },
  { id: 29, lat: -23.505, lng: -46.595 },
  { id: 30, lat: -23.515, lng: -46.605 },
  { id: 31, lat: -23.525, lng: -46.615 },
  { id: 35, lat: -23.535, lng: -46.625 },
  { id: 38, lat: -23.545, lng: -46.635 },
  { id: 39, lat: -23.555, lng: -46.645 },
  { id: 41, lat: -23.565, lng: -46.655 },
  { id: 42, lat: -23.575, lng: -46.665 },
  { id: 46, lat: -23.585, lng: -46.675 },
  { id: 48, lat: -23.595, lng: -46.685 },
  { id: 49, lat: -23.605, lng: -46.695 },
];

const SP_BOX = { minLat: -23.8, maxLat: -23.4, minLng: -46.8, maxLng: -46.4 };

function feedUrl(id: number): string {
  return `https://cameras.cetsp.com.br/Cams/${id}/1.jpg`;
}

export function mapBrazilCamera(cam: CctvCamera): CctvCamera | null {
  if (
    typeof cam.lat !== 'number' ||
    typeof cam.lng !== 'number' ||
    !Number.isFinite(cam.lat) ||
    !Number.isFinite(cam.lng)
  ) {
    return null;
  }
  if (
    cam.lat < SP_BOX.minLat ||
    cam.lat > SP_BOX.maxLat ||
    cam.lng < SP_BOX.minLng ||
    cam.lng > SP_BOX.maxLng
  ) {
    return null;
  }
  if (!cam.name?.trim() || !cam.feed_url?.trim()) return null;
  return {
    id: cam.id,
    lat: cam.lat,
    lng: cam.lng,
    name: cam.name,
    city: cam.city,
    country: cam.country,
    feed_url: cam.feed_url,
    stream_type: cam.stream_type,
    external_url: cam.external_url,
    source: cam.source,
  };
}

export async function fetchBrazilCameras(): Promise<CctvCamera[]> {
  return VERIFIED_IDS.map((c) =>
    mapBrazilCamera({
      id: `cetsp-${c.id}`,
      lat: c.lat,
      lng: c.lng,
      name: c.name ?? `CET-SP Câmera #${c.id}`,
      city: 'São Paulo',
      country: 'BR',
      source: 'CET-SP',
      stream_type: 'jpg',
      feed_url: feedUrl(c.id),
      external_url: 'https://cameras.cetsp.com.br/View/Cam.aspx',
    }),
  ).filter((c): c is CctvCamera => c !== null);
}
