(() => {
  const box = document.querySelector('.posta__cteni');
  const list = box.querySelector('.posta__list');
  const slides = [...list.querySelectorAll('figure')];
  let index = 0;
  function show(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((s,i)=>s.setAttribute('aria-hidden',String(index!==i)));
    box.querySelector('.posta__sipky span').textContent = slides[index].getAttribute('aria-label');
  }
  box.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>show(index+Number(button.dataset.step))));
  box.addEventListener('keydown',e=>{
    if(e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if(e.key==='ArrowRight' || e.key==='ArrowLeft'){
      e.preventDefault();
      show(index+(e.key==='ArrowRight'?1:-1));
    }
  });
  let first;
  list.addEventListener('touchstart',e=>{ first=e.touches.length===1 ? e.touches[0] : null; },{passive:true});
  list.addEventListener('touchcancel',()=>{first=null});
  list.addEventListener('touchend',e=>{
    if(!first || e.touches.length) return;
    const dx=e.changedTouches[0].clientX-first.clientX;
    const dy=e.changedTouches[0].clientY-first.clientY;
    first=null;
    if(Math.abs(dx)>50 && Math.abs(dx)>1.5*Math.abs(dy) && !window.getSelection().toString()) show(index+(dx<0?1:-1));
  },{passive:true});
})();
