const comparison = document.querySelector('[data-comparison]');

if (comparison) {
  const viewport = comparison.querySelector('.comparison-viewport');
  const original = comparison.querySelector('.comparison-input');
  const restored = comparison.querySelector('.comparison-restored');
  const range = comparison.querySelector('.comparison-range');
  const options = comparison.querySelector('.scene-options');
  const status = comparison.querySelector('#scene-status');
  const hint = comparison.querySelector('#reveal-hint');
  const buttons = options.querySelectorAll('button');
  let request = 0;

  function reveal() {
    const percent = range.valueAsNumber;
    viewport.style.setProperty('--reveal', `${percent}%`);
    viewport.dataset.empty = percent === 0 ? 'restored' : percent === 100 ? 'input' : '';
    range.setAttribute('aria-valuetext', `${percent}% restoration visible`);
  }

  range.addEventListener('input', reveal);
  reveal();
  range.hidden = options.hidden = hint.hidden = false;

  options.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-input]');
    if (!button) return;
    const current = ++request;
    const scene = button.dataset;
    if (button.getAttribute('aria-pressed') === 'true') {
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
      if (current === request) status.textContent = 'Could not load this test scene. Try again.';
      return;
    }

    if (current !== request) return;
    original.src = scene.input;
    restored.src = scene.restored;
    original.alt = `Original RGB frame of ${scene.subject}`;
    restored.alt = `MambaSEE restoration of ${scene.subject}`;
    buttons.forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
    status.textContent = scene.caption;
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
