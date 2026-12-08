import { describe, expect, it } from 'vitest';
import { fetchBeloHorizonteCameras } from './belohorizonte';

describe('Belo Horizonte cameras via OpenCCTV', () => {
  it('fetches Belo Horizonte cameras', async () => {
    const cameras = await fetchBeloHorizonteCameras();
    expect(cameras.length).toBe(4);
    expect(cameras.every((c) => c.country === 'BR')).toBe(true);
    expect(cameras.every((c) => c.source === 'OpenCCTV Belo Horizonte')).toBe(true);
    expect(cameras.every((c) => c.stream_type === 'jpg')).toBe(true);
    expect(
      cameras.every((c) => c.feed_url!.startsWith('https://opencctv.org/api/feed/')),
    ).toBe(true);
  });

  it('has correct camera names', async () => {
    const cameras = await fetchBeloHorizonteCameras();
    const names = cameras.map(c => c.name).sort();
    expect(names).toContain('Belo Horizonte - Esuites Transamérica Virginia Luxemburgo');
    expect(names).toContain('Belo Horizonte - Hotel Ouro Minas');
    expect(names).toContain('Belo Horizonte - Hotel Ouro Minas (alt)');
    expect(names).toContain('Belo Horizonte › South: Palmares');
  });
});