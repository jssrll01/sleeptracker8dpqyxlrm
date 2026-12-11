import { useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';
import { useExtras } from '../context/ExtrasContext';
import { useToast } from '../context/ToastContext';
import { nextAt } from '../utils/stats';
import { dkey } from '../utils/time';

function notify(body) {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const opts = { body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png' };
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then((r) => r.showNotification('Sleep Tracker', opts)).catch(() => {});
    } else {
      new Notification('Sleep Tracker', opts);
    }
  } catch (e) { /* ignore */ }
}

export function useReminder() {
  const { s } = useSettings();
  const { x, set } = useExtras();
  const { push } = useToast();
  useEffect(() => {
    if (!s.remind) return undefined;
    const check = () => {
      const now = Date.now(), t = nextAt(s.bedMin, now), left = (t - now) / 60000, day = dkey(t);
      if (left >= 0 && left <= s.remindLead && x.remindDay !== day) {
        set({ remindDay: day });
        const msg = 'Bedtime in ' + Math.max(1, Math.round(left)) + ' minutes. Time to start winding down.';
        push({ text: msg, tone: 'info' });
        notify(msg);
      }
    };
    check();
    const id = setInterval(check, 60000);
    return () => clearInterval(id);
  }, [s.remind, s.remindLead, s.bedMin, x.remindDay, set, push]);
}
