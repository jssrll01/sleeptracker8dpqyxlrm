export function enableProtection() {
  const stop = (e) => e.preventDefault();
  document.addEventListener('contextmenu', stop);
  document.addEventListener('keydown', (e) => {
    const k = (e.key || '').toLowerCase();
    const c = e.ctrlKey || e.metaKey;
    const dev = e.key === 'F12' || (c && e.shiftKey && ['i', 'j', 'c'].includes(k)) || (c && ['u', 's'].includes(k)) || (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].includes(k));
    if (dev) e.preventDefault();
  }, true);
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((t) => document.addEventListener(t, stop));
  document.addEventListener('touchmove', (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
}
