/**
 * MUHAMMAD MUZAMMIL - MAIN PORTFOLIO CONTROLLER
 * Ultra-fast loading: lazy <img> thumbnails (zero <video> elements on initial load),
 * exact 1:1 project-to-video modal binding, faststart HD videos, and instant cleanup.
 */

document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initMobileMenu();
  renderCompactSelectedWorks();
  initWorksGalleryModal();
  initFilterTabs();
  initScrollAnimations();
  initContactModal();

  // Ensure direct contact cards and social links handle navigation cleanly without interference
  document.querySelectorAll('a.contact-info-card').forEach(link => {
    link.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  });
});

/* ==========================================================================
   STICKY HEADER & NAV HIGHLIGHT
   ========================================================================== */
function initStickyHeader() {
  const header = document.querySelector('.site-header');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!header) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }

      let current = '';
      sections.forEach((section) => {
        const sectionTop = section.offsetTop - 120;
        const sectionHeight = section.offsetHeight;
        if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
          current = section.getAttribute('id');
        }
      });

      navLinks.forEach((link) => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
          link.classList.add('active');
        }
      });
      ticking = false;
    });
  }, { passive: true });
}

/* ==========================================================================
   MOBILE HAMBURGER MENU
   ========================================================================== */
function initMobileMenu() {
  const toggleBtn = document.querySelector('.hamburger-toggle');
  const overlay = document.querySelector('.mobile-menu-overlay');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  if (!toggleBtn || !overlay) return;

  function toggleMenu() {
    const isOpen = toggleBtn.classList.toggle('is-active');
    overlay.classList.toggle('is-open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  toggleBtn.addEventListener('click', toggleMenu);

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (overlay.classList.contains('is-open')) {
        toggleMenu();
      }
    });
  });
}

/* ==========================================================================
   MAIN PAGE SELECTED WORKS & GALLERY RENDERING
   Uses crisp lazy-loaded <img> thumbnails (zero eager video downloads!)
   ========================================================================== */
let galleryRenderedCategory = null;

function renderCompactSelectedWorks() {
  const container = document.getElementById('selected-works-grid');
  if (!container) return;

  container.innerHTML = projectsData.map(p => createProjectCardHTML(p, true, true)).join('');
  attachProjectCardEvents(container);
}

function renderGalleryWorks(category = 'all') {
  const container = document.getElementById('gallery-works-grid');
  if (!container) return;

  if (galleryRenderedCategory === category && container.children.length > 0) {
    return;
  }
  galleryRenderedCategory = category;

  const filtered = category === 'all'
    ? projectsData
    : projectsData.filter(p => p.filterCategory === category);

  container.innerHTML = filtered.map(p => createProjectCardHTML(p, false, true)).join('');
  attachProjectCardEvents(container);
}

function createProjectCardHTML(p, isCompact = false, forceVisible = true) {
  const isVideo = Boolean(p.videoUrl && p.videoUrl.length > 0);

  if (p.id === 'edexora' || p.isWebProject || p.liveUrl) {
    const liveTarget = p.liveUrl || 'https://edexora-online-academy.vercel.app';
    const displayUrl = liveTarget.replace(/^https?:\/\//, '');
    return `
      <a href="${liveTarget}" target="_blank" rel="noopener noreferrer" class="project-card web-project-card size-${isCompact ? 'medium' : p.gridSize} ${forceVisible ? 'in-view' : ''}" data-project-id="${p.id}" data-live-url="${liveTarget}">
        <div class="project-media-wrapper web-media-wrapper">
          <img src="${p.posterUrl}?v=16" alt="${p.title}" class="project-img web-project-img" loading="lazy" decoding="async">
          <div class="project-media-overlay">
            <span class="project-number">${p.number}</span>
            <span class="project-hover-badge" style="display:inline-flex; align-items:center; gap:0.4rem;">
              VISIT WEBSITE <i class="fa-solid fa-arrow-up-right-from-square" style="font-size:0.75em;"></i>
            </span>
          </div>
        </div>
        <div class="project-info">
          <span class="project-category">${p.category}</span>
          <h3 class="project-title">${p.title}</h3>
          <p class="project-description">${p.description}</p>
          <div style="margin: 0.45rem 0;">
            <span class="card-direct-link" style="color: var(--accent-amber); font-size: 0.78rem; font-weight: 700; display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.3rem 0.65rem; border: 1px solid rgba(245, 158, 11, 0.5); border-radius: 6px; background: rgba(245, 158, 11, 0.12); word-break: break-all;">
              <i class="fa-solid fa-globe"></i> ${displayUrl} <i class="fa-solid fa-arrow-up-right-from-square" style="font-size: 0.68rem;"></i>
            </span>
          </div>
          <div class="project-tags-list">
            ${p.tags.map(t => `<span class="project-tag">${t}</span>`).join('')}
          </div>
        </div>
      </a>
    `;
  }

  return `
    <article class="project-card size-${isCompact ? 'medium' : p.gridSize} ${forceVisible ? 'in-view' : ''}" data-project-id="${p.id}" data-video-url="${isVideo ? p.videoUrl : ''}" role="button" tabindex="0" aria-label="Play ${p.title}">
      <div class="project-media-wrapper">
        <img src="${p.posterUrl}?v=16" alt="${p.title}" class="project-img" loading="lazy" decoding="async">
        ${isVideo ? `
          <div class="project-play-indicator" aria-hidden="true">
            <i class="fa-solid fa-play"></i>
          </div>
        ` : ''}
        <div class="project-media-overlay">
          <span class="project-number">${p.number}</span>
          <span class="project-hover-badge">WATCH VIDEO ↗</span>
        </div>
      </div>
      <div class="project-info">
        <span class="project-category">${p.category}</span>
        <h3 class="project-title">${p.title}</h3>
        <p class="project-description">${p.description}</p>
        <div class="project-tags-list">
          ${p.tags.map(t => `<span class="project-tag">${t}</span>`).join('')}
        </div>
      </div>
    </article>
  `;
}

function stopAllHoverPreviews() {
  document.querySelectorAll('video.hover-preview-video').forEach(v => stopAndDestroyVideo(v));
  document.querySelectorAll('video.hover-preview-video').forEach(v => v.remove());
}

function attachProjectCardEvents(container) {
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

  container.querySelectorAll('.project-card').forEach(card => {
    // Web project card (Edexora): native <a> tag handles external link cleanly
    if (card.tagName === 'A' || card.classList.contains('web-project-card') || card.getAttribute('data-project-id') === 'edexora') {
      card.addEventListener('click', () => {
        stopAllHoverPreviews();
      });
      return;
    }

    const mediaWrapper = card.querySelector('.project-media-wrapper');
    const id = card.getAttribute('data-project-id');
    const project = projectsData.find(p => p.id === id);

    if (!project) return;

    // Desktop-only lazy hover preview (waits 220ms before streaming, destroyed cleanly on mouseleave)
    if (!isTouchDevice && project.videoUrl && mediaWrapper) {
      let hoverTimer = null;
      let previewVideo = null;

      card.addEventListener('mouseenter', () => {
        hoverTimer = setTimeout(() => {
          if (document.getElementById('project-modal')?.classList.contains('is-open')) return;
          if (previewVideo) return;
          previewVideo = document.createElement('video');
          previewVideo.className = 'hover-preview-video';
          previewVideo.muted = true;
          previewVideo.loop = true;
          previewVideo.playsInline = true;
          previewVideo.preload = 'metadata';
          previewVideo.src = `${project.videoUrl}?v=16`;
          previewVideo.addEventListener('canplay', () => {
            if (previewVideo) {
              previewVideo.classList.add('is-ready');
              previewVideo.play().catch(() => {});
            }
          }, { once: true });
          mediaWrapper.insertBefore(previewVideo, mediaWrapper.querySelector('.project-media-overlay'));
        }, 220);
      });

      card.addEventListener('mouseleave', () => {
        if (hoverTimer) {
          clearTimeout(hoverTimer);
          hoverTimer = null;
        }
        if (previewVideo) {
          stopAndDestroyVideo(previewVideo);
          previewVideo.remove();
          previewVideo = null;
        }
      });
    }

    const openHandler = () => {
      stopAllHoverPreviews();
      if (project.id !== 'edexora' && !project.liveUrl) {
        openProjectModal(project);
      }
    };

    card.addEventListener('click', openHandler);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openHandler();
      }
    });
  });
}

/* ==========================================================================
   "SEE MY WORKS" GALLERY DRAWER MODAL
   ========================================================================== */
function closeGalleryModal(triggerHistoryBack = false) {
  const backdrop = document.getElementById('works-gallery-modal');
  if (!backdrop) return;
  backdrop.classList.remove('is-open');
  document.body.style.overflow = '';
  stopAllHoverPreviews();
  if (triggerHistoryBack && window.history.state && window.history.state.modal === 'works-gallery') {
    window.history.back();
  }
}

function initWorksGalleryModal() {
  const triggers = document.querySelectorAll('.trigger-works-gallery');
  const backdrop = document.getElementById('works-gallery-modal');
  const closeBtn = document.getElementById('works-gallery-close');

  if (!backdrop) return;

  triggers.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      stopAllHoverPreviews();
      renderGalleryWorks('all');
      backdrop.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      window.history.pushState({ modal: 'works-gallery' }, '');
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => closeGalleryModal(true));
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      closeGalleryModal(true);
    }
  });
}

/* ==========================================================================
   FILTER TABS CONTROLLER
   ========================================================================== */
function initFilterTabs() {
  const tabs = document.querySelectorAll('.filter-tab-btn');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const cat = tab.getAttribute('data-filter');
      stopAllHoverPreviews();
      renderGalleryWorks(cat);
    });
  });
}

/* ==========================================================================
   VIDEO CLEANUP HELPER (GUARANTEES NO AUDIO IN BACKGROUND)
   ========================================================================== */
function stopAndDestroyVideo(v) {
  if (!v) return;
  try {
    v.pause();
    v.muted = true;
    v.volume = 0;
    v.currentTime = 0;
    v.removeAttribute('src');
    const sources = v.querySelectorAll('source');
    sources.forEach(s => {
      s.removeAttribute('src');
      s.src = '';
    });
    v.load();
  } catch (e) {}
}

/* ==========================================================================
   PROJECT DETAIL MODAL (CASE STUDY)
   ========================================================================== */
function openProjectModal(project) {
  if (!project || project.id === 'edexora' || project.liveUrl) {
    if (project && project.liveUrl) {
      window.open(project.liveUrl, '_blank', 'noopener,noreferrer');
    }
    return;
  }

  // Ensure any previously running video is fully killed before opening a new one
  document.querySelectorAll('video').forEach(v => stopAndDestroyVideo(v));

  const backdrop = document.getElementById('project-modal');
  const container = backdrop.querySelector('.modal-content-container');

  const isVideo = Boolean(project.videoUrl && project.videoUrl.length > 0);
  const videoSrc = isVideo ? `${project.videoUrl}?v=16` : '';

  const html = `
    <div class="modal-top-nav">
      <button class="modal-back-btn" id="modal-back-btn">
        <i class="fa-solid fa-arrow-left"></i> BACK TO WORKS
      </button>
      <button class="modal-close-icon" id="modal-close" aria-label="Close modal">&times;</button>
    </div>

    <div class="modal-media-wrapper">
      ${isVideo ? `
        <div class="modal-video-loader" id="modal-video-loader">
          <i class="fa-solid fa-spinner fa-spin"></i>
        </div>
        <video controls autoplay loop playsinline webkit-playsinline preload="auto" class="modal-video" poster="${project.posterUrl}?v=16" src="${videoSrc}">
          Your browser does not support the video tag.
        </video>
      ` : `
        <img src="${project.posterUrl}" alt="${project.title}" style="width:100%; max-height:65vh; object-fit:contain;">
      `}
    </div>

    <div style="padding: 1.75rem 2rem;">
      <div class="modal-header-block" style="margin-bottom: 1.5rem;">
        <span class="modal-category" style="color:var(--accent-amber); font-weight:600; font-size:0.85rem; letter-spacing:0.1em; text-transform:uppercase;">${project.category} • ${project.year || '2026'}</span>
        <h2 class="modal-title" style="font-size: clamp(1.5rem, 3vw, 2.2rem); margin: 0.4rem 0 0.75rem 0; color: var(--text-primary); font-weight: 700;">${project.title}</h2>
      </div>

      <div class="modal-body-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
        <div>
          <h4 class="modal-section-title" style="color: var(--accent-amber); margin-bottom: 0.6rem; font-size: 0.9rem; letter-spacing: 0.08em; text-transform: uppercase;">About the Project</h4>
          <p class="modal-text" style="color: var(--text-secondary); line-height: 1.65; font-size: 0.95rem;">${project.description}</p>
        </div>

        <div>
          <h4 class="modal-section-title" style="color: var(--accent-amber); margin-bottom: 0.6rem; font-size: 0.9rem; letter-spacing: 0.08em; text-transform: uppercase;">Tools & Tags</h4>
          <div style="display:flex; flex-wrap:wrap; gap:0.5rem;">
            ${(project.tags || []).map(t => `<span style="border: 1px solid var(--border-amber); background: var(--bg-card); color: var(--text-primary); padding: 0.35rem 0.85rem; border-radius: 20px; font-size: 0.78rem; font-weight: 600;">${t}</span>`).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = html;
  backdrop.classList.add('is-open');
  document.body.style.overflow = 'hidden';

  window.history.pushState({ modal: 'project-detail' }, '');

  const modalVideo = container.querySelector('video.modal-video');
  const loader = container.querySelector('#modal-video-loader');
  if (modalVideo) {
    const hideLoader = () => {
      if (loader) loader.style.display = 'none';
    };
    modalVideo.addEventListener('canplay', hideLoader, { once: true });
    modalVideo.addEventListener('playing', hideLoader, { once: true });
    modalVideo.addEventListener('error', hideLoader, { once: true });
    modalVideo.load();
    const playPromise = modalVideo.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        modalVideo.muted = true;
        modalVideo.play().catch(() => {});
      });
    }
  }

  const backBtn = document.getElementById('modal-back-btn');
  const closeBtn = document.getElementById('modal-close');

  if (backBtn) backBtn.addEventListener('click', () => closeModal(true));
  if (closeBtn) closeBtn.addEventListener('click', () => closeModal(true));

  backdrop.onclick = (e) => {
    if (e.target === backdrop) closeModal(true);
  };

  window.onkeydown = (e) => {
    if (e.key === 'Escape') closeModal(true);
  };
}

function closeModal(triggerHistoryBack = false) {
  const backdrop = document.getElementById('project-modal');
  if (!backdrop) return;
  backdrop.classList.remove('is-open');

  backdrop.querySelectorAll('video').forEach(v => stopAndDestroyVideo(v));

  const container = backdrop.querySelector('.modal-content-container');
  if (container) {
    container.innerHTML = '';
  }

  stopAllHoverPreviews();

  const galleryModal = document.getElementById('works-gallery-modal');
  if (!galleryModal || !galleryModal.classList.contains('is-open')) {
    document.body.style.overflow = '';
  }

  if (triggerHistoryBack && window.history.state && window.history.state.modal === 'project-detail') {
    window.history.back();
  }
}

/* ==========================================================================
   GLOBAL BACK NAVIGATION & AUDIO SAFETY LISTENERS
   ========================================================================== */
window.addEventListener('popstate', () => {
  const projectModal = document.getElementById('project-modal');
  if (projectModal && projectModal.classList.contains('is-open')) {
    closeModal(false);
    return;
  }

  const galleryModal = document.getElementById('works-gallery-modal');
  if (galleryModal && galleryModal.classList.contains('is-open')) {
    closeGalleryModal(false);
    return;
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    document.querySelectorAll('video').forEach(v => {
      try { v.pause(); } catch (e) {}
    });
  }
});

window.addEventListener('pagehide', () => {
  document.querySelectorAll('video').forEach(v => {
    try { v.pause(); } catch (e) {}
  });
});

/* ==========================================================================
   SCROLL REVEAL ANIMATIONS
   ========================================================================== */
function initScrollAnimations() {
  const elements = document.querySelectorAll('.fade-up');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  elements.forEach(el => observer.observe(el));
}

/* ==========================================================================
   INTERACTIVE CONTACT FORM MODAL
   ========================================================================== */
function initContactModal() {
  const openBtns = document.querySelectorAll('.trigger-contact-modal');
  const backdrop = document.getElementById('contact-modal');
  const closeBtn = document.getElementById('contact-modal-close');
  const form = document.getElementById('contact-form');

  if (!backdrop) return;

  openBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      backdrop.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      backdrop.classList.remove('is-open');
      document.body.style.overflow = '';
    });
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      backdrop.classList.remove('is-open');
      document.body.style.overflow = '';
    }
  });

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      const nameInput = form.querySelector('input[name="name"]');
      const emailInput = form.querySelector('input[name="email"]');
      const projectInput = form.querySelector('input[name="project_type"]');
      const messageInput = form.querySelector('textarea[name="message"]');

      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const projectType = projectInput ? projectInput.value.trim() : 'General Inquiry';
      const message = messageInput ? messageInput.value.trim() : '';

      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> SENDING...';
      submitBtn.disabled = true;

      try {
        const response = await fetch('https://formsubmit.co/ajax/muzammilmuthu546@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            _subject: `⚡ New Project Request: ${name} (${projectType})`,
            _template: 'table',
            _captcha: 'false',
            "Client Name": name,
            "Client Email": email,
            "Project Type": projectType,
            "Message / Brief": message
          })
        });

        if (response.ok) {
          submitBtn.innerText = 'MESSAGE SENT ✓';
          submitBtn.style.backgroundColor = '#10b981';
          submitBtn.style.borderColor = '#10b981';

          setTimeout(() => {
            backdrop.classList.remove('is-open');
            document.body.style.overflow = '';
            form.reset();
            submitBtn.innerHTML = originalText;
            submitBtn.style.backgroundColor = '';
            submitBtn.style.borderColor = '';
            submitBtn.disabled = false;
          }, 2000);
        } else {
          throw new Error('FormSubmit response not ok');
        }
      } catch (err) {
        const mailtoUrl = `mailto:muzammilmuthu546@gmail.com?subject=${encodeURIComponent(`Project Request from ${name}`)}&body=${encodeURIComponent(`Client Name: ${name}\nClient Email: ${email}\nProject Type: ${projectType}\n\nMessage:\n${message}`)}`;
        window.location.href = mailtoUrl;

        submitBtn.innerText = 'OPENING MAIL APP...';
        setTimeout(() => {
          backdrop.classList.remove('is-open');
          document.body.style.overflow = '';
          form.reset();
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
        }, 2000);
      }
    });
  }
}
