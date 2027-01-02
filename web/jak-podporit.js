/* Zkopírování textu k přeposlání. Nic se nikam neodesílá. */
(() => {
  'use strict';
  const box = document.getElementById('text-k-preposlani');
  const status = document.getElementById('kopirovat-stav');
  document.getElementById('kopirovat').addEventListener('click', async () => {
    const text = [...box.querySelectorAll('p')].map(p => p.textContent.trim()).join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Text je zkopírovaný.';
    } catch (_) {
      const range = document.createRange();
      range.selectNodeContents(box);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Text je označený, zkopírujte ho prosím ručně.';
    }
  });
})();
