import { NextResponse } from 'next/server';
import { fetchBrazilCameras } from './brazil';
import { fetchDerSpCamerasCached } from './der-sp';
import { fetchCetRioCamerasCached } from './cet-rio';
import { fetchBeloHorizonteCamerasCached } from './belohorizonte';
import { fetchVitoriaCamerasCached } from './vitoria';
import { fetchOpencctvSudesteCamerasCached } from './opencctv-sudeste';
import type { CctvCamera } from './types';

/**
 * OSIRIS — Região Sudeste do Brasil (SP, RJ, MG, ES).
 * Fontes de câmeras focadas apenas no território sudestino.
 */

// ═══ CAMERA SOURCE DEFINITIONS ═══

// ── Sudeste: CET-SP São Paulo capital ──
async function fetchBrazilCamerasRegional(): Promise<CctvCamera[]> {
  return fetchBrazilCameras();
}

// ── Sudeste: DER-SP rodovias estaduais SP ──
async function fetchDerSpCamerasRegional(): Promise<CctvCamera[]> {
  return fetchDerSpCamerasCached();
}

// ── Sudeste: CET-Rio Rio de Janeiro capital ──
async function fetchCetRioCamerasRegional(): Promise<CctvCamera[]> {
  return fetchCetRioCamerasCached();
}

// ── Sudeste: Belo Horizonte Minas Gerais ──
async function fetchBeloHorizonteCamerasRegional(): Promise<CctvCamera[]> {
  return fetchBeloHorizonteCamerasCached();
}

// ── Sudeste: Vitória Espírito Santo ──
async function fetchVitoriaCamerasRegional(): Promise<CctvCamera[]> {
  return fetchVitoriaCamerasCached();
}

// ── Sudeste: OpenCCTV aggregator for all Southeast states ──
async function fetchOpencctvSudesteCamerasRegional(): Promise<CctvCamera[]> {
  return fetchOpencctvSudesteCamerasCached();
}

// ═══ REGION MAPPING ═══

const RAW_REGION_FETCHERS: Record<string, () => Promise<CctvCamera[]>> = {
  brazil: fetchBrazilCamerasRegional,
  'der-sp': fetchDerSpCamerasRegional,
  'cet-rio': fetchCetRioCamerasRegional,
  'belohorizonte': fetchBeloHorizonteCamerasRegional,
  'vitoria': fetchVitoriaCamerasRegional,
  'opencctv-sudeste': fetchOpencctvSudesteCamerasRegional,
};

const REGION_FETCHERS: Record<string, () => Promise<CctvCamera[]>> = Object.fromEntries(
  Object.entries(RAW_REGION_FETCHERS).map(([region, fetcher]) => [region, fetcher]),
);

const ALL_REGIONS = (): string[] => Object.keys(REGION_FETCHERS);

// Cache em memória para o catálogo de câmeras
const regionCache: Map<string, CctvCamera[]> = new Map();

function currentRegions(): Record<string, CctvCamera[]> {
  const regions: Record<string, CctvCamera[]> = {};
  for (const region of ALL_REGIONS()) {
    regions[region] = regionCache.get(region) ?? [];
  }
  return regions;
}

export async function warmCctvCatalog(): Promise<void> {
  if (!Object.keys(currentRegions()).length) {
    for (const region of ALL_REGIONS()) {
      try {
        const cameras = await REGION_FETCHERS[region]();
        regionCache.set(region, cameras);
      } catch {
        // Ignorar erros de fonte
      }
    }
  }
}

export function clearCctvRefreshes(): void {
  regionCache.clear();
}

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get('region');

  // Inicializar cache se vazio
  if (regionCache.size === 0) {
    for (const regionName of ALL_REGIONS()) {
      try {
        const cameras = await REGION_FETCHERS[regionName]();
        regionCache.set(regionName, cameras);
      } catch {
        regionCache.set(regionName, []);
      }
    }
  }

  if (region && region !== 'all' && region !== 'brazil') {
    const cameras = regionCache.get(region) ?? [];
    return NextResponse.json({ cameras, total: cameras.length, region });
  }

  // Retornar tudo (região brazil = todo o Sudeste)
  const allCameras: CctvCamera[] = [];
  for (const regionName of ALL_REGIONS()) {
    for (const cam of regionCache.get(regionName) ?? []) {
      allCameras.push(cam);
    }
  }

  const cetSpCount = allCameras.filter(c => c.source === 'CET-SP').length;
  const derSpCount = allCameras.filter(c => c.source === 'DER-SP').length;
  const cetRioCount = allCameras.filter(c => c.source === 'CET-Rio').length;
  const belohorizonteCount = allCameras.filter(c => c.source === 'OpenCCTV Belo Horizonte').length;
  const vitoriaCount = allCameras.filter(c => c.source === 'OpenCCTV Vitória').length;
  const opencctvSudesteCount = allCameras.filter(c => c.source.startsWith('OpenCCTV')).length - belohorizonteCount - vitoriaCount;

  return NextResponse.json({
    cameras: allCameras,
    total: allCameras.length,
    sources: { 'CET-SP': cetSpCount, 'DER-SP': derSpCount, 'CET-Rio': cetRioCount, 'OpenCCTV Belo Horizonte': belohorizonteCount, 'OpenCCTV Vitória': vitoriaCount, 'OpenCCTV Sudeste': opencctvSudesteCount },
    regions: ALL_REGIONS(),
  });
}