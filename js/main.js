/* ============================================================
   Hotel Paraíso — JavaScript Principal
   Navbar, menú hamburguesa, formulario (accesible), 
   live region, skip link, focus management
   Skills: accessibility (WCAG 2.2 AA), SEO
   ============================================================ */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Referencias al DOM ---------- */
  const header      = document.getElementById('header');
  const navToggle   = document.getElementById('navToggle');
  const navMenu     = document.getElementById('navMenu');
  const navLinks    = document.querySelectorAll('.nav-link');
  const form        = document.getElementById('contactForm');
  const announcer   = document.getElementById('a11y-announcer');

  /* ==========================================================
     Live Region: anunciar mensajes a lectores de pantalla
     ========================================================== */
  function announce(message) {
    if (!announcer) return;
    announcer.textContent = '';
    requestAnimationFrame(() => {
      announcer.textContent = message;
    });
  }

  /* ==========================================================
     NAVBAR: Transparente → Sólida al scrollear
     ========================================================== */
  function handleScroll() {
    const scrollY = window.scrollY;
    if (scrollY > 80) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    if (rafId === null) {
      rafId = requestAnimationFrame(() => {
        updateActiveLink();
        rafId = null;
      });
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });

  /* ==========================================================
     MENÚ HAMBURGUESA (accesible)
     ========================================================== */
  function toggleMenu() {
    const isOpen = navMenu.classList.contains('active');
    navToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
    navToggle.setAttribute('aria-expanded', !isOpen);
    navToggle.setAttribute('aria-label', isOpen ? 'Abrir menú de navegación' : 'Cerrar menú de navegación');
    document.body.style.overflow = isOpen ? '' : 'hidden';

    if (!isOpen) {
      // Enfocar el primer enlace del menú al abrir
      const firstLink = navMenu.querySelector('.nav-link');
      if (firstLink) firstLink.focus();
    }
  }

  function closeMenu() {
    navToggle.classList.remove('active');
    navMenu.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Abrir menú de navegación');
    document.body.style.overflow = '';
    navToggle.focus();
  }

  navToggle.addEventListener('click', toggleMenu);

  // Cerrar menú al hacer clic en un enlace
  navLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Cerrar menú al hacer clic fuera
  document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('active') &&
        !navMenu.contains(e.target) &&
        !navToggle.contains(e.target)) {
      closeMenu();
    }
  });

  // Cerrar menú con Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
      closeMenu();
    }
  });

  /* ==========================================================
     NAV LINK ACTIVO (Intersection Observer)
     ========================================================== */
  const sections = document.querySelectorAll('section[id]');
  let rafId = null;

  function updateActiveLink() {
    let current = '';

    sections.forEach(section => {
      const top = section.offsetTop - 150;
      const bottom = top + section.offsetHeight;
      if (window.scrollY >= top && window.scrollY < bottom) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      const isActive = link.getAttribute('href') === `#${current}`;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'section');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  /* ==========================================================
     FORMULARIO DE CONTACTO — Validación accesible (WCAG 3.3.1, 3.3.2, 3.3.3)
     ========================================================== */
  if (form) {
    const nameField    = document.getElementById('name');
    const emailField   = document.getElementById('email');
    const phoneField   = document.getElementById('phone');
    const messageField = document.getElementById('message');
    const errorSummary = document.getElementById('form-error-summary');

    const patterns = {
      name:    /^[\p{L}\s']{2,60}$/u,
      email:   /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      phone:   /^(?=.*\d)[\d\s\-\+\(\)]{7,20}$/,
      message: /^.{10,1000}$/s
    };

    const errorMessages = {
      name:    'El nombre debe tener entre 2 y 60 caracteres y solo contener letras.',
      email:   'Ingresa un correo electrónico válido, por ejemplo: nombre@correo.com',
      phone:   'Ingresa un teléfono válido con al menos 7 dígitos.',
      message: 'El mensaje debe tener entre 10 y 1000 caracteres.'
    };

    function validateField(field) {
      const fieldName = field.id;
      const value = field.value.trim();
      const formGroup = field.closest('.form-group');
      if (!formGroup) return true;
      const errorEl = document.getElementById(`${fieldName}-error`);

      if (fieldName === 'phone' && value === '') {
        formGroup.classList.remove('has-error');
        field.removeAttribute('aria-invalid');
        if (errorEl) errorEl.textContent = '';
        return true;
      }

      const pattern = patterns[fieldName];
      if (!pattern) return true;

      const isValid = pattern.test(value);

      if (isValid) {
        formGroup.classList.remove('has-error');
        field.removeAttribute('aria-invalid');
        if (errorEl) errorEl.textContent = '';
      } else {
        formGroup.classList.add('has-error');
        field.setAttribute('aria-invalid', 'true');
        if (errorEl) errorEl.textContent = errorMessages[fieldName];
      }

      return isValid;
    }

    const formFields = [nameField, emailField, phoneField, messageField];

    // Validar en blur
    formFields.forEach(field => {
      if (!field) return;
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') {
          validateField(field);
        }
      });
    });

    // Submit
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Ocultar resumen anterior
      errorSummary.classList.remove('show');
      errorSummary.textContent = '';

      let isValid = true;
      const errors = [];

      formFields.forEach(field => {
        if (!field) return;
        if (!validateField(field)) {
          isValid = false;
          const label = field.closest('.form-group')?.querySelector('label')?.textContent || field.id;
          errors.push(label);
        }
      });

      if (!isValid) {
        // Mostrar resumen de errores
        errorSummary.textContent = `Se encontraron ${errors.length} error(es). Corrige los campos señalados e inténtalo de nuevo.`;
        errorSummary.classList.add('show');
        announce(`Error en el formulario: ${errors.length} campos incorrectos.`);

        // Enfocar el resumen de errores (con tabindex="-1" para recibir foco)
        errorSummary.focus();
        return;
      }

      // Limpiar errores previos antes de reset
      function clearErrors() {
        formFields.forEach(f => {
          if (!f) return;
          const g = f.closest('.form-group');
          if (g) g.classList.remove('has-error');
          f.removeAttribute('aria-invalid');
          const e = document.getElementById(`${f.id}-error`);
          if (e) e.textContent = '';
        });
      }

      // Envío simulado exitoso
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Enviando...';
      submitBtn.disabled = true;

      announce('Enviando mensaje...');

      const successMsg = document.createElement('div');
      successMsg.className = 'form-success show';
      successMsg.setAttribute('role', 'alert');
      successMsg.textContent = '¡Mensaje enviado con éxito! Nos pondremos en contacto contigo pronto.';

      setTimeout(() => {
        clearErrors();
        form.reset();
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        form.prepend(successMsg);
        announce('Mensaje enviado con éxito.');

        setTimeout(() => {
          successMsg.classList.remove('show');
          successMsg.setAttribute('role', '');
          successMsg.remove();
        }, 5000);
      }, 1200);
    });
  }

  /* ==========================================================
     ACTUALIZAR AÑO EN FOOTER
     ========================================================== */
  const yearEl = document.querySelector('.footer-bottom p:first-child');
  if (yearEl) {
    yearEl.textContent = yearEl.textContent.replace(/\d{4}/, new Date().getFullYear().toString());
  }

});
