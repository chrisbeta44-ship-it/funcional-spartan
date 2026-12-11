'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { webcrypto } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
globalThis.crypto ||= webcrypto;

const storageApi = require('../services/storage-adapter.js');
const authApi = require('../services/auth-providers.js');
const unitsApi = require('../data/units.js');
const authorization = require('../services/authorization.js');
const supabaseRepository = require('../services/supabase-repository.js');
const supabaseClientFactory = require('../services/supabase-client.js');

class MemoryStorage {
  constructor() { this.values = new Map(); }
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
  setItem(key, value) { this.values.set(key, String(value)); }
  removeItem(key) { this.values.delete(key); }
}

test('storage adapter reads, writes, removes JSON and tolerates invalid JSON', () => {
  const host = { localStorage: new MemoryStorage() };
  const storage = storageApi.createStorageAdapter('localStorage', host);
  assert.equal(storage.writeJSON('data', { count: 2 }), true);
  assert.deepEqual(storage.readJSON('data', null), { count: 2 });
  storage.setItem('broken', '{');
  assert.equal(storage.readJSON('broken', 'fallback'), 'fallback');
  assert.equal(storage.removeItem('data'), true);
  assert.equal(storage.readJSON('data', null), null);
});

test('local auth provider keeps the existing PBKDF2 salt:hash format and session behavior', async () => {
  const host = { localStorage: new MemoryStorage(), sessionStorage: new MemoryStorage() };
  const storage = storageApi.createStorageAdapter('localStorage', host);
  const session = storageApi.createStorageAdapter('sessionStorage', host);
  const auth = authApi.createLocalAuthProvider({ storage, session, usersKey: 'spartanGymLocalUsers_v1', sessionKey: 'spartanGymAdminSession' });
  const passwordHash = await auth.hashPassword('test-password');
  assert.match(passwordHash, /^[a-f0-9]{32}:[a-f0-9]{64}$/);
  const users = [{ id: 'owner-test', email: 'Owner@Example.com', active: true, passwordHash }];
  auth.saveLocalUsers(users);
  assert.equal((await auth.signIn('owner@example.com', 'wrong-password', users)).user, null);
  const result = await auth.signIn('OWNER@example.com', 'test-password', users);
  assert.equal(result.user.id, 'owner-test');
  assert.equal(auth.currentLocalUser(users).id, 'owner-test');
  auth.signOut();
  assert.equal(auth.currentLocalUser(users), null);
});

test('Supabase auth adapter delegates only through an injected client', async () => {
  const calls = [];
  const client = { auth: {
    signInWithPassword: async credentials => { calls.push(['signIn', credentials.email]); return { data: { user: { id: 'u1' }, session: { access_token: 'test' } }, error: null }; },
    getSession: async () => ({ data: { session: null }, error: null }),
    signOut: async () => ({ error: null }),
    resetPasswordForEmail: async email => { calls.push(['reset', email]); return { error: null }; }
  } };
  const auth = authApi.createSupabaseAuthProvider(client);
  assert.equal((await auth.signIn('a@example.com', 'x')).user.id, 'u1');
  await auth.requestPasswordRecovery('a@example.com');
  assert.deepEqual(calls, [['signIn', 'a@example.com'], ['reset', 'a@example.com']]);
  assert.throws(() => authApi.createSupabaseAuthProvider(null), /initialized Supabase client/);
});

test('unit and permission checks fail closed unless explicit membership and grants exist', () => {
  const gym = unitsApi.units.SPARTAN_GYM.id;
  const functional = unitsApi.units.FUNCIONAL_SPARTAN.id;
  assert.deepEqual(unitsApi.normalizeUnitIds([gym, functional, gym, 'unknown']), [gym, functional]);
  assert.equal(authorization.canAccessUnit(null, gym), false);
  assert.equal(authorization.canAccessUnit({ role: 'Gerente' }, gym), false);
  const manager = { role: 'Gerente', unitIds: [gym], permissions: { [gym]: ['students.read'] } };
  assert.equal(authorization.canAccessUnit(manager, gym), true);
  assert.equal(authorization.canAccessUnit(manager, functional), false);
  assert.equal(authorization.hasPermission(manager, 'students.read', gym), true);
  assert.equal(authorization.hasPermission(manager, 'finance.write', gym), false);
  assert.equal(authorization.canAccessUnit({ role: 'Proprietário' }, functional), true);
});

test('duplicate identity detection normalizes email and CPF and can exclude the edited record', () => {
  const records = [{ id: 'a', email: 'user@example.test', cpf: '000.000.000-00' }];
  assert.equal(authorization.findDuplicatePerson(records, { email: ' user@example.test ' }).id, 'a');
  assert.equal(authorization.findDuplicatePerson(records, { cpf: '00000000000' }).id, 'a');
  assert.equal(authorization.findDuplicatePerson(records, { email: 'user@example.test' }, 'a'), null);
  assert.equal(authorization.findDuplicatePerson(records, { email: 'new@example.test', cpf: '' }), null);
});

test('HTML loads every local script and stylesheet in dependency order', () => {
  const root = path.resolve(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'admin', 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script\s+src="([^"]+)"/g)].map(match => match[1]);
  const styles = [...html.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g)].map(match => match[1]);
  for (const asset of [...scripts, ...styles]) if (!/^https?:\/\//.test(asset)) assert.equal(fs.existsSync(path.resolve(root, 'admin', asset)), true, `${asset} exists`);
  assert.ok(scripts.indexOf('../data/units.js') < scripts.indexOf('../services/authorization.js'));
  assert.ok(scripts.indexOf('../services/auth-providers.js') < scripts.indexOf('../app.js'));
});

test('public landing and access routes remain separate from the admin panel', () => {
  const root = path.resolve(__dirname, '..');
  const landing = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const admin = fs.readFileSync(path.join(root, 'admin', 'index.html'), 'utf8');
  assert.match(landing, /href="\/admin\/"/);
  assert.match(landing, /href="\/funcional\/"/);
  assert.match(landing, /href="\/aluno\/"/);
  assert.doesNotMatch(landing, /R\$\s*(?:119,90|109,90|99,90|89,90)/);
  assert.match(landing, /preços e condições comerciais serão publicados quando forem confirmados/i);
  assert.match(admin, /id="authGate"/);
  assert.match(admin, /id="pageContent"/);
  assert.match(admin, /class="nav-item public-site-link" href="\/"/);
  assert.match(admin, /src="\.\.\/app\.js"/);
  assert.match(admin, /href="\.\.\/styles\.css"/);
  assert.equal(fs.existsSync(path.join(root, 'data', 'public-site.js')), true);
});

test('published route aliases are explicit and internal files are blocked', () => {
  const root = path.resolve(__dirname, '..');
  const redirects = fs.readFileSync(path.join(root, '_redirects'), 'utf8');
  const admin = fs.readFileSync(path.join(root, 'admin/index.html'), 'utf8');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  assert.match(redirects, /^\/admin\/gym\/ \/admin\/ 302$/m);
  assert.match(redirects, /^\/admin\/funcional\/ https:\/\/funcional-spartan\.pages\.dev\/admin\/ 302$/m);
  assert.match(redirects, /^\/cadastro\/ https:\/\/funcional-spartan\.pages\.dev\/cadastro\/ 302$/m);
  assert.match(redirects, /^\/docs\/\* \/404\.html 302$/m);
  assert.match(redirects, /^\/data\/seed-profile\.js \/404\.html 302$/m);
  assert.ok(fs.existsSync(path.join(root, '404.html')));
  assert.match(admin, /class="nav-item public-site-link" href="\/"/);
  assert.match(app, /location\.protocol==='file:'\?'http:\/\/127\.0\.0\.1:8765\/'/);
  assert.match(app, /location\.hostname\.endsWith\('\.funcional-spartan\.pages\.dev'\)/);
  assert.match(app, /loginMode==='supabase'&&supabaseAuthProvider/);
});

test('Supabase repository maps each unit and issues reads only', async () => {
  const tables = {
    gym_members: [{ id: 'gym-1', full_name: 'Pessoa Gym', status: 'active', phone: '31900000000' }],
    gym_plans: [{ id: 'plan-1', name: 'Mensal', price_cents: 15000, active: true }],
    gym_memberships: [{ id: 'membership-1', member_id: 'gym-1', plan_id: 'plan-1', start_date: '2026-01-01', end_date: '2026-12-31', status: 'active' }],
    gym_invoices: [], gym_payments: [], gym_attendance: [], gym_workouts: [], gym_workout_exercises: [], gym_assessments: [], gym_settings: [],
    students: [{ id: 'fun-1', auth_user_id: 'auth-1', full_name: 'Pessoa Funcional', status: 'active', enrollment_type: 'Funcional' }],
    subscriptions: [], payments: [], classes: [], attendance: [], funcional_workouts: [], funcional_workout_exercises: [], funcional_assessments: [], funcional_announcements: [], pricing_rules: [], funcional_site_settings: []
  };
  const calls = [];
  const client = {
    auth: {},
    from(table) { return { select(columns) { calls.push(['select', table, columns]); return { async range(from, to) { calls.push(['range', table, from, to]); return { data: tables[table] || [], error: null }; } }; } }; },
    async rpc(name) { calls.push(['rpc', name]); return { data: true, error: null }; }
  };
  const repo = supabaseRepository.createSupabaseReadRepository(client);
  assert.equal(await repo.isAdmin(), true);
  const gym = await repo.loadUnit('spartan-gym');
  const funcional = await repo.loadUnit('funcional-spartan');
  assert.equal(gym.members[0].fullName, 'Pessoa Gym');
  assert.equal(gym.members[0].contractValidUntil, '2026-12-31');
  assert.equal(funcional.members[0].fullName, 'Pessoa Funcional');
  assert.ok(calls.every(([method]) => method === 'select' || method === 'range' || method === 'rpc'));
  assert.ok(calls.some(([, table, columns]) => table === 'gym_members' && !columns.includes('cpf_hash')));
});

test('browser Supabase client rejects a secret key', () => {
  assert.throws(() => supabaseClientFactory.createClient({ supabaseUrl: 'https://example.supabase.co', publishableKey: 'sb_secret_do_not_use' }, { createClient() { throw new Error('must not be called'); } }), /não pode ser usada no navegador/i);
});

test('the original 225-exercise library and local storage key remain available', () => {
  const root = path.resolve(__dirname, '..');
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'data/exercises-library.js'), 'utf8'), context);
  assert.equal(context.window.SPARTAN_EXERCISES_SEED.length, 225);
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  assert.match(app, /spartanGymLocal_v2/);
  assert.match(app, /spartanGymLocalUsers_v1/);
});




