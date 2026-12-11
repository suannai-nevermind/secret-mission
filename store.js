// 数据层：Firebase Realtime Database，或本地演示模式（localStorage）。
// 两者接口一致：get / set / update / remove / subscribe / now
// 以后想换成 PocketBase，只需要在这里再写一个实现。
// 用 * as 导入：即使 firebase-config.js 漏写了 export，页面也不会整个卡死
import * as cfgModule from './firebase-config.js';
const firebaseConfig = cfgModule.firebaseConfig || cfgModule.default;

const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';

export async function createStore() {
  const cfg = firebaseConfig || {};
  if (cfg.apiKey && cfg.databaseURL) {
    try {
      return await firebaseStore(cfg);
    } catch (err) {
      console.error('Firebase 初始化失败，改用本地演示模式', err);
    }
  }
  return localStore();
}

async function firebaseStore(cfg) {
  const appMod = await import(FB + 'firebase-app.js');
  const db = await import(FB + 'firebase-database.js');
  const fbApp = appMod.initializeApp(cfg);
  const database = db.getDatabase(fbApp);
  let offset = 0;
  db.onValue(db.ref(database, '.info/serverTimeOffset'), s => { offset = s.val() || 0; });
  const r = p => db.ref(database, p);
  return {
    mode: 'firebase',
    now: () => Date.now() + offset,
    async get(p) { return (await db.get(r(p))).val(); },
    set: (p, v) => db.set(r(p), v),
    update: (p, obj) => db.update(r(p), obj),
    remove: p => db.remove(r(p)),
    subscribe: (p, cb) => db.onValue(r(p), s => cb(s.val())),
  };
}

function localStore() {
  const KEY = 'secret-mission-local-db';
  const listeners = new Set();
  const clone = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const write = d => { localStorage.setItem(KEY, JSON.stringify(d)); queueMicrotask(() => listeners.forEach(l => l())); };
  const parts = p => String(p).split('/').filter(Boolean);
  const getAt = (d, ps) => ps.reduce((o, k) => (o == null ? undefined : o[k]), d);
  const setAt = (d, ps, v) => {
    if (!ps.length) return v == null ? {} : clone(v);
    let o = d;
    for (let i = 0; i < ps.length - 1; i++) {
      if (typeof o[ps[i]] !== 'object' || o[ps[i]] === null) o[ps[i]] = {};
      o = o[ps[i]];
    }
    const last = ps[ps.length - 1];
    if (v === null || v === undefined) delete o[last];
    else o[last] = clone(v);
    return d;
  };
  window.addEventListener('storage', e => { if (e.key === KEY) listeners.forEach(l => l()); });
  return {
    mode: 'local',
    now: () => Date.now(),
    async get(p) { const v = getAt(read(), parts(p)); return v === undefined ? null : clone(v); },
    async set(p, v) { write(setAt(read(), parts(p), v)); },
    async update(p, obj) {
      let d = read();
      for (const [k, v] of Object.entries(obj)) d = setAt(d, [...parts(p), ...parts(k)], v);
      write(d);
    },
    async remove(p) { write(setAt(read(), parts(p), null)); },
    subscribe(p, cb) {
      const fn = () => { const v = getAt(read(), parts(p)); cb(v === undefined ? null : clone(v)); };
      listeners.add(fn);
      queueMicrotask(fn);
      return () => listeners.delete(fn);
    },
  };
}
