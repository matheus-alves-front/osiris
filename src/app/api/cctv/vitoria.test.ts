import { describe, expect, it } from 'vitest';
import { fetchVitoriaCameras } from './vitoria';

describe('Vitória cameras via OpenCCTV', () => {
  it('fetches Vitória cameras', async () => {
    const cameras = await fetchVitoriaCameras();
    expect(cameras.length).toBe(3);
    expect(cameras.every((c) => c.country === 'BR')).toBe(true);
    expect(cameras.every((c) => c.source === 'OpenCCTV Vitória')).toBe(true);
    expect(cameras.every((c) => c.stream_type === 'jpg')).toBe(true);
    expect(
      cameras.every((c) => c.feed_url!.startsWith('https://opencctv.org/api/feed/')),
    ).toBe(true);
  });

  it('has correct camera names', async () => {
    const cameras = await fetchVitoriaCameras();
    const names = cameras.map(c => c.name).sort();
    expect(names).toContain('Terceira Ponte KM 0, Vila Velha toward Vitória');
    expect(names).toContain('Terceira Ponte KM 0, Vitória toward Vila Velha');
    expect(names).toContain('Vitória - Terceira Ponte (alt)');
  });
});