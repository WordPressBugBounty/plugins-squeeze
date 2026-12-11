=== Squeeze – Browser-Based Image Compression & WebP Converter (No API, No Limits) ===
Contributors: barb0ss
Tags: image compression, webp converter, image optimization, compress images, optimize images
Requires at least: 6.0
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.8.4.1
License: GPLv3
License URI: https://www.gnu.org/licenses/gpl-3.0.html

Browser-based image compression & WebP—no API keys or quotas. Works on any hosting.

== Description ==

Compress images in the browser and convert them to WebP. No API key, no monthly cap, no Imagick. Your files stay on your site.

== ✨ Key Features ==

🖥️ **Works on any hosting** — compression runs in the browser, so you do not need Imagick, binaries, or a powerful server.
🔒 **No external servers** — image bytes stay on your site; nothing is uploaded to a cloud optimizer.
⬆️ **Compress before upload** — shrink images in Gutenberg, GenerateBlocks, Instant Images, and the Voxel theme before they hit the Media Library. Elementor is in [Premium](https://pluginarium.com/squeeze/#premium).
📝 **Form uploads** — compress visitor photos in Contact Form 7 file fields before submit. Gravity Forms is in [Premium](https://pluginarium.com/squeeze/#premium).
⚡ **Direct WebP** — convert JPG/PNG to WebP and replace the file on disk, or keep the originals and serve WebP by rewriting URLs or with `.htaccess`.
♾️ **No compression quotas** — squeeze the whole Media Library, one image or in bulk (pause and resume). The plugin does not impose a monthly cap.
🛡️ **Safer huge uploads** — very large images are limited so the browser does not run out of memory.

You can also squeeze any folder under the site root, keep a `.bak` and restore the original, and limit width and height before squeeze. Quality is per format, with presets for WebP storage, Blog, and Max quality. iPhone HEIC/HEIF can be converted on upload. GIF is left alone. Try Direct WebP on a staging copy first if pages hard-code `.jpg` or `.png` URLs.

An activity log on your server records squeeze and restore events (on by default). It stays under `wp-content/uploads/squeeze-logs/` unless you download it yourself.

== ⚜️ Premium Features ==

🔍 **Before/after comparison** — original and squeezed sizes, side by side in the Media Library.
📄 **Bulk squeeze from a page** — every image used on one post or page.
🎨 **Elementor** — squeeze on upload while you edit.
📨 **Gravity Forms** — compress visitor photos on single- and multi-file fields before they reach the server.
🌐 **CDN URL** — map CDN image addresses to local files for every WebP mode.
⭐ **Priority support and updates**

**[Explore Premium](https://pluginarium.com/squeeze/#premium)**

> 🌐 **[Squeeze website](https://pluginarium.com/squeeze/)**
> 📖 **[Plugin documentation](https://pluginarium.com/squeeze/squeeze-documentation/)**

> 🗳️ **Help me improve Squeeze.** Two minutes, a few questions about images on your site. No pitch. **[Take the poll](https://form.typeform.com/to/MuxSTPlX#src=wporg_readme)**

== Installation ==
1. Install Squeeze from Plugins → Add New (search “Squeeze”).
2. Activate it.
3. Open Settings → Squeeze. Turn on **Squeeze on upload** and **Direct WebP** if you want new uploads converted automatically.
4. To try one image, open Media → Library, edit an attachment, and click **Squeeze**. For the whole library, use **Bulk Squeeze** on the Squeeze screen.
5. If the site already has hard-coded image URLs, try Direct WebP on a staging copy first.

== Frequently Asked Questions ==

= How does Squeeze compress images? =

In your browser, in a Web Worker. JPEG uses MozJPEG. PNG, WebP, and AVIF use the same codec family as [Squoosh.app](https://squoosh.app). Run it from the attachment screen, Bulk Squeeze, a folder on the server, on upload, or on a Contact Form 7 file field (Gravity Forms is in Premium).

There is no API key and no monthly cap. Image bytes are not sent to a compression service, so a bulk run does not stop when a ShortPixel, Imagify, or Smush plan runs out of credits. Keep the browser tab open until it finishes.

= Will this work without Imagick? =

Yes. Squeeze does not use Imagick, `exec()`, or server binaries.

Speed depends on your computer and the file. Large PNGs are the slow ones. If you see “Request timed out”, raise **Squeeze timeout** under Settings → Squeeze → Basic Settings (default is 60 seconds). Very large images can hit a safety limit so the browser does not run out of memory; Squeeze can still save the squeezed original and skip the extra thumbnail pass.

= How does WebP delivery work? =

Pick one mode under Settings → Squeeze:

1. **Direct WebP.** The file on disk becomes `.webp`.
2. **Rewrite `<img>` src.** Originals stay. HTML points at files in `wp-content/squeeze-webp/`.
3. **Server delivery.** URLs stay the same. This writes `.htaccess` rules and needs Apache `mod_rewrite`. On Nginx, use one of the other two modes unless you add the rules yourself.

Direct WebP changes filenames. On a site that is already live, test on staging. **Replace Image URLs** only rewrites `src` in the page HTML. It does not edit URLs stored in the database.

If you deactivate Squeeze after Direct WebP, hard-coded `.jpg` or `.png` links can 404. Pick the image again in the editor, or restore the `.bak` backup. The rewrite modes simply stop rewriting when the plugin is off. The original files are still on disk.

= Does it work with WP Offload Media? =

Direct WebP does. The `.webp` file is offloaded like any other upload (S3, GCS, DigitalOcean Spaces, and similar). Squeeze can also compress images that live only on the CDN.

The other two WebP modes do not. Files in `squeeze-webp/` are not pushed to the bucket, and `.htaccess` never runs for a CDN URL. When Offload Media is active, the WebP settings screen says this and points you at Direct WebP.

= Which editors, forms, and plugins are supported? =

**Squeeze on upload** covers Gutenberg, GenerateBlocks, Instant Images, and the Voxel theme (create-post and file/gallery fields). Elementor is in Premium. FileBird folders are fine; bulk and single squeeze still work.

**Squeeze form uploads** is a separate checkbox. It covers Contact Form 7 file fields. Gravity Forms single- and multi-file fields are in Premium. Form uploads keep the original format. Direct WebP does not apply there.

= What if the squeezed file is larger than the original? =

Squeeze keeps the original. That is common with PNGs that are already small. Lower the quality on the format tab, add the file under **Excluded images** (one URL or filename pattern per line), or squeeze a smaller thumbnail size.

= How do backups work? =

Turn on **Create backup** before you squeeze. A `.bak` file is saved next to the image. In the Media Library, use **Restore Original Image**. For a folder squeeze, use **Restore backups in selected folders**: the live file is replaced and the `.bak` is removed. With Direct WebP the backup is WebP too, for example `image.bak.webp`. **Delete Backup Image** removes library backups you no longer need.

Take a normal site backup before a large bulk run.

= Which formats are supported, including iPhone photos? =

JPEG, PNG, WebP, and AVIF. GIF is skipped.

HEIC/HEIF is converted in the browser on Media Library upload when **Squeeze on upload** is on and HEIC/HEIF is selected under Image formats: to JPEG, or to WebP when Direct WebP is on. While Squeeze on upload is on, WordPress 7.1’s own browser processing (including its HEIC/HDR path) stays off, so uploads use your Squeeze settings. Turn Squeeze on upload off, or uncheck HEIC/HEIF, if you want core to handle HEIC. Firefox and Safari already upload through the server.

You can still squeeze an existing `.heic` attachment by hand when HEIC/HEIF is selected and the file on disk is still HEIC.

= I see “Image conversion blocked by browser privacy setting” =

The browser blocked canvas access. In Firefox this is usually `privacy.resistFingerprinting`. Set it to `false` in `about:config`, or use Chrome or Edge.

= Does it work on multisite and with WooCommerce? =

Each site in a network has its own settings and Media Library. Try Direct WebP on one subsite before you convert a large network.

WooCommerce product images are included in bulk squeeze when they are normal attachments. Choose the sizes under **Squeeze thumbnails**, including WooCommerce sizes when they are listed.

= Does Squeeze send any data off the site? =

Image bytes stay in the browser. The Privacy section covers the activity log (on by default, stored on your server) and optional usage telemetry (off unless you opt in).

= Can I help translate Squeeze? =

Yes. Translations live on [translate.wordpress.org](https://translate.wordpress.org/projects/wp-plugins/squeeze/). German, Spanish, and French already ship with the plugin.

== Privacy ==

Image compression runs in your browser; Squeeze does not upload your images to a third-party optimizer.

The optional **Activity log** (on by default under Settings → Squeeze) writes compression and restore events to a local file in `wp-content/uploads/squeeze-logs/` (random filename; Download and Clear on the settings screen). That file can include filenames, media URLs, and WordPress user IDs so support can diagnose failures. It stays on your site, is never sent automatically anywhere, and you can turn logging off or clear the file anytime. The filename is unguessable.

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
= 1.8.4.1 =
* Premium: Bulk Squeeze from a page finds Elementor Pro Gallery images (`data-thumbnail` and lightbox `href`)
* Premium: also detect Media Carousel lazy `data-background` and Testimonial/Reviews Swiper lazy `data-src`

= 1.8.4 =
* Activity log (on by default): local compression/restore event file under `wp-content/uploads/squeeze-logs/` with size limit, Download/Clear on Settings → Squeeze — stays on your site, never sent automatically (see Privacy)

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
