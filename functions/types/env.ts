/**
 * Single source of truth for the Cloudflare Pages Function environment.
 * Import this in every handler instead of redeclaring an inline `Env`.
 */
export interface Env {
  TRANSCRIBER_DB: D1Database;
  TRANSCRIBER_BUCKET: R2Bucket;

  ENVIRONMENT: string;
  CF_ACCOUNT_ID: string;
  CF_AI_GATEWAY: string;
  CF_AIG_TOKEN: string;
}
