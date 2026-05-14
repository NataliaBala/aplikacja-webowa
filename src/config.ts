// Configuration for the application
const storageType = (import.meta.env.VITE_STORAGE_TYPE as 'localStorage' | 'database') || 'database';
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? 'https://lseoybxatktntmvcjepj.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? 'sb_publishable_s9Thslo7sGBrDTSg8I5cBA_3epvbzJO';

export const config = {
  storageType,

  supabase: {
    url: supabaseUrl,
    anonKey: supabaseAnonKey
  }
};