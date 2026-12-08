import { describe, expect, it } from 'vitest';
import type { CctvCamera } from './types';
import { mapDerSpCamera, fetchDerSpCameras } from './der-sp';

const row = (extra: Partial<DerSpCameraRow> = {}): DerSpCameraRow => ({
  id: 1,
  rodovia: 'SP 008',
  km: 'KM 095+000',
  nome: 'Pedro Astenori Marigliani',
  local: 'BRAGANÇA PAULISTA',
  lat: -22.925636,
  lng: -46.5532,
  status: 1,
  sentido: 'SOCORRO',
  ...extra,
});

interface DerSpCameraRow {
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

describe('DER-SP São Paulo highway cameras', () => {
  it('maps a São Paulo highway camera to its HLS stream', () => {
    const mapped = mapDerSpCamera(row());
    expect(mapped).toMatchObject({
      id: 'der-sp-1',
      lat: -22.925636,
      lng: -46.5532,
      name: 'SP 008 — KM 095+000 — Pedro Astenori Marigliani — BRAGANÇA PAULISTA — SOCORRO',
      city: 'BRAGANÇA PAULISTA',
      country: 'BR',
      source: 'DER-SP',
      stream_type: 'hls',
      stream_url: 'http://200.144.30.103:8084/hls/cam_1/stream.m3u8',
    });
  });

  it('keeps country as BR', () => {
    expect(mapDerSpCamera(row())?.country).toBe('BR');
  });

  it('leaves out a camera outside São Paulo state', () => {
    expect(mapDerSpCamera(row({ lat: -22.9, lng: -43.2 }))).toBeNull(); // Rio de Janeiro
  });

  it('leaves out a camera with status not active', () => {
    expect(mapDerSpCamera(row({ status: 0 }))).toBeNull();
  });

  it('fetches DER-SP cameras from the public API', async () => {
    const cameras = await fetchDerSpCameras();
    // At least 32 cameras should be present (verified live)
    expect(cameras.length).toBeGreaterThanOrEqual(32);
    expect(cameras.every((c) => c.country === 'BR')).toBe(true);
    expect(cameras.every((c) => c.source === 'DER-SP')).toBe(true);
    expect(cameras.every((c) => c.stream_type === 'hls')).toBe(true);
    expect(
      cameras.every((c) => c.stream_url!.startsWith('http://200.144.30.103:8084/hls/cam_')),
    ).toBe(true);
  });
});