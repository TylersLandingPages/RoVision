/* ============================================================
   RoVision Photography — script.js
   Header behavior, mobile nav, smooth scroll, gallery filter,
   form handling, scroll reveal.
   ============================================================ */

(function () {
  'use strict';

  // -------- Year (footer) --------
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // -------- Sticky header on scroll --------
  const header = document.getElementById('siteHeader');
  const onScroll = () => {
    if (!header) return;
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // -------- Mobile navigation --------
  const navToggle = document.getElementById('navToggle');
  const siteNav = document.getElementById('siteNav');

  const closeNav = () => {
    if (!navToggle || !siteNav) return;
    navToggle.classList.remove('active');
    siteNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };
  const openNav = () => {
    if (!navToggle || !siteNav) return;
    navToggle.classList.add('active');
    siteNav.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      if (siteNav.classList.contains('open')) closeNav();
      else openNav();
    });

    siteNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => closeNav());
    });

    // Close nav with Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && siteNav.classList.contains('open')) closeNav();
    });
  }

  // -------- Smooth scroll for nav links (offset for sticky header) --------
  const linkTargets = document.querySelectorAll('a[href^="#"]');
  linkTargets.forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (!href || href === '#' || href.length < 2) return;
      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const headerOffset = header ? header.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.pageYOffset - headerOffset + 1;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // -------- Gallery filter --------
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.g-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      galleryItems.forEach(item => {
        const cats = (item.getAttribute('data-cat') || '').split(/\s+/);
        if (filter === 'all' || cats.includes(filter)) {
          item.classList.remove('is-hidden');
        } else {
          item.classList.add('is-hidden');
        }
      });
    });
  });

  // -------- Booking form (client-side validation + friendly status) --------
  const form = document.getElementById('bookingForm');
  const status = document.getElementById('formStatus');

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!status) return;

      // Basic validation
      const required = form.querySelectorAll('[required]');
      let ok = true;
      required.forEach(field => {
        if (!field.value.trim()) {
          field.style.borderColor = '#b3261e';
          ok = false;
        } else {
          field.style.borderColor = '';
        }
      });

      const email = form.querySelector('#email');
      if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        email.style.borderColor = '#b3261e';
        ok = false;
      }

      if (!ok) {
        status.textContent = 'Please complete the highlighted fields.';
        status.className = 'form-status error';
        return;
      }

      // Build a mailto fallback so the form works on a static host.
      const data = Object.fromEntries(new FormData(form).entries());
      const subject = encodeURIComponent(`RoVision Booking — ${data.type || 'Session'} for ${data.name}`);
      const body = encodeURIComponent(
        `Name: ${data.name}\n` +
        `Phone: ${data.phone}\n` +
        `Email: ${data.email}\n` +
        `Session Type: ${data.type}\n` +
        `Preferred Date: ${data.date}\n\n` +
        `Message:\n${data.message || '—'}\n`
      );

      // Easy to update: replace this email with the photographer's address.
      const recipient = 'bookings@rovision.example';
      window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;

      status.textContent = 'Opening your email app to send the booking request… If nothing opens, DM @lockedinro on Instagram.';
      status.className = 'form-status success';
      form.reset();
    });

    // Clear error borders on input
    form.querySelectorAll('input, select, textarea').forEach(el => {
      el.addEventListener('input', () => { el.style.borderColor = ''; });
    });
  }

  // -------- Click-to-call button (easy to update) --------
  // Replace this number with the photographer's real phone.
  const PHOTOGRAPHER_PHONE = '+1 (000) 000-0000'; // <-- update here
  const callBtn = document.getElementById('callBtn');
  if (callBtn) {
    const cleaned = PHOTOGRAPHER_PHONE.replace(/[^\d+]/g, '');
    callBtn.setAttribute('href', `tel:${cleaned}`);
  }

  // -------- Scroll reveal (IntersectionObserver) --------
  const revealSelectors = [
    '.section-head',
    '.about-media',
    '.about-copy',
    '.service-card',
    '.price-card',
    '.g-item',
    '.why-card',
    '.contact-info',
    '.contact-form'
  ];

  const revealEls = document.querySelectorAll(revealSelectors.join(','));
  revealEls.forEach(el => el.classList.add('reveal'));

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Slight stagger for grids
          setTimeout(() => entry.target.classList.add('in'), (i % 4) * 80);
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }
})();
