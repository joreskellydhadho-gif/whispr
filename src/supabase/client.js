import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://mfacnicoekvnyupgypfx.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1mYWNuaWNvZWt2bnl1cGd5cGZ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNjUyNzYsImV4cCI6MjA5NTc0MTI3Nn0.ozN44GGEpYQsgQWE678EHMIJXJoZOkIGEiF7s_LsAxY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
