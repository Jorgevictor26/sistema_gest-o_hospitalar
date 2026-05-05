const SUPABASE_URL = 'https://yglkvxjavyscnzuvdomi.supabase.co';
const SUPABASE_KEY = 'sb_publishable_leWnk5jJ9lFToWwKnhKeug_CoC-P4Ay';

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// Teste rápido de conexão
console.log("🚀 Supabase carregado:", supabaseClient);

// Expor globalmente para outros ficheiros
window.supabaseClient = supabaseClient;