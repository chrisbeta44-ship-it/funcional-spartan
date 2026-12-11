(function (root) {
  'use strict';

  const toHex = bytes => [...new Uint8Array(bytes)].map(value => value.toString(16).padStart(2, '0')).join('');
  const fromHex = value => Uint8Array.from(value.match(/.{2}/g) || [], part => parseInt(part, 16));

  function createLocalAuthProvider({ storage, session, usersKey, sessionKey }) {
    if (!storage || !session) throw new TypeError('Local auth requires storage adapters.');

    async function hashPassword(value, saltHex) {
      const salt = saltHex ? fromHex(saltHex) : root.crypto.getRandomValues(new Uint8Array(16));
      const key = await root.crypto.subtle.importKey('raw', new TextEncoder().encode(value), 'PBKDF2', false, ['deriveBits']);
      const bits = await root.crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 210000, hash: 'SHA-256' }, key, 256);
      return `${toHex(salt)}:${toHex(bits)}`;
    }

    return Object.freeze({
      listLocalUsers() {
        const saved = storage.readJSON(usersKey, []);
        return Array.isArray(saved) ? saved : [];
      },
      saveLocalUsers(users) {
        return storage.writeJSON(usersKey, users);
      },
      currentLocalUser(users) {
        const id = session.getItem(sessionKey);
        return users.find(user => user.id === id && user.active) || null;
      },
      hashPassword,
      async signIn(email, password, users = this.listLocalUsers()) {
        const normalizedEmail = String(email || '').trim().toLowerCase();
        const user = users.find(candidate => String(candidate.email || '').toLowerCase() === normalizedEmail && candidate.active);
        const saved = user?.passwordHash || '';
        const separator = saved.indexOf(':');
        if (!user || separator < 1) return { user: null, error: 'invalid_credentials' };
        const actual = await hashPassword(password, saved.slice(0, separator));
        if (actual !== saved) return { user: null, error: 'invalid_credentials' };
        session.setItem(sessionKey, user.id);
        return { user, error: null };
      },
      signOut() {
        return session.removeItem(sessionKey);
      }
    });
  }

  // Adapter contract for a future, explicitly injected Supabase client. It is
  // intentionally not constructed by the local prototype or supplied keys.
  function createSupabaseAuthProvider(client) {
    if (!client?.auth) throw new TypeError('An initialized Supabase client is required.');
    return Object.freeze({
      async signIn(email, password) {
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        return { user: data?.user || null, session: data?.session || null, error };
      },
      async getSession() {
        const { data, error } = await client.auth.getSession();
        return { session: data?.session || null, user: data?.session?.user || null, error };
      },
      async signOut() {
        const { error } = await client.auth.signOut();
        return { error };
      },
      async requestPasswordRecovery(email, redirectTo) {
        const { error } = await client.auth.resetPasswordForEmail(email, redirectTo ? { redirectTo } : {});
        return { error };
      }
    });
  }

  const api = Object.freeze({ createLocalAuthProvider, createSupabaseAuthProvider });
  root.SpartanAuthProviders = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
