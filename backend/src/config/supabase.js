import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

let supabaseUrl = process.env.SUPABASE_URL || '';
let supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';

// Fallback to placeholder if not configured or using placeholders
if (!supabaseUrl || supabaseUrl.startsWith('your_') || !supabaseUrl.startsWith('http')) {
  supabaseUrl = 'https://placeholder-url.supabase.co';
}
if (!supabaseAnonKey || supabaseAnonKey.startsWith('your_')) {
  supabaseAnonKey = 'placeholder-key';
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
