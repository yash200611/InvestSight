/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    // Public env vars (exposed to browser)
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  },
  // Server-only env vars are automatically available in API routes
  // No need to explicitly expose FMP_API_KEY, FINNHUB_API_KEY, OPENAI_API_KEY, SUPABASE_SERVICE_KEY
};

module.exports = nextConfig;
