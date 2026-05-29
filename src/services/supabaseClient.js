import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://lufsupcwesavgkjafosu.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx1ZnN1cGN3ZXNhdmdramFmb3N1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ4NTkxMTQsImV4cCI6MjA5MDQzNTExNH0.lzgK5l65E-Y7c1oZfAqCz8Fhtmo7YfCQs31bRP97WKI';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
