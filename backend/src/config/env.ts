import { z } from "zod";

// Treats empty values like `KEY=` in .env as unset.
const emptyAsUnset = (value: unknown) => (value === "" ? undefined : value);
const optionalString = z.preprocess(emptyAsUnset, z.string().trim().min(1).optional());

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
  DATABASE_URL: z.url(),
  // Rate limit counters. Required in production; development falls back to in-memory counters.
  FRONTEND_URL: z.url().default("http://localhost:3000"),

  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url().default("http://localhost:4000"),
  // Set in production (e.g. ".example.com") so app. and api. subdomains share the session cookie.
  COOKIE_DOMAIN: optionalString,
  // Shared with the frontend's server, so it can pass a share-page visitor's own IP for rate limiting.
  PROXY_SECRET: z.preprocess(emptyAsUnset, z.string().trim().min(32).optional()),
  // One-click guest accounts. Defaults to on in development and off in production.
  ENABLE_GUEST_LOGIN: z.preprocess(emptyAsUnset, z.stringbool().optional()),
  GOOGLE_CLIENT_ID: optionalString,
  GOOGLE_CLIENT_SECRET: optionalString,
  GITHUB_CLIENT_ID: optionalString,
  GITHUB_CLIENT_SECRET: optionalString,
  CHATGPT_CLIENT_ID: optionalString,
  CHATGPT_CLIENT_SECRET: optionalString,
  CHATGPT_DISCOVERY_URL: z.preprocess(
    emptyAsUnset,
    z.url().default("https://auth.openai.com/.well-known/openid-configuration"),
  ),

  AI_PROVIDER: z.enum(["openai", "anthropic", "openrouter"]).default("openai"),
  AI_MODEL_FAST: optionalString,
  AI_MODEL_SMART: optionalString,
  OPENAI_API_KEY: optionalString,
  ANTHROPIC_API_KEY: optionalString,
  OPENROUTER_API_KEY: optionalString,
  // Encrypts users' own AI keys. Falls back to a key derived from BETTER_AUTH_SECRET.
  AI_KEY_ENCRYPTION_SECRET: optionalString,

  STORAGE_DRIVER: z.enum(["local", "r2"]).default("local"),
  LOCAL_STORAGE_DIR: z.string().default("./storage"),
  R2_ACCOUNT_ID: optionalString,
  R2_ACCESS_KEY_ID: optionalString,
  R2_SECRET_ACCESS_KEY: optionalString,
  R2_BUCKET: optionalString,

  // URL of the separate compiler service. Required in production; unset in development compiles in-process.
  COMPILER_URL: optionalString,
  TECTONIC_BIN: z.string().default("tectonic"),
  // true in production images where the TeX bundle is pre-downloaded; compiles then never touch the network.
  TECTONIC_ONLY_CACHED: z.preprocess(emptyAsUnset, z.stringbool().default(false)),
  COMPILE_TIMEOUT_MS: z.coerce.number().int().positive().default(20_000),
  COMPILE_CONCURRENCY: z.coerce.number().int().positive().default(2),

  // Optional; raises Jina Reader's rate limit when fetching job posts from URLs.
  JINA_API_KEY: optionalString,
  // Optional; raises GitHub's API limit for reading repos from 60 to 5,000 requests an hour.
  GITHUB_TOKEN: optionalString,

  // Product analytics and API metrics. Empty: nothing is sent.
  POSTHOG_KEY: optionalString,
  POSTHOG_HOST: z.preprocess(emptyAsUnset, z.url().default("https://us.i.posthog.com")),
  // Read access for the admin dashboard's traffic page (PostHog's query and replay APIs).
  POSTHOG_PERSONAL_API_KEY: optionalString,
  POSTHOG_PROJECT_ID: optionalString,
  POSTHOG_APP_HOST: z.preprocess(emptyAsUnset, z.url().default("https://us.posthog.com")),

  // Email through Resend's API. Empty: nothing is emailed (problem reports are still saved).
  RESEND_API_KEY: optionalString,
  EMAIL_FROM: z.preprocess(emptyAsUnset, z.string().default("Shortlist <onboarding@resend.dev>")),

  // Comma-separated emails that can open the admin dashboard. They must be verified by the sign-in provider.
  ADMIN_EMAILS: z.preprocess(
    emptyAsUnset,
    z
      .string()
      .default("")
      .transform((value) =>
        value
          .split(",")
          .map((email) => email.trim().toLowerCase())
          .filter(Boolean),
      ),
  ),

  DODO_PAYMENTS_API_KEY: optionalString,
  DODO_PAYMENTS_WEBHOOK_KEY: optionalString,
  // Test and live mode have separate keys, products and webhooks.
  DODO_PAYMENTS_ENVIRONMENT: z.preprocess(emptyAsUnset, z.enum(["test_mode", "live_mode"]).default("test_mode")),
  DODO_PRODUCT_PRO: optionalString,
  DODO_PRODUCT_LIFETIME: optionalString,
  // A launch offer: a Dodo discount code applied to every checkout until the end date. Off unless code, percent
  // and end date are all set. Months only labels Basic ("your first 3 months"); Dodo's code decides how many.
  LAUNCH_OFFER_CODE: optionalString,
  LAUNCH_OFFER_PERCENT: z.preprocess(emptyAsUnset, z.coerce.number().int().min(1).max(90).optional()),
  LAUNCH_OFFER_MONTHS: z.preprocess(emptyAsUnset, z.coerce.number().int().min(1).max(12).default(1)),
  // A bare date (2027-01-31) means the end of that day in India, not midnight UTC, which ends the offer 18 hours early.
  LAUNCH_OFFER_ENDS: z.preprocess(
    (value) =>
      typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())
        ? `${value.trim()}T23:59:59+05:30`
        : emptyAsUnset(value),
    z.coerce.date().optional(),
  ),
});

const parsed = envSchema
  .refine(
    (e) =>
      e.STORAGE_DRIVER !== "r2" || (e.R2_ACCOUNT_ID && e.R2_ACCESS_KEY_ID && e.R2_SECRET_ACCESS_KEY && e.R2_BUCKET),
    { message: "STORAGE_DRIVER=r2 needs R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and R2_BUCKET" },
  )
  .refine((e) => e.NODE_ENV !== "production" || e.COMPILER_URL, {
    message: "COMPILER_URL is required in production so untrusted LaTeX never runs next to app secrets",
  })
  .safeParse(process.env);

if (!parsed.success) {
  console.error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);
  process.exit(1);
}

export const env = parsed.data;
