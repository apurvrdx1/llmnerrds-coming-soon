/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly SUPABASE_URL: string;
  readonly SUPABASE_SERVICE_ROLE_KEY: string;
  readonly BREVO_API_KEY: string;
  readonly BREVO_SENDER_EMAIL: string;
  readonly BREVO_SENDER_NAME: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
