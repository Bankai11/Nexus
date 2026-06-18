require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

// Clean up Supabase REST path if user provided the full REST URL
let supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (supabaseUrl) {
  supabaseUrl = supabaseUrl.replace(/\/rest\/v1\/?$/, '');
}

let supabase = null;
if (supabaseUrl && supabaseKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
  } catch (err) {
    console.error("Failed to initialize Supabase client:", err.message);
  }
} else {
  console.warn("WARNING: SUPABASE_URL and/or SUPABASE_KEY is not configured in .env. Supabase operations will fail.");
}

module.exports = { supabase };
