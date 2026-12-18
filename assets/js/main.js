(() => {
  const projects = window.PORTFOLIO_PROJECTS || [];
  const grid = document.querySelector('#project-grid');
  const concepts = window.PORTFOLIO_CONCEPT_ART || [];
  const conceptGrid = document.querySelector('#concept-grid');
  const modal = document.querySelector('#case-modal');
  const modalBody = document.querySelector('#case-content');
  const gallery = document.querySelector('#lightbox');
  let activeGallery = [];
  let activeIndex = 0;

  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const safeExternal = url => /^https:\/\//i.test(url || '') ? url : '';
  const mediaFigure = (item, index, project) => `<button class="gallery-tile${item.kind === 'texture' ? ' gallery-tile--texture' : ''}" data-project="${esc(project.id)}" data-index="${index}" aria-label="Open image: ${esc(item.caption)}"><img loading="lazy" src="${esc(item.src)}" alt="${esc(item.alt)}"><span>${esc(item.caption)}</span></button>`;

  function renderProjects(filter = 'all') {
    const items = projects.filter(p => !p.assetOnly && (filter === 'all' || p.filters.includes(filter)));
    grid.innerHTML = items.map((p, ix) => `<article class="project-card" style="--card-order:${ix}" data-project="${esc(p.id)}"><button class="project-cover" data-open-project="${esc(p.id)}" aria-label="Open ${esc(p.title)} case study"><img loading="lazy" src="${esc(p.cover)}" alt="${esc(p.coverAlt)}"><span class="card-status">${esc(p.status)}</span><span class="cover-open">VIEW CASE STUDY <b aria-hidden="true">↗</b></span></button><div class="project-card-copy"><div class="project-overline"><span>${esc(p.category)}</span><span>${esc(p.engine)}</span></div><h3><button class="title-button" data-open-project="${esc(p.id)}">${esc(p.title)}</button></h3><p>${esc(p.summary)}</p><div class="card-bottom"><span>${esc(p.duration)}</span>${p.id === 'echoes-aethalgard' ? '<span class="play-teaser">PLAY MY GAME · DEMO COMING SOON</span>' : ''}<button data-open-project="${esc(p.id)}" class="arrow-link">Explore <span aria-hidden="true">↗</span></button></div></div></article>`).join('');
  }

  function openProject(id) {
    const p = projects.find(item => item.id === id);
    if (!p) return;
    modalBody.dataset.mediaProject = p.id;
    const repo = safeExternal(p.repoUrl);
    const play = safeExternal(p.playUrl);
    const clip = p.video && (/^https:\/\//i.test(p.video) || /^(assets\/|\.\/)/i.test(p.video)) ? p.video : '';
    const videoBlock = clip ? (/\.(mp4|webm|ogv)(\?.*)?$/i.test(clip) ? `<div class="case-video"><video controls preload="none" playsinline><source src="${esc(clip)}">Your browser does not support this video.</video></div>` : `<div class="case-video"><iframe src="${esc(clip)}" title="${esc(p.title)} gameplay or walkthrough" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>`) : `<div class="video-placeholder"><span class="play-icon">▶</span><strong>Gameplay / walkthrough footage</strong><p>Video placeholder — add a real clip in <code>assets/videos/</code> and update this project’s <code>video</code> field in <code>assets/js/projects.js</code>.</p></div>`;
    const extraVideoBlock = p.extraVideo && /^assets\/videos\/[a-z0-9_./-]+\.mp4$/i.test(p.extraVideo) ? `<div class="subhead selected-extra-heading"><h3>Wireframe turntable</h3></div><div class="case-video"><video controls preload="none" playsinline><source src="${esc(p.extraVideo)}" type="video/mp4">Your browser does not support this video.</video></div>` : '';
    const playBlock = (p.isArt || p.videoOnly) ? '' : play ? `<a class="button button-primary" href="${esc(play)}" target="_blank" rel="noopener">PLAY MY GAME <span aria-hidden="true">↗</span></a>` : `<span class="button button-disabled" aria-disabled="true">PLAY MY GAME · DEMO LINK COMING SOON</span>`;
    const repoBlock = repo ? `<a class="text-link" href="${esc(repo)}" target="_blank" rel="noopener">View project repository ↗</a>` : '';
    const relatedBlock = (Array.isArray(p.relatedProjects) ? p.relatedProjects : []).filter(item => item && projects.some(project => project.id === item.id)).map(item => `<button type="button" class="text-link project-text-link" data-open-project="${esc(item.id)}">${esc(item.label)} <span aria-hidden="true">↗</span></button>`).join('');
    modalBody.innerHTML = `<div class="case-hero${p.isArt ? ' case-hero--art' : ''}"><img src="${esc(p.cover)}" alt="${esc(p.coverAlt)}"><div class="case-hero-shade"></div><div class="case-title"><p class="eyebrow">${esc(p.category)} · ${esc(p.status)}</p><h2>${esc(p.title)}</h2><p>${esc(p.engine)} <span>·</span> ${esc(p.duration)}</p></div></div><div class="case-body"><div class="case-lead"><p>${esc(p.summary)}</p><div class="case-actions">${playBlock}${repoBlock}${relatedBlock}</div></div><div class="case-columns"><section><p class="eyebrow">MY RESPONSIBILITIES</p><p>${esc(p.role)}</p></section><section><p class="eyebrow">CHALLENGE & APPROACH</p><p><strong>Challenge:</strong> ${esc(p.challenge)}</p><p><strong>Approach:</strong> ${esc(p.approach)}</p></section></div><section class="case-video-section"><div class="subhead"><p class="eyebrow">IN MOTION</p><h3>${esc(p.videoHeading || 'See the project working')}</h3></div>${videoBlock}${extraVideoBlock}</section><section class="case-gallery-section"><div class="subhead"><p class="eyebrow">VISUAL BREAKDOWN</p><h3>Details, process & implementation</h3></div><div class="case-gallery${p.isArt ? ' case-gallery--art' : ''}${p.id === 'arena-shooter' ? ' case-gallery--arena' : ''}">${p.gallery.map((item,i)=>mediaFigure(item,i,p)).join('')}</div></section><div class="case-columns"><section><p class="eyebrow">FUNCTIONALITY / RESULTS</p><p>${esc(p.result)}</p><ul>${p.features.map(f=>`<li>${esc(f)}</li>`).join('')}</ul></section><section><p class="eyebrow">TOOLS</p><div class="tool-tags">${p.tools.map(t=>`<span>${esc(t)}</span>`).join('')}</div><p class="timeline-note"><strong>Timeline:</strong> ${esc(p.duration)}</p></section></div><p class="case-footnote">Media slots are clearly labeled until real project evidence is added. This page does not claim in-browser playability.</p></div>`;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    document.body.classList.add('dialog-open');
    modal.querySelector('.case-close').focus();
  }

  function openGallery(projectId, index) {
    const items = projectId === 'concept-art' ? concepts : projects.find(item => item.id === projectId)?.gallery;
    if (!items || !items.length) return;
    activeGallery = items;
    activeIndex = Number(index) || 0;
    showGalleryItem();
    gallery.showModal();
    document.body.classList.add('dialog-open');
  }
  function showGalleryItem() {
    const item = activeGallery[activeIndex];
    const img = gallery.querySelector('figure img');
    img.src = item.src; img.alt = item.alt;
    gallery.querySelector('figcaption').textContent = item.caption;
    gallery.querySelector('.lightbox-prev').disabled = activeGallery.length < 2;
    gallery.querySelector('.lightbox-next').disabled = activeGallery.length < 2;
  }
  function closeDialogs() {
    if (!modal.open && !gallery.open) document.body.classList.remove('dialog-open');
  }

  renderProjects();
  if (conceptGrid) conceptGrid.innerHTML = concepts.map((item, i) => mediaFigure(item, i, {id: 'concept-art'})).join('');
  document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(item => item.classList.toggle('active', item === button));
    renderProjects(button.dataset.filter);
  }));
  document.addEventListener('click', event => {
    const open = event.target.closest('[data-open-project]');
    if (open) openProject(open.dataset.openProject);
    const tile = event.target.closest('.gallery-tile');
    if (tile) openGallery(tile.dataset.project, tile.dataset.index);
  });
  modal.querySelector('.case-close').addEventListener('click', () => modal.close());
  modal.addEventListener('close', () => { modalBody.querySelectorAll('video').forEach(video => video.pause()); closeDialogs(); });
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
  gallery.querySelector('.lightbox-close').addEventListener('click', () => gallery.close());
  gallery.querySelector('.lightbox-prev').addEventListener('click', () => { activeIndex = (activeIndex - 1 + activeGallery.length) % activeGallery.length; showGalleryItem(); });
  gallery.querySelector('.lightbox-next').addEventListener('click', () => { activeIndex = (activeIndex + 1) % activeGallery.length; showGalleryItem(); });
  gallery.addEventListener('close', closeDialogs);
  gallery.addEventListener('click', e => { if (e.target === gallery) gallery.close(); });
  document.addEventListener('keydown', e => { if (gallery.open && e.key === 'ArrowRight') { activeIndex = (activeIndex + 1) % activeGallery.length; showGalleryItem(); } if (gallery.open && e.key === 'ArrowLeft') { activeIndex = (activeIndex - 1 + activeGallery.length) % activeGallery.length; showGalleryItem(); } });

  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');
  menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.setAttribute('aria-expanded','false'); nav.classList.remove('is-open'); }));

  const reveal = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); reveal.unobserve(entry.target); } }), {threshold: .1});
  const observeReveals = () => document.querySelectorAll('.capability, .breakdown-card, .project-card, .tool-feature, .about-copy').forEach(el => reveal.observe(el));
  observeReveals();
  document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => requestAnimationFrame(observeReveals)));
})();
