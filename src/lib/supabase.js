import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 
  import.meta.env.VITE_SUPABASE_URL || 
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL || 
  'https://placeholder.supabase.co';

const supabaseAnonKey = 
  import.meta.env.VITE_SUPABASE_ANON_KEY || 
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 
  'placeholder-key';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey &&
  supabaseUrl !== 'https://placeholder.supabase.co' &&
  supabaseUrl !== 'https://your-supabase-project-id.supabase.co'
);

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Local Storage Fallback Store for offline / demo mode
const LOCAL_STORAGE_KEY_USER = 'fulcrum_demo_user';
const LOCAL_STORAGE_KEY_QUOTES = 'fulcrum_demo_quotes';
const LOCAL_STORAGE_KEY_APPS = 'fulcrum_demo_apps';

export const localAuthStore = {
  getUser: () => {
    try {
      const data = localStorage.getItem(LOCAL_STORAGE_KEY_USER);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  },
  setUser: (user) => {
    localStorage.setItem(LOCAL_STORAGE_KEY_USER, JSON.stringify(user));
  },
  clearUser: () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY_USER);
  },
  saveQuote: (quoteData) => {
    try {
      const existing = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY_QUOTES) || '[]');
      existing.push({ id: 'q_' + Date.now(), ...quoteData, created_at: new Date().toISOString() });
      localStorage.setItem(LOCAL_STORAGE_KEY_QUOTES, JSON.stringify(existing));
    } catch (e) {
      console.error(e);
    }
  },
  getQuotes: () => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY_QUOTES) || '[]');
    } catch (e) {
      return [];
    }
  },
  saveApplication: (appData) => {
    try {
      const existing = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY_APPS) || '[]');
      existing.push({ id: 'a_' + Date.now(), ...appData, created_at: new Date().toISOString() });
      localStorage.setItem(LOCAL_STORAGE_KEY_APPS, JSON.stringify(existing));
    } catch (e) {
      console.error(e);
    }
  },
  getApplications: () => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY_APPS) || '[]');
    } catch (e) {
      return [];
    }
  }
};
