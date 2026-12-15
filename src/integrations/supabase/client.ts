import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://errgmxrzabdlfdwzzuzn.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_d8ZN2N9VLhtjKWpjcQLVdw_TrSIEGD5";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
