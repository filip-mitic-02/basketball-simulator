// Security headers come from vercel.json, the single place they are defined, so both hosts send the same ones.
import cfg from '../vercel.json';
export const SECURITY_HEADERS = Object.fromEntries(cfg.headers[0].headers.map(h => [h.key, h.value]));
