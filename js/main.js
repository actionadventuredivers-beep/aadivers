/* ============================================================
   Action Adventure Divers — Enhanced JavaScript
   ============================================================ */
'use strict';
document.addEventListener('DOMContentLoaded', () => {

  // ============ HERO VIDEO FALLBACK ============
  const heroVideo = document.querySelector('.hero-video');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (heroVideo) {
    if (prefersReducedMotion) {
      heroVideo.pause();
      heroVideo.removeAttribute('autoplay');
    } else {
      heroVideo.play().catch(() => {
        // Autoplay blocked — try on first interaction
        const playOnInteraction = () => {
          heroVideo.play().catch(() => {});
          document.removeEventListener('click', playOnInteraction);
          document.removeEventListener('touchstart', playOnInteraction);
          document.removeEventListener('scroll', playOnInteraction);
        };
        document.addEventListener('click', playOnInteraction, { once: false });
        document.addEventListener('touchstart', playOnInteraction, { once: false });
        document.addEventListener('scroll', playOnInteraction, { once: false });
      });
    }
  }

  // ============ HERO AMBIENT SOUND ============
  const ambientAudio = document.getElementById('heroAmbient');
  const ambientToggle = document.getElementById('ambientToggle');
  const ambientConsent = document.getElementById('ambientConsent');
  const ambientConsentPlay = document.getElementById('ambientConsentPlay');
  const ambientConsentSkip = document.getElementById('ambientConsentSkip');
  const ambientPreferenceKey = 'aad-underwater-music';

  if (ambientAudio && ambientToggle) {
    const targetVolume = 0.32;
    const ambientLabel = ambientToggle.querySelector('.ambient-toggle-label');
    const ambientIcon = ambientToggle.querySelector('i');
    let ambientEnabled = false;
    let ambientStarting = false;
    let ambientFadeTimer = 0;
    let ambientRequest = 0;

    const readPreference = () => {
      try {
        return localStorage.getItem(ambientPreferenceKey);
      } catch {
        return null;
      }
    };

    const savePreference = (value) => {
      try {
        localStorage.setItem(ambientPreferenceKey, value);
      } catch {
        // Local storage may be unavailable; the visible toggle still works for this visit.
      }
    };

    const hideConsent = () => {
      if (ambientConsent) ambientConsent.hidden = true;
    };

    const setAmbientUi = (playing) => {
      ambientToggle.setAttribute('aria-pressed', String(playing));
      ambientToggle.setAttribute('aria-label', playing ? 'Turn underwater music off' : 'Turn underwater music on');
      if (ambientLabel) ambientLabel.textContent = playing ? 'Underwater music on' : 'Underwater music off';
      if (ambientIcon) {
        ambientIcon.classList.toggle('fa-volume-up', playing);
        ambientIcon.classList.toggle('fa-volume-xmark', !playing);
      }
    };

    const fadeAmbient = (target, onComplete) => {
      clearTimeout(ambientFadeTimer);
      const from = ambientAudio.volume;
      const duration = 600;
      const started = performance.now();

      const step = () => {
        const progress = Math.min((performance.now() - started) / duration, 1);
        const eased = progress * progress * (3 - 2 * progress);
        ambientAudio.volume = Math.max(0, Math.min(1, from + (target - from) * eased));
        if (progress < 1) {
          ambientFadeTimer = setTimeout(step, 32);
        } else if (onComplete) {
          onComplete();
        }
      };

      step();
    };

    const startAmbient = ({ quiet = false, remember = true, showPending = true } = {}) => {
      const request = ++ambientRequest;
      ambientStarting = true;
      if (showPending) {
        ambientEnabled = true;
        setAmbientUi(true);
      }
      ambientAudio.volume = 0;
      ambientAudio.play().then(() => {
        if (request !== ambientRequest) return;
        ambientStarting = false;
        ambientEnabled = true;
        setAmbientUi(true);
        fadeAmbient(targetVolume);
        if (remember) savePreference('on');
      }).catch(() => {
        if (request !== ambientRequest) return;
        ambientStarting = false;
        ambientEnabled = false;
        setAmbientUi(false);
        clearTimeout(ambientFadeTimer);
        ambientAudio.pause();
        if (!quiet) showToast('Underwater music could not start. Tap the button again after interacting with the page.', 'error');
      });
    };

    const stopAmbient = ({ remember = false } = {}) => {
      ambientRequest += 1;
      ambientStarting = false;
      ambientEnabled = false;
      setAmbientUi(false);
      fadeAmbient(0, () => ambientAudio.pause());
      if (remember) savePreference('off');
    };

    ambientAudio.volume = 0;
    setAmbientUi(false);

    ambientToggle.addEventListener('click', () => {
      hideConsent();
      if (ambientEnabled || ambientStarting || !ambientAudio.paused) {
        stopAmbient({ remember: true });
      } else {
        startAmbient({ quiet: false, remember: true, showPending: true });
      }
    });

    if (ambientConsentPlay) {
      ambientConsentPlay.addEventListener('click', () => {
        hideConsent();
        startAmbient({ quiet: false, remember: true, showPending: true });
      });
    }

    if (ambientConsentSkip) {
      ambientConsentSkip.addEventListener('click', () => {
        savePreference('off');
        hideConsent();
        setAmbientUi(false);
      });
    }

    ambientAudio.addEventListener('error', () => {
      ambientRequest += 1;
      ambientStarting = false;
      ambientEnabled = false;
      clearTimeout(ambientFadeTimer);
      setAmbientUi(false);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && (ambientEnabled || ambientStarting)) stopAmbient();
    });

    const heroSection = document.querySelector('.hero');
    if (heroSection && 'IntersectionObserver' in window) {
      const ambientObserver = new IntersectionObserver((entries) => {
        const visible = entries.some(entry => entry.isIntersecting);
        if (!visible && (ambientEnabled || ambientStarting)) stopAmbient();
      }, { threshold: 0.15 });
      ambientObserver.observe(heroSection);
    }

    const preference = readPreference();
    if (preference === 'on') {
      hideConsent();
      startAmbient({ quiet: true, remember: false, showPending: false });
    } else if (preference === 'off') {
      hideConsent();
    } else if (ambientConsent) {
      ambientConsent.hidden = false;
    }
  }

  // ============ FAMILY PROMO (elegant, once per session) ============
  (function initFamilyPromo() {
    const promo = document.getElementById('familyPromo');
    if (!promo) return;
    const dismissBtn = promo.querySelector('.family-promo__dismiss');
    const forcePromo = new URLSearchParams(window.location.search).get('promo') === '1';
    try {
      if (!forcePromo && sessionStorage.getItem('aadFamilyPromoDismissed') === '1') return;
    } catch (e) { /* ignore */ }
    const showPromo = () => {
      promo.classList.add('is-visible');
      promo.setAttribute('aria-hidden', 'false');
    };
    const hidePromo = () => {
      promo.classList.remove('is-visible');
      promo.setAttribute('aria-hidden', 'true');
      try { sessionStorage.setItem('aadFamilyPromoDismissed', '1'); } catch (e) { /* ignore */ }
    };
    if (dismissBtn) dismissBtn.addEventListener('click', hidePromo);
    if (forcePromo) showPromo();
    else setTimeout(showPromo, 6500);
  })();

  // ============ NAVIGATION ============
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const navAnchors = navLinks ? navLinks.querySelectorAll('a') : [];

  if (navToggle && navLinks) {
    const setMenuOpen = (open) => {
      navToggle.classList.toggle('active', open);
      navLinks.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    };

    navToggle.addEventListener('click', () => {
      setMenuOpen(!navLinks.classList.contains('open'));
    });

    navAnchors.forEach(link => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) setMenuOpen(false);
    });

    // If the viewport grows past the mobile breakpoint while the menu is open,
    // release the body scroll lock so desktop is never left unscrollable.
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && navLinks.classList.contains('open')) setMenuOpen(false);
    });
  }

  if (navbar) {
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
      const currentScroll = window.pageYOffset;
      navbar.classList.toggle('scrolled', currentScroll > 50);
      lastScroll = currentScroll;
    });
  }

  const sections = document.querySelectorAll('section[id]');
  function updateActiveNav() {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.offsetHeight;
      if (window.pageYOffset >= sectionTop && window.pageYOffset < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });
    navAnchors.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  }
  window.addEventListener('scroll', updateActiveNav);

  // Smooth scroll fallback
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ============ DIVE SITE ACCORDION ============
  const accordionTriggers = document.querySelectorAll('.site-accordion-trigger');
  accordionTriggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.site-accordion-item');
      const isActive = item.classList.contains('active');

      // Close all other items
      document.querySelectorAll('.site-accordion-item.active').forEach(openItem => {
        if (openItem !== item) {
          openItem.classList.remove('active');
          openItem.querySelector('.site-accordion-trigger').setAttribute('aria-expanded', 'false');
        }
      });

      // Toggle clicked
      item.classList.toggle('active');
      trigger.setAttribute('aria-expanded', !isActive);
    });
  });

  // ============ FAQ ACCORDION ============
  const faqQuestions = document.querySelectorAll('.faq-question');
  faqQuestions.forEach(question => {
    question.addEventListener('click', () => {
      const item = question.closest('.faq-item');
      const isActive = item.classList.contains('active');
      // Close all others, open clicked
      document.querySelectorAll('.faq-item.active').forEach(openItem => {
        if (openItem !== item) {
          openItem.classList.remove('active');
          openItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('active');
      question.setAttribute('aria-expanded', !isActive);
    });
  });

  // ============ MARINE LIFE FILTER ============
  const filterBtns = document.querySelectorAll('.filter-btn');
  const marineCards = document.querySelectorAll('.marine-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      marineCards.forEach(card => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.style.display = '';
          setTimeout(() => { card.style.opacity = '1'; card.style.transform = 'translateY(0)'; }, 10);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(10px)';
          setTimeout(() => { card.style.display = 'none'; }, 300);
        }
      });
    });
  });

  // Set initial display for marine cards
  marineCards.forEach(card => { card.style.transition = 'opacity 0.3s ease, transform 0.3s ease'; });

  // ============ 3D TILT EFFECT ON CARDS ============
  // Touch screens have no pointer to track; skip the tilt so taps never leave
  // a card stuck in a rotated state on mobile.
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const tiltCards = canHover
    ? document.querySelectorAll('.site-accordion-item, .pricing-card, .review-card, .team-card, .marine-card, .conservation-card')
    : [];
  tiltCards.forEach(card => {
    card.classList.add('tilt-card');
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;
      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      card.classList.add('tilt-active');
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.classList.remove('tilt-active');
    });
  });

  // ============ DARK MODE TOGGLE ============
  const darkToggle = document.getElementById('darkModeToggle');
  if (darkToggle) {
    const savedTheme = localStorage.getItem('aad-theme');
    if (savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      darkToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
    darkToggle.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('aad-theme', 'light');
        darkToggle.innerHTML = '<i class="fas fa-moon"></i>';
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('aad-theme', 'dark');
        darkToggle.innerHTML = '<i class="fas fa-sun"></i>';
      }
    });
  }

  // ============ BOOKING FORM ============
  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = bookingForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
      submitBtn.disabled = true;

      const formData = {
        name: document.getElementById('formName').value.trim(),
        email: document.getElementById('formEmail').value.trim(),
        phone: document.getElementById('formPhone').value.trim(),
        guests: document.getElementById('formGuests').value,
        dates: document.getElementById('formDates').value.trim(),
        interest: document.getElementById('formInterest').value,
        certification: document.getElementById('formCert').value,
        message: document.getElementById('formMessage').value.trim()
      };

      if (!formData.name || !formData.email || !formData.dates || !formData.interest) {
        showToast('Please fill in all required fields.', 'error');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        showToast('Please enter a valid email address.', 'error');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        return;
      }

      try {
        const response = await fetch('https://formspree.io/f/your-form-id', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(formData)
        });
        if (response.ok) {
          showToast('Thanks! Your inquiry has been sent. We\'ll respond within 2 hours on business days.', 'success');
          bookingForm.reset();
        } else {
          throw new Error('Server error');
        }
      } catch (err) {
        const mailtoLink = `mailto:info@aadivers.net?subject=Dive%20Inquiry%20from%20${encodeURIComponent(formData.name)}&body=${encodeURIComponent(
          `Name: ${formData.name}\nEmail: ${formData.email}\nPhone: ${formData.phone}\nGuests: ${formData.guests}\nDates: ${formData.dates}\nInterest: ${formData.interest}\nCertification: ${formData.certification}\nMessage: ${formData.message}`
        )}`;
        window.location.href = mailtoLink;
        showToast('Form submitted via email. We\'ll get back to you soon!', 'success');
        bookingForm.reset();
      } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
      }
    });
  }

  // ============ TOAST ============
  function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className = 'toast visible ' + type;
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
      toast.classList.remove('visible');
    }, 5000);
  }
  window.showToast = showToast;

  // ============ CINEMATIC HERO POINTER LIGHT ============
  const hero = document.querySelector('.hero');
  if (hero && window.innerWidth > 768 && !prefersReducedMotion) {
    let heroFrame = 0;

    const updateHeroPointer = (clientX, clientY) => {
      if (heroFrame) return;
      heroFrame = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const x = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
        const y = Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1);
        hero.style.setProperty('--hero-x', `${(x * 100).toFixed(1)}%`);
        hero.style.setProperty('--hero-y', `${(y * 100).toFixed(1)}%`);
        hero.style.setProperty('--hero-shift-x', `${((0.5 - x) * 12).toFixed(1)}px`);
        hero.style.setProperty('--hero-shift-y', `${((0.5 - y) * 9).toFixed(1)}px`);
        heroFrame = 0;
      });
    };

    hero.addEventListener('pointermove', (e) => updateHeroPointer(e.clientX, e.clientY), { passive: true });
    hero.addEventListener('pointerleave', () => {
      hero.style.setProperty('--hero-x', '50%');
      hero.style.setProperty('--hero-y', '42%');
      hero.style.setProperty('--hero-shift-x', '0px');
      hero.style.setProperty('--hero-shift-y', '0px');
    });
  }

  // ============ INTERSECTION OBSERVER ============
  const animatedElements = document.querySelectorAll(
    '.site-card, .pricing-card, .review-card, .trip-card, .story-fact, ' +
    '.team-card, .marine-card, .conservation-card, .timeline-item, .faq-item'
  );
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    animatedElements.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      observer.observe(el);
    });
  }

  // ============ CURRENT YEAR ============
  const yearSpans = document.querySelectorAll('.footer-bottom .current-year');
  if (yearSpans.length) {
    yearSpans.forEach(span => { span.textContent = new Date().getFullYear(); });
  }

  console.log('Action Adventure Divers — enhanced site loaded.');
});
