// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';
import { handleSearchRequest } from '../server/search.js';
import { createImage, results } from './fixtures.js';

vi.mock('axios', () => ({ default: { get: vi.fn() } }));

async function call(url, accessKey = 'test-only-key', method = 'GET') {
  const req = { url, method };
  const res = { setHeader: vi.fn(), end: vi.fn(), statusCode: 0 };
  await handleSearchRequest(req, res, accessKey);
  return { status: res.statusCode, body: JSON.parse(res.end.mock.calls[0][0]) };
}

describe('Unsplash API proxy', () => {
  beforeEach(() => vi.resetAllMocks());

  it('forwards search, pagination and authorization and returns the result payload', async () => {
    const data = results([createImage('1')], 3, 30);
    axios.get.mockResolvedValue({ data });
    const response = await call('/api/search?query=forest&page=2');
    expect(response).toEqual({ status: 200, body: data });
    expect(axios.get).toHaveBeenCalledWith(
      'https://api.unsplash.com/search/photos',
      expect.objectContaining({
        headers: { Authorization: 'Client-ID test-only-key', 'Accept-Version': 'v1' },
        params: { query: 'forest', page: 2, per_page: 12, content_filter: 'high' },
      }),
    );
  });

  it.each(['/api/search?query=', '/api/search?query=forest&page=-1'])(
    'rejects invalid input without contacting Unsplash: %s',
    async (url) => {
      expect((await call(url)).status).toBe(400);
      expect(axios.get).not.toHaveBeenCalled();
    },
  );

  it('rejects missing credentials without contacting Unsplash', async () => {
    const response = await call('/api/search?query=forest', '');
    expect(response.status).toBe(503);
    expect(response.body.message).toContain('UNSPLASH_ACCESS_KEY');
    expect(axios.get).not.toHaveBeenCalled();
  });

  it('allows only GET requests', async () => {
    expect((await call('/api/search?query=forest', 'test-only-key', 'POST')).status).toBe(405);
    expect(axios.get).not.toHaveBeenCalled();
  });

  it('reports the request limit without exposing the key', async () => {
    axios.get.mockRejectedValue({
      response: { status: 403, headers: { 'x-ratelimit-remaining': '0' } },
    });
    const response = await call('/api/search?query=forest');
    expect(response.status).toBe(429);
    expect(JSON.stringify(response)).not.toContain('test-only-key');
  });

  it('handles unexpected responses safely', async () => {
    axios.get.mockResolvedValue({ data: { results: 'invalid' } });
    expect((await call('/api/search?query=forest')).status).toBe(502);
  });
});
