=== Squeeze – Browser-Based Image Compression & WebP Converter (No API, No Limits) ===
Contributors: barb0ss
Tags: image compression, webp converter, image optimization, compress images, optimize images
Requires at least: 6.0
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.8.3.2
License: GPLv3
License URI: https://www.gnu.org/licenses/gpl-3.0.html

Browser-based image compression & WebP—no API keys or quotas. Works on any hosting.

== Description ==
Image compression that runs in your browser: works on any hosting, better quality, no external servers, and compresses before upload.

Squeeze uses browser-side codecs (the same family as Squoosh.app)—not Imagick on your server and not a remote API. That means it works on weak shared hosting, your images never leave for third-party optimization servers (privacy- and GDPR-friendly), and files can be squeezed before they hit the Media Library. Convert to WebP, bulk-optimize existing images, and tune per-format quality—with no API keys and no monthly quotas.

Why Squeeze:

🖥️ **Works on any hosting** — compression runs in the browser, so you do not need Imagick, binaries, or a powerful server.
🔒 **No external servers** — image bytes stay on your site; nothing is uploaded to a cloud optimizer.
⬆️ **Compress before upload** — shrink images in Gutenberg, GenerateBlocks, Instant Images imports, and the Voxel theme before (or right after) files hit the Media Library (Elementor on-upload squeeze is available in [Premium](https://pluginarium.com/squeeze/#premium)).
📝 **Form uploads** — compress visitor photos in Contact Form 7 file fields before submit (Gravity Forms single- and multi-file fields in [Premium](https://pluginarium.com/squeeze/#premium)).
⚡ **Direct WebP conversion** — convert JPG/PNG to WebP and replace the original file on disk (no duplicate copies cluttering storage).
♾️ **No compression quotas** — squeeze your entire Media Library; the plugin does not impose a monthly image cap.
🛡️ **Safer huge uploads** — soft megapixel limits reduce browser OOM; very large uploads skip after-upload thumbnail re-squeeze and stay marked as client-compressed.

The result: smaller files, faster page loads, and lower hosting storage—without SaaS fees or API keys.

[Squeeze official website](https://pluginarium.com/squeeze/) | [Plugin documentation](https://pluginarium.com/squeeze/squeeze-documentation/)

== 🌟 New since 1.8 ==
* **Optional anonymous usage telemetry** (off by default): opt in under Settings → Squeeze to share feature events such as a `settings_saved` snapshot on Save, bulk/single squeeze, and upgrade clicks — never image bytes or filenames. See the Privacy section.
* **Resize originals** (max width/height) is free for everyone — cap huge phone photos before squeeze and clean up oversized thumbnails after resize.
* **Settings presets:** one-click recipes on Basic settings (WebP storage, Blog, Max quality).
* **HEIC/HEIF on upload:** convert iPhone photos in the browser before they hit the Media Library (JPEG normally, or WebP with Direct WebP).
* **Environment hints** on Settings when Elementor, Gravity Forms, or WP Offload Media / CDN mapping is relevant.
* **Squeeze form uploads:** compress images in the visitor’s browser on front-end forms — Contact Form 7 (free) and Gravity Forms single- / multi-file fields (Premium).
* **Safer huge uploads:** soft megapixel limits, skip after-upload thumbnail re-squeeze on oversized files, optional full-size WebP sidecar, and clearer client-compressed markers so precompressed uploads are recognized on attach.
* **Bulk savings:** site total on Media → Squeeze Bulk Tools (tracked since 1.8.0) and a completion summary after each run.

== ✨ Key Features ==
* **Faster pages:** Smaller images improve load time, Core Web Vitals, and mobile bandwidth use.
* **WebP conversion & serving:** Convert to WebP and serve efficiently—choose Direct WebP, HTML URL rewrite, or .htaccess delivery for supported browsers.
* **Client-side squeezing:** Compress in the browser; nothing is uploaded to external optimization servers.
* **Upload optimization:** Compress on the fly during upload so optimized files land in your Media Library.
* **Gutenberg & GenerateBlocks:** Squeeze images as you add them in the block editor.
* **Contact Form 7:** Compress visitor photos in CF7 file fields before submit (enable **Squeeze form uploads**).
* **Voxel theme:** Compress before upload on Voxel create-post and file/gallery fields.
* **Bulk compression:** Compress hundreds of Media Library images in one run (pause/resume supported).
* **Custom directory squeeze:** Pick any folder under your site root and optimize all images inside it.
* **Exclusions:** Skip images by URL or filename pattern (one per line).
* **Fine-tuned quality:** Per-format tabs for JPEG, PNG, WebP, and AVIF (MozJPEG and more).
* **Resize originals** to max width/height before squeeze (reduces `-scaled` duplicates).
* **Settings presets:** one-click recipes (WebP storage, Blog, Max quality).
* **HEIC/HEIF on upload:** convert iPhone photos in the browser before they hit the Media Library.
* **Backup option:** Keep a `.bak` copy to restore the original after squeezing.
* **Formats:** JPEG, PNG, WebP, AVIF, and optional HEIC/HEIF (converted on upload).

== ⚜️ Premium Features ==
* **Image comparison** in the Media Library (before/after sizes).
* **Bulk squeeze from a page** — all images used on one post or page.
* **Elementor integration** — squeeze on upload while editing in Elementor.
* **Gravity Forms uploads** — compress visitor photos on single- and multi-file fields before they hit your server.
* **CDN URL** — map CDN image URLs to local files for all WebP delivery modes.
* **Priority support & updates**

**[Explore Premium](https://pluginarium.com/squeeze/#premium)**

== How does Squeeze work? ==
Open the Media Library, run Bulk Squeeze, or upload a new image — Squeeze runs Google Chrome team–backed codecs (the same family as Squoosh.app) inside your browser via Web Workers. No account, no API key, no off-site upload queue.

[Full documentation](https://pluginarium.com/squeeze/squeeze-documentation/)

== Installation ==
1. Install **Squeeze** from the WordPress Plugin Directory (Plugins → Add New → search “Squeeze image” or “webp converter wordpress”).
2. Activate the plugin.
3. Go to **Settings → Squeeze** and enable **Squeeze on upload** and **Direct WebP conversion** if you want automatic WebP for new uploads.
4. **First squeeze:** open **Media Library**, click any image, and use **Squeeze** on the attachment screen—or run **Bulk Squeeze** under Settings → Squeeze for existing library images.
5. Optional: test **Direct WebP** on a staging copy before enabling on a live site with hard-coded image URLs.

== Frequently Asked Questions ==
= How does the plugin work? =

Squeeze compresses images in your browser using Web Workers and open-source codecs (MozJPEG for JPEG, Browser Image Compression for PNG, WebP and AVIF encoders). You can squeeze from the Media Library, bulk tools, custom folders, during upload in supported editors, or on front-end form file fields (Contact Form 7; Gravity Forms in Premium).

= Do I need an API key or cloud account? =

No. Squeeze does not require ShortPixel, Imagify, or any third-party API. There are no per-month image caps imposed by the plugin.

= What makes Squeeze different from ShortPixel, Imagify, or Smush? =

* **Unlimited** squeezes (no SaaS quota — finish a bulk run even when a cloud plan would stop mid-library).
* **Works without Imagick:** compression runs in the admin browser, so weak shared hosting is fine.
* **Privacy:** files stay on your server; image bytes are not sent to a third-party compression API.
* **Direct WebP** can replace originals instead of keeping parallel JPG + WebP copies.
* **No recurring API cost** for compression itself.
* **Niche integrations:** Voxel pre-upload, Gutenberg/GenerateBlocks on upload, Contact Form 7 form uploads; Elementor and Gravity Forms in Premium.

= How fast is compression? =

Speed depends on your computer and image size. Large PNGs can take longer; increase **Squeeze timeout** under Settings → Squeeze → Basic Settings if needed. Very large images may hit a soft megapixel limit for browser safety; Squeeze can still upload a squeezed original and skip the extra after-upload thumbnail pass.

= Are images sent to an external server? =

No. Processing is client-side in wp-admin (and in supported front-end upload flows). Your image bytes are not sent to Squeeze’s servers for compression.

= Can Squeeze convert images to WebP? =

Yes. Enable **Direct WebP conversion** under Basic Settings to convert new uploads to WebP and replace the original file. You can also use legacy modes that keep JPG/PNG and store WebP in `wp-content/squeeze-webp/` with URL rewrite or .htaccess delivery.

= Is it safe to replace images with WebP? =

Yes for new uploads when you understand URL changes. For existing sites, test on a staging copy first. **Replace Image URLs** rewrites `src` in page HTML at render time (database URLs unchanged). If you deactivate the plugin while Direct WebP is on, some hard-coded `.jpg` links may break — reselect images from the Media Library or restore from `.bak` backups.

= Will images break if I deactivate the plugin? =

If **Direct WebP** replaced originals, some content may still reference old `.jpg`/`.png` URLs. Reselect images in the editor or restore backups. HTML-only URL rewrite modes stop rewriting when the plugin is off, but original files remain on disk.

= How are WebP images served? =

Choose one of three modes in **WebP delivery**:

1. **Direct WebP (recommended)** — file on disk becomes `.webp`; lowest storage.
2. **Rewrite `<img>` src** — keeps originals; serves WebP URLs in HTML output.
3. **Server delivery** — keeps URLs; `.htaccess` serves WebP bytes to supporting browsers.

Premium **CDN URL** helps map CDN paths to local files for all modes.

= Does Squeeze work with WP Offload Media (WP Offload S3 / AS3CF)? =

Yes. Squeeze can compress CDN-hosted images (including when local files are removed), and **Direct WebP** works with WP Offload Media: converted `.webp` files are uploaded to your bucket/CDN automatically.

**Recommended — Direct WebP:** Converts the file in place to `.webp`. WP Offload Media then syncs it to S3, GCS, DigitalOcean Spaces, and similar providers.

**Not compatible — Rewrite `<img>` src to WebP URLs in HTML:** WebP sidecars live in a local `squeeze-webp/` folder and are not pushed to external storage, so they cannot be served from your CDN URL.

**Not compatible — Keep JPEG/PNG URLs — server serves WebP (.htaccess):** Apache rewrite rules only apply to requests that hit your origin. Offloaded image URLs point at the CDN and never pass through `.htaccess`.

When WP Offload Media is active, Squeeze shows these warnings in **WebP delivery** settings and recommends **Direct WebP**.

= Why do I see "Image conversion blocked by browser privacy setting"? =

Your browser blocked canvas access (common with Firefox `privacy.resistFingerprinting`). Set `privacy.resistFingerprinting` to `false` in `about:config`, use Chrome/Edge, or a profile without strict fingerprinting resistance.

= Does Squeeze work with the Voxel theme? =

Yes (free). Pre-upload compression runs on Voxel create-post and file/gallery AJAX uploads so images are smaller before they reach the server.

= Does Squeeze work with Elementor? =

On-upload squeeze in Elementor is a **Premium** feature. The free version supports Gutenberg, GenerateBlocks, Voxel, and Contact Form 7 form uploads (when **Squeeze form uploads** is enabled).

= Does Squeeze work with Contact Form 7? =

Yes (free). Enable **Squeeze form uploads** under Settings → Squeeze → Basic Settings. Images picked in CF7 file fields are compressed in the visitor’s browser before submit. Keeps the original format (Direct WebP does not apply to form uploads).

= Does Squeeze work with Gravity Forms? =

Yes, in **Premium**, when **Squeeze form uploads** is enabled. Single-file and multi-file (Plupload) fields are supported. Free Squeeze covers Contact Form 7 form uploads, not Gravity Forms.

= What is the difference between Squeeze on upload and Squeeze form uploads? =

**Squeeze on upload** covers Media Library / editor / theme pipelines (Gutenberg, GenerateBlocks, Instant Images, Voxel; Elementor in Premium). **Squeeze form uploads** covers front-end form file fields (Contact Form 7; Gravity Forms in Premium). They are separate checkboxes.

= Does Squeeze work with GenerateBlocks? =

Yes. GenerateBlocks media blocks support the same on-upload squeeze as the core Image block when **Squeeze on upload** is enabled under Basic Settings.

= What if the squeezed file is larger than the original? =

Squeeze can skip replacing an upload when the compressed file would be larger (common with already-optimized PNGs). Lower JPEG/WebP quality in the format tabs, exclude the asset under **Excluded images**, or squeeze a smaller registered thumbnail size.

= How do .bak backup files work? =

Enable **Create backup** in Basic Settings before squeezing. Squeeze saves a `.bak` copy next to the file. For Media Library images you can **Restore Original Image** from the list or attachment screen. For Directory Squeeze, use **Restore backups in selected folders** (in-place restore; `.bak` is removed after success). With Direct WebP, backups are WebP as well (e.g. `image.bak.webp`). Remove unneeded library backups with **Delete Backup Image**.

= Does Squeeze work with Instant Images? =

Yes. When **Squeeze on upload** is enabled, images imported via Instant Images (Media Library page, media modal, or editor sidebar) are squeezed after they land in the Media Library—including backups, Direct WebP, and thumbnail rules from your Squeeze settings.

= Does WebP server delivery need Apache mod_rewrite? =

The **separate folder + server-side delivery** mode writes `.htaccess` rules and needs **mod_rewrite** on Apache. If mod_rewrite is unavailable, use **Direct WebP** or **Rewrite `<img>` src** instead. On Nginx or other stacks without Apache rules, prefer Direct WebP or HTML rewrite unless you add equivalent server rewrites yourself.

= Does Squeeze work on WordPress multisite? =

Yes on standard multisite installs—each site has its own Squeeze settings and Media Library. Test **Direct WebP** on a staging subsite before bulk conversion across a large network.

= Which codecs does Squeeze use? =

MozJPEG (JPEG), Browser Image Compression (PNG), plus WebP and AVIF encoders—the same technology family as [Squoosh.app](https://squoosh.app) by the Chrome team.

= Why use image compression on WordPress? =

Smaller images improve LCP and overall speed, reduce bandwidth bills, and free disk space—especially when combined with WebP.

= Which formats are supported? =

JPEG, PNG, WebP, AVIF, and HEIC/HEIF (when selected under Image formats). GIF files are not squeezed. HEIC/HEIF from iPhones are converted in the browser on Media Library upload when **Squeeze on upload** is enabled and HEIC/HEIF is selected (JPEG normally, or WebP with Direct WebP, including backups). When Squeeze on upload is off or HEIC/HEIF is unchecked, HEIC is left as-is so WordPress 7.1 core HEIC/HDR can handle it, or you can Squeeze manually later (only when HEIC/HEIF is selected).

= Does Squeeze work with WordPress 7.1 client-side media processing? =

Yes. While **Squeeze on upload** is enabled, Squeeze turns off WordPress 7.1’s built-in browser image processing so Gutenberg uploads use Squeeze quality, Direct WebP, backups, and thumbnail overwrite. Firefox and Safari already use the server upload path.

On Media Library upload with **Squeeze on upload** enabled and HEIC/HEIF selected under Image formats, Squeeze converts HEIC/HEIF in the browser to JPEG or WebP (with your quality settings, Direct WebP, and backups). WordPress 7.1’s own HEIC/HDR client pipeline is disabled while Squeeze on upload is on — turn Squeeze on upload off (or uncheck HEIC/HEIF) to use core HEIC/HDR instead. Manual Squeeze of already-uploaded `.heic` attachments is available only when HEIC/HEIF is selected and the file is still HEIC on disk.

= Can I compress many images at once? =

Yes. Use **Bulk Squeeze** (Media Library attachments) or **Directory Squeeze** for any folder under your site root. When **Backup original** is enabled, Directory Squeeze also writes `.bak` files beside images. Use **Restore backups in selected folders** to restore in place (live file overwritten, `.bak` deleted). Media Library images still use **Restore Original Image** on the attachment. Still take a site backup before a large run.

= Can I exclude images? =

Yes. List URL or filename patterns (one per line) under **Excluded images** in Basic Settings.

= Can I customize compression quality? =

Yes. Settings → Squeeze has tabs for JPEG, PNG, WebP, and AVIF quality and advanced options.

= Bulk squeeze seems stuck on a large PNG — what should I do? =

Wait for completion or a timeout message. Increase **Squeeze timeout** (default 60 seconds). Very large PNGs may exceed browser memory on low-end devices.

= How do I fix "Request timed out"? =

Go to Settings → Squeeze → Basic Settings and raise **Squeeze timeout**. If it still fails, resize the source image or squeeze a smaller derivative.

= Is Squeeze a good ShortPixel or Imagify alternative? =

Yes, if you hit a **monthly credit or MB cap mid-bulk**, do not want an API key, or prefer not to upload client photos to a cloud optimizer. Squeeze does not impose a per-month image quota: compression runs in your browser and results stay on your WordPress site. Free covers bulk, Direct WebP, and on-upload squeeze in Gutenberg / GenerateBlocks / Voxel; Premium adds workflow tools (comparison, Elementor, Gravity Forms), not more “credits.” You trade SaaS hands-off convenience for privacy, predictable cost, and no upload caps.

= Smush or EWWW fails on my shared host (no Imagick). Will Squeeze work? =

Yes. Squeeze does not need Imagick, `exec()`, or server binaries. It uses browser codecs (the same family as Squoosh.app) in the tab you have open. If a server-side optimizer times out, says Imagick is missing, or stalls on large PNGs, Squeeze can still compress and convert to WebP from wp-admin. Keep the browser tab open during Bulk Squeeze; raise **Squeeze timeout** under Basic Settings if a single huge file needs longer.

= How does Squeeze compare to EWWW Image Optimizer? =

Both can optimize without a third-party compression API. Squeeze focuses on **client-side codecs in the browser** (Squoosh-family encoders) so it still works when the host blocks Imagick/`exec()`, plus **Direct WebP replacement** on disk, **pre-upload squeeze** in Gutenberg, GenerateBlocks, and Voxel, and **form uploads** (Contact Form 7; Gravity Forms in Premium). EWWW often relies on server-side tools or paid cloud tiers. Choose Squeeze when the host is weak, you want no external compression queue, and strong WebP storage savings.

= How do I compress my first image after installing? =

Activate the plugin, open **Media Library →** any image → **Squeeze** on the attachment screen. For many images at once, go to **Settings → Squeeze → Bulk Squeeze** and run **Bulk Media Library Squeeze**. Enable **Squeeze on upload** under Basic Settings for automatic optimization on new uploads.

= Does Squeeze work with FileBird? =

Yes. Squeeze is compatible with the FileBird media folder plugin; bulk and attachment squeeze work with FileBird-organized libraries.

= Can I use Squeeze on a staging site first? =

Recommended—especially before **Direct WebP conversion** on an existing site. Test themes, page builders, and any hard-coded `.jpg`/`.png` URLs on staging, then enable on production.

= Does bulk squeeze include WooCommerce images? =

Yes, when images are normal Media Library attachments (product galleries, thumbnails registered in WordPress). Select the thumbnail sizes you want under **Squeeze thumbnails** in Basic Settings, including WooCommerce sizes when listed.

= Is browser-side compression suitable for GDPR or membership sites? =

Yes. Image bytes are not sent to Squeeze’s servers for compression—processing runs locally in the administrator’s browser (and supported front-end upload flows). This helps sites that must avoid third-party image processing services.

= Does Squeeze collect usage analytics? =

Only if you opt in. See the **Privacy** section below for what is shared, where it goes, and how to opt out.

= Where is the full documentation? =

[https://pluginarium.com/squeeze/squeeze-documentation/](https://pluginarium.com/squeeze/squeeze-documentation/)

= How can I help improve Squeeze? =

Take a 3-minute poll about the last time image size or format got in the way of a real site. There is no pitch. Answers are used to decide what to build next. [Take the poll](https://form.typeform.com/to/YOUR_FORM_ID).

= How can I help translate Squeeze? =

Squeeze is translated on [translate.wordpress.org](https://translate.wordpress.org/projects/wp-plugins/squeeze/) (WordPress Polyglots). German, Spanish, and French packs ship with the plugin; community suggestions and reviews there keep them current and unlock official language packs.

* [German (de_DE)](https://translate.wordpress.org/projects/wp-plugins/squeeze/stable/de/default/)
* [Spanish (es_ES)](https://translate.wordpress.org/projects/wp-plugins/squeeze/stable/es/default/)
* [French (fr_FR)](https://translate.wordpress.org/projects/wp-plugins/squeeze/stable/fr/default/)

New to translating WordPress? See the [Polyglots how-to](https://make.wordpress.org/polyglots/handbook/translating/how-to-translate/).

== Privacy ==

Image compression runs in your browser; Squeeze does not upload your images to a third-party optimizer.

Optional anonymous usage telemetry is **off by default**. If you opt in (Settings → Squeeze, or the one-time notice on Squeeze admin screens only), Squeeze may send named feature events—for example `settings_saved` (a snapshot of options such as WebP mode, form uploads, backup, and selected formats when you save), bulk/single squeeze start or finish, upload squeeze, and upgrade UI clicks. Events go to a first-party endpoint (`telemetry.pluginarium.com`) and are processed with PostHog EU Cloud. They include plugin version, free/premium edition, and an anonymized site id—not image bytes, filenames, attachment IDs, or media URLs. Individual setting toggles are not sent until you save. Opting out never blocks features; you can change your choice anytime under Settings → Squeeze.

== Screenshots ==
1. Before/After with Direct WebP — JPEG 413 KB → WebP 135 KB (same dimensions; no API, no quotas).
2. Bulk Media Library Squeeze with total saved, plus Directory Squeeze and Premium squeeze-from-a-page.
3. Attachment screen after Squeeze — Compressed status, Restore original, Compress again.
4. Legacy WebP delivery: Rewrite img src to WebP URLs (DevTools showing /squeeze-webp/ paths).
5. Basic Settings — Squeeze on upload, form uploads, Direct WebP, formats, presets.
6. JPEG compression settings (quality and advanced options).
7. Contact Form 7 form upload — visitor photo compressed in the browser before submit.
8. WebP compression settings.
9. AVIF compression settings.
10. Media Library list view — bulk actions (Squeeze, Restore, delete backup/WebP).
11. Media Library grid view — filter Non Squeezed Images.
12. Squeeze on upload in Gutenberg — 2.3 MB JPEG lands as 486 KB WebP (~79% smaller).
13. Premium: Compare Squeeze before/after with live quality controls.
14. Premium: Bulk Squeeze from a page — live progress.
15. iPhone HEIC → WebP on upload — 555 KB HEIC lands as 392 KB WebP (same dimensions).

== Changelog ==
= 1.8.3.2 =
* HEIC + Direct WebP: encode the full image from the HEIC source, then build thumbs like JPG (worker from live size URLs) — no main-thread thumb encode
* Fix Direct WebP naming for big-image / Imagick HEIC uploads: live file is `photo.webp` (not `photo-scaled.webp` / `photo-scaled-NxN.webp`); keep a mirrored `*-scaled.webp` only when the pre-convert source was already `*-scaled.jpg`
* Skip writing a redundant orphan `photo-scaled.webp` beside `photo.webp` when the live WebP is within the big-image threshold and the size URL was not a WP `*-scaled` file
* Strip `-scaled` / `-rotated` from Direct WebP backup basenames (e.g. no `photo-scaled.bak.webp`)
* After Direct WebP regenerate, delete the Imagick HEIC (or big-image JPEG) left in `original_image` once it is no longer referenced

= 1.8.3.1 =
* Fix: do not flush all output buffers on `shutdown` — preserves page-cache buffers and avoids holding the response open after HTML output

= 1.8.3 =
* Optional anonymous usage telemetry (off by default): opt-in under Settings → Squeeze or the one-time Squeeze admin notice
* Feature events (e.g. `settings_saved` option snapshot on Save, bulk/single/upload squeeze, upgrade UI) via first-party `telemetry.pluginarium.com` → PostHog EU — no image bytes, filenames, or media URLs
* Settings toggles are not reported until Save Changes; restore-defaults is flagged separately — see Privacy

= 1.8.2 =
* Resize originals (max width/height) is free for everyone, including oversized-thumbnail cleanup after resize
* Settings presets: WebP storage, Blog, and Max quality one-click recipes on Basic settings
* Environment hints on Squeeze settings when Elementor, Gravity Forms, or WP Offload Media / CDN mapping is relevant
* HEIC/HEIF: convert iPhone photos in the browser on upload — JPEG normally, or straight to WebP with your WebP quality when Direct WebP is on

= 1.8.1 =
* Security: require upload_files (and edit_post for the target attachment) on restore and related media AJAX actions — nonce alone is not authorization (CVE-2026-110029, reported by Naoki Kawahigashi)
* Security: stop localizing the Squeeze AJAX nonce on admin/editor screens for users without upload_files

= 1.8.0 =
* Squeeze form uploads: compress visitor images in the browser on Contact Form 7 file fields (free) and Gravity Forms single-/multi-file fields (Premium); separate Basic Settings checkbox from Squeeze on upload
* Soft megapixel limits and single-thread AVIF on low-RAM devices to reduce browser OutOfMemory on mobile / shared hosting
* Huge uploads: skip after-upload thumbnail re-squeeze; mark attachment as client-compressed; optionally write the full-size WebP sidecar when sidecar mode is on
* Plupload multipart markers (`_squeeze_client`) so precompressed uploads are recognized on `add_attachment`
* Console timing summary table at the end of Bulk / upload runs (`[Squeeze timing]`)
* Bulk savings totals on Media → Squeeze Bulk Tools (tracked since 1.8.0) and a completion summary after each run
* Admin UX: Squeeze Bulk Tools naming, clearer savings messaging, Upgrade UTM links; DE/ES/FR translations
= 1.7.17 =
* Fix WordPress.org automated review block: emit WebAssembly codecs as separate `.wasm` files instead of inlining them as multi-megabyte JavaScript lines
= 1.7.16 =
* Directory Squeeze: write `.bak` backups when Backup original is on; restore in place via “Restore backups in selected folders”; skip `*.bak.*` when scanning; block Media Library year/month folders (use Bulk Media Library Squeeze instead)
* Direct WebP (Directory Squeeze): backups are `.bak.webp` beside the live WebP (same as Media Library); original JPG/PNG twins are removed more reliably after conversion
* Direct WebP defaults: align stored options with the Direct WebP UI on fresh installs / when both delivery flags were off so bulk Directory Squeeze actually writes WebP
* Settings / bulk UI: note that with Direct WebP and Backup original on, backups are WebP (e.g. `photo.bak.webp`)
* Instant Images: squeeze imported stock photos after attach when Squeeze on upload is enabled (Media Library page, media modal, editor sidebar)
* Media Library / attachment modal: refresh file-size labels after Squeeze, Re-Squeeze, or Restore (including Premium comparison)
* WebP Express incompatibility notice is skipped when Direct WebP is already on
* Admin assets: cache-bust script `?ver=` with filemtime after rebuilds; load `media-views` on the Bulk Squeeze page so hooks attach reliably
= 1.7.15 =
* Cap bulk concurrency by device memory (not raw CPU cores) to reduce WebAssembly OutOfMemory errors on low-RAM devices
* Lazy-load image codecs in the worker so JPEG-only jobs do not load AVIF/WebP/PNG WASM up front
* Reuse a small worker pool instead of creating a new Worker per image
* Force single-threaded AVIF encoding on low-memory devices; add megapixel guard and clearer OOM error messages
* When max width/height resize is set, downscale during decode (createImageBitmap) and apply the megapixel guard to post-resize size
= 1.7.14 =
* Fixed admin UI layout in RTL languages (logical CSS insets instead of left/right)
* WordPress 7.1: disable core client-side media processing while Squeeze on upload is enabled, so Gutenberg uploads keep Squeeze quality, Direct WebP, backups, and thumbnail overwrite
* Gutenberg: intercept only create uploads to `/wp/v2/media` (skip sideload/finalize)
* HEIC/HEIF: on-upload conversion added in 1.8.2; older releases left HEIC unsqueezed (turn Squeeze on upload off for WordPress 7.1 core HEIC / HDR)
= 1.7.13 =
* Fixed: "Bulk Squeeze from a Page" now compresses Media Library thumbnail sizes and marks attachments as squeezed (previously only the original was written when process=path)
* Fixed: fatal error on the Settings page when checking WP Offload Media compatibility (SqueezeOffloadMedia class not loaded yet)
= 1.7.12 =
* Fixed: after resizing an original image to max width/height, thumbnail sizes that are now larger than the resized original are deleted instead of being left on disk
* Added optional "Delete plugin data on uninstall" setting (off by default) to clear Squeeze options, stats, and related postmeta when the plugin is removed
* Fixed: "Bulk Squeeze from a Page" now recognizes offloaded/CDN-hosted images via the shared media URL resolver (WP Offload Media and related filters)
* Fixed: background images and other page images at a specific size are compressed in place when not found in the Media Library, instead of only attempting a guessed original filename
* Fixed: "Rewrite <img> src to WebP URLs in HTML" falls back to the base WebP sidecar when a sized WebP file is missing
* Security: reject non-image extensions in per-size AJAX thumbnail uploads
= 1.7.11 =
* WP Offload Media: added a same-origin image proxy so the Web Worker can fetch CDN-hosted images for compression without CORS errors (works even when "Remove Local Files" is enabled)
* WP Offload Media: thumbnail sizes with no local original on disk (offloaded) are now compressed and uploaded correctly
* Failed compression state is tracked per attachment — "larger than original" images show a warning with Restore and Re-Squeeze options; changing compression settings clears failed state so images can be retried
* Excluded images are now omitted from Bulk Squeeze and the Media Library "Non Squeezed Images" filter
* Bulk Squeeze skips a failed image and continues with the rest instead of retrying the same failure
* Security: upload format validation now uses a hardcoded allowlist; settings saves require manage_options; unknown option keys are stripped on save
* Fixed: upload errors now show readable messages (including HTTP 413 payload-too-large guidance) instead of [object Object]
* Fixed: compression comparison table no longer breaks when an original size is missing from disk
= 1.7.10 =
* WP Offload Media: added incompatibility notices in the WebP delivery settings — the "Keep JPEG/PNG URLs — server serves WebP" and "Rewrite <img> src to WebP URLs in HTML" modes do not work with WP Offload Media; the Direct WebP mode is recommended and works automatically
* WP Offload Media: provider/CDN base URL is now auto-detected so Squeeze can download images from external storage for compression (no CORS issues)
* Fixed: "Restore original image" button was missing after a failed compression (result larger than original) when a backup exists — button is now always shown when a backup is available
* Fixed: clicking "Restore original image" no longer throws a JS error when the image was in the "larger than original" failed state
* Combined the two-line "Could not compress" error into a single message with an inline link to compression settings
= 1.7.9 =
* Redesigned WebP delivery settings with three clear modes: Direct WebP, separate squeeze-webp folder with URL rewrite, and separate folder with server-side delivery (.htaccess)
* Voxel theme: pre-upload compression for create-post and file/gallery field uploads
* CDN URL setting (Premium): works with all WebP delivery modes, including Direct WebP
* Improved URL-to-filesystem resolution when checking WebP files (CDN-aware, Premium CDN URL)
* Bulk directory browser returns site-relative paths only (no absolute server paths in API responses)
* Fixed Media Library bulk squeeze completion popup (missing JavaScript helper import)
* PHPUnit and bulk browse path handling improvements
= 1.7.8 =
* Improved security for backend
= 1.7.7 =
* Fixed undefined function error for squeeze_premium
= 1.7.6 =
* Cached heavy PHP and SQL requests
= 1.7.5 =
* Updated notifications texts and icons
* Upgraded the Freemius version
= 1.7.4 =
* Replacing existing JPG/PNG images to WebP related from Direct WebP conversion
* Minor code refactor and bug fixing
= 1.7.3 =
* Added compatibility with Filebird plugin
* Refactored some JS functions
= 1.7.2 =
* Added compatibility with Elementor (Premium version only)
= 1.7.1 =
* Fixed Editor's interception request bug
* Add notification if Canvas extraction is blocked
= 1.7.0 =
* Added direct WEBP conversion option
* Compress newly uploaded images immediately, before they being uploaded to the server
* Skip uploading the compressed image, if it becomes larger than original after compression
* Fixed account tab on the Settings page
* Added explanation screenshots for some options on the Settings page
= 1.6.7 =
* Added auto-squeezing for the images uploaded via Image block 
* Adjusted UI for the bulk squeezing
* Added documentation tab on the Settings page
= 1.6.6 =
* Changed hook for enqueuing assets
= 1.6.5 =
* Added bulk Squeeze in the Grid mode
* Fixed filesize after Squeezing (on page reload)
* Fixed load_text_domain bug
= 1.6.4 =
* Changed PNG compression script
= 1.6.3 =
* Removed Freemius from the free version
= 1.6.2 =
* Pro version available
= 1.6.1 =
* Fixed vulnerabilities and bugs
= 1.6 =
* Refactored PHP and JS code
= 1.5.2 =
* Fixed WEBP conversion
* Added option to select image formats
= 1.5.1 =
* Fixed webworker bug
= 1.5 =
* Added WEBP serving
* Minor UI updates
= 1.4.9 =
* Added UI popup for bulk directory squeeze
* Added filters to the Media Library to select non-squeezed images
= 1.4.8 =
* Added webworker
* Fixed pause/resume on bulk Squeeze
* Minor UI/UX updates
= 1.4.7 =
* Updated plugin's UI and description
= 1.4.6 =
* Bulk compress option for the list view of the Media Library
* Pause/Resume option for the bulk compress process
* Fixed bugs with the list mode
* Fixed bug when bulk process stuck if image processing failed
* Added timeout for image compression process
* Added scaled image size for compression
* Refactored JS code
= 1.4.5 =
* Add bulk restore option to the list view of Media Library
* Compress selected thumbnails separately
= 1.4.4 =
* Delete .bak file on media delete
= 1.4.3 =
* Fixed minor JS bug
= 1.4.2 =
* Fixed security issue: check permissions for file upload
= 1.4.1 =
* Fixed security issue: Arbitrary File Upload
= 1.4 =
* Add AVIF support
= 1.3 =
* Add WEBP support
* Update settings page layout with tabs
* Add ability to re-compress images
* Add ability to compress images from custom directory
= 1.2 =
* Fix minor bug in Media library
= 1.1 =
* Fix PNG compressor
= 1.0 =
* First release.

== Upgrade Notice ==
= 1.8.0 =
* Form uploads (Contact Form 7 free; Gravity Forms Premium), safer huge uploads, and Bulk savings totals on Squeeze Bulk Tools.
= 1.7.17 =
* Unblocks WordPress.org updates by shipping WebAssembly codecs as separate `.wasm` files (no oversized inlined JS lines).
= 1.7.16 =
* Directory Squeeze backups/restore and Direct WebP bak alignment; Instant Images on-upload squeeze; fresher file-size labels; Direct WebP option normalization for fresh installs.
= 1.7.15 =
* Reduces WebAssembly OutOfMemory risk: memory-aware bulk concurrency, reusable worker pool, lazy codec loading, single-thread AVIF on low-RAM devices, and clearer OOM errors.
= 1.7.12 =
* Deletes oversized thumbnails after original resize, optional uninstall data cleanup, Bulk Squeeze from a Page offload fixes, and sized background-image / WebP URL rewrite fixes.
* Security fix: per-size thumbnail uploads now allowlist image extensions only.
= 1.7.11 =
* CORS proxy for CDN-hosted images, offloaded thumbnail compression, compression failure tracking, excluded-image filtering, and security hardening.
= 1.7.9 =
* WebP delivery settings updated (three modes), Voxel upload support, Premium CDN URL for all WebP modes.
= 1.7.5 =
* Updated notifications texts and icons
* Upgraded the Freemius version
= 1.7.4 =
* Replacing existing JPG/PNG images to WebP related from Direct WebP conversion
= 1.7.3 =
* Added compatibility with Filebird plugin
= 1.7.1 =
* Fixed Editor's interception request bug
* Add notification if Canvas extraction is blocked
= 1.7.0 =
* Added direct WEBP conversion option
* Compress newly uploaded images immediately, not after they being uploaded to the server
* Skip uploading the compressed image, if it becomes larger than original after compression
* Fixed account tab on the Settings page
* Added explanation screenshots for some options on the Settings page
= 1.6.5 =
* Added bulk Squeeze in the Grid mode
* Refactored JS code
* Fixed filesize after Squeezing (on page reload)
* Fixed load_text_domain bug, caused by Freemius
= 1.6.4 =
* Changed PNG compression script and related settings
= 1.6.3 =
* Removed Freemius from the free version
= 1.6.2 =
* Pro version available
= 1.6.1 =
* Fixed vulnerabilities
= 1.6 =
* Refactored PHP: converted to Classes, exploded complex functions
* Refactored JS: exploded complex functions, add html templates to separate business logic from layouts
= 1.5.2 =
* Fixed WEBP conversion
* Added option to select image formats
= 1.5.1 =
* Fixed webworker bug: terminate it on complete squeezing
= 1.5 =
* Added WEBP serving for JPG and PNG images.
* Minor UI updates (savings label on the comparison table)
= 1.4.9 =
* Added UI popup for bulk directory squeeze
* Added filters to the Media Library
= 1.4.8 =
* Added webworker
* Fixed pause/resume on bulk Squeeze
* Minor UI/UX updates
= 1.4.7 =
* Updated plugin's UI and description
* Moved JS and CSS backend to external files
* Added sprite.svg for backend icons
* Updated restore defaults handler function
= 1.4.6 =
* Bulk compress option for the list view of the Media Library
* Pause/Resume option for the bulk compress process
* Fixed bugs with the list mode
* Fixed bug when bulk process stuck if image processing failed
* Added timeout for image compression process
* Refactored JS code
= 1.4.5 =
* Add bulk restore option to the list view of Media Library
* Compress selected thumbnails separately
= 1.4 =
* Add AVIF support
= 1.3 =
* Add WEBP support
* Update settings page layout with tabs
* Add ability to re-compress images
* Add ability to compress images from custom directory
= 1.2 =
* Fix minor bug in Media library
= 1.1 =
* Fix PNG compressor
= 1.0 =
* First release.
