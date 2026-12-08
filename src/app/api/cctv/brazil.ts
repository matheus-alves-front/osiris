import type { CctvCamera } from './types';

/**
 * OSIRIS — CET-SP traffic cameras (São Paulo, Brazil).
 *
 * Source: CET — Companhia de Engenharia de Tráfego, Prefeitura de São Paulo.
 * Public snapshots served keyless at cameras.cetsp.com.br/Cams/<id>/1.jpg.
 * Camera inventory (names, coordinates, CET camera ids) cross-checked against
 * OpenCCTV's São Paulo camera index, which links each CET feed directly.
 *
 * The CET page lists 8 live traffic cameras in the city of São Paulo. Each one
 * below has been verified to answer HTTP 200 with a JPEG snapshot.
 */

export const CET_SP_CAMERAS: CctvCamera[] = [
  {
    id: 'cetsp-225',
    lat: -23.5975,
    lng: -46.6508,
    name: 'Ascendino Reis - R Pedro de Toledo',
    city: 'São Paulo',
    country: 'BR',
    source: 'CET-SP',
    stream_type: 'jpg',
    feed_url: 'https://cameras.cetsp.com.br/Cams/225/1.jpg',
    external_url: 'https://cameras.cetsp.com.br/View/Cam.aspx',
  },
  {
    id: 'cetsp-184',
    lat: -23.5674,
    lng: -46.654,
    name: 'Brasil - Av Brig Luis Antônio (Pr Armando S Oliveira)',
    city: 'São Paulo',
    country: 'BR',
    source: 'CET-SP',
    stream_type: 'jpg',
    feed_url: 'https://cameras.cetsp.com.br/Cams/184/1.jpg',
    external_url: 'https://cameras.cetsp.com.br/View/Cam.aspx',
  },
  {
    id: 'cetsp-220',
    lat: -23.577,
    lng: -46.6775,
    name: 'Cidade Jardim - Av Nove de Julho (Túnel Máx Feffer)',
    city: 'São Paulo',
    country: 'BR',
    source: 'CET-SP',
    stream_type: 'jpg',
    feed_url: 'https://cameras.cetsp.com.br/Cams/220/1.jpg',
    external_url: 'https://cameras.cetsp.com.br/View/Cam.aspx',
  },
  {
    id: 'cetsp-180',
    lat: -23.5475,
    lng: -46.653,
    name: 'Consolação - R Caio Prado',
    city: 'São Paulo',
    country: 'BR',
    source: 'CET-SP',
    stream_type: 'jpg',
    feed_url: 'https://cameras.cetsp.com.br/Cams/180/1.jpg',
    external_url: 'https://cameras.cetsp.com.br/View/Cam.aspx',
  },
  {
    id: 'cetsp-222',
    lat: -23.5888,
    lng: -46.677,
    name: 'Hélio Pellegrino - R Diogo Jácome',
    city: 'São Paulo',
    country: 'BR',
    source: 'CET-SP',
    stream_type: 'jpg',
    feed_url: 'https://cameras.cetsp.com.br/Cams/222/1.jpg',
    external_url: 'https://cameras.cetsp.com.br/View/Cam.aspx',
  },
  {
    id: 'cetsp-224',
    lat: -23.5958,
    lng: -46.6605,
    name: 'Ibirapuera - R Ipê',
    city: 'São Paulo',
    country: 'BR',
    source: 'CET-SP',
    stream_type: 'jpg',
    feed_url: 'https://cameras.cetsp.com.br/Cams/224/1.jpg',
    external_url: 'https://cameras.cetsp.com.br/View/Cam.aspx',
  },
  {
    id: 'cetsp-200',
    lat: -23.579,
    lng: -46.681,
    name: 'Iguatemi - Av Brig Faria Lima (R Jerônimo da Veiga)',
    city: 'São Paulo',
    country: 'BR',
    source: 'CET-SP',
    stream_type: 'jpg',
    feed_url: 'https://cameras.cetsp.com.br/Cams/200/1.jpg',
    external_url: 'https://cameras.cetsp.com.br/View/Cam.aspx',
  },
  {
    id: 'cetsp-23',
    lat: -23.5553,
    lng: -46.66,
    name: 'Paulista - Av Brigadeiro Luiz Antônio',
    city: 'São Paulo',
    country: 'BR',
    source: 'CET-SP',
    stream_type: 'jpg',
    feed_url: 'https://cameras.cetsp.com.br/Cams/23/1.jpg',
    external_url: 'https://cameras.cetsp.com.br/View/Cam.aspx',
  },
];

/** São Paulo bounding box (rough) — used to sanity check coordinates. */
const SP_BOX = { minLat: -23.8, maxLat: -23.4, minLng: -46.8, maxLng: -46.4 };

/** Map one CET-SP row, or null when it is unusable. Exported for tests. */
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
  return CET_SP_CAMERAS.map(mapBrazilCamera).filter(
    (c): c is CctvCamera => c !== null,
  );
}
