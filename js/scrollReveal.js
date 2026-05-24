/* ============================================================
   Hotel Paraíso — Scroll Reveal con soporte accesible
   Animaciones de aparición al hacer scroll
   Respeta prefers-reduced-motion (WCAG 2.3.3)
   Skills: frontend-design, accessibility
   ============================================================ */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Salir si el usuario prefiere motion reducido ---------- */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    // Mostrar todos los elementos revelables inmediatamente
    document.querySelectorAll('.reveal').forEach(el => {
      el.classList.add('visible');
    });
    return;
  }

  /* ---------- Configuración ---------- */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -60px 0px'
  });

  /* ---------- Observar elementos ---------- */
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

});
