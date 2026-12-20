# Kasie Smith — Unreal Engine portfolio

A responsive static HTML/CSS/JavaScript portfolio at https://kasie-smith.github.io. The portfolio presents Unreal Engine game projects, production tools, 3D assets, concept art and professional experience.

## Local preview

From the repository root, create a dedicated branch for changes and run:

```bash
python -m http.server 8000
```

Visit http://localhost:8000/. No build step or third-party runtime library is needed. Use mobile device emulation and a real phone to verify the layout and gestures before merging.

## Content and presentation

- `index.html` — homepage, navigation, professional profile, résumé and contact.
- `assets/css/styles.css` and `assets/css/coral-teal.css` — original layout and light visual identity.
- `assets/css/portfolio-refine.css` — compact homepage, per-project cover and gallery sizing, scrollable case studies, responsive full-screen image viewer.
- `assets/js/projects.js` — case-study content and gallery data. Edit the applicable project, not unrelated projects.
- `assets/js/main.js` — project filters, case studies, image viewer and navigation.
- `assets/images/`, `assets/videos/`, `assets/documents/` — project media and résumé PDFs.

For a new gallery image:

```js
{ src: "assets/images/my-screenshot.webp", alt: "What the image shows", caption: "What this image demonstrates", group: "Relevant evidence" }
```

A cropped project card can use a separate `cover` and `coverGallerySrc` pointing to an existing gallery entry for a full-image view. Preserve full-resolution source media and distinguish original modeling evidence from enhanced studio presentations. Add video and repository links only for genuine available, public project evidence.

## TextureForge: public showcase only

The public portfolio contains TextureForge screenshots and a description of the project. **Never add the TextureForge application HTML, scripts, beta builds, archives, credentials, source maps, or private repository links to this repository.** Keep implementation in a separate private repository. A beta host must enforce authentication and authorization independently of repository privacy; browser-delivered code remains inspectable by authorized users.

## Pre-deployment review

- Review desktop and iPhone-sized portrait and landscape layouts.
- Open project cards, image galleries, résumé PDFs and contact/navigation links. Confirm every gallery image opens; test zoom, swipe, pan, Escape/Close, and modal scrolling.
- Confirm the site contains only intended public media and code.
- Inspect `git status` and `git diff`. Commit the intended files to the preview branch only; merge into the GitHub Pages publishing branch when approved.

## Portfolio analytics

The optional GA4 tag is loaded only after visitor opt-in on the production HTTPS hostname. Localhost and other hosts do not send analytics. Advertising-related consent is denied, and no visitor identifier, email address, résumé filename, form text or raw link URL is passed in custom events. Page locations are canonicalized and referrers are reduced to origins. Keep Enhanced Measurement disabled in the web stream to prevent automatic link/form interaction collection; the site sends its own page view and explicit interaction events.

Custom events: `project_open` and `gallery_open` (parameter `project_id`); `resume_view` and `resume_download` (`resume_version`); `contact_click` and `contact_section_click` (`contact_method`). These are clicks/opens, not confirmed downloads, inquiries or job offers. Register event-scoped custom dimensions for the three parameters in GA4 to break down reports by value. Test Realtime after publishing and accepting analytics. Visitors who decline are not measured; reports are therefore incomplete by design.
