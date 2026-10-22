"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["assets_js_heic_js-_69c91"],{

/***/ "./assets/js/heic.js":
/*!***************************!*\
  !*** ./assets/js/heic.js ***!
  \***************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "convertHeicToJpegFile": () => (/* binding */ convertHeicToJpegFile),
/* harmony export */   "convertHeicToWebpFile": () => (/* binding */ convertHeicToWebpFile),
/* harmony export */   "decodeHeicToImageData": () => (/* binding */ decodeHeicToImageData),
/* harmony export */   "heicBaseName": () => (/* binding */ heicBaseName),
/* harmony export */   "isHeicFile": () => (/* binding */ isHeicFile),
/* harmony export */   "maybeConvertHeicForUpload": () => (/* binding */ maybeConvertHeicForUpload),
/* harmony export */   "webpEncodeOptionsFromSqueeze": () => (/* binding */ webpEncodeOptionsFromSqueeze)
/* harmony export */ });
/* harmony import */ var _memory_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./memory.js */ "./assets/js/memory.js");
/**
 * HEIC/HEIF decode for pre-upload squeeze (lazy-loads heic-to/csp).
 *
 * Paths:
 * - Direct WebP on  → ImageBitmap → ImageData (caller encodes WebP with Squeeze settings)
 * - Direct WebP off → JPEG File → normal MozJPEG path
 */



let heicToModulePromise = null;

/**
 * @param {File|Blob|{ type?: string, name?: string }|null} file
 * @returns {boolean}
 */
function isHeicFile(file) {
  if (!file) return false;
  const type = String(file.type || '').toLowerCase();
  const name = String(file.name || '').toLowerCase();
  if (type.includes('heic') || type.includes('heif')) {
    return true;
  }
  return /\.hei[cf]$/i.test(name);
}

/**
 * Lazy-load heic-to CSP build (no unsafe-eval).
 * @returns {Promise<{ heicTo: Function, isHeic: Function }>}
 */
async function loadHeicTo() {
  if (!heicToModulePromise) {
    heicToModulePromise = __webpack_require__.e(/*! import() */ "vendors-node_modules_heic-to_dist_csp_heic-to_js").then(__webpack_require__.bind(__webpack_require__, /*! heic-to/csp */ "./node_modules/heic-to/dist/csp/heic-to.js"));
  }
  return heicToModulePromise;
}

/**
 * @param {File|Blob} file
 * @returns {Promise<Function>}
 */
async function getHeicTo() {
  const mod = await loadHeicTo();
  const heicTo = mod.heicTo || mod.default?.heicTo;
  if (typeof heicTo !== 'function') {
    throw new Error('HEIC converter unavailable');
  }
  return heicTo;
}

/**
 * @param {File|Blob} file
 * @returns {string}
 */
function heicBaseName(file) {
  const baseName = String(file.name || 'image.heic').replace(/\.(heic|heif)$/i, '');
  return baseName || 'image';
}

/**
 * @param {number} width
 * @param {number} height
 * @returns {OffscreenCanvas|HTMLCanvasElement}
 */
function createDrawCanvas(width, height) {
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(width, height);
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/**
 * Decode HEIC/HEIF to ImageData (optional max W/H contain-fit resize).
 * Used for Direct WebP: one lossy encode = Squeeze @jsquash/webp.
 *
 * @param {File|Blob} file
 * @param {{
 *   maxWidth?: number|string,
 *   maxHeight?: number|string,
 *   megapixelLimit?: number,
 * }} [opts]
 * @returns {Promise<{
 *   imageData: ImageData,
 *   width: number,
 *   height: number,
 *   isHugeForUpload: boolean,
 *   outputName: string,
 * }>}
 */
async function decodeHeicToImageData(file, opts = {}) {
  const heicTo = await getHeicTo();
  const bitmap = await heicTo({
    blob: file,
    type: 'bitmap',
  });

  try {
    const srcW = bitmap.width;
    const srcH = bitmap.height;
    if (!srcW || !srcH) {
      throw new Error('HEIC decode produced an empty bitmap');
    }

    const resize = (0,_memory_js__WEBPACK_IMPORTED_MODULE_0__.computeContainResize)(srcW, srcH, opts.maxWidth, opts.maxHeight);
    const width = resize.needResize ? Math.max(1, Math.round(resize.width)) : srcW;
    const height = resize.needResize ? Math.max(1, Math.round(resize.height)) : srcH;

    const canvas = createDrawCanvas(width, height);
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('Could not get canvas context for HEIC decode');
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    const imageData = ctx.getImageData(0, 0, width, height);

    const mp = (0,_memory_js__WEBPACK_IMPORTED_MODULE_0__.checkMegapixelLimit)(width, height, opts.megapixelLimit);
    return {
      imageData,
      width,
      height,
      isHugeForUpload: !mp.ok,
      outputName: `${heicBaseName(file)}.webp`,
    };
  } finally {
    if (typeof bitmap.close === 'function') {
      bitmap.close();
    }
  }
}

/**
 * JPEG bridge when Direct WebP is off (then MozJPEG uses JPEG quality settings).
 *
 * heic-to quality is 0–1. Default 0.92 is a high-fidelity intermediate so the
 * intentional quality loss is Squeeze MozJPEG (when on-upload squeeze is on),
 * not this bridge. Use ~1 for format-only conversion (no MozJPEG after).
 *
 * @param {File|Blob} file
 * @param {number} [quality=0.92]
 * @returns {Promise<File>}
 */
async function convertHeicToJpegFile(file, quality = 0.92) {
  const heicTo = await getHeicTo();
  const q = typeof quality === 'number' && quality > 0 && quality <= 1 ? quality : 0.92;
  const blob = await heicTo({
    blob: file,
    type: 'image/jpeg',
    quality: q,
  });

  return new File([blob], `${heicBaseName(file)}.jpg`, {
    type: 'image/jpeg',
    lastModified: Date.now(),
  });
}

/**
 * High-quality WebP File for Direct WebP backups (same contract as JPEG→WebP bak).
 * Canvas/Image cannot decode HEIC — must use heic-to → ImageData → @jsquash/webp.
 *
 * @param {File|Blob} file
 * @param {{ quality?: number, lossless?: boolean, method?: number }} [encodeOpts]
 * @returns {Promise<File>}
 */
async function convertHeicToWebpFile(file, encodeOpts = { quality: 100 }) {
  const { encode } = await __webpack_require__.e(/*! import() */ "vendors-node_modules_jsquash_webp_index_js").then(__webpack_require__.bind(__webpack_require__, /*! @jsquash/webp */ "./node_modules/@jsquash/webp/index.js"));
  const decoded = await decodeHeicToImageData(file);
  const webpBuffer = await encode(decoded.imageData, encodeOpts);
  if (!webpBuffer || webpBuffer.byteLength < 20) {
    throw new Error('HEIC→WebP backup encode produced an invalid buffer');
  }
  return new File([webpBuffer], `${heicBaseName(file)}.webp`, {
    type: 'image/webp',
    lastModified: Date.now(),
  });
}

/**
 * If the file is HEIC/HEIF and Direct WebP is off, return a JPEG File.
 * When Direct WebP is on, return the original — caller uses decodeHeicToImageData.
 *
 * @param {File|Blob} file
 * @param {{ directWebp?: boolean }} [opts]
 * @returns {Promise<File|Blob>}
 */
async function maybeConvertHeicForUpload(file, opts = {}) {
  if (!isHeicFile(file)) {
    return file;
  }
  if (opts.directWebp) {
    // Caller handles bitmap → WebP; do not build a PNG/JPEG bridge.
    return file;
  }
  return convertHeicToJpegFile(file);
}

/**
 * Map Squeeze options (webp_quality, webp_method, …) to @jsquash/webp encode opts.
 *
 * @param {object} squeezeOptions
 * @returns {object}
 */
function webpEncodeOptionsFromSqueeze(squeezeOptions = {}) {
  const webpOptions = {};
  for (const [key, value] of Object.entries(squeezeOptions)) {
    if (key.includes('webp')) {
      webpOptions[key.replace(/^webp_/, '')] = value;
    }
  }
  return webpOptions;
}


/***/ })

}]);