(() => {
  const slides = [
    {
      title: 'Explor Trend',
      line1: 'Modern color-blocking meets classic Italian craftsmanship.',
      line2: 'The St. James is now available in 3 versatile heights.',
      imgClass: '',
    },
    {
      title: 'The St. James Low',
      line1: 'Full-grain Nappa leather paired with muted crimson suede.',
      line2: 'Hand-finished Margom cupsole built for effortless daily wear.',
      imgClass: 'slide-1',
    },
    {
      title: 'Artisan Heritage',
      line1: 'Designed in small batches with waxed laces and calfskin lining.',
      line2: 'Discover the complete RACK & SOLE footwear & apparel archive.',
      imgClass: 'slide-2',
    },
  ];

  const headingEl = document.getElementById('hero-heading');
  const descEl = document.getElementById('hero-desc');
  const contentEl = document.querySelector('.hero-content');
  const heroImg = document.getElementById('hero-image');
  const dots = Array.from(document.querySelectorAll('.dot'));

  let activeIndex = 0;

  function renderSlide(index) {
    if (index === activeIndex || !headingEl || !descEl || !contentEl) return;
    activeIndex = index;

    contentEl.classList.add('is-fading');

    setTimeout(() => {
      const slide = slides[index];
      headingEl.textContent = slide.title;
      descEl.innerHTML = `${slide.line1}<br />${slide.line2}`;

      if (heroImg) {
        heroImg.className = `hero-img ${slide.imgClass}`.trim();
      }

      dots.forEach((dot, i) => {
        const isCurrent = i === index;
        dot.classList.toggle('is-active', isCurrent);
        dot.setAttribute('aria-selected', String(isCurrent));
      });

      contentEl.classList.remove('is-fading');
    }, 220);
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.getAttribute('data-slide'));
      if (!Number.isNaN(idx)) {
        renderSlide(idx);
      }
    });
  });

  // Keyboard left/right support for slides
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      renderSlide((activeIndex + 1) % slides.length);
    } else if (e.key === 'ArrowLeft') {
      renderSlide((activeIndex - 1 + slides.length) % slides.length);
    }
  });
})();
