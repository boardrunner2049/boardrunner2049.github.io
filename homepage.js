(() => {
  'use strict';
  const player = document.getElementById('boardrunner-film');
  if (!player) return;
  const chapters = [...document.querySelectorAll('[data-start]')];
  const current = document.getElementById('current-chapter');
  const status = document.getElementById('player-status');
  const theater = document.getElementById('theater');
  const film = document.querySelector('.film-section .wrap');
  const frame = player.parentElement;
  const chapterList = document.querySelector('.film-chapters');
  const caption = document.querySelector('.film-caption');
  let activeIndex = -1;
  let pendingStart = null;

  function syncMedia() {
    const suffix = document.documentElement.dataset.theme === 'light' ? '-light' : '';
    const url = './assets/boardrunner-film' + suffix + '.mp4';
    const source = player.querySelector('source');
    if (source.getAttribute('src') === url) return;

    const resume = !player.paused;
    const rate = player.playbackRate;
    const position = pendingStart ?? player.currentTime;
    pendingStart = position > 0 ? position : null;
    player.poster = './assets/boardrunner-poster' + suffix + '.jpg';
    source.src = url;
    caption.querySelector('a').href = url;
    player.querySelector('a').href = url;
    player.preload = pendingStart === null ? 'none' : 'metadata';
    player.load();
    player.playbackRate = rate;
    if (resume) player.play().catch(() => {
      status.textContent = 'Press Play to resume the film.';
    });
  }
  syncMedia();
  new MutationObserver(syncMedia).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme']
  });

  function syncChapter() {
    let index = 0;
    for (let i = 0; i < chapters.length; i++) {
      if (player.currentTime >= Number(chapters[i].dataset.start)) index = i;
    }
    if (activeIndex === index) return;
    activeIndex = index;
    if (theater.open) chapters[index].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    chapters.forEach((button, i) => {
      if (i === index) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    if (current && chapters[index]) {
      current.textContent = `${String(index + 1).padStart(2, '0')} / ${chapters[index].dataset.chapter}`;
    }
  }

  function playFilm(start) {
    status.textContent = '';
    if (Number.isFinite(start)) {
      if (player.readyState >= 1) player.currentTime = start;
      else pendingStart = start;
    }
    const playback = player.play();
    if (playback && typeof playback.catch === 'function') {
      playback.catch(() => {
        status.textContent = 'Press Play in the video controls to watch this section.';
      });
    }
    player.focus({ preventScroll: true });
    if (!theater.open) player.scrollIntoView({ block: 'center' });
    syncChapter();
  }

  document.querySelectorAll('[data-play-film]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      film.style.minHeight = film.offsetHeight + 'px';
      theater.append(frame, chapterList, status);
      theater.showModal();
      playFilm(player.ended ? 0 : undefined);
    });
  });
  theater.addEventListener('close', () => {
    player.pause();
    caption.before(frame);
    film.querySelector('noscript').before(chapterList, status);
    film.style.minHeight = '';
  });
  chapters.forEach((button) => {
    button.addEventListener('click', () => {
      playFilm(Number(button.dataset.start));
    });
  });
  player.addEventListener('loadedmetadata', () => {
    if (pendingStart !== null) {
      player.currentTime = pendingStart;
      pendingStart = null;
    }
    syncChapter();
  });
  player.addEventListener('timeupdate', syncChapter);
  player.addEventListener('seeked', syncChapter);
  player.addEventListener('error', () => {
    status.textContent = 'The film could not load. Use the Download film link to open the MP4 directly.';
  });
  syncChapter();
})();

(() => {
  const cards = [...document.querySelectorAll('.capability')];
  const diagrams = [
    'M2 23H14V8H28V23H42V8H56V23H70',
    'M2 8H23L39 24H70M2 24H23L39 8H70',
    'M13 10L36 1L59 10L36 19ZM13 16L36 25L59 16M13 22L36 31L59 22',
    'M2 16H70M12 6V26M24 10V22M36 2V30M48 10V22M60 6V26',
    'M2 16H14L19 10L25 23L32 3L40 29L48 12L54 16H70',
    'M2 28L20 18L33 23L60 4M45 4H60V19'
  ];
  const details = [
    'Start with the bundled FreeRTOS firmware. Change a function argument and check the value it receives without connecting a board.',
    'Connect a modeled device to firmware through virtual I/O. Inspect how bus transactions become device responses.',
    'Select components and model fidelity, then change one physical parameter to compare the resulting configurations.',
    'Run multiple simulations on a shared clock. Control when each participant advances and exchanges data.',
    'Choose a requirement and vary physical conditions. Replay a failing case to examine the sequence of events.',
    'Compare firmware builds under the same workload and check that the optimized run still produces the expected result.'
  ];
  cards.forEach((card, i) => {
    card.querySelector('.capability-top').insertAdjacentHTML('beforeend', `
      <svg class="wave" viewBox="0 0 72 32" aria-hidden="true"><path d="${diagrams[i]}" pathLength="1"/></svg>`);
    const more = document.createElement('details');
    more.innerHTML = `<summary>Example experiment</summary><p>${details[i]}</p>`;
    card.querySelector('a').before(more);
    card.style.setProperty('--delay', (i % 3) * 70 + 'ms');
  });

  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const hero = document.querySelector('.hero');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('entered');
        observer.unobserve(entry.target);
      }
    }
  });
  document.querySelectorAll('.section-heading,.workflow-heading,.workflow,.resource,.capability,.closing h2')
    .forEach(node => observer.observe(node));

  for (const element of [hero, ...cards, ...document.querySelectorAll('.hero-actions a')]) {
    element.addEventListener('pointermove', e => {
      if (!motion.matches || e.pointerType !== 'mouse') return;
      const bounds = element.getBoundingClientRect();
      const x = (e.clientX - bounds.left) / bounds.width;
      const y = (e.clientY - bounds.top) / bounds.height;
      element.style.setProperty('--x', x - .5);
      element.style.setProperty('--y', y - .5);
    });
    element.addEventListener('pointerleave', () => {
      element.style.removeProperty('--x');
      element.style.removeProperty('--y');
    });
  }

  // Request public activity only when the resources are near the viewport.
  const source = document.querySelector('.resource[href="https://github.com/boardrunner2049"]');
  const activity = new IntersectionObserver(async entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    activity.disconnect();
    const stats = document.createElement('span');
    stats.className = 'stats loading';
    source.append(stats);
    try {
      const response = await fetch('https://api.github.com/repos/boardrunner2049/FastDyn', {
        signal: AbortSignal.timeout(6000), referrerPolicy: 'no-referrer'
      });
      if (!response.ok) throw new Error();
      const repo = await response.json();
      const date = new Date(repo.pushed_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
      stats.classList.remove('loading');
      const paint = n => stats.textContent = `FastDyn · ★ ${n} · Updated ${date}`;
      const start = performance.now();
      function count(now) {
        const t = motion.matches ? Math.min(1, (now - start) / 650) : 1;
        paint(Math.round(repo.stargazers_count * t));
        if (t < 1) requestAnimationFrame(count);
      }
      requestAnimationFrame(count);
    } catch { stats.remove(); }
  }, { rootMargin: '200px' });
  activity.observe(source);
})();
