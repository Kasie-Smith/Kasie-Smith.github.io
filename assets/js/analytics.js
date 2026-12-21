/* Portfolio analytics: basic consent, production hostname only, no user IDs. */
(() => {
  'use strict';
  const ID = 'G-59YXL9LKDL';
  const KEY = 'ks-portfolio-analytics-consent-v1';
  const LIVE = location.protocol === 'https:' && location.hostname === 'kasie-smith.github.io';
  const privacySignal = navigator.globalPrivacyControl === true;
  const panel = document.getElementById('analytics-preferences');
  const settings = document.getElementById('analytics-settings');
  const allow = document.getElementById('analytics-allow');
  const deny = document.getElementById('analytics-deny');
  const dismiss = document.getElementById('analytics-dismiss');
  const status = document.getElementById('analytics-status');
  if (!panel || !settings || !allow || !deny || !dismiss || !status) return;
  let choice = null;
  let loaded = false;
  let started = false;
  try { choice = localStorage.getItem(KEY); } catch (_) { /* private browsing can block storage */ }
  if (choice !== 'allow' && choice !== 'deny') choice = null;
  const persist = value => {
    choice = value;
    try { localStorage.setItem(KEY,value); return true; } catch (_) { return false; }
  };
  const permitted = () => LIVE && !privacySignal && choice === 'allow' && started;
  // Keep attribution at origin granularity; never forward URL query strings or fragments.
  const pageURL = 'https://kasie-smith.github.io/';
  let referrer = '';
  try {
    const url = new URL(document.referrer);
    if (['http:', 'https:'].includes(url.protocol) && url.origin !== location.origin)
      referrer = url.origin + '/';
  } catch (_) {}
  const denied = {analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};
  const granted = {...denied, analytics_storage:'granted'};
  window['ga-disable-' + ID] = true;

  function start() {
    if (!LIVE || privacySignal || choice !== 'allow' || started) return;
    window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag('consent','default',denied);
    window.gtag('consent','update',granted);
    window.gtag('js',new Date());
    window.gtag('config',ID,{
      send_page_view:false,
      allow_google_signals:false,
      allow_ad_personalization_signals:false,
      page_location:pageURL,
      page_referrer:referrer,
      cookie_expires:15552000,
      cookie_update:false
    });
    started = true;
    window.gtag('event','page_view',{send_to:ID,page_location:pageURL,page_referrer:referrer,page_title:'Kasie Smith Portfolio'});
    const script = document.createElement('script');
    script.id = 'portfolio-google-analytics';
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(script);
    loaded = true;
  }
  function event(name, params) {
    if (!permitted() || typeof window.gtag !== 'function') return;
    window.gtag('event',name,{...params,send_to:ID,page_location:pageURL,page_referrer:referrer});
  }
  function clearAnalyticsCookies() {
    try {
      document.cookie.split(';').map(c=>c.split('=')[0].trim())
        .filter(name=>name==='_ga' || name.startsWith('_ga_'))
        .forEach(name=>{
          document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax';
          document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname + '; SameSite=Lax';
        });
    } catch (_) {}
  }
  function updateStatus() {
    status.textContent = privacySignal ? 'Your browser privacy signal keeps analytics off.'
      : !LIVE ? 'Local preview only — no analytics data is sent.'
      : choice === 'allow' ? 'Analytics is enabled.' : choice === 'deny' ? 'Analytics is disabled.' : '';
    status.hidden = !status.textContent;
    allow.disabled = privacySignal;
  }
  function hide(returnFocus=false) {
    panel.hidden = true;
    settings.setAttribute('aria-expanded','false');
    if (returnFocus) settings.focus({preventScroll:true});
  }
  function show(focus=false) {
    panel.hidden = false;
    settings.setAttribute('aria-expanded','true');
    updateStatus();
    // The initial prompt is non-modal and never steals focus.
    if (focus) (allow.disabled ? deny : allow).focus({preventScroll:true});
  }
  allow.addEventListener('click',()=>{
    if (privacySignal) return;
    persist('allow');
    start();
    hide();
  });
  deny.addEventListener('click',()=>{
    const reload = loaded;
    const saved = persist('deny');
    started = false;
    window['ga-disable-' + ID] = true;
    if (LIVE) clearAnalyticsCookies();
    hide();
    // Unload an already running tag after a saved opt-out.
    if (reload && saved) location.reload();
  });
  dismiss.addEventListener('click',()=>hide(true));
  settings.addEventListener('click',()=>{
    if (panel.hidden) show(true); else hide(true);
  });
  panel.addEventListener('keydown',e=>{
    if (e.key==='Escape') { e.stopPropagation(); hide(true); }
  });
  if (privacySignal) {
    persist('deny');
    if (LIVE) clearAnalyticsCookies();
  } else if (choice === 'allow') start();
  else if (choice === null) show();

  // Use only predetermined project identifiers and résumé variants; never send an email,
  // a form value, a link URL, visitor-provided text, or a visitor identifier.
  const projectIDs = new Set((window.PORTFOLIO_PROJECTS || []).map(p=>p.id));
  const resumePaths = new Map([
    ['/assets/documents/Kasie-Smith-Resume-Visual.pdf','visual'],
    ['/assets/documents/Kasie-Smith-Resume-Print.pdf','print'],
    ['/assets/documents/Kasie-Smith-Resume-ATS.pdf','ats'],
    ['/assets/documents/Kasie-Smith-Technical-Artist-Resume.pdf','technical_artist'],
    ['/assets/documents/Kasie-Smith-Environment-Level-Designer-Resume.pdf','environment_level_designer'],
    ['/assets/documents/Kasie-Smith-3D-Asset-Artist-Resume.pdf','3d_asset_artist'],
    ['/assets/documents/Kasie-Smith-Game-Production-Resume.pdf','game_production']
  ]);
  document.addEventListener('click',e=>{
    if (!permitted() || !(e.target instanceof Element)) return;
    const project=e.target.closest('[data-open-project]');
    if (project && projectIDs.has(project.dataset.openProject) &&
        document.getElementById('case-modal')?.open) {
      event('project_open',{project_id:project.dataset.openProject});
      return;
    }
    const tile=e.target.closest('[data-gallery-project]');
    if (tile && document.getElementById('lightbox')?.open) {
      const id=(tile.dataset.galleryProject || '').replace(/::cover$/,'');
      if (projectIDs.has(id) || id==='concept-art')
        event('gallery_open',{project_id:id});
      return;
    }
    const link=e.target.closest('a[href]');
    if (!link) return;
    const href=link.getAttribute('href');
    let target;
    try { target=new URL(href,location.href); } catch (_) { return; }
    if (target.origin===location.origin && resumePaths.has(target.pathname)) {
      event(link.hasAttribute('download')?'resume_download':'resume_view',{resume_version:resumePaths.get(target.pathname)});
      return;
    }
    if (href==='#contact') {
      event('contact_section_click',{contact_method:'navigation'}); return;
    }
    if (link.closest('#contact')) {
      if (target.protocol==='mailto:') event('contact_click',{contact_method:'email'});
      else if (target.protocol==='tel:') event('contact_click',{contact_method:'phone'});
      else if (target.hostname==='github.com') event('contact_click',{contact_method:'github'});
      else if (['www.behance.net','behance.net'].includes(target.hostname)) event('contact_click',{contact_method:'behance'});
    }
  });
})();
