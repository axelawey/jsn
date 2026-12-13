document.querySelectorAll('.case-stage .gallery').forEach(gallery => {
  const photos = Array.from(gallery.querySelectorAll('img'));
  let current = 0;
  let start = null;

  function advance(direction) {
    current = (current + direction + photos.length) % photos.length;
    photos.forEach((photo, i) => {
      photo.classList.toggle('active', i === current);
      photo.classList.toggle('inactive', i !== current);
    });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      photos[current].animate([
        { transform: `translateX(${direction * 12}%)`, opacity: 0.5 },
        { transform: 'translateX(0)', opacity: 1 }
      ], { duration: 220, easing: 'ease-out' });
    }
  }

  gallery.addEventListener('dragstart', event => event.preventDefault());
  gallery.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    start = event;
    gallery.setPointerCapture(event.pointerId);
  });
  gallery.addEventListener('lostpointercapture', () => { start = null; });
  gallery.addEventListener('pointerup', event => {
    if (start?.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
      advance(dx < 0 ? 1 : -1);
    }
  });

  gallery.addEventListener('keydown', event => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    advance(event.key === 'ArrowRight' ? 1 : -1);
  });


  let distance = 0;
  let switched = false;
  let reset;
  gallery.addEventListener('wheel', event => {
    if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    event.preventDefault();
    clearTimeout(reset);
    reset = setTimeout(() => { switched = false; distance = 0; }, 180);
    if (switched) return;
    distance += event.deltaX;
    if (Math.abs(distance) >= 35) {
      advance(Math.sign(distance));
      switched = true;
    }
  }, { passive: false });
});
