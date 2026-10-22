"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["assets_js_memory_js"],{

/***/ "./assets/js/memory.js":
/*!*****************************!*\
  !*** ./assets/js/memory.js ***!
  \*****************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "MEGAPIXEL_LIMITS": () => (/* binding */ MEGAPIXEL_LIMITS),
/* harmony export */   "checkMegapixelLimit": () => (/* binding */ checkMegapixelLimit),
/* harmony export */   "computeContainResize": () => (/* binding */ computeContainResize),
/* harmony export */   "computePoolSize": () => (/* binding */ computePoolSize),
/* harmony export */   "detectImageTypeFromMagic": () => (/* binding */ detectImageTypeFromMagic),
/* harmony export */   "formatOomMessage": () => (/* binding */ formatOomMessage),
/* harmony export */   "getMegapixelLimit": () => (/* binding */ getMegapixelLimit),
/* harmony export */   "getMemorySettings": () => (/* binding */ getMemorySettings),
/* harmony export */   "getServerSafeMegapixelLimit": () => (/* binding */ getServerSafeMegapixelLimit),
/* harmony export */   "getUploadSafeMegapixelLimit": () => (/* binding */ getUploadSafeMegapixelLimit),
/* harmony export */   "isLowMemoryDevice": () => (/* binding */ isLowMemoryDevice),
/* harmony export */   "isWasmOomError": () => (/* binding */ isWasmOomError),
/* harmony export */   "mapAvifQualityToCqLevel": () => (/* binding */ mapAvifQualityToCqLevel),
/* harmony export */   "readImageDimensionsFromBuffer": () => (/* binding */ readImageDimensionsFromBuffer),
/* harmony export */   "shouldForceSingleThreadAvif": () => (/* binding */ shouldForceSingleThreadAvif)
/* harmony export */ });
/**
 * Device-memory heuristics for WASM compression concurrency and guards.
 * Pure functions — safe to unit-test without Web Workers.
 */

/** Soft megapixel caps by approximate device RAM (navigator.deviceMemory). */
const MEGAPIXEL_LIMITS = {
  low: 16, // <= 2 GB
  medium: 24, // <= 4 GB
  high: 40, // > 4 GB or unknown
};

/**
 * Soft concurrency for WASM: always 1 — sequential compress only.
 * (Multi-worker parallel was removed; low-RAM / mobile browsers crashed.)
 *
 * @param {number|undefined} deviceMemory
 * @param {number|undefined} hardwareConcurrency
 * @returns {number} pool size (>= 1)
 */
function computePoolSize(deviceMemory, hardwareConcurrency) {
  return 1;
}

/**
 * @param {number|undefined} deviceMemory
 * @returns {boolean}
 */
function isLowMemoryDevice(deviceMemory) {
  const gb = deviceMemory == null ? null : Number(deviceMemory);
  return gb != null && !Number.isNaN(gb) && gb <= 2;
}

/**
 * Force single-threaded AVIF encode on low-RAM devices to avoid
 * pthread worker pools allocating extra contiguous WASM memory.
 *
 * @param {number|undefined} deviceMemory
 * @returns {boolean}
 */
function shouldForceSingleThreadAvif(deviceMemory) {
  return isLowMemoryDevice(deviceMemory);
}

/**
 * Map Squeeze's AVIF "Quality" setting (0–100, higher = better) to
 * @jsquash/avif@1.x cqLevel (0–63, higher = worse).
 *
 * The settings UI stores avif_cqLevel as a JPEG-like quality slider (default 70).
 * Passing that value straight through exceeds cqLevel's max (63) and makes the
 * WASM encoder return null → "Encoding error."
 *
 * @param {unknown} quality
 * @returns {number} cqLevel in [0, 63]
 */
function mapAvifQualityToCqLevel(quality) {
  const q = Number(quality);
  if (!Number.isFinite(q)) {
    return 33; // @jsquash/avif defaultOptions.cqLevel
  }
  const clamped = Math.min(100, Math.max(0, q));
  return Math.round(63 - (clamped / 100) * 63);
}

/**
 * Detect image subtype from the first bytes (ignores declared MIME).
 *
 * @param {ArrayBuffer|Uint8Array} input
 * @returns {'jpeg'|'png'|'webp'|'avif'|null}
 */
function detectImageTypeFromMagic(input) {
  let bytes;
  if (input instanceof Uint8Array) {
    bytes = input;
  } else if (input instanceof ArrayBuffer) {
    bytes = new Uint8Array(input);
  } else {
    return null;
  }
  if (bytes.byteLength < 12) return null;

  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpeg';
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'png';
  // RIFF....WEBP
  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return 'webp';
  }
  // ISO BMFF: ....ftyp.... (AVIF / HEIF family — treat ftyp+avif/avis/mif1 as avif for our codecs)
  if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (brand === 'avif' || brand === 'avis' || brand === 'mif1' || brand === 'miaf') {
      return 'avif';
    }
    // Some AVIFs put avif later in the brands list — scan a small window.
    const head = String.fromCharCode(...bytes.subarray(8, Math.min(bytes.byteLength, 32)));
    if (head.includes('avif') || head.includes('avis')) return 'avif';
  }
  return null;
}

/**
 * @param {number|undefined} deviceMemory
 * @returns {number} megapixel limit
 */
function getMegapixelLimit(deviceMemory) {
  const gb = deviceMemory == null ? null : Number(deviceMemory);
  if (gb != null && !Number.isNaN(gb)) {
    if (gb <= 2) return MEGAPIXEL_LIMITS.low;
    if (gb <= 4) return MEGAPIXEL_LIMITS.medium;
  }
  return MEGAPIXEL_LIMITS.high;
}

/**
 * @param {number} width
 * @param {number} height
 * @param {number} megapixelLimit
 * @returns {{ ok: boolean, megapixels: number, limit: number }}
 */
function checkMegapixelLimit(width, height, megapixelLimit) {
  const w = Number(width) || 0;
  const h = Number(height) || 0;
  const limit = Number(megapixelLimit) || MEGAPIXEL_LIMITS.high;
  const megapixels = (w * h) / 1e6;
  return {
    ok: megapixels <= limit,
    megapixels,
    limit,
  };
}

/**
 * WP_MAX_MEMORY_LIMIT (bytes) → soft megapixel cap for upload metadata safety.
 * Uses RGBA decode budget with ~2× headroom for intermediates (-scaled / thumbs).
 *
 * @param {number} serverMemoryBytes
 * @returns {number} megapixel limit (Infinity when unknown)
 */
function getServerSafeMegapixelLimit(serverMemoryBytes) {
  const bytes = Number(serverMemoryBytes) || 0;
  if (bytes <= 0) return Number.POSITIVE_INFINITY;
  return bytes / 8 / 1e6;
}

/**
 * Effective upload safety cap = min(browser soft limit, server-safe limit).
 *
 * @param {number|undefined} deviceMemory
 * @param {number} [serverMemoryBytes]
 * @returns {number}
 */
function getUploadSafeMegapixelLimit(deviceMemory, serverMemoryBytes = 0) {
  return Math.min(
    getMegapixelLimit(deviceMemory),
    getServerSafeMegapixelLimit(serverMemoryBytes)
  );
}

function readLocalizedServerMemoryBytes() {
  try {
    if (typeof squeezeOptions === 'undefined') return 0;
    const n = Number(squeezeOptions.wpMaxMemoryBytes);
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch (e) {
    return 0;
  }
}

/**
 * Compute contain-fit dimensions for max width/height.
 * Mirrors worker getResizeOptions aspect-ratio logic.
 *
 * @param {number} sourceWidth
 * @param {number} sourceHeight
 * @param {number|string|undefined|null} maxWidth
 * @param {number|string|undefined|null} maxHeight
 * @returns {{ needResize: boolean, width: number, height: number, fitMethod: string }}
 */
function computeContainResize(sourceWidth, sourceHeight, maxWidth, maxHeight) {
  const sw = Number(sourceWidth) || 0;
  const sh = Number(sourceHeight) || 0;
  const mw = maxWidth ? Number(maxWidth) : 0;
  const mh = maxHeight ? Number(maxHeight) : 0;

  const result = {
    needResize: false,
    fitMethod: 'contain',
    width: sw,
    height: sh,
  };

  if (!sw || !sh || (!mw && !mh)) {
    return result;
  }

  const aspectRatioHeight = sh / sw;
  const aspectRatioWidth = sw / sh;
  let width = sw;
  let height = sh;
  let needResize = false;

  if (mw && width > mw) {
    width = mw;
    height = mw * aspectRatioHeight;
    needResize = true;
  }

  if (mh && height > mh) {
    height = mh;
    width = mh * aspectRatioWidth;
    needResize = true;
  }

  if (mw && width > mw) {
    width = mw;
    height = mw * aspectRatioHeight;
  }

  if (mh && height > mh) {
    height = mh;
    width = mh / aspectRatioWidth;
  }

  result.needResize = needResize;
  result.width = Math.max(1, Math.round(width));
  result.height = Math.max(1, Math.round(height));
  return result;
}

/**
 * Read width/height from compressed bytes without a full bitmap decode.
 * Supports JPEG, PNG, and lossless/simple WebP. Returns null if unknown.
 *
 * @param {ArrayBuffer|Uint8Array|Blob} input
 * @param {string} [sourceType]  jpeg|png|webp|avif
 * @returns {{ width: number, height: number }|null}
 */
function readImageDimensionsFromBuffer(input, sourceType = '') {
  let bytes;
  if (input instanceof Uint8Array) {
    bytes = input;
  } else if (input instanceof ArrayBuffer) {
    bytes = new Uint8Array(input);
  } else {
    return null;
  }
  if (bytes.byteLength < 10) return null;

  const type = String(sourceType || '').toLowerCase();

  // PNG: IHDR at byte 16
  if (type === 'png' || (bytes[0] === 0x89 && bytes[1] === 0x50)) {
    if (bytes.byteLength < 24) return null;
    const width = (bytes[16] << 24) | (bytes[17] << 16) | (bytes[18] << 8) | bytes[19];
    const height = (bytes[20] << 24) | (bytes[21] << 16) | (bytes[22] << 8) | bytes[23];
    if (width > 0 && height > 0) return { width, height };
  }

  // JPEG: scan for SOF0-SOF3 markers
  if (type === 'jpeg' || type === 'jpg' || (bytes[0] === 0xff && bytes[1] === 0xd8)) {
    let i = 2;
    while (i < bytes.length - 8) {
      if (bytes[i] !== 0xff) {
        i++;
        continue;
      }
      while (i < bytes.length && bytes[i] === 0xff) i++;
      if (i >= bytes.length) break;
      const marker = bytes[i++];
      if (marker === 0xd8 || marker === 0xd9) continue;
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      if (i + 1 >= bytes.length) break;
      const len = (bytes[i] << 8) | bytes[i + 1];
      if (len < 2) break;
      // SOF0–SOF3, SOF5–SOF7, SOF9–SOF11, SOF13–SOF15 (skip DHT/DAC/JPG)
      if (
        marker >= 0xc0 && marker <= 0xcf &&
        marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc
      ) {
        const height = (bytes[i + 3] << 8) | bytes[i + 4];
        const width = (bytes[i + 5] << 8) | bytes[i + 6];
        if (width > 0 && height > 0) return { width, height };
      }
      i += len;
    }
  }

  // WebP: RIFF....WEBP
  if (
    type === 'webp' ||
    (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50)
  ) {
    // VP8X
    if (bytes[12] === 0x56 && bytes[13] === 0x50 && bytes[14] === 0x38 && bytes[15] === 0x58) {
      const width = 1 + bytes[24] + (bytes[25] << 8) + (bytes[26] << 16);
      const height = 1 + bytes[27] + (bytes[28] << 8) + (bytes[29] << 16);
      if (width > 0 && height > 0) return { width, height };
    }
    // VP8L
    if (bytes[12] === 0x56 && bytes[13] === 0x50 && bytes[14] === 0x38 && bytes[15] === 0x4c) {
      const b0 = bytes[21];
      const b1 = bytes[22];
      const b2 = bytes[23];
      const b3 = bytes[24];
      const width = 1 + ((b0) | ((b1 & 0x3f) << 8));
      const height = 1 + (((b1 & 0xc0) >> 6) | (b2 << 2) | ((b3 & 0xf) << 10));
      if (width > 0 && height > 0) return { width, height };
    }
    // VP8 lossy
    if (bytes[12] === 0x56 && bytes[13] === 0x50 && bytes[14] === 0x38 && bytes[15] === 0x20) {
      const width = (bytes[26] | (bytes[27] << 8)) & 0x3fff;
      const height = (bytes[28] | (bytes[29] << 8)) & 0x3fff;
      if (width > 0 && height > 0) return { width, height };
    }
  }

  return null;
}

/**
 * Detect WebAssembly / browser out-of-memory failures.
 *
 * @param {unknown} error
 * @returns {boolean}
 */
function isWasmOomError(error) {
  if (!error) return false;
  const name = error.name || '';
  const msg = String(error.message || error || '').toLowerCase();
  if (name === 'RangeError' && (msg.includes('memory') || msg.includes('wasm'))) {
    return true;
  }
  return (
    msg.includes('out of memory') ||
    msg.includes('cannot allocate wasm') ||
    msg.includes('outofmemory') ||
    msg.includes('array buffer allocation failed')
  );
}

/**
 * User-facing message for OOM / oversized-image failures.
 *
 * @param {unknown} error
 * @param {(s: string) => string} [translate]  optional i18n __()
 * @returns {string}
 */
function formatOomMessage(error, translate = (s) => s) {
  if (isWasmOomError(error)) {
    return translate(
      'Image too large for this device\'s available memory. Try reducing dimensions, squeezing one image at a time, or free some browser memory and retry.'
    );
  }
  return String(error?.message || error || translate('Compression failed.'));
}

/**
 * Snapshot of device + server memory settings to pass into the worker.
 *
 * @param {{ deviceMemory?: number, hardwareConcurrency?: number }} [nav]
 * @param {number} [serverMemoryBytes]  WP_MAX_MEMORY_LIMIT bytes (from squeezeOptions)
 * @returns {{ deviceMemory: number|undefined, poolSize: number, forceSingleThreadAvif: boolean, megapixelLimit: number, serverMemoryBytes: number }}
 */
function getMemorySettings(
  nav = typeof navigator !== 'undefined' ? navigator : {},
  serverMemoryBytes = readLocalizedServerMemoryBytes()
) {
  const deviceMemory = nav.deviceMemory;
  const serverBytes = Number(serverMemoryBytes) || 0;
  return {
    deviceMemory,
    poolSize: computePoolSize(deviceMemory, nav.hardwareConcurrency),
    forceSingleThreadAvif: shouldForceSingleThreadAvif(deviceMemory),
    megapixelLimit: getUploadSafeMegapixelLimit(deviceMemory, serverBytes),
    serverMemoryBytes: serverBytes,
  };
}


/***/ })

}]);