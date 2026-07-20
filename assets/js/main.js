/* ============================================================
   EJP DOUALA : MAIN JS
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Image slot fallback ---------- */
  document.querySelectorAll('.img-slot img').forEach(img => {
    const flag = () => img.classList.add('is-missing');
    img.addEventListener('error', flag);
    // Cas d'une image déjà en échec avant l'attache du listener
    if (img.complete && img.naturalWidth === 0) flag();
  });

  /* ---------- Navbar : transition immersive + progression + parallax ---------- */
  const navbar = document.getElementById('navbar');
  const hero = document.querySelector('.hero');
  const heroParallax = document.querySelector('.hero-parallax');

  const updateNavbar = () => {
    if (!navbar) return;
    const heroHeight = hero?.offsetHeight || window.innerHeight;
    const scrollY = window.scrollY;
    // La navbar se révèle dès le premier scroll (~220px max)
    const transitionStart = 0;
    const transitionEnd = Math.min(heroHeight * 0.22, 220);

    let progress = 0;
    if (scrollY >= transitionEnd) progress = 1;
    else if (scrollY > transitionStart) progress = scrollY / transitionEnd;
    if (prefersReducedMotion) progress = scrollY > 20 ? 1 : 0;

    navbar.style.setProperty('--nav-progress', progress);
    navbar.classList.toggle('is-past-hero', scrollY >= transitionEnd);

    // Barre de progression de lecture de la page
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const readProgress = docHeight > 0 ? Math.min(scrollY / docHeight, 1) : 0;
    navbar.style.setProperty('--scroll-progress', readProgress);

    // Parallax léger du contenu Hero
    if (heroParallax && !prefersReducedMotion && scrollY < heroHeight) {
      heroParallax.style.setProperty('--parallax', `${scrollY * 0.18}px`);
    }
  };

  let navTicking = false;
  const onNavScroll = () => {
    if (!navTicking) {
      requestAnimationFrame(() => { updateNavbar(); navTicking = false; });
      navTicking = true;
    }
  };
  window.addEventListener('scroll', onNavScroll, { passive: true });
  window.addEventListener('resize', updateNavbar, { passive: true });
  updateNavbar();

  /* ---------- Nav : lien actif selon la section visible ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav-links .nav-link'));
  const sectionMap = new Map();
  navLinks.forEach(link => {
    const id = link.getAttribute('href')?.replace('#', '');
    const section = id && document.getElementById(id);
    if (section) sectionMap.set(section, link);
  });
  if (sectionMap.size) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(l => l.classList.remove('is-active'));
          sectionMap.get(entry.target)?.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sectionMap.forEach((_, section) => navObserver.observe(section));
  }

  /* ---------- Mobile menu ---------- */
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const menuIconOpen = document.getElementById('menuIconOpen');
  const menuIconClose = document.getElementById('menuIconClose');

  const setMenu = (open) => {
    mobileMenu.classList.toggle('flex', open);
    mobileMenu.classList.toggle('hidden', !open);
    menuIconOpen.classList.toggle('hidden', open);
    menuIconClose.classList.toggle('hidden', !open);
    menuBtn.setAttribute('aria-expanded', String(open));
  };
  menuBtn?.addEventListener('click', () => {
    setMenu(mobileMenu.classList.contains('hidden'));
  });
  mobileMenu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealInView = (el) => {
    const rect = el.getBoundingClientRect();
    return rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
  };
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
  revealEls.forEach(el => {
    if (revealInView(el)) el.classList.add('is-visible');
    else revealObserver.observe(el);
  });

  /* ---------- Boutons magnétiques (micro-interaction premium) ---------- */
  if (canHover && !prefersReducedMotion) {
    document.querySelectorAll('[data-magnetic]').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.2}px, ${y * 0.3}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- Hero background slideshow ---------- */
  const slides = document.querySelectorAll('.hero-bg-slide');
  const dotsWrap = document.getElementById('heroDots');
  if (slides.length) {
    let current = 0;
    slides.forEach((s, i) => {
      const dot = document.createElement('button');
      dot.className = 'hero-dot' + (i === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', `Image ${i + 1}`);
      dot.addEventListener('click', () => goToSlide(i));
      dotsWrap?.appendChild(dot);
    });
    const dots = dotsWrap ? dotsWrap.querySelectorAll('.hero-dot') : [];
    function goToSlide(index) {
      slides[current].classList.remove('is-active');
      dots[current]?.classList.remove('is-active');
      current = index;
      slides[current].classList.add('is-active');
      dots[current]?.classList.add('is-active');
    }
    if (slides.length > 1) setInterval(() => goToSlide((current + 1) % slides.length), 5500);
  }

  /* ---------- Prochain rendez-vous en temps réel ---------- */
  function updateNextEvent() {
    const nameEl = document.getElementById('nextEventName');
    const timeEl = document.getElementById('nextEventTime');
    const countdownEl = document.getElementById('nextEventCountdown');
    if (!nameEl) return;

    const now = new Date();
    function nextOccurrence(dayOfWeek, startH, startM, endH, endM) {
      const d = new Date(now);
      let diff = (dayOfWeek - d.getDay() + 7) % 7;
      d.setDate(d.getDate() + diff);
      d.setHours(startH, startM, 0, 0);
      const end = new Date(d);
      end.setHours(endH, endM, 0, 0);
      if (now > end) d.setDate(d.getDate() + 7);
      return d;
    }

    const culte = { name: 'Culte du Dimanche', date: nextOccurrence(0, 14, 0, 16, 30), time: '14h00 à 16h30 · Bonapriso' };
    const metanoia = { name: 'Métanoïa', date: nextOccurrence(2, 18, 0, 20, 0), time: '18h00 à 20h00 · Bonapriso' };
    const next = culte.date <= metanoia.date ? culte : metanoia;

    nameEl.textContent = next.name;
    timeEl.textContent = next.time;

    const diffMs = next.date - now;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) countdownEl.textContent = "C'est aujourd'hui !";
    else if (diffDays === 1) countdownEl.textContent = 'Demain';
    else countdownEl.textContent = `Dans ${diffDays} jours`;
  }
  updateNextEvent();
  setInterval(updateNextEvent, 60 * 1000);

  /* ---------- Generic modal system ---------- */
  let lastFocused = null;
  const openModal = (id) => {
    const modal = document.getElementById(id);
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.classList.add('is-open');
    modal.classList.remove('pointer-events-none');
    document.body.style.overflow = 'hidden';
    const focusable = modal.querySelector('input, textarea, select, button');
    focusable?.focus({ preventScroll: true });
  };
  const closeModal = (modal) => {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    lastFocused?.focus?.({ preventScroll: true });
  };
  document.querySelectorAll('[data-open-modal]').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.getAttribute('data-open-modal')));
  });
  document.querySelectorAll('.modal-overlay').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-close-modal]')) closeModal(modal);
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.is-open').forEach(closeModal);
  });

  /* ---------- Toast ---------- */
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  let toastTimer;
  window.showToast = (message) => {
    clearTimeout(toastTimer);
    toastMsg.textContent = message;
    toast.classList.add('is-visible');
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3200);
  };

  /* ---------- Copy to clipboard (donation numbers) ---------- */
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      try {
        await navigator.clipboard.writeText(value);
        const original = btn.textContent;
        btn.textContent = 'Copié ✓';
        showToast(`Copié : ${value}`);
        setTimeout(() => { btn.textContent = original; }, 2000);
      } catch (err) {
        showToast('Impossible de copier, sélectionnez le numéro manuellement.');
      }
    });
  });

  /* ---------- Prière du salut : célébration immersive ---------- */
  const prayerConfirmBtn = document.getElementById('prayerConfirmBtn');
  const salvationCelebration = document.getElementById('salvationCelebration');
  const celebrationCloseBtn = document.getElementById('celebrationCloseBtn');
  const priereText = document.getElementById('priereText');
  const prierePanel = document.querySelector('.modal-priere-panel');
  let celebrationRunning = false;

  function closeCelebration() {
    if (!salvationCelebration) return;
    salvationCelebration.classList.remove('is-active');
    salvationCelebration.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    celebrationRunning = false;
    stopCelebrationCanvas();
  }

  prayerConfirmBtn?.addEventListener('click', () => {
    if (celebrationRunning) return;
    celebrationRunning = true;

    const modal = document.getElementById('modal-priere');
    prayerConfirmBtn.classList.add('is-activating');
    priereText?.classList.add('is-fading');
    prierePanel?.classList.add('is-celebrating');

    setTimeout(() => {
      closeModal(modal);
      prayerConfirmBtn.classList.remove('is-activating');
      priereText?.classList.remove('is-fading');
      prierePanel?.classList.remove('is-celebrating');
      openSalvationCelebration();
    }, prefersReducedMotion ? 200 : 750);
  });

  celebrationCloseBtn?.addEventListener('click', closeCelebration);
  salvationCelebration?.addEventListener('click', (e) => {
    if (e.target === salvationCelebration) closeCelebration();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && salvationCelebration?.classList.contains('is-active')) {
      closeCelebration();
    }
  });

  function openSalvationCelebration() {
    if (!salvationCelebration) return;
    document.body.style.overflow = 'hidden';
    salvationCelebration.classList.add('is-active');
    salvationCelebration.setAttribute('aria-hidden', 'false');
    celebrationCloseBtn?.focus({ preventScroll: true });
    launchCelebration(12000);
  }

  /* ---------- Célébration : confettis, étoiles & pétales ---------- */
  let celebrationAnimId = null;
  let celebrationCleanup = null;

  function stopCelebrationCanvas() {
    if (celebrationAnimId) cancelAnimationFrame(celebrationAnimId);
    celebrationAnimId = null;
    celebrationCleanup?.();
    celebrationCleanup = null;
    const canvas = document.getElementById('celebrationCanvas');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function launchCelebration(durationMs) {
    const canvas = document.getElementById('celebrationCanvas');
    if (!canvas) return;
    stopCelebrationCanvas();

    if (prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    const DPR = window.devicePixelRatio || 1;
    const colors = ['#D9822B', '#F0A94F', '#C4552D', '#D4AF37', '#FFF6E8', '#F5D98B', '#FFE4A0', '#FFFFFF'];
    let particles = [];
    let sparkles = [];

    function resize() {
      canvas.width = window.innerWidth * DPR;
      canvas.height = window.innerHeight * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    function addParticle(x, y, opts = {}) {
      const angle = opts.angle ?? Math.random() * Math.PI * 2;
      const speed = opts.speed ?? (3 + Math.random() * 6);
      const type = opts.type ?? (Math.random() < .35 ? 'confetti' : Math.random() < .55 ? 'star' : 'petal');
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (opts.lift ?? 0),
        size: opts.size ?? (4 + Math.random() * 6),
        color: opts.color ?? colors[Math.floor(Math.random() * colors.length)],
        type,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - .5) * 0.25,
        life: 1,
        decay: opts.decay ?? (0.004 + Math.random() * 0.008),
        gravity: opts.gravity ?? (0.05 + Math.random() * 0.04),
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: .08 + Math.random() * .06,
      });
    }

    function megaBurst(x, y, count = 80) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
        addParticle(x, y, {
          angle,
          speed: 4 + Math.random() * 10,
          lift: 2 + Math.random() * 3,
          type: i % 3 === 0 ? 'star' : i % 3 === 1 ? 'confetti' : 'petal',
        });
      }
    }

    function drawStar(cx, cy, r, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
        const method = i === 0 ? 'moveTo' : 'lineTo';
        ctx[method](cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function drawParticle(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = Math.max(p.life, 0);

      if (p.type === 'confetti') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * .6, -p.size * .3, p.size * 1.2, p.size * .6);
      } else if (p.type === 'star') {
        drawStar(0, 0, p.size * .8, p.color, p.life);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function addSparkle() {
      sparkles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight * .7,
        size: 1 + Math.random() * 2.5,
        life: 0,
        maxLife: 40 + Math.random() * 60,
        twinkle: Math.random() * Math.PI * 2,
      });
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    megaBurst(w / 2, h * .38, 100);

    const burstInterval = setInterval(() => {
      const bw = window.innerWidth;
      const bh = window.innerHeight;
      const x = bw * (.15 + Math.random() * .7);
      const y = bh * (.2 + Math.random() * .35);
      megaBurst(x, y, 40 + Math.floor(Math.random() * 30));
      for (let i = 0; i < 8; i++) addSparkle();
    }, prefersReducedMotion ? 1200 : 450);

    const sideInterval = setInterval(() => {
      const bw = window.innerWidth;
      const bh = window.innerHeight;
      const fromLeft = Math.random() > .5;
      for (let i = 0; i < 12; i++) {
        addParticle(fromLeft ? -10 : bw + 10, bh * Math.random(), {
          angle: fromLeft ? (-Math.PI / 2 + Math.random() * Math.PI) : (-Math.PI / 2 - Math.random() * Math.PI),
          speed: 5 + Math.random() * 4,
          type: 'confetti',
        });
      }
    }, 700);

    const startTime = performance.now();

    function animate(now) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      particles.forEach(p => {
        p.wobble += p.wobbleSpeed;
        p.vx += Math.sin(p.wobble) * 0.08;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.life -= p.decay;
        drawParticle(p);
      });
      particles = particles.filter(p => p.life > 0 && p.y < window.innerHeight + 60);

      sparkles.forEach(s => {
        s.life++;
        const progress = s.life / s.maxLife;
        const alpha = progress < .3 ? progress / .3 : progress > .7 ? (1 - progress) / .3 : 1;
        ctx.save();
        ctx.globalAlpha = alpha * .9;
        ctx.fillStyle = '#FFF6E8';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      sparkles = sparkles.filter(s => s.life < s.maxLife);

      if (now - startTime < durationMs || particles.length > 0) {
        celebrationAnimId = requestAnimationFrame(animate);
      } else {
        cleanup();
      }
    }

    function cleanup() {
      clearInterval(burstInterval);
      clearInterval(sideInterval);
      window.removeEventListener('resize', resize);
      celebrationAnimId = null;
      celebrationCleanup = null;
    }

    celebrationCleanup = cleanup;
    celebrationAnimId = requestAnimationFrame(animate);
    setTimeout(cleanup, durationMs);
  }

  /* ---------- Validation légère des formulaires ---------- */
  function validateField(field) {
    const wrapErr = field.parentElement.querySelector('.field-error');
    let msg = '';
    const val = field.value.trim();
    if (field.hasAttribute('required') && !val) {
      msg = 'Ce champ est requis.';
    } else if (field.type === 'tel' && val && !/[0-9]{6,}/.test(val.replace(/[\s+]/g, ''))) {
      msg = 'Numéro de téléphone invalide.';
    }
    field.classList.toggle('is-invalid', !!msg);
    if (wrapErr) wrapErr.textContent = msg;
    return !msg;
  }

  function validateForm(form) {
    let ok = true;
    form.querySelectorAll('.field[required]').forEach(f => {
      if (!validateField(f)) ok = false;
    });
    return ok;
  }

  const FIJ_CONTACTS = [
    { label: 'PK10', phone: '621645870' },
    { label: 'PK11', phone: '691154154' },
    { label: 'Logbessou / IUC', phone: '689495340' },
    { label: 'Makepe — Station Gulphin', phone: '697319941' },
    { label: 'Bonabéri — Château', phone: '675195340' },
    { label: 'Akwa', phone: '695071750' },
    { label: 'Nouvelle Route Cité', phone: '640096823' },
    { label: 'Commissariat 7e', phone: '656942526' },
    { label: 'Bonamoussadi — Santa Lucia', phone: '658095973' },
    { label: 'Bonapriso', phone: '687023639' },
  ];

  const DEPT_CONTACTS = [
    { label: 'Protocol', phone: '656849995', desc: 'Assurer le protocole et l\'organisation lors des activités de l\'église.' },
    { label: 'Intercession', phone: '697155900', desc: 'Porter l\'église et la communauté devant Dieu en prière.' },
    { label: 'Accueil', phone: '658638964', desc: 'Le premier sourire, la première main tendue à chaque visiteur.' },
    { label: 'Évangélisation', phone: '659860452', desc: 'Partager l\'Évangile et inviter les âmes à découvrir Christ.' },
    { label: 'Rédaction', phone: '697085002', desc: 'Rédiger et valoriser les contenus écrits de l\'église.' },
    { label: 'MLA', phone: '689206450', desc: 'Ministère de Louange et de l\'Adoration : conduire le peuple vers Dieu.' },
    { label: 'Logistique et Sécurité', phone: '658284942', desc: 'Assurer la logistique et la sécurité de chaque rencontre.' },
    { label: 'Intégration', phone: '691403854', desc: 'Accueillir et intégrer chaque nouveau venu dans la famille EJP.' },
    { label: 'Finances', phone: '696811246', desc: 'Assurer une gestion saine et transparente des ressources financières.' },
    { label: 'Entretien', phone: '694806848', desc: 'Préparer et maintenir un cadre propre, digne et fonctionnel.' },
    { label: 'Média (RS, COM et Créa)', phone: '696512725', desc: 'Animer les réseaux sociaux, la communication et la création de contenus.' },
    { label: 'Régie et sono vidéo', phone: '620973990', desc: 'Gérer la régie, le son et la vidéo à chaque service.' },
    { label: 'Coordination', phone: '690682923', desc: 'Organiser et synchroniser les équipes pour un service harmonieux.' },
  ];

  const fijSelect = document.getElementById('fijChoice');
  if (fijSelect) {
    FIJ_CONTACTS.forEach(({ label, phone }) => {
      const option = document.createElement('option');
      option.value = phone;
      option.textContent = label;
      fijSelect.appendChild(option);
    });
  }

  const deptSelect = document.getElementById('deptChoice');
  if (deptSelect) {
    DEPT_CONTACTS.forEach(({ label, phone }) => {
      const option = document.createElement('option');
      option.value = phone;
      option.textContent = label;
      deptSelect.appendChild(option);
    });
  }

  const deptDropdownMenu = document.getElementById('deptDropdownMenu');
  if (deptDropdownMenu) {
    DEPT_CONTACTS.forEach(({ label, phone, desc }) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'servir-dropdown-item';
      item.role = 'option';
      item.dataset.value = label;
      item.dataset.desc = desc;
      item.dataset.phone = phone;
      item.textContent = label;
      deptDropdownMenu.appendChild(item);
    });
  }

  document.querySelectorAll('form[data-form]').forEach(form => {
    // feedback en temps réel après une première erreur
    form.querySelectorAll('.field').forEach(f => {
      f.addEventListener('blur', () => { if (f.classList.contains('is-invalid')) validateField(f); });
      f.addEventListener('input', () => { if (f.classList.contains('is-invalid')) validateField(f); });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateForm(form)) {
        form.querySelector('.field.is-invalid')?.focus();
        showToast('Merci de corriger les champs en rouge.');
        return;
      }

      const name = form.getAttribute('data-form');
      const modal = form.closest('.modal-overlay');

      if (name === 'contact') {
        const CHURCH_WHATSAPP = '237678985240';
        const nom = form.querySelector('#contactName').value;
        const tel = form.querySelector('#contactPhone').value;
        const message = form.querySelector('#contactMessage').value;
        const texte =
          `Bonjour EJP Douala,\n` +
          `Nom : ${nom}\n` +
          `Téléphone : ${tel}\n` +
          `Message : ${message}`;
        window.open(`https://wa.me/${CHURCH_WHATSAPP}?text=${encodeURIComponent(texte)}`, '_blank');
        if (modal) closeModal(modal);
        form.reset();
        showToast("WhatsApp va s'ouvrir, il ne reste qu'à appuyer sur Envoyer !");
        return;
      }

      if (name === 'fij') {
        const nom = form.querySelector('#fijName').value;
        const tel = form.querySelector('#fijPhone').value;
        const quartier = form.querySelector('#fijQuartier').value;
        const fijOption = form.querySelector('#fijChoice').selectedOptions[0];
        const fijLabel = fijOption?.textContent || '';
        const fijPhone = fijOption?.value || '';
        const texte =
          `Bonjour,\n` +
          `Je souhaite rejoindre une FIJ.\n` +
          `Nom : ${nom}\n` +
          `Téléphone : ${tel}\n` +
          `Quartier : ${quartier}\n` +
          `FIJ souhaitée : ${fijLabel}`;
        window.open(`https://wa.me/237${fijPhone}?text=${encodeURIComponent(texte)}`, '_blank');
        if (modal) closeModal(modal);
        form.reset();
        showToast("WhatsApp va s'ouvrir, il ne reste qu'à appuyer sur Envoyer !");
        return;
      }

      if (name === 'departement') {
        const nom = form.querySelector('#deptName').value;
        const tel = form.querySelector('#deptPhone').value;
        const motivation = form.querySelector('#deptMotivation').value;
        const deptOption = form.querySelector('#deptChoice').selectedOptions[0];
        const deptLabel = deptOption?.textContent || '';
        const deptPhone = deptOption?.value || '';
        const texte =
          `Bonjour,\n` +
          `Je souhaite intégrer un département à l'EJP Douala.\n` +
          `Nom : ${nom}\n` +
          `Téléphone : ${tel}\n` +
          `Département souhaité : ${deptLabel}\n` +
          `Motivation : ${motivation}`;
        window.open(`https://wa.me/237${deptPhone}?text=${encodeURIComponent(texte)}`, '_blank');
        if (modal) closeModal(modal);
        form.reset();
        showToast("WhatsApp va s'ouvrir, il ne reste qu'à appuyer sur Envoyer !");
        return;
      }

      if (modal) closeModal(modal);
      form.reset();
      showToast('Merci, votre formulaire a bien été envoyé.');
    });
  });


  /* ---------- Gallery cinématique premium ---------- */
  const GALLERY_IMAGES = Array.from({ length: 29 }, (_, i) => {
    const num = i + 1;
    return {
      src: `assets/images/gallery/gallery-${num}.jpg`,
      alt: `Photo ${num} — La vie à l'EJP Douala`,
      caption: `La vie à l'EJP — photo ${num}`,
    };
  });

  const galleryRoot = document.getElementById('galleryCinematic');
  const galleryStage = document.getElementById('galleryStage');
  const gallerySideLeft = document.getElementById('gallerySideLeft');
  const gallerySideRight = document.getElementById('gallerySideRight');
  const galleryMosaic = document.getElementById('galleryMosaic');
  const galleryFilmstrip = document.getElementById('galleryFilmstrip');
  const galleryProgress = document.getElementById('galleryProgress');
  const galleryCurrent = document.getElementById('galleryCurrent');
  const galleryTotal = document.getElementById('galleryTotal');
  const galleryPrev = document.getElementById('galleryPrev');
  const galleryNext = document.getElementById('galleryNext');
  const galleryStageHit = document.getElementById('galleryStageHit');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  let resumeGalleryAutoplay = null;

  if (galleryRoot && galleryStage && GALLERY_IMAGES.length) {
    const SLIDE_MS = 6500;
    const KB_VARIANTS = 6;
    let current = 0;
    let timer = null;
    let progressRaf = null;
    let slideStart = 0;
    let isPaused = false;
    let isVisible = false;

    galleryTotal.textContent = GALLERY_IMAGES.length;

    const kbClass = (index) => `kb-${(index % KB_VARIANTS) + 1}`;

    const buildCrossfadeSlides = (container, indices, prefix) => {
      indices.forEach((imgIndex, slideIndex) => {
        const slide = document.createElement('div');
        slide.className = `${prefix}-slide${slideIndex === 0 ? ' is-active' : ''}`;
        slide.dataset.index = String(imgIndex);
        const img = document.createElement('img');
        img.src = GALLERY_IMAGES[imgIndex].src;
        img.alt = GALLERY_IMAGES[imgIndex].alt;
        img.loading = slideIndex === 0 ? 'eager' : 'lazy';
        img.className = kbClass(imgIndex);
        slide.appendChild(img);
        container.appendChild(slide);
      });
      return container.querySelectorAll(`.${prefix}-slide`);
    };

    GALLERY_IMAGES.forEach((item, index) => {
      const slide = document.createElement('div');
      slide.className = `gallery-slide${index === 0 ? ' is-active' : ''}`;
      slide.dataset.index = String(index);
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.alt;
      img.loading = index < 3 ? 'eager' : 'lazy';
      img.className = kbClass(index);
      slide.appendChild(img);
      galleryStage.appendChild(slide);
    });
    const mainSlides = galleryStage.querySelectorAll('.gallery-slide');

    const sideFrameConfigs = [
      { side: gallerySideLeft, indices: [4, 8, 12, 16] },
      { side: gallerySideRight, indices: [20, 24, 28, 31] },
    ];
    const sidePlayers = sideFrameConfigs.map(({ side, indices }) => {
      if (!side) return null;
      indices.slice(0, 2).forEach((startIndex) => {
        const frame = document.createElement('div');
        frame.className = 'gallery-side-frame';
        const subset = indices.map((offset, i) => (startIndex + i * 4) % GALLERY_IMAGES.length);
        buildCrossfadeSlides(frame, subset.slice(0, 4), 'gallery-side');
        side.appendChild(frame);
      });
      return Array.from(side.querySelectorAll('.gallery-side-frame'));
    }).flat().filter(Boolean);

    const mosaicIndices = [1, 5, 9, 13, 17, 21, 25, 28];
    mosaicIndices.forEach((startIndex, cellIndex) => {
      const cell = document.createElement('div');
      cell.className = 'gallery-mosaic-cell';
      cell.dataset.caption = GALLERY_IMAGES[startIndex].caption;
      const subset = Array.from({ length: 4 }, (_, i) => (startIndex + i * 3) % GALLERY_IMAGES.length);
      buildCrossfadeSlides(cell, subset, 'gallery-mosaic');
      cell.addEventListener('click', () => goTo((startIndex + cellIndex) % GALLERY_IMAGES.length, true));
      galleryMosaic.appendChild(cell);
    });
    const mosaicCells = galleryMosaic.querySelectorAll('.gallery-mosaic-cell');

    GALLERY_IMAGES.forEach((item, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `gallery-thumb${index === 0 ? ' is-active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-label', item.caption);
      btn.dataset.index = String(index);
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = '';
      img.loading = index < 8 ? 'eager' : 'lazy';
      btn.appendChild(img);
      btn.addEventListener('click', () => goTo(index, true));
      galleryFilmstrip.appendChild(btn);
    });
    const thumbs = galleryFilmstrip.querySelectorAll('.gallery-thumb');

    const restartKenBurns = (img, index) => {
      if (prefersReducedMotion || !img) return;
      img.className = kbClass(index);
      img.style.animation = 'none';
      void img.offsetWidth;
      img.style.animation = '';
    };

    const setSideFrameActive = (frame, offset) => {
      const slides = frame.querySelectorAll('.gallery-side-slide');
      if (!slides.length) return;
      const activeIndex = offset % slides.length;
      slides.forEach((slide, i) => {
        const on = i === activeIndex;
        slide.classList.toggle('is-active', on);
        if (on) restartKenBurns(slide.querySelector('img'), Number(slide.dataset.index));
      });
      frame.classList.toggle('is-active', true);
    };

    const setMosaicActive = (cell, offset) => {
      const slides = cell.querySelectorAll('.gallery-mosaic-slide');
      if (!slides.length) return;
      const activeIndex = offset % slides.length;
      slides.forEach((slide, i) => {
        const on = i === activeIndex;
        slide.classList.toggle('is-active', on);
        if (on) restartKenBurns(slide.querySelector('img'), Number(slide.dataset.index));
      });
      cell.classList.toggle('is-active', true);
    };

    const scrollFilmstrip = (thumb, smooth = true) => {
      if (!galleryFilmstrip || !thumb) return;
      const strip = galleryFilmstrip;
      const targetLeft = thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2;
      strip.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: smooth && !prefersReducedMotion ? 'smooth' : 'auto',
      });
    };

    const updateUI = (scrollThumb = false) => {
      galleryCurrent.textContent = String(current + 1);
      thumbs.forEach((thumb, i) => thumb.classList.toggle('is-active', i === current));
      if (scrollThumb) scrollFilmstrip(thumbs[current]);
    };

    const animateProgress = (timestamp) => {
      if (!isVisible || isPaused) return;
      if (!slideStart) slideStart = timestamp;
      const elapsed = timestamp - slideStart;
      const pct = Math.min(100, (elapsed / SLIDE_MS) * 100);
      galleryProgress.style.width = `${pct}%`;
      if (elapsed < SLIDE_MS) progressRaf = requestAnimationFrame(animateProgress);
    };

    const resetProgress = () => {
      slideStart = 0;
      galleryProgress.style.width = '0%';
      if (progressRaf) cancelAnimationFrame(progressRaf);
      if (isVisible && !isPaused && !prefersReducedMotion) {
        progressRaf = requestAnimationFrame(animateProgress);
      } else if (isVisible && !isPaused) {
        galleryProgress.style.width = '100%';
      }
    };

    const goTo = (index, manual = false) => {
      if (index === current && manual) return;
      const prev = current;
      current = (index + GALLERY_IMAGES.length) % GALLERY_IMAGES.length;

      mainSlides[prev]?.classList.remove('is-active');
      mainSlides[prev]?.classList.add('is-leaving');
      mainSlides[current]?.classList.add('is-active');
      restartKenBurns(mainSlides[current]?.querySelector('img'), current);

      setTimeout(() => mainSlides[prev]?.classList.remove('is-leaving'), 2800);

      sidePlayers.forEach((frame, i) => setSideFrameActive(frame, current + i));
      mosaicCells.forEach((cell, i) => setMosaicActive(cell, current + i));

      updateUI(manual);
      resetProgress();

      if (manual) restartAutoplay();
    };

    const tick = () => goTo(current + 1);

    const restartAutoplay = () => {
      clearInterval(timer);
      if (!isVisible || isPaused || GALLERY_IMAGES.length < 2) return;
      timer = setInterval(tick, SLIDE_MS);
      resetProgress();
    };

    const openLightbox = (index) => {
      const item = GALLERY_IMAGES[index];
      if (!lightbox || !lightboxImg || !item) return;
      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt;
      lightboxImg.classList.remove('is-missing');
      if (lightboxCaption) lightboxCaption.textContent = item.caption;
      lightbox.classList.remove('hidden', 'pointer-events-none');
      requestAnimationFrame(() => lightbox.classList.add('is-open'));
      document.body.style.overflow = 'hidden';
      isPaused = true;
      clearInterval(timer);
    };

    galleryPrev?.addEventListener('click', () => goTo(current - 1, true));
    galleryNext?.addEventListener('click', () => goTo(current + 1, true));
    galleryStageHit?.addEventListener('click', () => openLightbox(current));

    galleryRoot.addEventListener('mouseenter', () => {
      isPaused = true;
      clearInterval(timer);
      if (progressRaf) cancelAnimationFrame(progressRaf);
    });
    galleryRoot.addEventListener('mouseleave', () => {
      isPaused = false;
      restartAutoplay();
    });

    document.addEventListener('keydown', (e) => {
      if (!galleryRoot.matches(':hover') && !lightbox?.classList.contains('is-open')) return;
      if (e.key === 'ArrowLeft') goTo(current - 1, true);
      if (e.key === 'ArrowRight') goTo(current + 1, true);
    });

    const galleryObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isVisible = entry.isIntersecting;
        if (isVisible) restartAutoplay();
        else {
          clearInterval(timer);
          if (progressRaf) cancelAnimationFrame(progressRaf);
        }
      });
    }, { threshold: 0.25 });
    galleryObserver.observe(galleryRoot);

    mosaicCells.forEach((cell) => {
      cell.addEventListener('dblclick', () => {
        const active = cell.querySelector('.gallery-mosaic-slide.is-active');
        const index = Number(active?.dataset.index ?? cell.dataset.index ?? current);
        openLightbox(index);
      });
    });

    updateUI();
    sidePlayers.forEach((frame, i) => setSideFrameActive(frame, i));
    mosaicCells.forEach((cell, i) => setMosaicActive(cell, i));

    resumeGalleryAutoplay = () => {
      isPaused = false;
      restartAutoplay();
    };
  }

  /* ---------- Gallery lightbox ---------- */
  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => lightbox.classList.add('hidden'), 300);
    resumeGalleryAutoplay?.();
  };
  document.getElementById('lightboxClose')?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  document.querySelectorAll('[data-lightbox]').forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      if (!img || !lightboxImg) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxImg.classList.toggle('is-missing', img.classList.contains('is-missing'));
      if (lightboxCaption) lightboxCaption.textContent = item.getAttribute('data-caption') || '';
      lightbox.classList.remove('hidden', 'pointer-events-none');
      requestAnimationFrame(() => lightbox.classList.add('is-open'));
      document.body.style.overflow = 'hidden';
    });
  });

  /* ---------- Section Servir : sélection ministère ---------- */
  const servirState = { dept: null, deptDesc: '', phone: null };
  const deptDropdown = document.getElementById('deptDropdown');
  const servirResult = document.getElementById('servirResult');
  const servirApplyBtn = document.getElementById('servirApplyBtn');

  const showServirResult = () => {
    if (!servirState.dept) return;
    const title = document.getElementById('servirResultTitle');
    const desc = document.getElementById('servirResultDesc');
    if (title) title.textContent = servirState.dept;
    if (desc) desc.textContent = servirState.deptDesc;
    servirResult.hidden = false;
    if (servirApplyBtn) servirApplyBtn.disabled = false;
  };

  const closeAllServirDropdowns = () => {
    document.querySelectorAll('.servir-dropdown.is-open').forEach(drop => {
      drop.classList.remove('is-open');
      const menu = drop.querySelector('.servir-dropdown-menu');
      const trigger = drop.querySelector('.servir-dropdown-trigger');
      if (menu) menu.hidden = true;
      trigger?.setAttribute('aria-expanded', 'false');
    });
  };

  const initServirDropdown = (root, onSelect) => {
    if (!root) return;
    const trigger = root.querySelector('.servir-dropdown-trigger');
    const menu = root.querySelector('.servir-dropdown-menu');
    const valueEl = root.querySelector('.servir-field-value');
    if (!trigger || !menu || !valueEl) return;

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = root.classList.contains('is-open');
      closeAllServirDropdowns();
      if (!isOpen) {
        root.classList.add('is-open');
        menu.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
      }
    });

    menu.querySelectorAll('.servir-dropdown-item').forEach(item => {
      item.addEventListener('click', () => {
        const value = item.dataset.value || item.textContent.trim();
        const desc = item.dataset.desc || '';
        const phone = item.dataset.phone || '';
        valueEl.textContent = value;
        valueEl.classList.remove('is-placeholder');
        menu.querySelectorAll('.servir-dropdown-item').forEach(i => i.classList.remove('is-selected'));
        item.classList.add('is-selected');
        closeAllServirDropdowns();
        onSelect(value, desc, phone);
      });
    });
  };

  initServirDropdown(deptDropdown, (value, desc, phone) => {
    servirState.dept = value;
    servirState.deptDesc = desc;
    servirState.phone = phone;
    showServirResult();
  });

  document.getElementById('servirApplyBtn')?.addEventListener('click', () => {
    const select = document.getElementById('deptChoice');
    if (select && servirState.phone) {
      select.value = servirState.phone;
    }
    openModal('modal-departement');
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.servir-dropdown')) closeAllServirDropdowns();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllServirDropdowns();
  });

  /* ---------- Current year in footer ---------- */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Derniers cultes du dimanche (YouTube ICC TV Douala) ---------- */
  const loadLatestSundayCultes = async () => {
    const players = [...document.querySelectorAll('[data-culte-player]')];
    const captions = [...document.querySelectorAll('[data-culte-caption]')];
    if (!players.length) return;

    try {
      const response = await fetch('/api/latest-cultes');
      if (!response.ok) return;

      const data = await response.json();
      const videos = Array.isArray(data?.videos) ? data.videos.slice(0, players.length) : [];
      if (!videos.length) return;

      videos.forEach((video, index) => {
        const player = players[index];
        if (!player || !video?.id) return;

        player.src = `https://www.youtube-nocookie.com/embed/${video.id}`;
        player.title = video.title || 'Culte de célébration EJP Douala';

        const caption = captions[index];
        if (caption && video.title) caption.textContent = video.title;
      });
    } catch {
      // Conserve les lecteurs de secours déjà présents dans le HTML.
    }
  };

  loadLatestSundayCultes();

});
