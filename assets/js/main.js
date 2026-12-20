(() => {
  'use strict';
  const projects = window.PORTFOLIO_PROJECTS || [];
  const concepts = window.PORTFOLIO_CONCEPT_ART || [];
  const byId = id => projects.find(p => p.id === id);
  const grid = document.querySelector('#project-grid');
  const assetGrid = document.querySelector('#asset-grid');
  const conceptGrid = document.querySelector('#concept-grid');
  const modal = document.querySelector('#case-modal');
  const modalBody = document.querySelector('#case-content');
  const gallery = document.querySelector('#lightbox');
  const stage = document.querySelector('#viewer-stage');
  const img = document.querySelector('#viewer-image');
  const viewerError = document.querySelector('#viewer-error');
  const viewerLoading = document.querySelector('#viewer-loading');
  const caption = document.querySelector('#viewer-caption');
  const count = document.querySelector('#viewer-count');
  const prev = gallery.querySelector('.lightbox-prev');
  const next = gallery.querySelector('.lightbox-next');
  const zoomOut = gallery.querySelector('[data-zoom="out"]');
  const zoomIn = gallery.querySelector('[data-zoom="in"]');
  const zoomReset = gallery.querySelector('[data-zoom="reset"]');
  const caseClose = modal.querySelector('.case-close');
  const lightboxClose = gallery.querySelector('.lightbox-close');
  let caseTrigger, galleryTrigger, savedY = null;
  let activeGallery = [], activeIndex = 0;
  let scale = 1, panX = 0, panY = 0, fittedW = 0, fittedH = 0;
  const points = new Map();
  let drag = null, pinch = null, hadMultiple = false, lastTap = 0;
  let imageReady = false;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const safeExternal = url => /^https:\/\//i.test(url || '') ? url : '';
  const source = url => /^(?:assets\/|\.\/|https:\/\/)/i.test(url || '') ? url : '';
  const mainOrder = ['textureforge','echoes-aethalgard','forgotten-sanctum','arena-shooter','biohazard-section-2319'];
  const assetOrder = ['skorvex','oblivion-gate','scrapbeak','controller','fantasy-prop','bug-zapper'];
  const sortBy = (order, a, b) => (order.indexOf(a.id) < 0 ? 999 : order.indexOf(a.id)) - (order.indexOf(b.id) < 0 ? 999 : order.indexOf(b.id));
  const previews = window.PORTFOLIO_PREVIEWS || {};
  const previewSizes = {
    feature: '(max-width: 640px) 94vw, (min-width: 1700px) 980px, 58vw',
    project: '(max-width: 640px) 94vw, (min-width: 1700px) 790px, 46vw',
    asset: '(max-width: 640px) 46vw, (min-width: 1700px) 510px, 30vw',
    gallery: '(max-width: 640px) 94vw, (max-width: 1050px) 44vw, 500px',
    caseCover: '(max-width: 640px) 94vw, (max-width: 1050px) 52vw, 560px'
  };
  const renderImage = (src, alt, sizes = previewSizes.gallery) => {
    const p = previews[src];
    const responsive = p ? `data-original="${esc(source(src))}" width="${p.width}" height="${p.height}"${p.srcset ? ` srcset="${esc(p.srcset)}" sizes="${esc(sizes)}"` : ''}` : '';
    return `<img loading="lazy" decoding="async" src="${esc(source(p?.src || src))}" alt="${esc(alt)}" ${responsive}>`;
  };
  // If a preview is missing, load the unchanged original instead.
  document.addEventListener('error', event => {
    const target = event.target;
    if (!(target instanceof HTMLImageElement) || !target.dataset.original) return;
    const original = target.dataset.original;
    delete target.dataset.original;
    target.removeAttribute('srcset');
    target.removeAttribute('sizes');
    target.src = source(original);
  }, true);
  const mediaFigure = (item, index, projectId) => `<button type="button" class="gallery-tile${item.kind === 'texture' ? ' gallery-tile--texture' : ''}" data-gallery-project="${esc(projectId)}" data-index="${index}" aria-label="Enlarge: ${esc(item.caption)}"><span class="gallery-thumb">${renderImage(item.src,item.alt)}<span class="enlarge-indicator" aria-hidden="true">⤢</span></span><span class="gallery-caption">${esc(item.caption)}</span></button>`;

  function renderProjects(filter='all') {
    const items = projects.filter(p => !p.assetOnly && (filter === 'all' || p.filters?.includes(filter))).sort((a,b) => sortBy(mainOrder,a,b));
    grid.innerHTML = items.map(p => `<article class="project-card${p.id==='textureforge'?' project-card--feature':''}" data-project="${esc(p.id)}" id="project-${esc(p.id)}">
      <button type="button" class="project-cover" data-open-project="${esc(p.id)}" aria-label="Open ${esc(p.title)} case study">${renderImage(p.cover,p.coverAlt,p.id==='textureforge'?previewSizes.feature:previewSizes.project)}</button>
      <div class="project-card-copy"><div class="project-overline"><span>${esc(p.category)}</span></div>
      <h3><button type="button" class="title-button" data-open-project="${esc(p.id)}">${esc(p.title)}</button></h3>
      <p>${esc(p.cardSummary || p.summary)}</p><div class="card-bottom"><span>${esc(p.status)}</span>
      <button type="button" data-open-project="${esc(p.id)}" class="arrow-link">View case study <span aria-hidden="true">↗</span></button></div></div></article>`).join('');
  }
  function renderAssets() {
    assetGrid.innerHTML = projects.filter(p=>p.assetOnly).sort((a,b)=>sortBy(assetOrder,a,b)).map(p=>`<article class="asset-card" data-project="${esc(p.id)}"><button type="button" class="asset-trigger" data-open-project="${esc(p.id)}" aria-label="Open ${esc(p.title)} asset breakdown"><span class="asset-media">${renderImage(p.cover,p.coverAlt,previewSizes.asset)}</span><span class="asset-copy"><strong>${esc(p.title)}</strong><small>${esc(p.category)}</small><span class="asset-view">View breakdown <span aria-hidden="true">↗</span></span></span></button></article>`).join('');
  }
  function getGallery(id) {
    if (id.endsWith('::cover')) {
      const p = byId(id.slice(0,-7));
      return p?.coverStandalone ? [{src:p.cover, alt:p.coverAlt, caption:p.coverCaption || p.title + ' · cover artwork'}] : [];
    }
    return id==='concept-art' ? concepts : byId(id)?.gallery || [];
  }
  function galleryGroups(p) {
    const groups = new Map();
    (p.gallery || []).forEach((item,i)=>{
      const g = item.group || 'Visual evidence';
      if (!groups.has(g)) groups.set(g,[]);
      groups.get(g).push(mediaFigure(item,i,p.id));
    });
    if (!groups.size) return '';
    return `<section class="case-gallery-section" aria-label="Project visual evidence"><div class="subhead"><h3>Visual breakdown</h3><p>Open any image to zoom and explore its details.</p></div>${Array.from(groups,([label,tiles])=>`<div class="evidence-group">${groups.size>1?`<h4>${esc(label)}</h4>`:''}<div class="case-gallery${p.isArt?' case-gallery--art':''}">${tiles.join('')}</div></div>`).join('')}</section>`;
  }
  function videoMarkup(url,title,poster) {
    if (!source(url)) return '';
    if (/\.(mp4|webm|ogv)(\?.*)?$/i.test(url)) return `<div class="case-video"><video controls preload="none" playsinline${poster ? ` poster="${esc(source(previews[poster]?.src || poster))}"` : ''} aria-label="${esc(title)}"><source src="${esc(url)}">Your browser does not support this video.</video></div>`;
    return /^https:\/\//i.test(url) ? `<div class="case-video"><iframe src="${esc(url)}" title="${esc(title)}" loading="lazy" allowfullscreen></iframe></div>` : '';
  }

  function lockPage() {
    if (savedY !== null) return;
    savedY = window.scrollY;
    document.body.style.setProperty('--page-lock-y',`-${savedY}px`);
    document.body.classList.add('dialog-open');
    document.documentElement.classList.add('dialog-lock');
  }
  function unlockPageIfDone() {
    if (modal.open || gallery.open || savedY === null) return;
    const y = savedY; savedY = null;
    document.body.classList.remove('dialog-open');
    document.body.style.removeProperty('--page-lock-y');
    document.documentElement.classList.remove('dialog-lock');
    const old = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior='auto';
    window.scrollTo(0,y);
    requestAnimationFrame(()=>{document.documentElement.style.scrollBehavior=old;});
  }
  function pauseVideos() { modalBody.querySelectorAll('video').forEach(v=>v.pause()); }
  function restoreFocus(element) { if (element?.isConnected) element.focus({preventScroll:true}); }

  function openProject(id, trigger) {
    const p = byId(id); if (!p) return;
    const wasOpen = modal.open;
    if (!wasOpen) caseTrigger = trigger || document.activeElement;
    pauseVideos();
    modalBody.dataset.mediaProject = p.id;
    const coverGalleryId = p.coverStandalone ? p.id + '::cover' : p.id;
    const coverIndex = p.coverStandalone ? 0 : (p.gallery||[]).findIndex(it=>it.src===(p.coverGallerySrc||p.cover));
    const coverImage = renderImage(p.cover,p.coverAlt,previewSizes.caseCover);
    const coverMarkup = coverIndex>=0 ? `<button type="button" class="case-cover-image" data-gallery-project="${esc(coverGalleryId)}" data-index="${coverIndex}" aria-label="Enlarge ${esc(p.title)} cover">${coverImage}<span class="enlarge-indicator" aria-hidden="true">⤢</span></button>` : `<div class="case-cover-image">${coverImage}</div>`;
    const play = safeExternal(p.playUrl);
    const repo = safeExternal(p.repoUrl);
    const links = [
      play&&!p.isArt ? `<a class="button button-primary" href="${esc(play)}" target="_blank" rel="noopener">Play the game ↗</a>` : '',
      repo ? `<a class="text-link" href="${esc(repo)}" target="_blank" rel="noopener">Project repository ↗</a>` : '',
      ...(Array.isArray(p.relatedProjects)?p.relatedProjects:[]).filter(item=>byId(item.id)).map(item=>`<button type="button" class="text-link project-text-link" data-open-project="${esc(item.id)}">${esc(item.label)} ↗</button>`)
    ].filter(Boolean).join('');
    const videoPosters = {
      'arena-shooter': 'assets/images/covers/arena-gameplay.webp',
      'skorvex': 'assets/images/Skorvex-Turntable-0029.png',
      'scrapbeak': 'assets/images/selected-assets/scrapbeak-render.jpg'
    };
    const videos = videoMarkup(p.video,p.videoHeading||p.title+' demonstration',videoPosters[p.id]);
    const extra = videoMarkup(p.extraVideo,p.title+' wireframe turntable',p.id==='scrapbeak'?'assets/images/selected-assets/scrapbeak-wireframe.jpg':null);
    modalBody.innerHTML = `<div class="case-header" data-project="${esc(p.id)}">${coverMarkup}
      <div class="case-heading"><p class="eyebrow">${esc(p.category)}</p><h2>${esc(p.title)}</h2><p class="case-meta">${esc(p.status)} · ${esc(p.engine)}</p><p class="case-timeline">${esc(p.duration)}</p></div></div>
      <div class="case-body"><div class="case-lead"><p>${esc(p.summary)}</p>${p.accessNote?`<p class="case-access-note">${esc(p.accessNote)}</p>`:''}${links?`<div class="case-actions">${links}</div>`:''}</div>
      <div class="case-columns"><section><h3>My responsibilities</h3><p>${esc(p.role)}</p></section><section><h3>Challenge &amp; approach</h3><p><strong>Challenge:</strong> ${esc(p.challenge)}</p><p><strong>Approach:</strong> ${esc(p.approach)}</p></section></div>
      ${videos||extra?`<section class="case-video-section"><div class="subhead"><h3>${esc(p.videoHeading||'In motion')}</h3></div>${videos}${extra?`<div class="subhead selected-extra-heading"><h4>Wireframe turntable</h4></div>${extra}`:''}</section>`:''}
      ${galleryGroups(p)}
      <div class="case-columns case-results"><section><h3>Results &amp; functionality</h3><p>${esc(p.result)}</p><ul>${(p.features||[]).map(f=>`<li>${esc(f)}</li>`).join('')}</ul></section><section><h3>Tools &amp; workflows</h3><div class="tool-tags">${(p.tools||[]).map(t=>`<span>${esc(t)}</span>`).join('')}</div></section></div></div>`;
    document.querySelector('#case-dialog-title').textContent = p.title;
    if (!wasOpen) { lockPage(); modal.showModal(); }
    modalBody.scrollTop = 0;
    caseClose.focus({preventScroll:true});
    requestAnimationFrame(()=>{modalBody.scrollTop=0;});
  }

  const clamp = (v,l,h) => Math.max(l,Math.min(h,v));
  function applyTransform() {
    const limitX = Math.max(0,(fittedW*scale-stage.clientWidth)/2);
    const limitY = Math.max(0,(fittedH*scale-stage.clientHeight)/2);
    panX = clamp(panX,-limitX,limitX); panY = clamp(panY,-limitY,limitY);
    img.style.transform = `translate3d(${panX}px,${panY}px,0) scale(${scale})`;
    zoomReset.textContent = Math.round(scale*100)+'%';
    zoomOut.disabled = !imageReady || scale<=1.001;
    zoomIn.disabled = !imageReady || scale>=4.999;
    zoomReset.disabled = !imageReady || scale<=1.001;
    stage.classList.toggle('is-zoomed',scale>1.001);
  }
  function fitImage() {
    if (!gallery.open || !imageReady || !img.naturalWidth) return;
    const factor = Math.min(stage.clientWidth/img.naturalWidth,stage.clientHeight/img.naturalHeight);
    fittedW = img.naturalWidth*factor;
    fittedH = img.naturalHeight*factor;
    img.style.width=fittedW+'px'; img.style.height=fittedH+'px';
    applyTransform();
  }
  function resetZoom() { scale=1; panX=panY=0; applyTransform(); }
  function zoomTo(value, anchorX=stage.clientWidth/2, anchorY=stage.clientHeight/2) {
    if (!imageReady) return;
    const old=scale, target=clamp(value,1,5);
    const x=anchorX-stage.clientWidth/2, y=anchorY-stage.clientHeight/2;
    panX=x-(x-panX)*target/old;
    panY=y-(y-panY)*target/old;
    scale=target; applyTransform();
  }
  function showGalleryItem() {
    const item=activeGallery[activeIndex]; if(!item) return;
    points.clear(); drag=null; pinch=null; hadMultiple=false; lastTap=0;
    imageReady=false; fittedW=fittedH=0; resetZoom();
    viewerError.hidden=true; viewerLoading.hidden=false; img.hidden=true;
    stage.setAttribute('aria-busy','true');
    img.alt=item.alt || item.caption || '';
    caption.textContent=item.caption || '';
    count.textContent=`${activeIndex+1} / ${activeGallery.length}`;
    prev.disabled=next.disabled=activeGallery.length<2;
    img.src=source(item.src);
    if(img.complete && img.naturalWidth) imageLoaded();
  }
  function openGallery(projectId,index,trigger) {
    const items=getGallery(projectId); if(!items.length) return;
    activeGallery=items;activeIndex=clamp(Number(index)||0,0,items.length-1);
    galleryTrigger=trigger||document.activeElement;
    if(!gallery.open){ lockPage(); gallery.showModal(); }
    showGalleryItem();lightboxClose.focus({preventScroll:true});
    requestAnimationFrame(fitImage);
  }
  function stepImage(delta) {
    if(activeGallery.length>1){activeIndex=(activeIndex+delta+activeGallery.length)%activeGallery.length;showGalleryItem();}
  }

  function imageLoaded() {
    if (!gallery.open) return;
    imageReady=true; viewerError.hidden=true; viewerLoading.hidden=true;
    img.hidden=false; stage.setAttribute('aria-busy','false');
    requestAnimationFrame(fitImage);
  }
  img.addEventListener('load',imageLoaded);
  img.addEventListener('error',()=>{
    if (!gallery.open) return;
    imageReady=false; img.hidden=true; viewerLoading.hidden=true; viewerError.hidden=false;
    stage.setAttribute('aria-busy','false'); applyTransform();
  });
  new ResizeObserver(()=>fitImage()).observe(stage);
  const localPoint=e=>{const r=stage.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};};
  const pair=()=>{const [a,b]=[...points.values()];return {distance:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};};
  stage.addEventListener('pointerdown',e=>{
    if(e.button!==0&&e.pointerType==='mouse')return;
    e.preventDefault(); const pt=localPoint(e); points.set(e.pointerId,pt);
    try{stage.setPointerCapture(e.pointerId);}catch{}
    if(points.size===1){drag={start:pt,last:pt,time:performance.now()};hadMultiple=false;}
    else if(points.size===2){hadMultiple=true;pinch=pair();}
  });
  stage.addEventListener('pointermove',e=>{
    if(!points.has(e.pointerId))return;
    const pt=localPoint(e);points.set(e.pointerId,pt);
    if(points.size===2&&pinch){const current=pair();if(pinch.distance>0) zoomTo(scale*current.distance/pinch.distance,pinch.x,pinch.y);
      panX+=current.x-pinch.x;panY+=current.y-pinch.y;applyTransform();pinch=current;
    }else if(points.size===1&&drag){if(scale>1.001){panX+=pt.x-drag.last.x;panY+=pt.y-drag.last.y;applyTransform();}drag.last=pt;}
  });
  function finishPointer(e,cancelled=false) {
    if(!points.has(e.pointerId))return;
    const pt=localPoint(e), before=points.size;
    points.delete(e.pointerId);
    try{if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);}catch{}
    if(points.size===1){const p=[...points.values()][0];drag={start:p,last:p,time:performance.now()};pinch=null;return;}
    if(!cancelled&&before===1&&drag&&!hadMultiple){
      const dx=pt.x-drag.start.x,dy=pt.y-drag.start.y;
      if(scale<=1.001 && Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.25) stepImage(dx<0?1:-1);
      else if(e.pointerType==='touch'&&Math.hypot(dx,dy)<12&&performance.now()-drag.time<300){
        const now=performance.now();if(now-lastTap<320){zoomTo(scale>1.001?1:2.5,pt.x,pt.y);lastTap=0;}else lastTap=now;
      }
    }
    if(!points.size){drag=null;pinch=null;hadMultiple=false;}
  }
  stage.addEventListener('pointerup',e=>finishPointer(e));
  stage.addEventListener('pointercancel',e=>finishPointer(e,true));
  stage.addEventListener('lostpointercapture',e=>{if(points.has(e.pointerId))finishPointer(e,true);});
  stage.addEventListener('dblclick',e=>{const p=localPoint(e);zoomTo(scale>1.001?1:2.5,p.x,p.y);});
  stage.addEventListener('wheel',e=>{if(!gallery.open)return;e.preventDefault();const p=localPoint(e);zoomTo(scale*Math.exp(-e.deltaY*.002),p.x,p.y);},{passive:false});

  renderProjects();renderAssets();
  conceptGrid.innerHTML=concepts.map((item,i)=>mediaFigure(item,i,'concept-art')).join('');
  document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{
    document.querySelectorAll('.filter').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});
    renderProjects(button.dataset.filter);
  }));
  document.addEventListener('click',event=>{
    const tile=event.target.closest('[data-gallery-project]');
    if(tile){openGallery(tile.dataset.galleryProject,tile.dataset.index,tile);return;}
    const open=event.target.closest('[data-open-project]');
    if(open)openProject(open.dataset.openProject,open);
  });
  caseClose.addEventListener('click',()=>modal.close());
  modal.addEventListener('close',()=>{pauseVideos();if(gallery.open)gallery.close();unlockPageIfDone();restoreFocus(caseTrigger);});
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
  // Native Escape is handled by the topmost dialog. Do not close both.
  lightboxClose.addEventListener('click',()=>gallery.close());
  gallery.addEventListener('close',()=>{points.clear();drag=pinch=null;imageReady=false;img.hidden=true;img.removeAttribute('src');viewerLoading.hidden=true;viewerError.hidden=true;stage.setAttribute('aria-busy','false');unlockPageIfDone();restoreFocus(galleryTrigger);});
  prev.addEventListener('click',()=>stepImage(-1));
  next.addEventListener('click',()=>stepImage(1));
  zoomIn.addEventListener('click',()=>zoomTo(scale*1.5));
  zoomOut.addEventListener('click',()=>zoomTo(scale/1.5));
  zoomReset.addEventListener('click',resetZoom);
  gallery.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'){e.preventDefault();stepImage(1);}
    else if(e.key==='ArrowLeft'){e.preventDefault();stepImage(-1);}
    else if(e.key==='+'||e.key==='='){e.preventDefault();zoomTo(scale*1.5);}
    else if(e.key==='-'){e.preventDefault();zoomTo(scale/1.5);}
    else if(e.key==='0'){e.preventDefault();resetZoom();}
  });

  const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('.primary-nav');
  function setMenu(open){menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('is-open',open);}
  menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open&&!gallery.open)setMenu(false);});
})();
