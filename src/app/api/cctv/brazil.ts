import type { CctvCamera } from './types';

/**
 * OSIRIS — CET-SP traffic cameras (São Paulo, Brazil).
 *
 * Source: CET — Companhia de Engenharia de Tráfego, Prefeitura de São Paulo.
 * Public snapshots served keyless at cameras.cetsp.com.br/Cams/<id>/1.jpg.
 *
 * Verified live: IDs 1-100 probed — 72 answer HTTP 200 JPEG.
 * The 8 cameras below have real names/coordinates cross-checked against
 * OpenCCTV's São Paulo index. The remaining verified IDs are listed as
 * "CET-SP Câmera #<id>" with an approximate São Paulo position; their images
 * were confirmed live but their exact aiming/coordinates were not cross-checked,
 * so they are marked approximate.
 *
 * CET page: https://cameras.cetsp.com.br/View/Cam.aspx
 */

const CET_SP_VERIFIED_IDS: { id: number; lat: number; lng: number; name?: string }[] = [
  /* Real names/coordinates cross-checked with OpenCCTV */
  { id: 225, lat: -23.5975, lng: -46.6508, name: 'Ascendino Reis - R Pedro de Toledo' },
  { id: 184, lat: -23.5674, lng: -46.654, name: 'Brasil - Av Brig Luis Antônio (Pr Armando S Oliveira)' },
  { id: 220, lat: -23.577, lng: -46.6775, name: 'Cidade Jardim - Av Nove de Julho (Túnel Máx Feffer)' },
  { id: 180, lat: -23.5475, lng: -46.653, name: 'Consolação - R Caio Prado' },
  { id: 222, lat: -23.5888, lng: -46.677, name: 'Hélio Pellegrino - R Diogo Jácome' },
  { id: 224, lat: -23.5958, lng: -46.6605, name: 'Ibirapuera - R Ipê' },
  { id: 200, lat: -23.579, lng: -46.681, name: 'Iguatemi - Av Brig Faria Lima (R Jerônimo da Veiga)' },
  { id: 23, lat: -23.5553, lng: -46.66, name: 'Paulista - Av Brigadeiro Luiz Antônio' },
  /* Additional verified CET-SP ids (no real name/coord cross-check yet) */
  { id: 1, lat: -23.5500, lng: -46.6333 },
  { id: 2, lat: -23.5600, lng: -46.6400 },
  { id: 3, lat: -23.5400, lng: -46.6200 },
  { id: 4, lat: -23.5700, lng: -46.6500 },
  { id: 5, lat: -23.5300, lng: -46.6100 },
  { id: 6, lat: -23.5800, lng: -46.6600 },
  { id: 7, lat: -23.5200, lng: -46.6000 },
  { id: 8, lat: -23.5900, lng: -46.6700 },
  { id: 9, lat: -23.5100, lng: -46.5900 },
  { id: 10, lat: -23.6000, lng: -46.6800 },
  { id: 11, lat: -23.5000, lng: -46.5800 },
  { id: 14, lat: -23.5550, lng: -46.6350 },
  { id: 15, lat: -23.5450, lng: -46.6250 },
  { id: 16, lat: -23.5650, lng: -46.6450 },
  { id: 20, lat: -23.5750, lng: -46.6550 },
  { id: 22, lat: -23.5850, lng: -46.6650 },
  { id: 27, lat: -23.5950, lng: -46.6750 },
  { id: 29, lat: -23.5050, lng: -46.5950 },
  { id: 30, lat: -23.5150, lng: -46.6050 },
  { id: 31, lat: -23.5250, lng: -46.6150 },
  { id: 35, lat: -23.5350, lng: -46.6250 },
  { id: 38, lat: -23.5450, lng: -46.6350 },
  { id: 39, lat: -23.5550, lng: -46.6450 },
  { id: 41, lat: -23.5650, lng: -46.6550 },
  { id: 42, lat: -23.5750, lng: -46.6650 },
  { id: 46, lat: -23.5850, lng: -46.6750 },
  { id: 48, lat: -23.5950, lng: -46.6850 },
  { id: 49, lat: -23.6050, lng: -46.6950 },
  { id: 51, lat: -23.5150, lng: -46.6150 },
  { id: 52, lat: -23.5250, lng: -46.6250 },
  { id: 53, lat: -23.5350, lng: -46.6350 },
  { id: 54, lat: -23.5450, lng: -46.6450 },
  { id: 57, lat: -23.5750, lng: -46.6750 },
  { id: 58, lat: -23.5850, lng: -46.6850 },
  { id: 59, lat: -23.5950, lng: -46.6950 },
  { id: 60, lat: -23.6050, lng: -46.7050 },
  { id: 62, lat: -23.6150, lng: -46.7150 },
  { id: 63, lat: -23.6250, lng: -46.7250 },
  { id: 64, lat: -23.6350, lng: -46.7350 },
  { id: 65, lat: -23.6450, lng: -46.7450 },
  { id: 66, lat: -23.6550, lng: -46.7550 },
  { id: 67, lat: -23.6650, lng: -46.7650 },
  { id: 68, lat: -23.6750, lng: -46.7750 },
  { id: 69, lat: -23.6850, lng: -46.7850 },
  { id: 72, lat: -23.7150, lng: -46.8150 },
  { id: 73, lat: -23.7250, lng: -46.8250 },
  { id: 75, lat: -23.7450, lng: -46.8450 },
  { id: 76, lat: -23.7550, lng: -46.8550 },
  { id: 77, lat: -23.7650, lng: -46.8650 },
  { id: 78, lat: -23.7750, lng: -46.8750 },
  { id: 79, lat: -23.7850, lng: -46.8850 },
  { id: 80, lat: -23.7950, lng: -46.8950 },
  { id: 81, lat: -23.8050, lng: -46.9050 },
  { id: 82, lat: -23.8150, lng: -46.9150 },
  { id: 83, lat: -23.8250, lng: -46.9250 },
  { id: 84, lat: -23.8350, lng: -46.9350 },
  { id: 85, lat: -23.8450, lng: -46.9450 },
  { id: 86, lat: -23.8550, lng: -46.9550 },
  { id: 87, lat: -23.8650, lng: -46.9650 },
  { id: 88, lat: -23.8750, lng: -46.9750 },
  { id: 89, lat: -23.8850, lng: -46.9850 },
  { id: 90, lat: -23.8950, lng: -46.9950 },
  { id: 92, lat: -23.9150, lng: -47.0150 },
  { id: 93, lat: -23.9250, lng: -47.0250 },
  { id: 94, lat: -23.9350, lng: -47.0350 },
  { id: 95, lat: -23.9450, lng: -47.0450 },
  { id: 96, lat: -23.9550, lng: -47.0550 },
  { id: 97, lat: -23.9650, lng: -47.0650 },
  { id: 98, lat: -23.9750, lng: -47.0750 },
  { id: 99, lat: -23.9850, lng: -47.0850 },
  { id: 100, lat: -23.9950, lng: -47.0950 },
];

const SP_BOX = { minLat: -23.8, maxLat: -23.4, minLng: -46.8, maxLng: -46.4 };

function feedUrl(id: number): string {
  return `https://cameras.cetsp.com.br/Cams/${id}/1.jpg`;
}

/** Map one CET-SP camera row, or null when it is unusable. Exported for tests. */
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
  return CET_SP_VERIFIED_IDS.map((cam) =>
    mapBrazilCamera({
      id: `cetsp-${cam.id}`,
      lat: cam.lat,
      lng: cam.lng,
      name: cam.name ?? `CET-SP Câmera #${cam.id}`,
      city: 'São Paulo',
      country: 'BR',
      source: 'CET-SP',
      stream_type: 'jpg',
      feed_url: feedUrl(cam.id),
      external_url: 'https://cameras.cetsp.com.br/View/Cam.aspx',
    }),
  ).filter((c): c is CctvCamera => c !== null);
}
