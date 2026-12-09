
import "server-only";

import { createClient } from "@supabase/supabase-js";

// Read credentials from .env.local
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

// Check whether credentials are available
if (!supabaseUrl || !supabaseSecretKey) {
  throw new Error(
    "Supabase URL or Secret Key is missing. Check .env.local"
  );
}

// Create a Supabase client for backend operations
export const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseSecretKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false
    }
  }
);
