// Cloudflare Worker for Dira Studio: serves the app files, plus the one server route (reading a listing with AI).
import readListing from './netlify/functions/read-listing.mjs';
export default {
  async fetch(req, env) {
    const p = new URL(req.url).pathname;
    if (p === '/.netlify/functions/read-listing' || p === '/api/read-listing') return readListing(req);
    return env.ASSETS.fetch(req);
  },
};
