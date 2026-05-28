'use strict';

/* ══════════════════════════════════════════════
   1. DOM READY
══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {

  /* ── 2. Header scroll class ── */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 80);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── 3. Hamburger / Mobile Nav ── */
  const hamburger = document.querySelector('.site-header__hamburger');
  if (hamburger) {
    // Create mobile nav dynamically (appended to body, no HTML change needed)
    const mobileNav = document.createElement('nav');
    mobileNav.className = 'mobile-nav';
    mobileNav.setAttribute('aria-label', 'モバイルナビゲーション');

    const links = [
      { href: 'about.html',        label: '会社情報' },
      { href: 'business.html',     label: '事業内容' },
      { href: 'achievements.html', label: '施工実績' },
      { href: 'news.html',         label: 'お知らせ' },
      { href: 'recruit.html',      label: '採用情報' },
      { href: 'contact.html',      label: 'お問い合わせ', cta: true },
    ];

    links.forEach(({ href, label, cta }) => {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = label;
      a.className = 'mobile-nav__link' + (cta ? ' mobile-nav__link--cta' : '');
      mobileNav.appendChild(a);
    });
    document.body.appendChild(mobileNav);

    let navOpen = false;

    const openNav = () => {
      navOpen = true;
      mobileNav.style.display = 'flex';
      requestAnimationFrame(() => mobileNav.classList.add('is-open'));
      document.body.style.overflow = 'hidden';
      hamburger.setAttribute('aria-expanded', 'true');
      hamburger.setAttribute('aria-label', 'メニューを閉じる');
    };

    const closeNav = () => {
      navOpen = false;
      mobileNav.classList.remove('is-open');
      document.body.style.overflow = '';
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.setAttribute('aria-label', 'メニューを開く');
      setTimeout(() => { if (!navOpen) mobileNav.style.display = 'none'; }, 400);
    };

    hamburger.addEventListener('click', () => { navOpen ? closeNav() : openNav(); });

    mobileNav.querySelectorAll('.mobile-nav__link').forEach(link => {
      link.addEventListener('click', closeNav);
    });

    // Close on ESC
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && navOpen) closeNav(); });
  }

  /* ── 4. Fade-in with IntersectionObserver ── */
  const fadeEls = document.querySelectorAll('.fade-in');
  if ('IntersectionObserver' in window && fadeEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    fadeEls.forEach(el => io.observe(el));
  } else {
    // Fallback: show all immediately
    fadeEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ── 5. Number Count-up ── */
  const numEls = document.querySelectorAll('.num[data-count]');
  if ('IntersectionObserver' in window && numEls.length) {
    const countUp = (el) => {
      const target = parseInt(el.getAttribute('data-count'), 10);
      const duration = 1400;
      const start = performance.now();

      const step = (now) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // easeOutExpo
        const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        el.textContent = Math.floor(ease * target);
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target;
      };
      requestAnimationFrame(step);
    };

    const numIo = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          countUp(entry.target);
          numIo.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    numEls.forEach(el => numIo.observe(el));
  }

  /* ── 6. Hero Slideshow ── */
  const slides = document.querySelectorAll('.hero__slide');
  if (slides.length > 1) {
    let current = 0;
    const advance = () => {
      slides[current].classList.remove('hero__slide--active');
      current = (current + 1) % slides.length;
      slides[current].classList.add('hero__slide--active');
    };
    setInterval(advance, 5000);
  }

  /* ── 7. Smooth Scroll for anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const id = anchor.getAttribute('href').slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ── 8. Contact Form Validation ── */
  const form = document.getElementById('contact-form');
  if (form) {
    // Inject success/error messages
    const successMsg = document.createElement('div');
    successMsg.className = 'contact-form__success';
    successMsg.textContent = 'お問い合わせを受け付けました。内容を確認次第、ご連絡いたします。';

    const errorMsg = document.createElement('div');
    errorMsg.className = 'contact-form__error';
    errorMsg.textContent = '入力内容をご確認ください。必須項目が未入力です。';

    form.appendChild(successMsg);
    form.appendChild(errorMsg);

    form.addEventListener('submit', e => {
      e.preventDefault();

      // Honeypot check
      const honey = form.querySelector('input[name="website"]');
      if (honey && honey.value) return;

      // Basic validation
      const required = form.querySelectorAll('[required]');
      let valid = true;
      required.forEach(field => {
        field.classList.remove('contact-form__input--error');
        if (field.type === 'checkbox') {
          if (!field.checked) {
            valid = false;
            field.closest('.contact-form__group')?.classList.add('has-error');
          } else {
            field.closest('.contact-form__group')?.classList.remove('has-error');
          }
        } else if (!field.value.trim()) {
          valid = false;
          field.classList.add('contact-form__input--error');
          field.style.borderColor = '#c0392b';
        } else {
          field.style.borderColor = '';
        }
      });

      successMsg.classList.remove('show');
      errorMsg.classList.remove('show');

      if (!valid) {
        errorMsg.classList.add('show');
        errorMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return;
      }

      // Simulate send (replace with real fetch)
      const submitBtn = form.querySelector('[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = '送信中...';
      }
      setTimeout(() => {
        successMsg.classList.add('show');
        successMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        form.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = '送信する';
        }
      }, 900);
    });
  }

  /* ── 9. Scroll-to-top Button ── */
  const scrollBtn = document.createElement('button');
  scrollBtn.className = 'scroll-top-btn';
  scrollBtn.setAttribute('aria-label', 'ページトップへ戻る');
  scrollBtn.innerHTML = '&#8679;';
  document.body.appendChild(scrollBtn);

  window.addEventListener('scroll', () => {
    scrollBtn.classList.toggle('show', window.scrollY > 400);
  }, { passive: true });

  scrollBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

});