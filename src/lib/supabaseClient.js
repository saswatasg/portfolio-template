/**
 * Optional Supabase client for the browser. Set VITE_SUPABASE_URL and
 * VITE_SUPABASE_ANON_KEY (see .env.example) to store contact-form submissions
 * in a `contact_submissions` table. Without them this exports null and the
 * site works normally.
 */
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = url && anonKey ? createClient(url, anonKey) : null;
