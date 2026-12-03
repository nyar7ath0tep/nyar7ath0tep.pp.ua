(() => {
  const slides = [...document.querySelectorAll('#quote-slides .quote-panel')];
  const controls = document.querySelector('#quote-controls');
  if (!controls || slides.length < 2) return;
  let current = 0;
  const show = (index) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== current; });
    document.querySelector('#quote-count').textContent =
      String(current + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
  };
  document.querySelector('#quote-prev').addEventListener('click', () => show(current - 1));
  document.querySelector('#quote-next').addEventListener('click', () => show(current + 1));
  controls.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      show(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  show(0);
  controls.hidden = false;
})();
