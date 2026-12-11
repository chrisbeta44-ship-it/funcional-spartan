(function (root) {
  'use strict';

  function createClient(config = root.SPARTAN_BACKEND_CONFIG, sdk = root.supabase) {
    if (!config?.supabaseUrl || !config?.publishableKey) return null;
    if (!sdk?.createClient) throw new Error('Supabase JS SDK não foi carregado.');
    if (String(config.publishableKey).startsWith('sb_secret_')) {
      throw new Error('Uma chave secreta não pode ser usada no navegador.');
    }
    return sdk.createClient(config.supabaseUrl, config.publishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
  }

  const api = Object.freeze({ createClient });
  root.SpartanSupabaseClient = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
