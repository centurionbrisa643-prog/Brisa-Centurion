/**
 * ================================================================
 * PORTAFOLIO — BRISA GIOVANCA CENTURIÓN VILLAR
 * main.js
 *
 * Módulos:
 *  1. Dark / Light Mode  (con localStorage)
 *  2. Navbar scroll + Scroll Spy  (Intersection Observer)
 *  3. Animaciones al entrar en viewport  (Intersection Observer)
 *  4. Validación del formulario de contacto
 *  5. Toast de confirmación
 *  6. Back To Top
 *  7. Fecha y hora en el footer
 * ================================================================
 */

'use strict';

/* ----------------------------------------------------------------
   UTILIDADES
   ---------------------------------------------------------------- */

/**
 * Selector seguro: devuelve null si el elemento no existe.
 * @param {string} selector
 * @param {Element} [ctx=document]
 * @returns {Element|null}
 */
const $ = (selector, ctx = document) => ctx.querySelector(selector);

/**
 * Selector múltiple: devuelve NodeList vacío si no hay resultados.
 * @param {string} selector
 * @param {Element} [ctx=document]
 * @returns {NodeList}
 */
const $$ = (selector, ctx = document) => ctx.querySelectorAll(selector);

/* ----------------------------------------------------------------
   1. WELCOME POPUP
   ---------------------------------------------------------------- */
const WelcomeModalManager = (() => {

  const STORAGE_KEY = 'brisa-welcome-popup-shown';
  const backdrop = $('#welcomeBackdrop');
  const closeBtn = $('#welcomeCloseBtn');

  function close() {
    if (!backdrop) return;

    backdrop.classList.add('is-closing');
    document.body.classList.remove('modal-open');

    window.setTimeout(() => {
      backdrop.classList.remove('is-open', 'is-closing');
      backdrop.setAttribute('aria-hidden', 'true');
    }, 260);
  }

  function init() {
    if (!backdrop || !closeBtn) return;

    const alreadySeen = sessionStorage.getItem(STORAGE_KEY);
    if (alreadySeen === 'true') {
      backdrop.classList.remove('is-open');
      backdrop.setAttribute('aria-hidden', 'true');
      return;
    }

    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    closeBtn.addEventListener('click', () => {
      sessionStorage.setItem(STORAGE_KEY, 'true');
      close();
    });

    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) {
        sessionStorage.setItem(STORAGE_KEY, 'true');
        close();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && backdrop.classList.contains('is-open')) {
        sessionStorage.setItem(STORAGE_KEY, 'true');
        close();
      }
    });
  }

  return { init };
})();

/* ----------------------------------------------------------------
   2. DARK / LIGHT MODE
   ---------------------------------------------------------------- */
const ThemeManager = (() => {

  const STORAGE_KEY = 'brisa-portfolio-theme';
  const DARK  = 'dark';
  const LIGHT = 'light';

  // Íconos en ambos toggles (desktop y mobile)
  const iconDesktop = $('#themeIconDesktop');
  const iconMobile  = $('#themeIconMobile');
  const btnDesktop  = $('#themeToggleDesktop');
  const btnMobile   = $('#themeToggleMobile');

  /** Aplica el tema al <body> y actualiza los íconos */
  function applyTheme(theme) {
    document.body.setAttribute('data-theme', theme);

    const isDark = theme === DARK;
    const iconClass = isDark ? 'bi-moon-stars' : 'bi-sun';
    const pressed   = isDark ? 'false' : 'true';

    if (iconDesktop) iconDesktop.className = `bi ${iconClass}`;
    if (iconMobile)  iconMobile.className  = `bi ${iconClass}`;
    if (btnDesktop)  btnDesktop.setAttribute('aria-pressed', pressed);
    if (btnMobile)   btnMobile.setAttribute('aria-pressed', pressed);
  }

  /** Alterna el tema y persiste en localStorage */
  function toggle() {
    const current = document.body.getAttribute('data-theme') || DARK;
    const next    = current === DARK ? LIGHT : DARK;
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
  }

  function init() {
    // Leer preferencia guardada o preferencia del sistema
    const saved  = localStorage.getItem(STORAGE_KEY);
    const system = window.matchMedia('(prefers-color-scheme: light)').matches ? LIGHT : DARK;
    applyTheme(saved || system);

    if (btnDesktop) btnDesktop.addEventListener('click', toggle);
    if (btnMobile)  btnMobile.addEventListener('click', toggle);
  }

  return { init };
})();

/* ----------------------------------------------------------------
   2. NAVBAR — Scroll + Scroll Spy
   ---------------------------------------------------------------- */
const NavbarManager = (() => {

  const navbar   = $('#mainNavbar');
  const navLinks = $$('.navbar-nav .nav-link[href^="#"]');
  const sections = $$('section[id]');

  /** Agrega/quita clase "scrolled" según posición del scroll */
  function handleScroll() {
    if (!navbar) return;
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  /**
   * Scroll Spy: marca el link activo según la sección visible.
   * Usa Intersection Observer para eficiencia (sin scroll event).
   */
  function initScrollSpy() {
    if (!sections.length || !navLinks.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          // Desactiva todos los links
          navLinks.forEach((link) => link.classList.remove('active'));

          // Activa el link correspondiente a la sección visible
          const targetId = entry.target.id;
          const activeLink = $(`a[href="#${targetId}"]`, document);
          if (activeLink) {
            activeLink.classList.add('active');
            activeLink.setAttribute('aria-current', 'page');
          }
        });
      },
      {
        rootMargin: `-${60}px 0px -50% 0px`,
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  /** Scroll suave para los links internos (compatibilidad cross-browser) */
  function initSmoothScroll() {
    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const targetId = link.getAttribute('href');
        if (targetId === '#') return;

        const target = $(targetId);
        if (!target) return;

        e.preventDefault();

        // Cierra el menú mobile si está abierto
        const navCollapse = $('#navMenu');
        if (navCollapse && navCollapse.classList.contains('show')) {
          const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
          if (bsCollapse) bsCollapse.hide();
        }

        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function init() {
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    initScrollSpy();
    initSmoothScroll();
  }

  return { init };
})();

/* ----------------------------------------------------------------
   3. ANIMACIONES — Intersection Observer (fade-in al entrar)
   ---------------------------------------------------------------- */
const AnimationManager = (() => {

  function init() {
    const elements = $$('[data-animate]');
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target); // Solo una vez
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((el) => observer.observe(el));
  }

  return { init };
})();

/* ----------------------------------------------------------------
   4. TOAST — Notificación de éxito
   ---------------------------------------------------------------- */
const ToastManager = (() => {

  const toast     = $('#toastCustom');
  const closeBtn  = $('#toastClose');
  let hideTimeout = null;

  function show() {
    if (!toast) return;
    toast.classList.add('show');
    // Auto-ocultar en 4 segundos
    clearTimeout(hideTimeout);
    hideTimeout = setTimeout(hide, 4000);
  }

  function hide() {
    if (!toast) return;
    toast.classList.remove('show');
    clearTimeout(hideTimeout);
  }

  function init() {
    if (closeBtn) closeBtn.addEventListener('click', hide);
  }

  return { init, show };
})();

/* ----------------------------------------------------------------
   5. VALIDACIÓN DEL FORMULARIO DE CONTACTO
   ---------------------------------------------------------------- */
const FormManager = (() => {

  const form = $('#contactForm');

  /** Muestra error en un campo */
  function showError(inputEl, errorEl, message) {
    inputEl.classList.add('is-invalid');
    inputEl.classList.remove('is-valid');
    if (errorEl) {
      errorEl.innerHTML = `<i class="bi bi-exclamation-circle me-1"></i>${message}`;
    }
  }

  /** Marca un campo como válido */
  function showValid(inputEl, errorEl) {
    inputEl.classList.add('is-valid');
    inputEl.classList.remove('is-invalid');
    if (errorEl) errorEl.textContent = '';
  }

  /** Limpia el estado de un campo */
  function clearState(inputEl, errorEl) {
    inputEl.classList.remove('is-invalid', 'is-valid');
    if (errorEl) errorEl.textContent = '';
  }

  /**
   * Valida un campo individual.
   * @param {HTMLInputElement|HTMLTextAreaElement} input
   * @returns {boolean}
   */
  function validateField(input) {
    const id      = input.id;
    const value   = input.value.trim();
    const errorEl = $(`#${id.replace('contact', '').toLowerCase()}Error`) ||
                    $(`#${id}Error`);

    if (id === 'contactName') {
      if (!value) {
        showError(input, errorEl, 'El nombre es requerido.');
        return false;
      }
      if (value.length < 2) {
        showError(input, errorEl, 'El nombre debe tener al menos 2 caracteres.');
        return false;
      }
      showValid(input, errorEl);
      return true;
    }

    if (id === 'contactEmail') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!value) {
        showError(input, errorEl, 'El correo electrónico es requerido.');
        return false;
      }
      if (!emailRegex.test(value)) {
        showError(input, errorEl, 'Ingresá un correo electrónico válido.');
        return false;
      }
      showValid(input, errorEl);
      return true;
    }

    if (id === 'contactMessage') {
      if (!value) {
        showError(input, errorEl, 'El mensaje es requerido.');
        return false;
      }
      if (value.length < 10) {
        showError(input, errorEl, 'El mensaje debe tener al menos 10 caracteres.');
        return false;
      }
      showValid(input, errorEl);
      return true;
    }

    return true;
  }

  function init() {
    if (!form) return;

    const inputs = $$('input, textarea', form);

    // Validación en tiempo real al salir del campo (blur)
    inputs.forEach((input) => {
      input.addEventListener('blur', () => validateField(input));
      // Limpiar estado al empezar a escribir
      input.addEventListener('input', () => {
        if (input.classList.contains('is-invalid')) {
          clearState(input, null);
        }
      });
    });

    // Validación completa al enviar
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput    = $('#contactName');
      const emailInput   = $('#contactEmail');
      const messageInput = $('#contactMessage');

      const isNameValid    = validateField(nameInput);
      const isEmailValid   = validateField(emailInput);
      const isMessageValid = validateField(messageInput);

      if (isNameValid && isEmailValid && isMessageValid) {
        // Formulario válido: simular envío y mostrar toast
        form.reset();
        inputs.forEach((input) => clearState(input, null));
        ToastManager.show();
      } else {
        // Foco en el primer campo con error
        const firstError = form.querySelector('.is-invalid');
        if (firstError) firstError.focus();
      }
    });
  }

  return { init };
})();

/* ----------------------------------------------------------------
   6. BACK TO TOP
   ---------------------------------------------------------------- */
const BackToTopManager = (() => {

  const btn = $('#backToTop');

  function handleVisibility() {
    if (!btn) return;
    if (window.scrollY > 300) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }

  function init() {
    if (!btn) return;

    window.addEventListener('scroll', handleVisibility, { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    handleVisibility();
  }

  return { init };
})();

/* ----------------------------------------------------------------
   7. FECHA Y HORA EN EL FOOTER
   ---------------------------------------------------------------- */
const DateTimeManager = (() => {

  const datetimeEl = $('#footerDatetime');
  const yearEl     = $('#footerYear');

  function formatDate(date) {
    const options = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    };
    return date.toLocaleDateString('es-PY', options);
  }

  function update() {
    if (datetimeEl) {
      datetimeEl.textContent = formatDate(new Date());
    }
  }

  function init() {
    // Año en el copyright
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // Fecha y hora actualizándose cada minuto
    update();
    setInterval(update, 60000);
  }

  return { init };
})();

/* ----------------------------------------------------------------
   INICIALIZACIÓN GLOBAL
   Espera a que el DOM esté completamente listo.
   ---------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  WelcomeModalManager.init();
  ThemeManager.init();
  NavbarManager.init();
  AnimationManager.init();
  ToastManager.init();
  FormManager.init();
  BackToTopManager.init();
  DateTimeManager.init();
});
