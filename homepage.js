(() => {
  'use strict';
  const player = document.getElementById('boardrunner-film');
  if (!player) return;
  const chapters = [...document.querySelectorAll('[data-start]')];
  const current = document.getElementById('current-chapter');
  const status = document.getElementById('player-status');
  let activeIndex = -1;
  let pendingStart = null;

  function syncChapter() {
    let index = 0;
    for (let i = 0; i < chapters.length; i++) {
      if (player.currentTime >= Number(chapters[i].dataset.start)) index = i;
    }
    if (activeIndex === index) return;
    activeIndex = index;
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
    player.scrollIntoView({ block: 'center' });
    syncChapter();
  }

  document.querySelectorAll('[data-play-film]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      playFilm(player.ended ? 0 : undefined);
    });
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
