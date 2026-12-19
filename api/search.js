import { handleSearchRequest } from '../server/search.js';

export default function handler(req, res) {
  return handleSearchRequest(req, res, process.env.UNSPLASH_ACCESS_KEY);
}
