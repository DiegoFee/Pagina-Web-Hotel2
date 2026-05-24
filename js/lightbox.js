/* ============================================================
   Hotel Paraíso — Lightbox Accesible
   Visor de imágenes con navegación por teclado, 
   focus trap (WCAG 2.2), y ARIA
   Skills: accessibility, frontend-design
   ============================================================ */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  const lightbox    = document.getElementById('lightbox');
  const lightboxImg = lightbox.querySelector('.lightbox-content img');
  const btnClose    = lightbox.querySelector('.lightbox-close');
  const btnPrev     = lightbox.querySelector('.lightbox-prev');
  const btnNext     = lightbox.querySelector('.lightbox-next');
  const counter     = lightbox.querySelector('.lightbox-counter');
  const galleryItems = document.querySelectorAll('.gallery-item');

  let images       = [];
  let currentIndex = 0;
  let previousFocus = null;

  /* ---------- Recolectar imágenes ---------- */
  function gatherImages() {
    images = [];
    galleryItems.forEach(item => {
      const img = item.querySelector('img');
      if (img) {
        images.push({
          src: img.getAttribute('src'),
          alt: img.getAttribute('alt')
        });
      }
    });
  }

  /* ---------- Actualizar imagen ---------- */
  function updateImage() {
    const image = images[currentIndex];
    if (!image) return false;
    lightboxImg.src = image.src;
    lightboxImg.alt = image.alt || 'Imagen ampliada de la galería del Hotel Paraíso';
    counter.textContent = `${currentIndex + 1} / ${images.length}`;
    counter.setAttribute('aria-label', `Imagen ${currentIndex + 1} de ${images.length}`);
    return true;
  }

  /* ---------- Focus Trap (WCAG 2.2 / 2.4.11) ---------- */
  function trapFocus(e) {
    const focusable = lightbox.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last  = focusable[focusable.length - 1];

    if (e.key === 'Tab') {
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    if (e.key === 'Escape') {
      closeLightbox();
    }

    if (e.key === 'ArrowLeft') {
      prevImage();
      e.preventDefault();
    }

    if (e.key === 'ArrowRight') {
      nextImage();
      e.preventDefault();
    }
  }

  /* ---------- Abrir lightbox ---------- */
  function openLightbox(index) {
    if (!images.length) return;
    previousFocus = document.activeElement;
    currentIndex = index;
    updateImage();
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
    lightbox.setAttribute('aria-hidden', 'false');

    // Enfocar el botón cerrar al abrir
    requestAnimationFrame(() => btnClose.focus());

    // Focus trap
    document.addEventListener('keydown', trapFocus);
  }

  /* ---------- Cerrar lightbox ---------- */
  function closeLightbox() {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', trapFocus);

    // Restaurar foco al elemento que abrió el lightbox
    if (previousFocus) {
      previousFocus.focus();
    }
  }

  function prevImage() {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    if (!updateImage()) return;
    btnPrev.focus();
  }

  function nextImage() {
    currentIndex = (currentIndex + 1) % images.length;
    if (!updateImage()) return;
    btnNext.focus();
  }

  /* ==========================================================
     EVENTOS
     ========================================================== */

  // Click / Enter / Space en elementos de la galería
  galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => {
      gatherImages();
      openLightbox(index);
    });

    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        gatherImages();
        openLightbox(index);
      }
    });
  });

  // Botones
  btnPrev.addEventListener('click', prevImage);
  btnNext.addEventListener('click', nextImage);
  btnClose.addEventListener('click', closeLightbox);

  // Cerrar haciendo clic fuera de la imagen
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

});
