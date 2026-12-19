const comparison = document.querySelector('[data-comparison]');

if (comparison) {
  const viewport = comparison.querySelector('.comparison-viewport');
  const original = comparison.querySelector('.comparison-input');
  const restored = comparison.querySelector('.comparison-restored');
  const range = comparison.querySelector('.comparison-range');
  const picker = comparison.querySelector('.scene-picker');
  const options = comparison.querySelector('.scene-options');
  const position = comparison.querySelector('#scene-position');
  const status = comparison.querySelector('#scene-status');
  const hint = comparison.querySelector('#reveal-hint');
  const buttons = [...options.querySelectorAll('button')];
  const lens = comparison.querySelector('.detail-toggle');
  const probe = comparison.querySelector('.detail-target');
  const details = comparison.querySelector('#scene-details');
  const [originalCrop, restoredCrop] = details.querySelectorAll('img');
  let request = 0;
  let pointX = 0.5;
  let pointY = 0.5;

  function reveal() {
    const percent = range.valueAsNumber;
    viewport.style.setProperty('--reveal', `${percent}%`);
    viewport.dataset.empty = percent === 0 ? 'restored' : percent === 100 ? 'input' : '';
    range.setAttribute('aria-valuetext', `${percent}% restoration visible`);
  }

  function moveRack(selected) {
    const index = buttons.indexOf(selected);
    const half = Math.floor(buttons.length / 2);
    buttons.forEach((button, i) => {
      const offset = (i - index + half + buttons.length) % buttons.length - half;
      button.style.setProperty('--offset', offset);
      button.style.setProperty('--distance', Math.abs(offset));
      button.setAttribute('aria-pressed', String(i === index));
      button.tabIndex = i === index ? 0 : -1;
    });
    position.textContent = `${String(index + 1).padStart(2, '0')} / ${String(buttons.length).padStart(2, '0')}`;
  }

  function syncDetails() {
    if (details.hidden) return;
    originalCrop.src = original.src;
    restoredCrop.src = restored.src;
  }

  function moveProbe(x, y) {
    const clamp = (value) => Math.max(1 / 6, Math.min(5 / 6, value));
    pointX = clamp(x);
    pointY = clamp(y);
    comparison.style.setProperty('--probe-x', `${pointX * 100}%`);
    comparison.style.setProperty('--probe-y', `${pointY * 100}%`);
  }

  function toggleLens(open) {
    lens.setAttribute('aria-expanded', String(open));
    lens.textContent = open ? 'Close Detail Lens' : '3\u00d7 Detail Lens';
    viewport.toggleAttribute('data-inspecting', open);
    range.hidden = open;
    probe.hidden = details.hidden = !open;
    hint.textContent = open
      ? 'Tap the image or use arrow keys to move both 3\u00d7 crops.'
      : 'Drag the scan line or use arrow keys to compare.';
    if (open) syncDetails();
    (open ? probe : lens).focus({ preventScroll: true });
  }

  range.addEventListener('input', reveal);
  reveal();
  moveRack(buttons[0]);
  range.hidden = picker.hidden = lens.hidden = hint.hidden = false;

  function showThumbnails() {
    requestAnimationFrame(() => { options.dataset.thumbnails = ''; });
  }

  Promise.all([original.decode(), restored.decode()]).then(showThumbnails, () => {
    if (request === 0) status.textContent = 'The first scene could not load. Choose another test scene.';
    showThumbnails();
  });

  lens.addEventListener('click', () => toggleLens(details.hidden));
  probe.addEventListener('click', (event) => {
    if (event.detail === 0) return;
    const rect = viewport.getBoundingClientRect();
    moveProbe((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
  });
  probe.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      toggleLens(false);
      return;
    }
    const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (!Object.hasOwn(directions, event.key)) return;
    event.preventDefault();
    const [x, y] = directions[event.key];
    moveProbe(pointX + x * 0.04, pointY + y * 0.04);
  });

  options.addEventListener('keydown', (event) => {
    const index = buttons.indexOf(event.target);
    if (index === -1) return;
    const destinations = {
      ArrowLeft: (index + buttons.length - 1) % buttons.length,
      ArrowRight: (index + 1) % buttons.length,
      Home: 0,
      End: buttons.length - 1,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const next = buttons[destinations[event.key]];
    next.focus();
    next.click();
  });

  options.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-input]');
    if (!button) return;
    const current = ++request;
    const scene = button.dataset;
    const alreadySelected = button.getAttribute('aria-pressed') === 'true';
    buttons.forEach((option) => option.toggleAttribute('data-pending', !alreadySelected && option === button));
    if (alreadySelected) {
      status.textContent = scene.caption;
      return;
    }

    status.textContent = 'Loading the test scene\u2026';
    try {
      await Promise.all([scene.input, scene.restored].map((url) => {
        const image = new Image();
        image.src = url;
        return image.decode();
      }));
    } catch {
      if (current === request) {
        button.removeAttribute('data-pending');
        status.textContent = 'Could not load this test scene. Try again.';
      }
      return;
    }

    if (current !== request) return;
    original.src = scene.input;
    restored.src = scene.restored;
    original.alt = `Original RGB frame of ${scene.subject}`;
    restored.alt = `MambaSEE restoration of ${scene.subject}`;
    moveRack(button);
    syncDetails();
    button.removeAttribute('data-pending');
    status.textContent = scene.caption;
  });
}

const methodStory = document.querySelector('[data-method-story]');

if (methodStory) {
  const controls = methodStory.querySelector('.method-controls');
  controls.hidden = false;
  controls.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-stage]');
    if (!button) return;
    const active = button.getAttribute('aria-pressed') !== 'true';
    methodStory.dataset.focus = active ? button.dataset.stage : '';
    controls.querySelectorAll('button').forEach((option) => {
      option.setAttribute('aria-pressed', String(active && option === button));
    });
  });
}

const video = document.querySelector('#supplementary-player');
const chapters = document.querySelector('#video-chapters');
const videoStatus = document.querySelector('#video-status');

if (video?.dataset.poster) {
  const loadPoster = () => { video.poster = video.dataset.poster; };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      loadPoster();
      observer.disconnect();
    }, { rootMargin: '320px' });
    observer.observe(video);
  } else {
    loadPoster();
  }
}

if (video && chapters && videoStatus) {
  let chapterRequest = 0;
  chapters.hidden = false;
  chapters.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-seek]');
    if (!button) return;
    const current = ++chapterRequest;
    videoStatus.textContent = '';
    try {
      video.currentTime = Number(button.dataset.seek);
      await video.play();
      if (current === chapterRequest) videoStatus.textContent = `Playing from ${button.firstElementChild.textContent}.`;
    } catch {
      if (current === chapterRequest) videoStatus.textContent = 'Could not play this chapter. Use the video controls or open the MP4.';
    }
  });
}

const copyButton = document.querySelector('#copy-citation');
const bibtex = document.querySelector('#bibtex');
const copyStatus = document.querySelector('#copy-status');

if (copyButton && bibtex && copyStatus && navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    copyStatus.textContent = '';
    try {
      await navigator.clipboard.writeText(bibtex.textContent.trim());
      copyStatus.textContent = 'BibTeX copied.';
    } catch {
      copyStatus.textContent = 'Could not copy BibTeX. Select the citation text to copy it manually.';
    }
  });
}
