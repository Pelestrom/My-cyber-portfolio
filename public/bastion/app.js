(() => {
  const button = document.querySelector('.motion-button');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let stored = null;
  try { stored = localStorage.getItem('bastion-reduce-motion'); } catch (_) {}
  let paused = stored === 'true' || (stored === null && preference.matches);
  const apply = () => {
    document.body.classList.toggle('motion-off', paused);
    button.setAttribute('aria-pressed', String(paused));
    button.textContent = paused ? 'Animations désactivées' : 'Réduire les animations';
  };
  button.addEventListener('click', () => {
    paused = !paused;
    try { localStorage.setItem('bastion-reduce-motion', String(paused)); } catch (_) {}
    apply();
  });
  preference.addEventListener('change', event => {
    if (stored === null) { paused = event.matches; apply(); }
  });
  apply();
})();
