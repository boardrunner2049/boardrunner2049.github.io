// Apply the saved preference before the browser paints or selects hero media.
(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const color = document.querySelector('meta[name="theme-color"]');

  function apply(mode) {
    if (mode !== 'dark' && mode !== 'light') mode = 'system';
    const theme = mode === 'system' ? (system.matches ? 'dark' : 'light') : mode;
    root.dataset.appearance = mode;
    if (root.dataset.theme !== theme) root.dataset.theme = theme;
    color.content = theme === 'light' ? '#f8fbfd' : '#070b12';
    const picker = document.getElementById('theme');
    if (picker) picker.value = mode;
  }

  let saved;
  try { saved = localStorage.getItem('theme'); } catch {}
  apply(saved);
  system.addEventListener('change', () => apply(root.dataset.appearance));
  window.addEventListener('storage', event => {
    if (event.key === 'theme' || event.key === null) apply(event.newValue);
  });
  document.addEventListener('change', event => {
    if (event.target.id !== 'theme') return;
    const mode = event.target.value;
    apply(mode);
    try {
      if (mode === 'system') localStorage.removeItem('theme');
      else localStorage.setItem('theme', mode);
    } catch { /* The selection still applies to this page. */ }
  });
})();
