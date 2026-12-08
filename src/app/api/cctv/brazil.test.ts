import type { CctvCamera } from './types';
import { describe, expect, it } from 'vitest';
import { fetchBrazilCameras, mapBrazilCamera } from './brazil';

const row = (extra: Partial<CctvCamera> = {}): CctvCamera => ({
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
  ...extra,
});

describe('CET-SP Brazil cameras', () => {
  it('maps a São Paulo camera to its snapshot', () => {
    expect(mapBrazilCamera(row())).toMatchObject({
      id: 'cetsp-225',
      lat: -23.5975,
      lng: -46.6508,
      name: 'Ascendino Reis - R Pedro de Toledo',
      city: 'São Paulo',
      country: 'BR',
      source: 'CET-SP',
      stream_type: 'jpg',
      feed_url: 'https://cameras.cetsp.com.br/Cams/225/1.jpg',
    });
  });

  it('keeps country as BR', () => {
    expect(mapBrazilCamera(row())?.country).toBe('BR');
  });

  it('leaves out a camera outside São Paulo', () => {
    expect(mapBrazilCamera(row({ lat: -22.9, lng: -43.2 }))).toBeNull(); // Rio de Janeiro
  });

  it('leaves out a camera without a name', () => {
    expect(mapBrazilCamera(row({ name: '' }))).toBeNull();
  });

  it('leaves out a camera without a feed url', () => {
    expect(mapBrazilCamera(row({ feed_url: '' }))).toBeNull();
  });

  it('fetches all eight São Paulo cameras', async () => {
    const cameras = await fetchBrazilCameras();
    expect(cameras).toHaveLength(8);
    expect(cameras.every((c) => c.country === 'BR')).toBe(true);
    expect(cameras.every((c) => c.source === 'CET-SP')).toBe(true);
  });
});
