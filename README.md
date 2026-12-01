# Kasie Smith — Unreal Engine Portfolio

A responsive, static HTML/CSS/JavaScript portfolio. It uses no server, build step, paid hosting, domain, stock imagery, or third-party runtime library. It is structured for a free GitHub Pages **user site** at `https://Kasie-Smith.github.io`.

## Files

- `index.html` — page sections, navigation, contact area, and editable copy
- `assets/css/styles.css` — responsive dark visual design
- `assets/js/projects.js` — project copy, project cards, galleries, media and links
- `assets/js/main.js` — project filters, case-study dialogs, image lightbox, mobile menu, and reveal effects
- `assets/images/` — screenshots, diagrams, thumbnails, and clearly labeled SVG placeholders
- `assets/videos/` — optional local MP4/WebM footage
- `assets/documents/` — optional résumé PDF

## Replace the media placeholders

The SVGs currently in `assets/images/` are visibly labeled placeholders, not representations of finished game footage. Replace them with your actual screenshots and keep a sensible filename. Then update the matching `cover`, `gallery` and image references in `assets/js/projects.js`.

Suggested media:

1. `hero-environment.webp` — strongest real environment view
2. `forgotten-sanctum-cover.webp` — strongest Forgotten Sanctum gameplay image
3. `echoes-cover.webp` — strongest Echoes world view
4. `biohazard-cover.webp` — strongest Biohazard environment view
5. `textureforge-ui.webp` — current real TextureForge interface, once available
6. `blueprint-*.webp`, `uv-*.webp`, `process-*.webp` — readable technical evidence

Prefer WebP or AVIF for large still images. Keep source video files short and compressed; for long videos use a YouTube/Vimeo embed URL in the project's `video` field. For a local video, place an MP4/WebM in `assets/videos/` and set `video: "assets/videos/your-clip.mp4"`. No project currently has a video URL set, so the site shows a labeled placeholder rather than inventing footage.

## Update project details and links

Open `assets/js/projects.js`. Each project has its own object with title, summary, responsibilities, challenge, approach, features, result, tools, gallery, video, demo, and repository fields.

- Update `video` with a local video path or an embed URL.
- Update `playUrl` only after an actual playable build exists. The Echoes button is intentionally disabled until then.
- Update `repoUrl` only if you want to link the public repository. Private repositories should not be linked as evidence for hiring managers.
- TextureForge is marked **In development**. Keep planned functions labeled as planned until demonstrated in a real build.
- The Biohazard copy separates your environment/integration responsibilities from teammate systems. Edit it if the final team build changes your verified contribution list.

For additional gallery images, append objects to a project's `gallery` array:

```js
{ src: "assets/images/my-screenshot.webp", alt: "Short description of what is visible", caption: "What this image demonstrates" }
```

The case-study dialog and image lightbox update automatically.

## Update contact and résumé

The contact email currently uses the email displayed on the resume reference you supplied. Update it in `index.html` if you want to use another application email. To add a résumé, put the PDF at `assets/documents/resume.pdf` and change the résumé link near the contact section to `href="assets/documents/resume.pdf"`; remove its `aria-disabled` attribute.

## Publish for free on GitHub Pages

1. Download and unzip this folder.
2. On GitHub, create a **public** repository named exactly `Kasie-Smith.github.io` (the username portion must match your GitHub username exactly).
3. Upload the contents of the `portfolio-site` folder into the repository root. `index.html` must be at the root, not inside another nested folder.
4. Open the repository's **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**. Select `main` and the `/ (root)` folder, then save.
6. Wait for the Pages deployment to finish. Your site will be at `https://Kasie-Smith.github.io`.
7. To update the portfolio later, replace images or edit the files, then commit the changes to `main`. GitHub Pages republishes the site.

GitHub's current Pages instructions: https://docs.github.com/en/pages/quickstart and https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Local preview

Open `index.html` directly in a current browser. Because the site has no server-side behavior or build dependencies, the project cards, filters, project dialogs, galleries, and responsive navigation work from static files. If you embed a remote video, that provider's embed permissions and network availability apply.

## Accessibility and performance notes

- Responsive layouts for desktop, tablet, and mobile
- Keyboard-visible focus, skip link, semantic landmarks, dialog labels, image alt text, and reduced-motion support
- Lazy-loaded project cover images and media
- No external image or font dependencies
- Video placeholders use no autoplay and do not fetch third-party embeds until a real video URL is configured
- Project details use native accessible `<dialog>` elements

