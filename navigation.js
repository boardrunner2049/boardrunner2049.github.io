// Shared homepage and Field notes controls.
(() => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const home = !!document.querySelector('.hero');
  const sections = [
    ['Home', '#top'], ['Film', '#film'], ['Platform', '#system'],
    ['Workflows', '#workflows'], ['Resources', '#start'], ['Closing', '#closing']
  ];
  const destinations = [
    ...sections.map(([title, hash]) => [title, home ? hash : '/' + hash]),
    ['FastDyn Book', '/fastdyn/'], ['Field notes', '/blog/'],
    ['What virtual I/O has to carry', '/blog/virtual-io-at-the-boundary/'],
    ['GitHub', 'https://github.com/boardrunner2049'],
    ['Join the discussion', 'https://discord.gg/7ehaCVEpyX']
  ];
  header.querySelector('.header-inner').insertAdjacentHTML('beforeend', `
    <div class="tools">
      <button id="search" aria-label="Search site" aria-keyshortcuts="Control+k Meta+k">
        <svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <kbd>${/Mac/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd>
      </button>
      <button id="theme"><svg viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/>
      </svg></button>
    </div>`);
  document.body.insertAdjacentHTML('beforeend', `
    <div class="reading" aria-hidden="true"></div>
    <dialog id="palette" aria-label="Search BoardRunner">
      <form method="dialog"><input type="search" autofocus placeholder="Search sections and handbook…" aria-label="Search sections and handbook">
      <button aria-label="Close search">×</button></form>
      <div class="results"></div>
    </dialog>`);
  const theme = document.querySelector('#theme');
  function syncTheme() {
    const light = root.dataset.theme === 'light';
    theme.title = light ? 'Switch to dark mode' : 'Switch to light mode';
    theme.setAttribute('aria-label', theme.title);
    document.querySelector('meta[name="theme-color"]').content = light ? '#f8fbfd' : '#070b12';
  }
  syncTheme();
  theme.onclick = () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    syncTheme();
  };

  const palette = document.querySelector('#palette');
  const input = palette.querySelector('input');
  const results = palette.querySelector('.results');
  let chapters;
  function render() {
    const words = input.value.toLowerCase().trim().split(/\s+/);
    results.replaceChildren();
    for (const [title, url] of destinations.concat(chapters || [])) {
      if (!words.every(word => (title + ' ' + url).toLowerCase().includes(word))) continue;
      const a = document.createElement('a');
      a.href = url;
      a.textContent = title;
      const hint = document.createElement('small');
      hint.textContent = url.startsWith('/fastdyn/') ? 'Handbook' : '↗';
      a.append(hint);
      a.onclick = () => palette.close();
      results.append(a);
    }
    if (!results.childElementCount) results.textContent = 'No matches';
    results.scrollTop = 0;
  }
  async function openSearch() {
    input.value = '';
    render();
    palette.showModal();
    input.focus();
    if (!chapters) {
      try {
        const response = await fetch('/chapters.json');
        if (!response.ok) return;
        chapters = await response.json();
        if (document.activeElement === input) render();
      } catch { /* The core links remain usable offline. */ }
    }
  }
  document.querySelector('#search').onclick = openSearch;
  input.oninput = render;
  input.onkeydown = event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      results.querySelector('a')?.click();
    }
  };
  palette.onkeydown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      palette.close();
      return;
    }
    if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const items = [input, ...results.children];
    const offset = event.key === 'ArrowDown' ? 1 : -1;
    items[(items.indexOf(document.activeElement) + items.length + offset) % items.length].focus();
  };
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (palette.open) palette.close();
      else if (!document.querySelector('dialog[open]')) openSearch();
    }
  });

  const stops = home ? sections : [...document.querySelectorAll('.article-content h2[id]')]
    .map(h => [h.textContent, '#' + h.id]);
  const targets = stops.map(([, hash]) => document.querySelector(hash));
  const rail = document.createElement('aside');
  rail.className = 'rail';
  rail.innerHTML = `<button aria-expanded="false" aria-controls="stops" aria-label="Page sections">☰</button>
    <nav id="stops" aria-label="On this page"></nav>
    <a class="up" href="${home ? '#top' : '#main'}" aria-label="Back to top" title="Back to top">↑</a>`;
  const menu = rail.querySelector('button');
  const list = rail.querySelector('nav');
  if (!stops.length) menu.remove();
  function toggle(open) {
    menu.setAttribute('aria-expanded', String(open));
    rail.classList.toggle('expanded', open);
  }
  menu.onclick = () => toggle(!rail.classList.contains('expanded'));
  document.addEventListener('click', e => { if (e.target !== menu) toggle(false); });
  rail.onkeydown = e => {
    if (e.key === 'Escape') { toggle(false); menu.focus(); }
  };
  rail.onfocusout = e => { if (!rail.contains(e.relatedTarget)) toggle(false); };
  stops.forEach(([label, hash], i) => {
    const link = document.createElement('a');
    link.href = hash;
    const span = document.createElement('span');
    span.textContent = label;
    link.append(span);
    list.append(link);
    const heading = home ? targets[i].querySelector('h2,h1') : targets[i];
    const copy = document.createElement('button');
    copy.className = 'copy';
    copy.title = 'Copy link to ' + label;
    copy.setAttribute('aria-label', copy.title);
    copy.textContent = '#';
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(link.href);
        copy.textContent = '✓';
        setTimeout(() => copy.textContent = '#', 1500);
      } catch { window.prompt('Copy section URL', link.href); }
    };
    heading.append(copy);
  });
  const compact = matchMedia('(max-width: 1050px), (max-height: 550px)');
  function placeRail() {
    toggle(false);
    (compact.matches ? header.querySelector('.tools') : document.body).append(rail);
  }
  compact.addEventListener('change', placeRail);
  placeRail();
  const platform = header.querySelector('a[href="#system"]');
  let last = 0, active = -1, frame;
  function update() {
    frame = null;
    const y = Math.max(0, scrollY);
    const range = root.scrollHeight - innerHeight;
    const progress = range > 0 ? Math.min(1, y / range) : 0;
    root.style.setProperty('--progress', progress);
    header.classList.toggle('frost', y > 12);
    if (home && y < innerHeight * 1.5) {
      targets[0].style.setProperty('--drift', Math.min(10, y * .02) + 'px');
    }
    if (Math.abs(y - last) > 8 || y < 12) {
      header.classList.toggle('away', !compact.matches && y > header.offsetHeight && y > last);
      last = y;
    }
    if (!targets.length) return;
    const positions = targets.map(node => node.getBoundingClientRect().top);
    const mark = Math.max(innerHeight * .35, header.offsetHeight + 32);
    let index = 0;
    while (index + 1 < positions.length && positions[index + 1] <= mark) index++;
    if (progress >= .999) index = positions.length - 1;
    const fraction = index === positions.length - 1 ? 0 :
      Math.max(0, (mark - positions[index]) / (positions[index + 1] - positions[index]));
    list.style.setProperty('--fill', (index + fraction) / Math.max(1, positions.length - 1));
    if (index === active) return;
    active = index;
    list.querySelector('[aria-current]')?.removeAttribute('aria-current');
    list.children[index].setAttribute('aria-current', 'location');
    menu.setAttribute('aria-label', 'Page sections, currently ' + stops[index][0]);
    if (platform) {
      if (stops[index][1] === platform.hash) platform.setAttribute('aria-current', 'location');
      else platform.removeAttribute('aria-current');
    }
  }
  function schedule() { frame ??= requestAnimationFrame(update); }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  new ResizeObserver(schedule).observe(document.body);
  update();
})();
