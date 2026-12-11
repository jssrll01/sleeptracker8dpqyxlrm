const NS = 'sleeptracker';
const CUR = 1;
const k = (name, v = CUR) => NS + ':v' + v + ':' + name;
const migrations = {
  1: (name, val) => val
};

export const storage = {
  get(name, fallback) {
    try {
      const raw = localStorage.getItem(k(name));
      if (raw !== null) return JSON.parse(raw);
      for (let v = CUR - 1; v >= 0; v--) {
        const old = localStorage.getItem(k(name, v));
        if (old !== null) {
          let val = JSON.parse(old);
          for (let t = v + 1; t <= CUR; t++) if (migrations[t]) val = migrations[t](name, val);
          storage.set(name, val);
          return val;
        }
      }
      return fallback;
    } catch (e) {
      return fallback;
    }
  },
  set(name, val) {
    try { localStorage.setItem(k(name), JSON.stringify(val)); return true; } catch (e) { return false; }
  },
  remove(name) {
    try { localStorage.removeItem(k(name)); return true; } catch (e) { return false; }
  },
  usage() {
    try {
      let b = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.indexOf(NS + ':') === 0) b += (key.length + (localStorage.getItem(key) || '').length) * 2;
      }
      return b;
    } catch (e) { return 0; }
  },
  clearAll() {
    try {
      const ks = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.indexOf(NS + ':') === 0) ks.push(key);
      }
      ks.forEach((x) => localStorage.removeItem(x));
      return true;
    } catch (e) { return false; }
  }
};
