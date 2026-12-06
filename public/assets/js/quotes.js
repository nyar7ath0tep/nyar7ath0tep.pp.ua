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

  const frame = document.querySelector('#quote-slides');
  let start;
  frame?.addEventListener('pointerdown', (e) => {
    if (e.isPrimary && e.pointerType === 'touch') start = {id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  frame?.addEventListener('pointerup', (e) => {
    if (e.pointerId !== start?.id) return;
    const dx=e.clientX-start.x, dy=e.clientY-start.y;
    start=undefined;
    if (Math.abs(dx)>54 && Math.abs(dx)>1.45*Math.abs(dy)) show(current + (dx<0 ? 1 : -1));
  });
  frame?.addEventListener('pointercancel', (e) => { if(e.pointerId===start?.id) start=undefined; });
  const locate = () => slides.findIndex(slide => slide.id && '#'+slide.id===location.hash);
  const initial=locate();
  show(initial<0?0:initial);
  if(initial>=0)slides[initial].scrollIntoView({block:'start'});
  window.addEventListener('hashchange',()=>{const i=locate();if(i>=0){show(i);slides[i].scrollIntoView({block:'start'});}});
  controls.hidden = false;
})();
