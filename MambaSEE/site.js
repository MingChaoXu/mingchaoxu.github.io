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
