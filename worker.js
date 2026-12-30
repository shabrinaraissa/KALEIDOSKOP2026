// Pintu masuk untuk Cloudflare Workers. Aturan password-nya ada di functions/_middleware.js.
import { onRequest } from './functions/_middleware.js';
export default { fetch: (request, env) => onRequest({ request, env, next: r => env.ASSETS.fetch(r || request) }) };
