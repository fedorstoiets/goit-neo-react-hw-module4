import axios from 'axios';

export async function fetchImages(query, page, signal) {
  const { data } = await axios.get('/api/search', {
    params: { query, page },
    signal,
    timeout: 15000,
  });
  return data;
}

export function unsplashLink(url = 'https://unsplash.com/') {
  const link = new URL(url);
  link.searchParams.set('utm_source', 'neoversity_photo_search');
  link.searchParams.set('utm_medium', 'referral');
  return link.href;
}
