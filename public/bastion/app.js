(() => {
  const button = document.querySelector('.motion-button');
  if (!button) return;
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  // The redesigned globe starts animated, except when reduced motion is preferred.
  // Old preview-session pause settings do not silently hide the new animation.
  const key = 'bastion-motion-v3';
  let stored = null;
  try { stored = localStorage.getItem(key); } catch (_) {}
  let paused = stored === 'paused' || (stored === null && preference.matches);
  const apply = () => {
    document.body.classList.toggle('motion-off', paused);
    button.setAttribute('aria-pressed', String(paused));
    button.textContent = paused ? 'Activer les animations' : 'Mettre les animations en pause';
    document.dispatchEvent(new CustomEvent('bastion-motionchange', { detail: { paused } }));
  };
  button.addEventListener('click', () => {
    paused = !paused;
    stored = paused ? 'paused' : 'active';
    try { localStorage.setItem(key, stored); } catch (_) {}
    apply();
  });
  preference.addEventListener('change', event => {
    if (stored === null) { paused = event.matches; apply(); }
  });
  apply();
})();
