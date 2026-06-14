/**
 * IceCreamy — Premium Landing Page
 * Main JavaScript Module
 */

(function () {
  'use strict';

  /* =========================================================
     UTILITIES
     ========================================================= */
  const $ = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => [...ctx.querySelectorAll(selector)];
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================
     GSAP — Register ScrollTrigger
     ========================================================= */
  function initGSAP() {
    if (typeof gsap === 'undefined' || prefersReducedMotion) return;
    gsap.registerPlugin(ScrollTrigger);
  }

  /* =========================================================
     NAVBAR — Scroll behavior + mobile toggle
     ========================================================= */
  function initNavbar() {
    const navbar     = $('#navbar');
    const hamburger  = $('#hamburger');
    const mobileNav  = $('#mobile-nav');
    const mobileLinks = $$('.mobile-link');

    if (!navbar) return;

    // Scroll → add 'scrolled' class
    const handleScroll = () => {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial call

    // Hamburger toggle
    if (hamburger && mobileNav) {
      hamburger.addEventListener('click', () => {
        const isOpen = hamburger.classList.toggle('open');
        mobileNav.classList.toggle('open', isOpen);
        hamburger.setAttribute('aria-expanded', isOpen.toString());
        mobileNav.setAttribute('aria-hidden', (!isOpen).toString());
      });

      // Close on mobile link click
      mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
          hamburger.classList.remove('open');
          mobileNav.classList.remove('open');
          hamburger.setAttribute('aria-expanded', 'false');
          mobileNav.setAttribute('aria-hidden', 'true');
        });
      });

      // Close on outside click
      document.addEventListener('click', (e) => {
        if (!navbar.contains(e.target) && !mobileNav.contains(e.target)) {
          hamburger.classList.remove('open');
          mobileNav.classList.remove('open');
          hamburger.setAttribute('aria-expanded', 'false');
          mobileNav.setAttribute('aria-hidden', 'true');
        }
      });
    }
  }

  /* =========================================================
     HERO PARTICLES
     ========================================================= */
  function initParticles() {
    if (prefersReducedMotion) return;

    const container = $('#particles');
    if (!container) return;

    const count = 20;

    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'particle';

      const size = Math.random() * 4 + 2;
      const left = Math.random() * 100;
      const top  = Math.random() * 100;
      const dur  = Math.random() * 4 + 4;
      const delay = Math.random() * 6;

      p.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${left}%;
        top: ${top}%;
        --dur: ${dur}s;
        --delay: ${delay}s;
      `;

      container.appendChild(p);
    }
  }

  /* =========================================================
     HERO — GSAP Entry Animations
     Hero content is visible on load; animate it in elegantly.
     ========================================================= */
  function initHeroAnimations() {
    if (prefersReducedMotion) return;
    if (typeof gsap === 'undefined') return;

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.from('#hero-badge',    { opacity: 0, y: 20, duration: 0.6, delay: 0.4 })
      .from('#hero-headline', { opacity: 0, y: 36, duration: 0.75 }, '-=0.2')
      .from('#hero-sub',      { opacity: 0, y: 24, duration: 0.6 },  '-=0.35')
      .from('#hero-actions',  { opacity: 0, y: 18, duration: 0.5 },  '-=0.3')
      .from('#hero-trust',    { opacity: 0, y: 12, duration: 0.45 }, '-=0.25');
  }

  /* =========================================================
     SCROLL REVEAL — Intersection Observer
     ========================================================= */
  function initScrollReveal() {
    const elements = $$('.reveal, .reveal-left, .reveal-right');
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, idx) => {
          if (entry.isIntersecting) {
            // Slight stagger based on index within a parent
            const siblings = $$('.reveal, .reveal-left, .reveal-right', entry.target.parentElement);
            const sibIdx = siblings.indexOf(entry.target);
            const extraDelay = Math.min(sibIdx * 0.05, 0.3);

            entry.target.style.transitionDelay = entry.target.style.transitionDelay || `${extraDelay}s`;
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    elements.forEach(el => observer.observe(el));
  }

  /* =========================================================
     FAQ ACCORDION
     ========================================================= */
  function initFAQ() {
    const faqItems = $$('.faq-item');
    if (!faqItems.length) return;

    faqItems.forEach(item => {
      const question = item.querySelector('.faq-question');
      const answer   = item.querySelector('.faq-answer');

      if (!question || !answer) return;

      question.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');

        // Close all
        faqItems.forEach(i => {
          i.classList.remove('open');
          const q = i.querySelector('.faq-question');
          if (q) q.setAttribute('aria-expanded', 'false');
        });

        // Open clicked (if was closed)
        if (!isOpen) {
          item.classList.add('open');
          question.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* =========================================================
     NEWSLETTER FORM
     ========================================================= */
  function initNewsletter() {
    const form  = $('#newsletter-form');
    const toast = $('#toast');

    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const emailInput = $('#newsletter-email');
      const email = emailInput ? emailInput.value.trim() : '';

      if (!email || !isValidEmail(email)) {
        if (emailInput) {
          emailInput.style.borderColor = '#ff6b7a';
          emailInput.style.boxShadow   = '0 0 0 3px rgba(232, 72, 85, 0.15)';
          emailInput.focus();

          setTimeout(() => {
            emailInput.style.borderColor = '';
            emailInput.style.boxShadow   = '';
          }, 2500);
        }
        return;
      }

      // Success
      if (emailInput) emailInput.value = '';
      showToast();
    });

    function isValidEmail(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function showToast() {
      if (!toast) return;
      toast.classList.add('show');

      setTimeout(() => {
        toast.classList.remove('show');
      }, 4000);
    }
  }

  /* =========================================================
     ADD TO CART — Flavor Cards
     ========================================================= */
  let cartQuantity = 0;

  function initFlavorButtons() {
    const cartBtns  = $$('.flavor-btn');
    const toast     = $('#toast');
    const cartBadge = $('#cart-count');

    cartBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const flavorName = btn.getAttribute('data-name') || 'Artisan Flavor';
        
        // Increment quantity
        cartQuantity++;
        if (cartBadge) {
          cartBadge.textContent = cartQuantity.toString();
          cartBadge.classList.add('bounce');
          setTimeout(() => cartBadge.classList.remove('bounce'), 300);
        }

        // Micro animation
        if (!prefersReducedMotion) {
          btn.style.transform = 'scale(1.3) rotate(20deg)';
          setTimeout(() => {
            btn.style.transform = '';
          }, 300);
        }

        // Update toast message
        if (toast) {
          const toastBody = toast.querySelector('.toast-body');
          if (toastBody) {
            toastBody.innerHTML = `
              <strong>Added to Cart!</strong>
              <span>1 pint of <strong>${flavorName}</strong> is waiting for you.</span>
            `;
          }
          toast.classList.add('show');
          setTimeout(() => toast.classList.remove('show'), 3500);
        }
      });
    });
  }

  /* =========================================================
     FLAVORS CATEGORY FILTER
     ========================================================= */
  function initFlavorsFilter() {
    const filterBtns = $$('.filter-btn');
    const cards      = $$('.flavor-card');
    const grid       = $('#flavors-grid');

    if (!filterBtns.length || !cards.length || !grid) return;

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');

        // Toggle active button
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const isExpanded = grid.classList.contains('expanded');

        if (typeof gsap !== 'undefined' && !prefersReducedMotion) {
          // Animate out all cards
          gsap.to(cards, {
            opacity: 0,
            scale: 0.9,
            y: 20,
            duration: 0.25,
            stagger: 0.02,
            onComplete: () => {
              // Toggle visibility in DOM
              cards.forEach(card => {
                const cat = card.getAttribute('data-category');
                const isExtra = card.classList.contains('extra-flavor');
                if ((filter === 'all' || cat === filter) && (!isExtra || isExpanded)) {
                  card.style.display = '';
                } else {
                  card.style.display = 'none';
                }
              });

              // Refresh ScrollTrigger since layout changed height
              if (typeof ScrollTrigger !== 'undefined') {
                ScrollTrigger.refresh();
              }

              // Animate back in matching cards
              const visibleCards = cards.filter(c => c.style.display !== 'none');
              gsap.to(visibleCards, {
                opacity: 1,
                scale: 1,
                y: 0,
                duration: 0.45,
                stagger: 0.04,
                ease: 'power2.out'
              });
            }
          });
        } else {
          // Fallback without GSAP
          cards.forEach(card => {
            const cat = card.getAttribute('data-category');
            const isExtra = card.classList.contains('extra-flavor');
            if ((filter === 'all' || cat === filter) && (!isExtra || isExpanded)) {
              card.style.display = '';
            } else {
              card.style.display = 'none';
            }
          });
        }
      });
    });
  }

  /* =========================================================
     VIEW ALL FLAVORS TOGGLE
     ========================================================= */
  function initViewAllFlavors() {
    const btn        = $('#view-all-flavors-btn');
    const grid       = $('#flavors-grid');
    const extraCards = $$('.flavor-card.extra-flavor');

    if (!btn || !grid || !extraCards.length) return;

    btn.addEventListener('click', () => {
      const isExpanded = grid.classList.toggle('expanded');
      const activeFilter = $('.filter-btn.active') ? $('.filter-btn.active').getAttribute('data-filter') : 'all';

      if (isExpanded) {
        btn.innerHTML = `<i class="fa-solid fa-arrow-up" aria-hidden="true"></i> Show Less`;

        // Make matching extra cards visible in DOM so they can animate
        extraCards.forEach(card => {
          const cat = card.getAttribute('data-category');
          if (activeFilter === 'all' || cat === activeFilter) {
            card.style.display = 'block';
            card.style.opacity = '0';
          } else {
            card.style.display = 'none';
          }
        });

        // Trigger animations
        const visibleExtra = extraCards.filter(c => c.style.display !== 'none');
        if (typeof gsap !== 'undefined' && !prefersReducedMotion) {
          gsap.fromTo(visibleExtra,
            { opacity: 0, scale: 0.9, y: 30 },
            { opacity: 1, scale: 1, y: 0, duration: 0.5, stagger: 0.04, ease: 'power2.out' }
          );
        } else {
          visibleExtra.forEach(c => c.style.opacity = '1');
        }

        if (typeof ScrollTrigger !== 'undefined') {
          ScrollTrigger.refresh();
        }
      } else {
        btn.innerHTML = `<i class="fa-solid fa-arrow-down" aria-hidden="true"></i> View All 30+ Flavors`;

        if (typeof gsap !== 'undefined' && !prefersReducedMotion) {
          gsap.to(extraCards, {
            opacity: 0,
            scale: 0.9,
            y: 20,
            duration: 0.3,
            onComplete: () => {
              extraCards.forEach(card => card.style.display = 'none');
              if (typeof ScrollTrigger !== 'undefined') {
                ScrollTrigger.refresh();
              }
              // Smooth scroll back to flavors section
              const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height') || '80');
              const target = $('#flavors');
              if (target) {
                const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
                window.scrollTo({ top, behavior: 'smooth' });
              }
            }
          });
        } else {
          extraCards.forEach(card => card.style.display = 'none');
        }
      }
    });
  }

  /* =========================================================
     STATS — Counter Animation
     ========================================================= */
  function initCounters() {
    if (prefersReducedMotion) return;

    const counterEls = $$('[data-count]');
    if (!counterEls.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counterEls.forEach(el => observer.observe(el));
  }

  function animateCounter(el) {
    const rawTarget = el.getAttribute('data-count');
    const isFloat   = rawTarget.includes('.');
    const target    = parseFloat(rawTarget);
    const duration  = 1800;
    const start     = performance.now();
    const suffix    = el.textContent.replace(/[\d.]+/, '').trim();

    function step(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease     = 1 - Math.pow(1 - progress, 3); // cubic ease out
      const current  = target * ease;

      el.textContent = isFloat
        ? current.toFixed(1) + suffix
        : Math.round(current) + suffix;

      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  /* =========================================================
     SMOOTH SCROLL — for anchor links
     ========================================================= */
  function initSmoothScroll() {
    const navHeight = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--nav-height') || '80'
    );

    $$('a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href === '#') return;

        const target = $(href);
        if (!target) return;

        e.preventDefault();

        const top = target.getBoundingClientRect().top + window.scrollY - navHeight;

        window.scrollTo({
          top,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      });
    });
  }

  /* =========================================================
     PARALLAX — Hero background subtle effect
     ========================================================= */
  function initParallax() {
    if (prefersReducedMotion) return;
    if (window.matchMedia('(max-width: 768px)').matches) return;

    const heroBg = $('.hero-bg-image');
    if (!heroBg) return;

    let ticking = false;

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrolled = window.scrollY;
          heroBg.style.transform = `translateY(${scrolled * 0.25}px)`;
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* =========================================================
     LAZY IMAGES — native + fade-in on load
     ========================================================= */
  function initLazyImages() {
    const imgs = $$('img[loading="lazy"]');

    imgs.forEach(img => {
      // Fade in on load
      img.style.opacity = '0';
      img.style.transition = 'opacity 0.5s ease';

      if (img.complete) {
        img.style.opacity = '1';
      } else {
        img.addEventListener('load', () => {
          img.style.opacity = '1';
        });
        img.addEventListener('error', () => {
          img.style.opacity = '0.3';
        });
      }
    });
  }

  /* =========================================================
     GSAP SCROLL ANIMATIONS — Feature & Flavor Cards
     ========================================================= */
  function initGSAPScrollAnimations() {
    if (prefersReducedMotion) return;
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    // Stagger feature cards
    gsap.from('.feature-card', {
      scrollTrigger: {
        trigger: '#features',
        start: 'top 75%',
      },
      opacity: 0,
      y: 50,
      duration: 0.7,
      stagger: 0.12,
      ease: 'power3.out'
    });

    // Stagger flavor cards
    gsap.from('.flavor-card', {
      scrollTrigger: {
        trigger: '#flavors',
        start: 'top 75%',
      },
      opacity: 0,
      y: 60,
      scale: 0.96,
      duration: 0.65,
      stagger: 0.1,
      ease: 'power3.out'
    });

    // Stats section
    gsap.from('.stat-card', {
      scrollTrigger: {
        trigger: '#stats',
        start: 'top 80%',
      },
      opacity: 0,
      y: 30,
      scale: 0.97,
      duration: 0.55,
      stagger: 0.1,
      ease: 'back.out(1.2)'
    });

    // Testimonials
    gsap.from('.testimonial-card', {
      scrollTrigger: {
        trigger: '#testimonials',
        start: 'top 75%',
      },
      opacity: 0,
      y: 40,
      duration: 0.7,
      stagger: 0.15,
      ease: 'power3.out'
    });

    // About image
    gsap.from('.about-image-wrap', {
      scrollTrigger: {
        trigger: '#about',
        start: 'top 70%',
      },
      opacity: 0,
      x: -60,
      duration: 0.9,
      ease: 'power3.out'
    });


  }

  /* =========================================================
     BUTTON GLOW EFFECT
     ========================================================= */
  function initButtonGlow() {
    if (prefersReducedMotion) return;

    const primaryBtns = $$('.btn-primary');

    primaryBtns.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect   = btn.getBoundingClientRect();
        const x      = e.clientX - rect.left;
        const y      = e.clientY - rect.top;
        btn.style.setProperty('--mouse-x', `${x}px`);
        btn.style.setProperty('--mouse-y', `${y}px`);
      });
    });
  }

  /* =========================================================
     INIT — Wait for DOM + GSAP
     ========================================================= */
  function init() {
    initNavbar();
    initParticles();
    initScrollReveal();
    initFAQ();
    initNewsletter();
    initFlavorButtons();
    initFlavorsFilter();
    initViewAllFlavors();
    initCounters();
    initSmoothScroll();
    initParallax();
    initLazyImages();
    initButtonGlow();
  }

  // Run init on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Run GSAP-dependent animations after scripts load
  window.addEventListener('load', () => {
    initGSAP();
    initHeroAnimations();
    initGSAPScrollAnimations();
  });

})();
