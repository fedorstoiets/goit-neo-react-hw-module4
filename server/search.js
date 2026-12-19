import axios from 'axios';

const SEARCH_URL = 'https://api.unsplash.com/search/photos';
const PER_PAGE = 12;

function send(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export async function handleSearchRequest(req, res, accessKey) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return send(res, 405, { message: 'Only GET requests are supported.' });
  }

  const url = new URL(req.url, 'http://localhost');
  const query = (url.searchParams.get('query') || '').trim();
  const page = Number(url.searchParams.get('page') || '1');

  if (!query || query.length > 200 || !Number.isSafeInteger(page) || page < 1) {
    return send(res, 400, { message: 'Enter a valid search phrase and page number.' });
  }

  if (!accessKey?.trim()) {
    return send(res, 503, {
      message: 'Unsplash is not configured. Set UNSPLASH_ACCESS_KEY on the server and restart.',
    });
  }

  try {
    const { data } = await axios.get(SEARCH_URL, {
      headers: {
        Authorization: `Client-ID ${accessKey.trim()}`,
        'Accept-Version': 'v1',
      },
      params: { query, page, per_page: PER_PAGE, content_filter: 'high' },
      timeout: 12000,
    });

    if (
      !Array.isArray(data?.results) ||
      !Number.isInteger(data.total_pages) ||
      !Number.isInteger(data.total)
    ) {
      return send(res, 502, { message: 'Unexpected image service response. Please try again.' });
    }

    return send(res, 200, {
      results: data.results,
      total_pages: data.total_pages,
      total: data.total,
    });
  } catch (error) {
    const status = error.response?.status;
    if (status === 429 || error.response?.headers?.['x-ratelimit-remaining'] === '0') {
      return send(res, 429, { message: 'Unsplash request limit reached. Please try again later.' });
    }
    if (status === 401 || status === 403) {
      return send(res, 502, {
        message: 'Unsplash rejected the request. Check your application Access Key or API quota.',
      });
    }

    return send(res, 502, { message: 'Could not load images. Please try again.' });
  }
}
