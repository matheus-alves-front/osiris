import { describe, expect, it } from 'vitest';
import type { CctvCamera } from './types';
import { mapCetRioCamera, fetchCetRioCameras } from './cet-rio';

const row = (extra: Partial<CetRioCameraRow> = {}): CetRioCameraRow => ({
  apiId: '000001',
  cameraId: 192793,
  nome: 'AV. PRES. VARGAS X RUA 1º DE MARÇO',
  lat: -22.900259,
  lon: -43.177031,
  ...extra,
});

interface CetRioCameraRow {
  apiId: string;
  cameraId: number;
  nome: string;
  lat: number;
  lon: number;
}

describe('CET-Rio Rio de Janeiro traffic cameras', () => {
  it('maps a Rio de Janeiro camera to its WHEP/WebRTC stream', () => {
    const mapped = mapCetRioCamera(row());
    expect(mapped).toMatchObject({
      id: 'cet-rio-000001',
      lat: -22.900259,
      lng: -43.177031,
      name: 'AV. PRES. VARGAS X RUA 1º DE MARÇO',
      city: 'Rio de Janeiro',
      country: 'BR',
      source: 'CET-Rio',
      stream_type: 'webrtc',
      stream_url: 'https://appcor.cor-rio.work/api/camera/player?camera=000001',
    });
  });

  it('keeps country as BR', () => {
    expect(mapCetRioCamera(row())?.country).toBe('BR');
  });

  it('leaves out a camera outside Rio de Janeiro', () => {
    expect(mapCetRioCamera(row({ lat: -23.5, lng: -46.6 }))).toBeNull(); // São Paulo
  });

  it('fetches CET-Rio cameras from the public API', async () => {
    const cameras = await fetchCetRioCameras();
    // At least 76 cameras should be present (verified live)
    expect(cameras.length).toBeGreaterThanOrEqual(76);
    expect(cameras.every((c) => c.country === 'BR')).toBe(true);
    expect(cameras.every((c) => c.source === 'CET-Rio')).toBe(true);
    expect(cameras.every((c) => c.stream_type === 'webrtc')).toBe(true);
    expect(
      cameras.every((c) => c.stream_url!.startsWith('https://appcor.cor-rio.work/api/camera/player?camera=')),
    ).toBe(true);
  });
});