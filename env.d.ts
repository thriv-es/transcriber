/// <reference types="@cloudflare/workers-types" />

declare namespace NodeJS {
  interface ProcessEnv {
    ENVIRONMENT?: string;
    CF_ACCOUNT_ID?: string;
    CF_AI_GATEWAY?: string;
    CF_AIG_TOKEN?: string;
  }
}
