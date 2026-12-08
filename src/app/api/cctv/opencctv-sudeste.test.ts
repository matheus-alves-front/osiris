import { describe, expect, it, vi } from 'vitest';
import { parseOpenCctvPage, fetchOpencctvSudesteCameras } from './opencctv-sudeste';

describe('OpenCCTV Southeast scraper', () => {
  const sampleHtml = `
    <script type="application/ld+json">{"@type":"ItemList","itemListElement":[{"@type":"ListItem","item":{"@type":"ImageObject","name":"Test Camera","contentUrl":"https://opencctv.org/api/feed/test123?src=seo&t=123","contentLocation":{"geo":{"latitude":-23.5,"longitude":-46.6}}}}]}</script>
    <script type="application/ld+json">{"@type":"ItemList","itemListElement":[{"@type":"ListItem","item":{"@type":"ImageObject","name":"Another Camera","contentUrl":"https://opencctv.org/api/feed/test456?src=seo&t=456","contentLocation":{"geo":{"latitude":-22.9,"longitude":-43.2}}}}]}</script>
  `;

  it('parses JSON-LD camera data from HTML', () => {
    const cameras = parseOpenCctvPage(sampleHtml, 'Test State');
    expect(cameras.length).toBe(2);
    expect(cameras[0]).toMatchObject({
      name: 'Test Camera',
      lat: -23.5,
      lng: -46.6,
      feed_url: 'https://opencctv.org/api/feed/test123?src=seo',
      city: 'Test State',
      source: 'OpenCCTV Test State',
    });
  });

  it('handles empty HTML gracefully', () => {
    const cameras = parseOpenCctvPage('', 'Test State');
    expect(cameras).toEqual([]);
  });

  it('handles malformed JSON gracefully', () => {
    const badHtml = '<script type="application/ld+json">{invalid json</script>';
    const cameras = parseOpenCctvPage(badHtml, 'Test State');
    expect(cameras).toEqual([]);
  });
});