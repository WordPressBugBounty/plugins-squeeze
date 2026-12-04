/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./assets/js/bulk-timing.js":
/*!**********************************!*\
  !*** ./assets/js/bulk-timing.js ***!
  \**********************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "createBulkTiming": () => (/* binding */ createBulkTiming)
/* harmony export */ });
/**
 * Bulk / upload run timing.
 * Summary lands in console as [Squeeze timing] and on window.SqueezeLastBulkTiming.
 */

const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

const sum = (arr) => arr.reduce((a, b) => a + b, 0);
const avg = (arr) => (arr.length ? Math.round(sum(arr) / arr.length) : 0);

/**
 * @param {'sequential'} [mode]
 * @param {{ poolSize?: number, path?: string }} [meta]
 */
function createBulkTiming(mode = 'sequential', meta = {}) {
  const wallStart = now();
  let activeStart = wallStart;
  let activeAccumMs = 0;
  let paused = false;
  const compressSamples = [];
  const uploadSamples = [];
  let images = 0;
  let skipped = 0;

  const activeElapsed = () => (
    paused ? activeAccumMs : activeAccumMs + (now() - activeStart)
  );

  return {
    mode: 'sequential',
    meta,

    markCompress(ms) {
      if (Number.isFinite(ms) && ms >= 0) compressSamples.push(ms);
    },

    markUpload(ms) {
      if (Number.isFinite(ms) && ms >= 0) uploadSamples.push(ms);
    },

    /** Count a finished image (success or skip after work). */
    markImage({ skipped: wasSkipped = false } = {}) {
      images += 1;
      if (wasSkipped) skipped += 1;
    },

    pause() {
      if (paused) return;
      activeAccumMs += now() - activeStart;
      paused = true;
    },

    resume() {
      if (!paused) return;
      activeStart = now();
      paused = false;
      this._logged = false;
    },

    summary() {
      const wallMs = Math.round(now() - wallStart);
      const activeMs = Math.round(activeElapsed());
      const compressSumMs = Math.round(sum(compressSamples));
      const uploadSumMs = Math.round(sum(uploadSamples));
      const imagesPerSec = activeMs > 0 ? +(images / (activeMs / 1000)).toFixed(2) : 0;

      return {
        mode: 'sequential',
        poolSize: meta.poolSize ?? 1,
        path: meta.path,
        images,
        skipped,
        wallMs,
        activeMs,
        compressSumMs,
        uploadSumMs,
        compressAvgMs: avg(compressSamples),
        uploadAvgMs: avg(uploadSamples),
        imagesPerSec,
        compressOverlapRatio: activeMs > 0 ? +(compressSumMs / activeMs).toFixed(2) : 0,
      };
    },

    /**
     * Final results table for bulk / upload squeeze runs.
     * @returns {object} summary
     */
    logSummary() {
      if (this._logged) {
        return this._lastSummary || this.summary();
      }

      const s = this.summary();
      console.log('[Squeeze timing]');
      console.table({
        mode: s.mode,
        poolSize: s.poolSize,
        path: s.path,
        images: s.images,
        skipped: s.skipped,
        active_ms: s.activeMs,
        compress_sum_ms: s.compressSumMs,
        upload_sum_ms: s.uploadSumMs,
        compress_avg_ms: s.compressAvgMs,
        upload_avg_ms: s.uploadAvgMs,
        images_per_sec: s.imagesPerSec,
        compress_overlap_ratio: s.compressOverlapRatio,
      });

      if (typeof window !== 'undefined') {
        window.SqueezeLastBulkTiming = s;
      }

      this._logged = true;
      this._lastSummary = s;
      return s;
    },
  };
}


/***/ }),

/***/ "./assets/js/handlers.js":
/*!*******************************!*\
  !*** ./assets/js/handlers.js ***!
  \*******************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "bindUploadHooks": () => (/* reexport safe */ _upload_parallel_js__WEBPACK_IMPORTED_MODULE_5__.bindUploadHooks),
/* harmony export */   "handleBulkButtonClick": () => (/* binding */ handleBulkButtonClick),
/* harmony export */   "handleBulkFromPage": () => (/* binding */ handleBulkFromPage),
/* harmony export */   "handleBulkToggle": () => (/* binding */ handleBulkToggle),
/* harmony export */   "handleButtonsClick": () => (/* binding */ handleButtonsClick),
/* harmony export */   "handleClosePathDialog": () => (/* binding */ handleClosePathDialog),
/* harmony export */   "handleCompressAfterUpload": () => (/* binding */ handleCompressAfterUpload),
/* harmony export */   "handleCompressBeforeUpload": () => (/* binding */ handleCompressBeforeUpload),
/* harmony export */   "handleDirectoryCheck": () => (/* binding */ handleDirectoryCheck),
/* harmony export */   "handleDirectoryClick": () => (/* binding */ handleDirectoryClick),
/* harmony export */   "handleDirectoryPathRestore": () => (/* binding */ handleDirectoryPathRestore),
/* harmony export */   "handleFetchImagesFromPage": () => (/* binding */ handleFetchImagesFromPage),
/* harmony export */   "handleMultiFileFormUpload": () => (/* binding */ handleMultiFileFormUpload),
/* harmony export */   "handleOnLeave": () => (/* binding */ handleOnLeave),
/* harmony export */   "handleRecursiveUpload": () => (/* binding */ handleRecursiveUpload),
/* harmony export */   "handleRestoreBtnClick": () => (/* binding */ handleRestoreBtnClick),
/* harmony export */   "handleSingleBtnClick": () => (/* binding */ handleSingleBtnClick),
/* harmony export */   "initBulkFromPageForm": () => (/* binding */ initBulkFromPageForm)
/* harmony export */ });
/* harmony import */ var _helpers_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./helpers.js */ "./assets/js/helpers.js");
/* harmony import */ var _bulk_timing_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./bulk-timing.js */ "./assets/js/bulk-timing.js");
/* harmony import */ var _telemetry_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./telemetry.js */ "./assets/js/telemetry.js");
/* harmony import */ var _logger_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./logger.js */ "./assets/js/logger.js");
/* harmony import */ var _readable_message_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./readable-message.js */ "./assets/js/readable-message.js");
/* harmony import */ var _upload_parallel_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./upload-parallel.js */ "./assets/js/upload-parallel.js");












const { __, sprintf } = wp.i18n; // Import __() from wp.i18n

const updateUI = (initId, response) => {
  const statusEl = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.elements.postsFilterForm?.querySelector(`#post-${initId} .column-squeeze .squeeze_status`);
  if (statusEl) statusEl.innerHTML = (0,_readable_message_js__WEBPACK_IMPORTED_MODULE_4__.toReadableMessage)(response?.data?.message ?? response?.data ?? response);

  const gridItem = document.querySelector(`.media-frame.mode-grid .attachment[data-id="${initId}"]`);
  if (gridItem) {
    const centered = gridItem.querySelector('.centered');
    const progress = gridItem.querySelector('.media-progress-bar');
    if (centered) centered.style.display = 'block';
    if (progress) progress.remove();
    gridItem.classList.remove('uploading');
  }
};

const getTotalPages = (path) => {
  const selectors = {
    uncompressed: "input[name='squeeze_bulk_uncompressed_pages']",
    all: "input[name='squeeze_bulk_total_pages']"
  };
  const sel = selectors[path];
  const val = sel && document.querySelector(sel)?.value;
  return Number(val) || 1;
};

const checkPaused = (data, page) => {
  if (!_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.isPaused) return false;
  handleBulkPause(data, page);
  return true;
};

const logAndThumbnail = async (filename, response, wrapper) => {
  const isSuccess = response?.success !== false;
  const message = (0,_readable_message_js__WEBPACK_IMPORTED_MODULE_4__.toReadableMessage)(response?.data?.message ?? response?.data);

  await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.logMessage(message, {
    mediaLogWrapper: wrapper,
    iconId: isSuccess ? 'check-mark-circle-icon' : 'ban-sign-icon',
    isSuccess
  });

  if (!isSuccess) {
    await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.logMessage(__('Skipped — continuing with next image.', 'squeeze'), {
      mediaLogWrapper: wrapper,
      iconId: 'ban-sign-icon',
      isWarning: true
    });
  }

  const titleEl = wrapper?.querySelector('h3');
  if (titleEl && response?.data?.filename) {
    titleEl.textContent = `${__('Media', 'squeeze')} ${filename} (${response.data.filename}):`;
  }

  const thumbUrl = response?.data?.sizes?.thumbnail?.url || response?.data?.url || response?.url;
  if (thumbUrl) {
    const thumb = document.createElement('div');
    thumb.classList.add('media-log-thumbnail');
    thumb.innerHTML = `<img src="${thumbUrl}" alt="${filename}"/>`;
    wrapper?.appendChild(thumb);
  }
};

const handleDirectoryCheck = (event) => {
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.elements.savePathBtn.disabled = !_helpers_js__WEBPACK_IMPORTED_MODULE_0__.elements.dirContainer.querySelector("input[type='checkbox']:checked");
};

const handleClosePathDialog = (event) => {
  if (!event.target.contains(_helpers_js__WEBPACK_IMPORTED_MODULE_0__.elements.pathDialog)) return;
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.elements.pathDialog.close();
};

/**
 * Restore .bak sidecars in the Directory Squeeze selected folders (in-place).
 */
const handleDirectoryPathRestore = async (event) => {
  const path = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.elements.pathInput?.value ?? '';

  if (path.replace(/\[\]/g, '').split(',').length === 0 || !path.replace(/\[\]/g, '').split(',')[0] || !path) {
    alert(__('Please enter a valid path!', 'squeeze'));
    return;
  }

  const confirmed = window.confirm(
    __('Restore all Squeeze .bak backups in the selected folders? Live files will be overwritten in place and .bak files will be deleted after a successful restore.', 'squeeze')
  );
  if (!confirmed) {
    return;
  }

  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.disableBulkButtons();
  window.onbeforeunload = handleOnLeave;

  if (_helpers_js__WEBPACK_IMPORTED_MODULE_0__.elements.bulkLogInput) {
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.elements.bulkLogInput.innerHTML = '';
  }

  await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.logMessage(__('Looking for .bak files in the selected folders…', 'squeeze'), {
    isStart: true,
    title: __('Restore', 'squeeze'),
  });

  try {
    const response = await window.Squeeze.restorePathBackups(path);

    if (!response?.success) {
      const errMsg = (0,_readable_message_js__WEBPACK_IMPORTED_MODULE_4__.toReadableMessage)(response?.data, __('Restore failed.', 'squeeze'));
      await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.logMessage(errMsg, {
        iconId: 'ban-sign-icon',
        isWarning: true,
      });
      await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.logMessage(__('Directory restore finished with errors.', 'squeeze'), {
        isEnd: true,
        title: __('Bulk restoring has been completed!', 'squeeze'),
      });
      _helpers_js__WEBPACK_IMPORTED_MODULE_0__.showPopupMessage({
        title: __('Restore failed', 'squeeze'),
        message: errMsg,
        type: 'error',
      });
      return;
    }

    const results = response.data?.results ?? [];
    const summary = response.data?.summary ?? {};

    for (const item of results) {
      const label = item.bak
        ? (item.live ? `${item.bak} → ${item.live}` : item.bak)
        : (item.message || '');
      const mediaLogWrapper = await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.logMessage(label, {
        isProgress: true,
        title: item.bak || __('Backup', 'squeeze'),
      });

      if (item.status === 'restored') {
        await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.logMessage(item.message || __('Restored', 'squeeze'), {
          mediaLogWrapper,
          isSuccess: true,
        });
      } else if (item.status === 'skipped') {
        await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.logMessage(item.message || __('Skipped', 'squeeze'), {
          mediaLogWrapper,
          iconId: 'ban-sign-icon',
          isWarning: true,
        });
      } else {
        await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.logMessage(item.message || __('Failed', 'squeeze'), {
          mediaLogWrapper,
          iconId: 'ban-sign-icon',
          isWarning: true,
        });
      }
    }

    const restored = summary.restored ?? 0;
    const failed = summary.failed ?? 0;
    const skipped = summary.skipped ?? 0;
    const doneMsg = sprintf(
      /* translators: 1: restored count, 2: skipped count, 3: failed count */
      __('Restore finished: %1$d restored, %2$d skipped, %3$d failed.', 'squeeze'),
      restored,
      skipped,
      failed
    );

    await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.logMessage(doneMsg, {
      isEnd: true,
      title: __('Bulk restoring has been completed!', 'squeeze'),
    });
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.showPopupMessage({
      title: __('Restore complete', 'squeeze'),
      message: doneMsg,
      type: failed > 0 ? 'error' : 'success',
    });
  } catch (error) {
    console.error(error);
    await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.logMessage((0,_readable_message_js__WEBPACK_IMPORTED_MODULE_4__.toReadableMessage)(error, __('Restore failed.', 'squeeze')), {
      iconId: 'ban-sign-icon',
      isWarning: true,
    });
    alert(__('An error has occured. Check the console for details.', 'squeeze'));
  } finally {
    window.onbeforeunload = null;
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.restoreBulkButtons();
  }
};

const handleBulkToggle = (event, process, mediaIDs, page = 1) => {
  const isPaused = event.target.dataset.running === 'true';

  event.target.dataset.running = isPaused ? 'false' : 'true';
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.updateButtonText(event.target, isPaused ? __('Resume bulk squeezing', 'squeeze') : __('Pause bulk squeezing', 'squeeze'), isPaused ? '#play-button-round-icon' : '#pause-button-icon');

  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.isPaused = isPaused;
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.process = process;
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.mediaIDs = mediaIDs;
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.page = page;
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.target = event.target;

  //console.log('handleBulkToggle', cachedMediaData);

  return isPaused;
};

// Handle single compress button click
const handleSingleBtnClick = async (event, timeoutId) => {
  const attachmentID = event.target.dataset.attachment;
  const squeezeStatus = event.target.closest("td").querySelector(".squeeze_status");

  try {
    wp.media.attachment(attachmentID).fetch().then(async (data) => {
      const attachment = { attributes: data };

      let squeezeResponse = null;
      try {
        const compressData = await Squeeze.handleCompress(attachment);
        squeezeResponse = await Squeeze.handleUpload({ attachment, base64: compressData });

        squeezeStatus.innerHTML = (0,_readable_message_js__WEBPACK_IMPORTED_MODULE_4__.toReadableMessage)(squeezeResponse?.data?.message ?? squeezeResponse?.data ?? squeezeResponse);

        if (event.target.closest("td.field")) {
          const table = event.target.closest("td")?.querySelector(".squeeze_status .squeeze-comparison-table");
          if (table) {
            const td = document.createElement("td");
            td.classList.add("field");
            td.style.width = "100%";
            td.appendChild(table);
            event.target.closest("tr").appendChild(td);
          }
        }

        const compressedBytes = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.getCompressedSizeFromSqueezeResponse(squeezeResponse);
        if (compressedBytes != null) {
          const humanReadable = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.humanFileSize(compressedBytes, 0);
          _helpers_js__WEBPACK_IMPORTED_MODULE_0__.updateAttachmentFileSizeDisplay(event.target, {
            bytes: compressedBytes,
            humanReadable,
          });
          _helpers_js__WEBPACK_IMPORTED_MODULE_0__.syncAttachmentFileSizeModel(attachmentID, {
            bytes: compressedBytes,
            humanReadable,
          });
        }

        // Direct WebP / HEIC rename: refresh File name + File type in .attachment-info.
        if (squeezeResponse?.success !== false) {
          const identity = {
            filename: squeezeResponse?.data?.filename || null,
            mime: squeezeResponse?.data?.mime || null,
            url: squeezeResponse?.data?.url || null,
          };
          if (identity.filename || identity.mime || identity.url) {
            _helpers_js__WEBPACK_IMPORTED_MODULE_0__.updateAttachmentIdentityDisplay(event.target, identity);
            _helpers_js__WEBPACK_IMPORTED_MODULE_0__.syncAttachmentIdentityModel(attachmentID, identity);
          }
        }

        // Premium comparison preview listens and refreshes before/after labels.
        if (squeezeResponse?.success !== false) {
          _telemetry_js__WEBPACK_IMPORTED_MODULE_2__["default"].track('single_squeeze');
          _logger_js__WEBPACK_IMPORTED_MODULE_3__["default"].log('INFO', 'single_squeeze', 'single squeeze ok', {
            attachment_id: Number(attachmentID) || 0,
          });
          document.dispatchEvent(new CustomEvent('squeeze:attachment-file-changed', {
            detail: {
              attachmentId: Number(attachmentID),
              beforeBytes: compressedBytes,
            },
          }));
        } else {
          _logger_js__WEBPACK_IMPORTED_MODULE_3__["default"].log('ERROR', 'single_squeeze', squeezeResponse?.data?.message ?? squeezeResponse?.data ?? 'single squeeze failed', {
            attachment_id: Number(attachmentID) || 0,
          });
        }
      } catch (error) {
        console.error(error);
        _logger_js__WEBPACK_IMPORTED_MODULE_3__["default"].log('ERROR', 'single_squeeze', error, {
          attachment_id: Number(attachmentID) || 0,
        });
        squeezeStatus.innerHTML = (0,_readable_message_js__WEBPACK_IMPORTED_MODULE_4__.toReadableMessage)(error);
      } finally {
        // Always preserve the "Restore original" button so the user can still revert
        // after a failed squeeze (result larger than original) or a successful one.
        // The button is safe to keep visible: it only appears when a backup actually exists.
        event.target.closest("td")
          ?.querySelectorAll('button:not([name="squeeze_restore"])')
          .forEach(btn => btn.remove());
        window.onbeforeunload = null;
        if (timeoutId) clearTimeout(timeoutId);
      }
    });
  } catch (error) {
    console.error(error);
    _logger_js__WEBPACK_IMPORTED_MODULE_3__["default"].log('ERROR', 'single_squeeze', error, {
      attachment_id: Number(attachmentID) || 0,
    });
    squeezeStatus.innerHTML = (0,_readable_message_js__WEBPACK_IMPORTED_MODULE_4__.toReadableMessage)(error);
    event.target.remove();
    window.onbeforeunload = null;
    if (timeoutId) clearTimeout(timeoutId);
  }
};

const handleRestoreBtnClick = async (event) => {
  const attachmentID = event.target.dataset.attachment;
  const statusEl = event.target.closest("td").querySelector(".squeeze_status");

  event.target.disabled = true;
  statusEl.innerHTML = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.squeezeLoadingAnimationHTML + __('Restoring the original image...', 'squeeze');

  // if still squeezing after 3 seconds, update the status message
  const timeoutId = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.waitMessage(_helpers_js__WEBPACK_IMPORTED_MODULE_0__.squeezeLoadingAnimationHTML + __('Still restoring... Just need to regenerate thumbnails, please wait a moment.', 'squeeze'), statusEl);

  try {
    const response = await Squeeze.handleRestore(attachmentID);
    statusEl.innerHTML = (0,_readable_message_js__WEBPACK_IMPORTED_MODULE_4__.toReadableMessage)(response?.data?.message ?? response?.data ?? response);

    if (response?.success !== false) {
      _telemetry_js__WEBPACK_IMPORTED_MODULE_2__["default"].track('single_restore');
      _logger_js__WEBPACK_IMPORTED_MODULE_3__["default"].log('INFO', 'single_restore', 'single restore ok', {
        attachment_id: Number(attachmentID) || 0,
      });
      await refreshAttachmentFileSizeAfterRestore(event.target, attachmentID, response);
      const restoredBytes = typeof response?.data?.filesize === 'number' ? response.data.filesize : null;
      document.dispatchEvent(new CustomEvent('squeeze:attachment-file-changed', {
        detail: {
          attachmentId: Number(attachmentID),
          beforeBytes: restoredBytes,
        },
      }));
    } else {
      _logger_js__WEBPACK_IMPORTED_MODULE_3__["default"].log('ERROR', 'single_restore', response?.data?.message ?? response?.data ?? 'single restore failed', {
        attachment_id: Number(attachmentID) || 0,
      });
    }
  } catch (error) {
    console.error(error);
    _logger_js__WEBPACK_IMPORTED_MODULE_3__["default"].log('ERROR', 'single_restore', error, {
      attachment_id: Number(attachmentID) || 0,
    });
    statusEl.innerHTML = (0,_readable_message_js__WEBPACK_IMPORTED_MODULE_4__.toReadableMessage)(error);
  } finally {
    // Re-enable whichever compress button is present (varies by prior state).
    event.target.closest('td')
      ?.querySelector(`[name='squeeze_compress_again'], [name='squeeze_compress_single']`)
      ?.removeAttribute('disabled');
    event.target.remove();
    window.onbeforeunload = null;
    if (timeoutId) clearTimeout(timeoutId);
  }
};

/**
 * Refresh modal/sidebar file-size after restore (response payload, Backbone fetch, or getAttachment).
 */
const refreshAttachmentFileSizeAfterRestore = async (contextEl, attachmentID, response = null) => {
  let bytes = typeof response?.data?.filesize === 'number' ? response.data.filesize : null;
  let humanReadable = response?.data?.filesizeHumanReadable || null;

  if (bytes == null && typeof wp !== 'undefined' && wp.media?.attachment) {
    try {
      const model = wp.media.attachment(attachmentID);
      if (model?.fetch) {
        await model.fetch();
        bytes = model.get('filesizeInBytes') ?? bytes;
        humanReadable = model.get('filesizeHumanReadable') || humanReadable;
      }
    } catch (err) {
      // Non-fatal — fall through to Squeeze.getAttachment.
    }
  }

  if (bytes == null && typeof Squeeze !== 'undefined' && Squeeze?.getAttachment) {
    try {
      const attachment = await Squeeze.getAttachment(attachmentID);
      bytes = attachment?.data?.sizes?.full?.filesize ?? null;
    } catch (err) {
      // Non-fatal — leave label unchanged if size cannot be resolved.
    }
  }

  if (bytes == null && !humanReadable) return false;

  humanReadable = humanReadable || _helpers_js__WEBPACK_IMPORTED_MODULE_0__.humanFileSize(bytes, 0);
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.updateAttachmentFileSizeDisplay(contextEl, { bytes, humanReadable });
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.syncAttachmentFileSizeModel(attachmentID, { bytes, humanReadable });
  return true;
};

const handleBulkButtonClick = async (event, process, mediaIDs, currentPage) => {
  if (mediaIDs.length === 0) return;

  const totalPages = getTotalPages(process);

  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.disableBulkButtons();
  window.onbeforeunload = handleOnLeave;

  const isResume = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.process === process;
  if (isResume) {
    if (_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.mediaIDs/*.length > 0*/) {
      mediaIDs = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.mediaIDs;
    }
    if (_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.page) {
      currentPage = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.page;
    }
  } else {
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.resetRunSavings();
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming = null;
  }

  const isPaused = handleBulkToggle(event, process, mediaIDs, currentPage);
  if (isPaused) {
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming?.pause?.();
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.updateButtonText(event.target, __('Pausing...', 'squeeze'), '#pause-button-icon');
    return;
  }

  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.hideBulkPausedBanner();
  event.target.disabled = false;
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.focusBulkAction(event.target);

  if (!_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming || _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming.mode !== 'sequential') {
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming = (0,_bulk_timing_js__WEBPACK_IMPORTED_MODULE_1__.createBulkTiming)('sequential', {
      poolSize: 1,
      path: process,
    });
    _telemetry_js__WEBPACK_IMPORTED_MODULE_2__["default"].track('bulk_started', { source: 'library', mode: process });
    _logger_js__WEBPACK_IMPORTED_MODULE_3__["default"].log('INFO', 'bulk_started', 'bulk started', { source: 'library', mode: String(process || '') });
  } else {
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming.resume();
  }

  try {
    const finalResponse = await handleRecursiveUpload(process, mediaIDs, currentPage, true);

    if (finalResponse?.mediaIDs) {
      if (finalResponse.mediaIDs.length === 0 && finalResponse.page >= totalPages) {
        _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming?.logSummary?.();
        _telemetry_js__WEBPACK_IMPORTED_MODULE_2__["default"].track('bulk_completed', { source: 'library', mode: process });
        _logger_js__WEBPACK_IMPORTED_MODULE_3__["default"].log('INFO', 'bulk_completed', 'bulk completed', { source: 'library', mode: String(process || '') });
        _helpers_js__WEBPACK_IMPORTED_MODULE_0__.logMessage(__('All images have been processed!', 'squeeze'), { isEnd: true });
        _helpers_js__WEBPACK_IMPORTED_MODULE_0__.showPopupMessage( {
          title: __('Squeezing complete', 'squeeze'),
          message: _helpers_js__WEBPACK_IMPORTED_MODULE_0__.formatBulkCompletionMessage(),
          type: 'success'
        });
        window.onbeforeunload = null;
        _helpers_js__WEBPACK_IMPORTED_MODULE_0__.restoreBulkButtons();
      }
    }
  } catch (error) {
    console.error(error);
    _logger_js__WEBPACK_IMPORTED_MODULE_3__["default"].log('ERROR', 'bulk', error, { source: 'library', mode: String(process || '') });
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming?.logSummary?.();
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.restoreBulkButtons();
    window.onbeforeunload = null;
    alert(__('An error has occured. Check the console for details.', 'squeeze'));
  }
};

const handleButtonsClick = async (event) => {
  const singleBtnName = 'squeeze_compress_single';
  const compressAgainBtnName = 'squeeze_compress_again';
  const restoreBtnName = 'squeeze_restore';
  //console.log(Squeeze?.options?.webp_quality)

  if (event.target.getAttribute("name") === singleBtnName || event.target.getAttribute("name") === compressAgainBtnName) {
    //console.log('Clicked compress button, WebP quality:', Squeeze?.options?.webp_quality);
    
    const statusEl = event.target.closest("td").querySelector(".squeeze_status");

    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.disableAllButtons(event.target.closest("td").querySelectorAll(`button`));
    statusEl.innerHTML = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.squeezeLoadingAnimationHTML + __('Squeezing...', 'squeeze');

    // if still squeezing after 5 seconds, update the status message
    const timeoutId = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.waitMessage(
      _helpers_js__WEBPACK_IMPORTED_MODULE_0__.squeezeLoadingAnimationHTML + 
      __('Still squeezing... This may take a while depending on the image size.', 'squeeze'), 
      statusEl
    );

    window.onbeforeunload = handleOnLeave;
    handleSingleBtnClick(event, timeoutId);
  }

  if (event.target.getAttribute("name") === restoreBtnName) {
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.disableAllButtons(event.target.closest("td").querySelectorAll(`button`));
    window.onbeforeunload = handleOnLeave;
    handleRestoreBtnClick(event);
  }
}

const handleDirectoryClick = async (event) => {
  if (event.target !== event.currentTarget) return;

  const currentDir = event.target.closest(".directory-item");
  if (!currentDir || currentDir.classList.contains("directory-item--blocked")) return;

  const currentPath = currentDir.dataset.path;
  const parentPath = currentDir.dataset.parent;

  if (parentPath === '/' || currentDir.classList.contains("loading")) return;

  if (currentDir.classList.contains("loaded")) {
    currentDir.classList.toggle("opened");
    return;
  }

  currentDir.classList.add("loading");

  const subDirs = await Squeeze.getDirectories(currentPath);

  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.renderDirectories(subDirs, currentDir, {
    handleDirectoryClick,
    handleDirectoryCheck
  });

  currentDir.classList.remove("loading");
  currentDir.classList.add("loaded", "opened");
}

/**
 * Hadnle warning on page leave
*/
const handleOnLeave = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const page = urlParams.get('page');
  const isUploadPage = window.location.href.includes('upload.php');
  const isMediaNewPage = window.location.href.includes('media-new.php');
  const isAttachmentPage = window.location.href.includes('post.php') && urlParams.get('action') === 'edit';

  if (page === 'squeeze-bulk' || isMediaNewPage || isAttachmentPage) {
    return __('Are you sure you want to leave this page? The squeezing process will be terminated!', 'squeeze');
  }
  if (isUploadPage) {
    return __('Are you sure you want to leave this page? The settings will not be saved!', 'squeeze');
  }
};

const handleBulkPause = (data, currentPage) => {
  window.onbeforeunload = null;
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.mediaIDs = data;
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.page = currentPage;

  if (_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.target) {
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.target.dataset.running = 'false';
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.target.disabled = false;
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.updateButtonText(_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.target, __('Resume bulk squeezing', 'squeeze'), '#play-button-round-icon');
  }

  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.enableBulkButtonsOnPause(_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.target);
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.showBulkPausedBanner();
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.logMessage(__('Bulk squeezing has been paused!', 'squeeze'), { isPause: true });
};

const handleUpdateChart = (uncompressedImagesCount) => {
  const linearStats = document.querySelector(".squeeze-bulk-media-stats--linear");
  const squeezedImages = document.querySelector(
    ".squeeze-bulk-media-stats-item--squeezed .squeeze-bulk-media-stats-item-value"
  ) || document.querySelector(".squeeze-bulk-media-stats-item-value");

  const imagesLeft = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.totalImages - uncompressedImagesCount;
  const percentage = parseFloat((imagesLeft / _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.totalImages) * 100).toFixed(2);

  if (linearStats) {
    const pctEl = linearStats.querySelector(".squeeze-bulk-media-stats-chart-pct");
    if (pctEl) {
      pctEl.textContent = `${percentage}%`;
    }
    linearStats.style.setProperty("--squeeze-progress-pct", percentage);
    if (squeezedImages) {
      squeezedImages.textContent = `${imagesLeft} / ${_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.totalImages}`;
    }
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.updateBulkSavingsDisplay();
    return;
  }

  const chartValue = document.querySelector(".squeeze-bulk-media-stats-chart-value > text");
  const chartBar = document.querySelector(".squeeze-bulk-media-stats-chart");

  if (!chartValue || !chartBar) return;

  const dasharray = percentage * 560 / 100;
  chartValue.textContent = `${percentage}%`;
  chartBar.style.setProperty("--squeeze-dasharray", dasharray);

  if (squeezedImages) {
    squeezedImages.textContent = `${imagesLeft} / ${_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.totalImages}`;
  }
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.updateBulkSavingsDisplay();
};

// Refresh well inside the shortest WordPress nonce window (12 hours).
const NONCE_REFRESH_MS = 60 * 60 * 1000;

const haltBulkForNonce = async (data, currentPage, error) => {
  const reason = (0,_readable_message_js__WEBPACK_IMPORTED_MODULE_4__.toReadableMessage)(error, __('Could not refresh the security token.', 'squeeze'));
  const message = `${reason} ${__('Reload the page, then run the bulk again. Already squeezed images are skipped when you use Squeeze new images.', 'squeeze')}`;

  await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.logMessage(message, { iconId: 'ban-sign-icon', isWarning: true });

  const dialog = document.createElement('dialog');
  if (typeof dialog.showModal === 'function') {
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.showPopupMessage({
      title: __('Bulk stopped', 'squeeze'),
      message,
      type: 'error',
    });
  }

  window.onbeforeunload = null;
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming?.pause?.();
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming?.logSummary?.();

  if (_helpers_js__WEBPACK_IMPORTED_MODULE_0__.elements.bulkBtn) {
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.restoreBulkButtons();
  }

  return {
    success: false,
    data: message,
    mediaIDs: Array.isArray(data) ? data : [],
    page: currentPage,
    nonceExpired: true,
  };
};

/**
 * Keep the bulk token alive. Returns a stop result when the refresh is refused,
 * otherwise null and the loop continues.
 */
const refreshNonceIfDue = async (data, currentPage) => {
  const refreshedAt = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.nonceRefreshedAt || 0;
  if (Date.now() - refreshedAt < NONCE_REFRESH_MS) return null;
  if (typeof Squeeze?.refreshNonce !== 'function') return null;

  try {
    await Squeeze.refreshNonce();
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.nonceRefreshedAt = Date.now();
    return null;
  } catch (error) {
    return haltBulkForNonce(data, currentPage, error);
  }
};

const handleRecursiveUpload = async (path, data, currentPage, isUpdateChart = false) => {
  const nonceStop = await refreshNonceIfDue(data, currentPage);
  if (nonceStop) return nonceStop;

  if (!Array.isArray(data)) return { success: false, data: 'No data provided!', mediaIDs: [] }; // when bulk directory path has no images

  const totalPages = getTotalPages(path);

  const noMoreImages = (page, message = __('No more images found!', 'squeeze')) => ({
    success: true,
    data: message,
    mediaIDs: [],
    page,
  });

  if (data.length === 0) {
    currentPage += 1;
    if (currentPage > totalPages || !_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.lastId) return noMoreImages(currentPage);

    const maybeGetNextMediaIDs = await Squeeze.getNextAttachments(currentPage, path, _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.lastId);
    if (maybeGetNextMediaIDs.success && maybeGetNextMediaIDs.data.length > 0) {
      const nextMediaIDs = maybeGetNextMediaIDs.data;
      return handleRecursiveUpload(path, nextMediaIDs, currentPage, isUpdateChart);
    } else {
      return noMoreImages(currentPage);
    }
  }

  const initData = [...data];  // initial data

  const filename = data[0]?.filename ? data[0].filename : `ID #${data[0]}`;
  const mediaLogWrapper = await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.logMessage(
    `${__('Start squeezing...', 'squeeze')}`, 
    { title: filename, isStart: true, iconId: 'lemon-dot-icon' }
  );
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.lastId = data[0] || 0; // update lastId to the last processed ID
  const stillWorkingTimeoutId = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.waitBulkMessage(mediaLogWrapper, filename);

  if (!_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming || _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming.mode !== 'sequential') {
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming = (0,_bulk_timing_js__WEBPACK_IMPORTED_MODULE_1__.createBulkTiming)('sequential', { poolSize: 1, path });
  }

  try {
    const response = await Squeeze.handleBulkUpload(path, data, _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming);

    clearTimeout(stillWorkingTimeoutId);

    //console.log('handleRecursiveUpload response', response);

    await logAndThumbnail(filename, response, mediaLogWrapper);

    if (response?.success !== false) {
      _helpers_js__WEBPACK_IMPORTED_MODULE_0__.addRunSavingsFromResponse(response);
    }

    if (isUpdateChart && path !== 'all') {
      let uncompressedImagesCount = 0;
      if (path === 'uncompressed') {
        _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uncompressedImages = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uncompressedImages - 1 || 0;
        uncompressedImagesCount = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uncompressedImages;
      } else if (path === 'path') {
        uncompressedImagesCount = response.mediaIDs.length;
      }
      handleUpdateChart(uncompressedImagesCount);
    }

    if (checkPaused(data, currentPage)) {
      _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming?.pause?.();
      _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming?.logSummary?.();
      return { success: false, data: 'Process has been paused!', mediaIDs: data, page: currentPage };
    }

    updateUI(initData[0], response);

    if (response.mediaIDs.length > 0) {
      return handleRecursiveUpload(path, response.mediaIDs, currentPage, isUpdateChart);
    } else {
      currentPage += 1;
      if (currentPage > totalPages) {
        _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming?.logSummary?.();
        return { ...response, page: currentPage };
      }

      const lastId = initData[initData.length - 1];
      const maybeGetNextMediaIDs = await Squeeze.getNextAttachments(currentPage, path, lastId);
      if (maybeGetNextMediaIDs.success && maybeGetNextMediaIDs.data.length > 0) {
        const nextMediaIDs = maybeGetNextMediaIDs.data;
        return handleRecursiveUpload(path, nextMediaIDs, currentPage, isUpdateChart);
      }
    }

    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.bulkTiming?.logSummary?.();
    return response;

  } catch (error) {
    clearTimeout(stillWorkingTimeoutId);
    console.error(error);
    const errorMessage = (0,_readable_message_js__WEBPACK_IMPORTED_MODULE_4__.toReadableMessage)(error);

    await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.logMessage(errorMessage, { mediaLogWrapper, iconId: 'ban-sign-icon', isWarning: true });
    await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.logMessage(__('Skipped — continuing with next image.', 'squeeze'), {
      mediaLogWrapper,
      iconId: 'ban-sign-icon',
      isWarning: true
    });

    const failedItem = initData[0];
    const remainingIDs = data.filter((item) => item !== failedItem);

    if (remainingIDs.length > 0) {
      return handleRecursiveUpload(path, remainingIDs, currentPage, isUpdateChart);
    } else {
      currentPage += 1;
      if (currentPage > totalPages) return { success: false, data: error, mediaIDs: [], page: currentPage };

      const lastId = initData[initData.length - 1];
      const maybeGetNextMediaIDs = await Squeeze.getNextAttachments(currentPage, path, lastId);
      if (maybeGetNextMediaIDs.success && maybeGetNextMediaIDs.data.length > 0) {
        const nextMediaIDs = maybeGetNextMediaIDs.data;
        return handleRecursiveUpload(path, nextMediaIDs, currentPage, isUpdateChart);
      }
    }
  }
}



/**
 * Handles the compression of image before upload using Squeeze.
 * It compresses only the original image, not the thumbnails.
 * Compress → upload is sequential; after-upload AJAX may defer the next HTTP upload.
 *
 * @param {object} up - The plupload instance
 * @param {object} pluploadFile - The file to be compressed
 * @param {object} compressOptions - The compression options object
 * @returns {boolean} - Returns false to prevent Plupload from starting HTTP for this file
 */
const handleCompressBeforeUpload = (up, pluploadFile, compressOptions) => {
  //*
  if (!_helpers_js__WEBPACK_IMPORTED_MODULE_0__.isSqueezeAvailable()) return true;

  (0,_upload_parallel_js__WEBPACK_IMPORTED_MODULE_5__.ensureUploadTiming)();
  // Mark (or clear) client-precompressed flags on this async-upload request.
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.syncClientCompressedMultipartParams(up, pluploadFile);

  // Already compressed (or excluded/failed): upload now — unless after-upload AJAX is still running.
  if (_helpers_js__WEBPACK_IMPORTED_MODULE_0__.isFileAlreadyProcessed(pluploadFile)) {
    if ((0,_upload_parallel_js__WEBPACK_IMPORTED_MODULE_5__.shouldDeferNextUpload)()) {
      window.onbeforeunload = handleOnLeave;
      return (0,_upload_parallel_js__WEBPACK_IMPORTED_MODULE_5__.deferAlreadyReadyUpload)(up, pluploadFile);
    }
    (0,_upload_parallel_js__WEBPACK_IMPORTED_MODULE_5__.noteUploadStarted)(pluploadFile);
    return true;
  }
  if (!_helpers_js__WEBPACK_IMPORTED_MODULE_0__.isImageFile(pluploadFile) && !/\.hei[cf]$/i.test(pluploadFile?.name || '')) return true;

  const file = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.getNativeFile(pluploadFile);
  const { type, subtype } = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.parseMimeType(file);
  const looksHeic = /\.hei[cf]$/i.test(file?.name || pluploadFile?.name || '')
    || String(subtype || '').toLowerCase().includes('heic')
    || String(subtype || '').toLowerCase().includes('heif');

  // HEIC may report empty MIME — still handle when on-upload squeeze is on and HEIC format is selected.
  // When Squeeze on upload is off or HEIC unchecked, leave HEIC as-is (WP core / manual Squeeze later).
  if (looksHeic && (
    !(compressOptions?.auto_compress ?? true)
    || !_helpers_js__WEBPACK_IMPORTED_MODULE_0__.isHeicFormatEnabled(compressOptions)
  )) {
    return true;
  }
  if (!looksHeic && !_helpers_js__WEBPACK_IMPORTED_MODULE_0__.maybeCompressAttachment(type, subtype, compressOptions)) return true;

  window.onbeforeunload = handleOnLeave;

  up?.stop();

  void (async () => {
    try {
      if (await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.isExcludedFile(pluploadFile, up)) {
        _helpers_js__WEBPACK_IMPORTED_MODULE_0__.restartUploader(up);
        return;
      }
      await processCompression(up, pluploadFile, file, compressOptions);
    } catch (error) {
      _helpers_js__WEBPACK_IMPORTED_MODULE_0__.handleCompressionError(error, up, pluploadFile);
    }
  })();

  return false;
  //*/
}

async function processCompression(up, pluploadFile, file, compressOptions) {

  //*
  const compressStarted = (typeof performance !== 'undefined' && performance.now)
    ? performance.now()
    : Date.now();

  // HEIC without Direct WebP → JPEG bridge (name/type for Plupload).
  // HEIC + Direct WebP → leave bytes alone; compressBeforeUpload does ImageData → WebP.
  let workingFile = file;
  try {
    const { maybeConvertHeicForUpload, isHeicFile } = await Promise.all(/*! import() */[__webpack_require__.e("assets_js_memory_js"), __webpack_require__.e("assets_js_heic_js-_69c90")]).then(__webpack_require__.bind(__webpack_require__, /*! ./heic.js */ "./assets/js/heic.js"));
    if (isHeicFile(file)) {
      _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadHadHeic = true;
    }
    if (isHeicFile(file) && !compressOptions?.direct_webp) {
      workingFile = await maybeConvertHeicForUpload(file, { directWebp: false });
      if (pluploadFile && workingFile?.name) {
        pluploadFile.name = workingFile.name;
        pluploadFile.type = workingFile.type || 'image/jpeg';
      }
    }
  } catch (heicError) {
    console.error('HEIC conversion failed:', heicError);
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.handleCompressionError(heicError, up, pluploadFile);
    return;
  }

  const base64Obj = await Squeeze.compressBeforeUpload(workingFile);
  const compressMs = Math.round(
    ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()) - compressStarted
  );

  const ok = await (0,_upload_parallel_js__WEBPACK_IMPORTED_MODULE_5__.applyUploadCompressionResult)(up, pluploadFile, workingFile, base64Obj, compressOptions, {
    restart: false,
  });
  (0,_upload_parallel_js__WEBPACK_IMPORTED_MODULE_5__.recordUploadCompressMs)(compressMs, { skipped: !ok });

  if (!ok) {
    console.warn('Compression skipped or failed for:', file.name);
    if (up) _helpers_js__WEBPACK_IMPORTED_MODULE_0__.restartUploader(up);
    return;
  }

  if (up) _helpers_js__WEBPACK_IMPORTED_MODULE_0__.restartUploader(up);

  return true;
  //*/
}

const handleMultiFileFormUpload = (compressOptions) => {
  if (typeof wpUploaderInit === 'undefined' || typeof plupload === 'undefined' || typeof uploader === 'undefined') return;

  const SqueezeUploader = uploader;

  (0,_upload_parallel_js__WEBPACK_IMPORTED_MODULE_5__.bindUploadHooks)(SqueezeUploader, compressOptions);

  SqueezeUploader.bind('BeforeUpload', function (up, pluploadFile) {
    //console.log('BeforeUpload', up, pluploadFile.name, pluploadFile);
    return handleCompressBeforeUpload(up, pluploadFile, compressOptions);
  });

  SqueezeUploader.bind('FileUploaded', function (up, file, response) {
    //console.log('FileUploaded', file, response);
    handleCompressAfterUpload(file, compressOptions, response);
  });
}

const handleCompressAfterUpload = async (file, compressOptions, response = null) => {
  const fileID = file?.id;
  const attachmentID = response?.response;
  const mediaItem = document.getElementById(`media-item-${fileID}`);

  if (_helpers_js__WEBPACK_IMPORTED_MODULE_0__.isFileFailedAfterCompression(file)) {
    window.onbeforeunload = null;
    if (mediaItem) {
      _helpers_js__WEBPACK_IMPORTED_MODULE_0__.waitForItemLoad(mediaItem, false).then(() => {
        mediaItem.innerHTML += `<div class="squeeze_status">
        ${file?._isExcluded ? __('File is excluded from compression:', 'squeeze') : __('File compression failed:', 'squeeze')}
        ${file.name}
        </div>`;
      });
    }
    return;
  }

  // Huge images: original was squeezed before upload; keep WP thumbs (skip second admin-ajax pass).
  // Sidecar: still ship the full-size WebP built before upload (no thumb WebP / no metadata regen).
  if (_helpers_js__WEBPACK_IMPORTED_MODULE_0__.shouldSkipAfterUploadThumbs(file)) {
    window.onbeforeunload = null;
    void _helpers_js__WEBPACK_IMPORTED_MODULE_0__.markAttachmentClientCompressed(attachmentID, file?.originalSize || 0, {
      base64Webp: file?.base64Webp || '',
    });
    if (mediaItem) {
      _helpers_js__WEBPACK_IMPORTED_MODULE_0__.waitForItemLoad(mediaItem, false).then(() => {
        mediaItem.innerHTML += `<div class="squeeze_status">${__(
          'Large image: squeezed on upload. Thumbnail re-squeeze skipped to protect the server.',
          'squeeze'
        )}</div>`;
      });
    }
    return;
  }

  let attachment = file?.attachment;
  const type = attachment?.attributes?.type ?? file?.type?.split('/')[0];
  const subtype = attachment?.attributes?.subtype ?? file?.type?.split('/')[1];

  if (!_helpers_js__WEBPACK_IMPORTED_MODULE_0__.maybeCompressAttachment(type, subtype, compressOptions)) {
    //console.warn('Skipping compression for:', type, subtype);
    return; // Skip compression for this attachment
  }

  (0,_upload_parallel_js__WEBPACK_IMPORTED_MODULE_5__.incrementAfterUploadPending)();
  window.onbeforeunload = handleOnLeave;
  
  // set 'uploading' param to true, to pause the uploading process
  attachment?.set('uploading', true);
  attachment?.set('percent', 50);
  attachment?.set('status', 'Squeezing'); // Set status to 'Squeezing' to indicate compression is in progress

  if (mediaItem) {
    try {
      await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.waitForItemLoad(mediaItem);
      const data = await wp.media.attachment(attachmentID).fetch();
      //console.log('Fetched attachment data:', data);
      attachment = { attributes: data };
    } catch (error) {
      console.error(error);
      _helpers_js__WEBPACK_IMPORTED_MODULE_0__.updateAttachmentUIFailed(mediaItem, error);
      window.onbeforeunload = null;
    }
  }

  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.extendAttachment(attachment, file);

  try {
    const compressStarted = (typeof performance !== 'undefined' && performance.now)
      ? performance.now()
      : Date.now();
    const compressData = await Squeeze.handleCompress(attachment);
    (0,_upload_parallel_js__WEBPACK_IMPORTED_MODULE_5__.recordUploadCompressMs)(Math.round(
      ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()) - compressStarted
    ));
    if (attachment && typeof attachment.set === 'function') {
      attachment.set('percent', 75); // Set percent to 75% to indicate compression is done
    }
    const uploadStarted = (typeof performance !== 'undefined' && performance.now)
      ? performance.now()
      : Date.now();
    const uploadData = await Squeeze.handleUpload({ attachment, base64: compressData });
    const timing = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadTiming;
    timing?.markUpload(Math.round(
      ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()) - uploadStarted
    ));

    if (uploadData.success) {
      if (mediaItem) {
        mediaItem.innerHTML += `<div class="squeeze_status">${uploadData?.data?.message}</div>`;
        mediaItem.querySelector('.progress')?.remove();
      } else {
        _helpers_js__WEBPACK_IMPORTED_MODULE_0__.updateAttachmentUI(attachment, uploadData);
      }
      const identity = {
        filename: uploadData?.data?.filename || null,
        mime: uploadData?.data?.mime || null,
        url: uploadData?.data?.url || null,
      };
      if (identity.filename || identity.mime || identity.url) {
        _helpers_js__WEBPACK_IMPORTED_MODULE_0__.updateAttachmentIdentityDisplay(mediaItem || document.body, identity);
        _helpers_js__WEBPACK_IMPORTED_MODULE_0__.syncAttachmentIdentityModel(attachmentID, identity);
      }
    } else {
      console.warn(uploadData.data);
      _helpers_js__WEBPACK_IMPORTED_MODULE_0__.updateAttachmentUIFailed(mediaItem, uploadData?.data?.message ?? uploadData?.data ?? uploadData)
    }
  } catch (error) {
    console.error(error);
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.updateAttachmentUIFailed(mediaItem, error);
    if (_helpers_js__WEBPACK_IMPORTED_MODULE_0__.isGatewayError(error)) {
      _helpers_js__WEBPACK_IMPORTED_MODULE_0__.haltUploadQueue('after-upload gateway error');
    }
  } finally {
    if (attachment && typeof attachment.set === 'function') {
      attachment.set('uploading', false);
    }
    window.onbeforeunload = null;
    (0,_upload_parallel_js__WEBPACK_IMPORTED_MODULE_5__.decrementAfterUploadPending)();
  }
}


/***/ }),

/***/ "./assets/js/helpers.js":
/*!******************************!*\
  !*** ./assets/js/helpers.js ***!
  \******************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "addRunSavingsFromResponse": () => (/* binding */ addRunSavingsFromResponse),
/* harmony export */   "appendClientCompressedFormFields": () => (/* binding */ appendClientCompressedFormFields),
/* harmony export */   "base64SizeInBytes": () => (/* binding */ base64SizeInBytes),
/* harmony export */   "base64ToBlob": () => (/* binding */ base64ToBlob),
/* harmony export */   "base64ToFile": () => (/* binding */ base64ToFile),
/* harmony export */   "cachedMediaData": () => (/* binding */ cachedMediaData),
/* harmony export */   "disableAllButtons": () => (/* binding */ disableAllButtons),
/* harmony export */   "disableBulkButtons": () => (/* binding */ disableBulkButtons),
/* harmony export */   "elements": () => (/* binding */ elements),
/* harmony export */   "enableBulkButtonsOnPause": () => (/* binding */ enableBulkButtonsOnPause),
/* harmony export */   "extendAttachment": () => (/* binding */ extendAttachment),
/* harmony export */   "fileToBase64": () => (/* binding */ fileToBase64),
/* harmony export */   "focusBulkAction": () => (/* binding */ focusBulkAction),
/* harmony export */   "formatBulkCompletionMessage": () => (/* binding */ formatBulkCompletionMessage),
/* harmony export */   "getBulkButtonLabels": () => (/* binding */ getBulkButtonLabels),
/* harmony export */   "getCompressedSizeFromSqueezeResponse": () => (/* binding */ getCompressedSizeFromSqueezeResponse),
/* harmony export */   "getFileFromUrl": () => (/* binding */ getFileFromUrl),
/* harmony export */   "getNativeFile": () => (/* binding */ getNativeFile),
/* harmony export */   "haltUploadQueue": () => (/* binding */ haltUploadQueue),
/* harmony export */   "handleCompressionError": () => (/* binding */ handleCompressionError),
/* harmony export */   "handleRemovePathButton": () => (/* binding */ handleRemovePathButton),
/* harmony export */   "hideBulkPausedBanner": () => (/* binding */ hideBulkPausedBanner),
/* harmony export */   "humanFileSize": () => (/* binding */ humanFileSize),
/* harmony export */   "isCompressFormatEnabled": () => (/* binding */ isCompressFormatEnabled),
/* harmony export */   "isDocHidden": () => (/* binding */ isDocHidden),
/* harmony export */   "isExcludedFile": () => (/* binding */ isExcludedFile),
/* harmony export */   "isFileAlreadyProcessed": () => (/* binding */ isFileAlreadyProcessed),
/* harmony export */   "isFileFailedAfterCompression": () => (/* binding */ isFileFailedAfterCompression),
/* harmony export */   "isGatewayError": () => (/* binding */ isGatewayError),
/* harmony export */   "isHeicFormatEnabled": () => (/* binding */ isHeicFormatEnabled),
/* harmony export */   "isImageFile": () => (/* binding */ isImageFile),
/* harmony export */   "isSqueezeAvailable": () => (/* binding */ isSqueezeAvailable),
/* harmony export */   "isSupportedImageFormat": () => (/* binding */ isSupportedImageFormat),
/* harmony export */   "isUploadQueueHalted": () => (/* binding */ isUploadQueueHalted),
/* harmony export */   "logMessage": () => (/* binding */ logMessage),
/* harmony export */   "markAttachmentClientCompressed": () => (/* binding */ markAttachmentClientCompressed),
/* harmony export */   "markFileCompressed": () => (/* binding */ markFileCompressed),
/* harmony export */   "markFileExcluded": () => (/* binding */ markFileExcluded),
/* harmony export */   "markFileFailed": () => (/* binding */ markFileFailed),
/* harmony export */   "maybeBackupOriginal": () => (/* binding */ maybeBackupOriginal),
/* harmony export */   "maybeCompressAttachment": () => (/* binding */ maybeCompressAttachment),
/* harmony export */   "objectToFormData": () => (/* binding */ objectToFormData),
/* harmony export */   "parseMimeType": () => (/* binding */ parseMimeType),
/* harmony export */   "populatePathInput": () => (/* binding */ populatePathInput),
/* harmony export */   "removeAllButtons": () => (/* binding */ removeAllButtons),
/* harmony export */   "renderDirectories": () => (/* binding */ renderDirectories),
/* harmony export */   "renderTemplate": () => (/* binding */ renderTemplate),
/* harmony export */   "resetRunSavings": () => (/* binding */ resetRunSavings),
/* harmony export */   "resetUploadQueueHalt": () => (/* binding */ resetUploadQueueHalt),
/* harmony export */   "resolveCompressedUploadTarget": () => (/* binding */ resolveCompressedUploadTarget),
/* harmony export */   "restartUploader": () => (/* binding */ restartUploader),
/* harmony export */   "restoreBulkActionItems": () => (/* binding */ restoreBulkActionItems),
/* harmony export */   "restoreBulkButtons": () => (/* binding */ restoreBulkButtons),
/* harmony export */   "shouldSkipAfterUploadThumbs": () => (/* binding */ shouldSkipAfterUploadThumbs),
/* harmony export */   "showBulkPausedBanner": () => (/* binding */ showBulkPausedBanner),
/* harmony export */   "showPopupMessage": () => (/* binding */ showPopupMessage),
/* harmony export */   "squeezeLoadingAnimationHTML": () => (/* binding */ squeezeLoadingAnimationHTML),
/* harmony export */   "syncAttachmentFileSizeModel": () => (/* binding */ syncAttachmentFileSizeModel),
/* harmony export */   "syncAttachmentIdentityModel": () => (/* binding */ syncAttachmentIdentityModel),
/* harmony export */   "syncClientCompressedMultipartParams": () => (/* binding */ syncClientCompressedMultipartParams),
/* harmony export */   "syncDirectoryDialogCheckboxesFromPathInput": () => (/* binding */ syncDirectoryDialogCheckboxesFromPathInput),
/* harmony export */   "updateAttachmentFileSizeDisplay": () => (/* binding */ updateAttachmentFileSizeDisplay),
/* harmony export */   "updateAttachmentIdentityDisplay": () => (/* binding */ updateAttachmentIdentityDisplay),
/* harmony export */   "updateAttachmentUI": () => (/* binding */ updateAttachmentUI),
/* harmony export */   "updateAttachmentUIFailed": () => (/* binding */ updateAttachmentUIFailed),
/* harmony export */   "updateBulkSavingsDisplay": () => (/* binding */ updateBulkSavingsDisplay),
/* harmony export */   "updateButtonText": () => (/* binding */ updateButtonText),
/* harmony export */   "waitBulkMessage": () => (/* binding */ waitBulkMessage),
/* harmony export */   "waitForItemLoad": () => (/* binding */ waitForItemLoad),
/* harmony export */   "waitMessage": () => (/* binding */ waitMessage)
/* harmony export */ });
/* harmony import */ var _readable_message_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./readable-message.js */ "./assets/js/readable-message.js");
/* harmony import */ var _logger_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./logger.js */ "./assets/js/logger.js");





const { __, sprintf } = wp.i18n; // Import __() from wp.i18n

const getBulkButtonLabels = () => ({
  newImages: __('Squeeze new images', 'squeeze'),
  reSqueezeAll: __('Re-squeeze all images', 'squeeze'),
  directorySqueeze: __('Run Directory Squeeze', 'squeeze'),
});

// move static helper functions here
const elements = {
  bulkBtn: document.querySelector("[name='squeeze_bulk']"),
  bulkAgainBtn: document.querySelector("[name='squeeze_bulk_again']"),
  bulkPathBtn: document.querySelector("[name='squeeze_bulk_path_button']"),
  bulkPathRestoreBtn: document.querySelector("[name='squeeze_bulk_path_restore_button']"),
  bulkPathRemoveBtns: document.querySelectorAll(".squeeze-path-list__remove"),
  selectPathBtn: document.querySelector("[name='squeeze_select_path_button']"),
  savePathBtn: document.querySelector("[name='squeeze_save_path_button']"),
  pathDialog: document.getElementById("squeeze-path-dialog"),
  closePathDialogBtn: document.querySelector("[name='squeeze_close_path_dialog_button']"),
  pathInput: document.querySelector("[name='squeeze_bulk_path']"),
  pathList: document.querySelector(".squeeze-path-list"),
  postsFilterForm: document.querySelector("#posts-filter"),
  dirContainer: document.getElementById("squeeze-bulk-directory-list"),
  bulkLogInput: document.querySelector("#squeeze-log-data"),
  pauseBulkBtn: document.querySelector("[name='squeeze_pause_page_bulk']"),
  bulkPausedBanner: document.getElementById('squeeze-bulk-paused-banner'),
  bulkPausedBannerText: document.getElementById('squeeze-bulk-paused-banner-text'),
  bulkFromPageBtn: document.querySelector("[name='squeeze_bulk_from_page_button']"),
  bulkPagePicker: document.querySelector(".squeeze-page-picker"),
  bulkPageSearch: document.getElementById('squeeze-bulk-page-search'),
  bulkPageList: document.getElementById('squeeze-bulk-page-list'),
  bulkPageUrl: document.getElementById('squeeze-bulk-page-url'),
}

const getBulkActionItem = (btn) => btn?.closest('.squeeze-bulk-media-actions__item');

const setBulkActionItemHidden = (btn, hidden) => {
  const item = getBulkActionItem(btn);
  if (item) {
    item.hidden = hidden;
  }
};

const focusBulkAction = (activeBtn) => {
  [elements.bulkBtn, elements.bulkAgainBtn].forEach((btn) => {
    if (!btn) return;
    setBulkActionItemHidden(btn, btn !== activeBtn);
  });
};

const restoreBulkActionItems = () => {
  [elements.bulkBtn, elements.bulkAgainBtn].forEach((btn) => {
    if (!btn) return;
    setBulkActionItemHidden(btn, false);
  });

  if (elements.bulkBtn?.dataset.defaultHidden === 'true') {
    setBulkActionItemHidden(elements.bulkBtn, true);
  }
};

const cachedMediaData = {
  isPaused: false,
  page: 1,
  process: '',
  mediaIDs: [],
  lastId: 0,
  totalImages: document.querySelector("[name='squeeze_bulk_total_images']")?.value || 0,
  uncompressedImages: document.querySelector("[name='squeeze_bulk_uncompressed_images']")?.value || 0,
  target: null,
  runSavedBytes: 0,
  runImageCount: 0,
  siteSavedDelta: 0,
  siteImageDelta: 0,
  // When the current squeeze-nonce was issued (page load, then each refresh).
  nonceRefreshedAt: Date.now(),
}

const loadTemplate = async (templatePath, data) => {
  const response = await fetch(templatePath);
  let template = await response.text();

  // Process sub-templates
  const subTemplateRegex = /\{\{\>\s*(.*?)\s*\}\}/g;
  let match;
  while ((match = subTemplateRegex.exec(template)) !== null) {
    const subTemplatePath = `${squeezeOptions.templateBase}/${match[1].trim()}.html`;
    const subTemplate = await loadTemplate(subTemplatePath, data);
    template = template.replace(match[0], subTemplate);
  }

  // Function to safely evaluate conditions (supports boolean variables, expressions, AND/OR)
  const evaluateCondition = (condition, data) => {
    try {
      // Convert standalone boolean variables (e.g., webp_lossless) to data['webp_lossless']
      condition = condition.replace(/\b([a-zA-Z_][a-zA-Z0-9_]*)\b/g, (match) =>
        match in data ? `data['${match}']` : match
      );

      return new Function("data", `with(data) { return ${condition}; }`)(data);
    } catch (e) {
      console.error("Error evaluating condition:", condition, e);
      return false;
    }
  };

  // Recursive function to process nested if-else conditions
  const processIfStatements = (template) => {
    return template.replace(/\{\{#if ([\s\S]*?)\}\}([\s\S]*?)\{\{\/if\}\}/g, (match, condition, content) => {
      condition = condition.trim();
      const conditionResult = evaluateCondition(condition, data);

      // Extract and split the if-else blocks
      const elseMatch = content.match(/\{\{#else\}\}([\s\S]*)/);
      const trueBlock = elseMatch ? content.replace(/\{\{#else\}\}([\s\S]*)/, "") : content;
      const falseBlock = elseMatch ? elseMatch[1] : "";

      // Process nested if statements recursively
      return processIfStatements(conditionResult ? trueBlock : falseBlock);
    });
  };

  // Apply recursive processing of if conditions
  template = processIfStatements(template);

  // Replace variables
  return template.replace(/\{\{(.*?)\}\}/g, (match, key) => data[key.trim()] || '');
}

const renderTemplate = async (templatePath, data, target = null) => {
  const renderedHTML = await loadTemplate(templatePath, data);

  // Create a temporary container to parse HTML
  const tempContainer = document.createElement("template");
  tempContainer.innerHTML = renderedHTML.trim();

  if (!target) {
    return tempContainer.content.firstChild;
  }

  target.appendChild(tempContainer.content.firstChild);

  // Return the last element of the rendered template
  return target.lastElementChild;
}

const logMessage = async (msg, options = {}) => {
  const { mediaLogWrapper = null, isStart = false, isPause = false, isEnd = false, isSuccess = false, isProgress = false, isWarning = false } = options;
  let { title = '', iconId = 'check-mark-circle-icon' } = options;

  if (!elements.bulkLogInput) return;

  // Safety net: never render "[object Object]" in the log, whatever the caller passed.
  if ((msg !== undefined && msg !== null && typeof msg !== 'string') || msg === '[object Object]') {
    msg = (0,_readable_message_js__WEBPACK_IMPORTED_MODULE_0__.toReadableMessage)(msg);
  }

  // Mirror the bulk/directory/restore UI log into the activity log file.
  try {
    _logger_js__WEBPACK_IMPORTED_MODULE_1__["default"].log(isWarning ? 'WARN' : 'INFO', 'ui_message', msg, {
      title: typeof title === 'string' ? title : '',
      is_start: !!isStart,
      is_pause: !!isPause,
      is_end: !!isEnd,
      is_success: !!isSuccess,
      is_warning: !!isWarning,
    });
  } catch (e) {
    // Logging must never break the UI log.
  }

  if (isStart || isPause || isEnd) {
    iconId = isPause ? 'pause-button-icon' : ( isEnd ? 'check-mark-circle-icon' : 'image-file-icon' );
    title = isPause ? __('Bulk squeezing has been paused!', 'squeeze') : ( isEnd ? __('Bulk squeezing has been completed!', 'squeeze') : `${__('Media', 'squeeze')} ${title}:` );
    return await renderTemplate(squeezeOptions.templates.logWrapper, { title: title, msg: msg, iconId: iconId, isStart: isStart, isPause: isPause, isEnd: isEnd }, elements.bulkLogInput);
  } else {
    if (mediaLogWrapper) {
      const process = mediaLogWrapper.querySelector(".media-log-process");
      const step = await renderTemplate(squeezeOptions.templates.logStep, { msg: msg, iconId: iconId }, process);

      if (isWarning) {
        step.classList.add('media-log-step--warning');
      }

      if (msg && msg.includes('squeeze-comparison-table')) {
        const comparisonTable = step.querySelector('.squeeze-comparison-table');
        const toggleBtn = await renderTemplate(squeezeOptions.templates.logDetailsButton, { buttonText: __('Show details', 'squeeze') }, mediaLogWrapper);

        toggleBtn.addEventListener("click", () => {
          comparisonTable.classList.toggle("show");
          toggleBtn.textContent = comparisonTable.classList.contains("show") ? __('Hide details', 'squeeze') : __('Show details', 'squeeze');
        });
        step.closest(".media-log-wrapper").appendChild(comparisonTable);
        step.closest(".media-log-wrapper").appendChild(toggleBtn);
      }

      if (!isProgress) {
        mediaLogWrapper.classList.add('media-log-wrapper--done');
      }

      if (isSuccess) {
        mediaLogWrapper.classList.add('media-log-wrapper--success');
      }

      if (isWarning) {
        mediaLogWrapper.classList.add('media-log-wrapper--warning');
      }
    } else {
      elements.bulkLogInput.innerHTML += msg + `<br>`;
    }
  }
}

const showPopupMessage = (args) => {
  const { title = '', message, type = 'info', onClose = null } = args;
  const popup = document.createElement('dialog');
  const popupCloseBtn = document.createElement('button');
  const popupCloseIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const popupIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const popupText = document.createElement('p');
  const popupTitle = document.createElement('h3');

  popupIcon.setAttributeNS(null, 'viewBox', '0 0 32 32');
  popupIcon.classList.add('squeeze-icon');
  switch (type) {
    case 'success':
      popupIcon.innerHTML = `<use xlink:href="#check-mark-circle-icon"></use>`;
      break;
    case 'error':
      popupIcon.innerHTML = `<use xlink:href="#ban-sign-icon"></use>`;
      break;
    case 'info':
      popupIcon.innerHTML = `<use xlink:href="#info-icon"></use>`;
      break;
  }

  popup.appendChild(popupIcon);

  if (title) {
    popupTitle.innerText = title;
    popup.appendChild(popupTitle);
  }

  const closePopup = () => {
    popup.close();
    popup.remove();
  }
  popup.addEventListener('click', (event) => {
    const rect = popup.getBoundingClientRect();
    const isInDialog = (rect.top <= event.clientY && event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX && event.clientX <= rect.left + rect.width);
    
    if (!isInDialog) {
      popup.close();
    }
  })
  popupCloseBtn.addEventListener('click', closePopup);
  if (onClose) {
    popup.addEventListener('close', onClose);
  }
  popupCloseBtn.className = 'squeeze-popup-close-btn';
  popup.className = `squeeze-popup-message squeeze-popup-${type} squeeze-box`;
  popupText.innerHTML = message;
  popupCloseIcon.setAttributeNS(null, 'viewBox', '0 0 24 24');
  popupCloseIcon.classList.add('squeeze-icon');
  popupCloseIcon.innerHTML = `<use xlink:href="#close-round-icon"></use>`;

  popupCloseBtn.appendChild(popupCloseIcon);
  popup.appendChild(popupText);
  popup.appendChild(popupCloseBtn);
  document.body.appendChild(popup);
  popup.showModal();
}

const hideBulkPausedBanner = () => {
  if (!elements.bulkPausedBanner) return;
  elements.bulkPausedBanner.hidden = true;
  if (elements.bulkPausedBannerText) {
    elements.bulkPausedBannerText.textContent = '';
  }
};

const showBulkPausedBanner = () => {
  if (!elements.bulkPausedBanner || !elements.bulkPausedBannerText) return;

  elements.bulkPausedBannerText.textContent = __('Paused. Click Resume to continue.', 'squeeze');
  elements.bulkPausedBanner.hidden = false;
};

const enableBulkButtonsOnPause = (resumeTarget) => {
  if (resumeTarget) {
    resumeTarget.disabled = false;
    resumeTarget.dataset.running = 'false';
  }
};

const restoreBulkButtons = () => {
  const labels = getBulkButtonLabels();

  hideBulkPausedBanner();
  elements.bulkBtn.disabled = false;
  elements.bulkAgainBtn.disabled = false;
  elements.bulkPathBtn.disabled = false;
  if (elements.bulkPathRestoreBtn) elements.bulkPathRestoreBtn.disabled = false;
  elements.selectPathBtn.disabled = false;
  updateButtonText(elements.bulkBtn, labels.newImages, '#play-button-round-icon');
  updateButtonText(elements.bulkAgainBtn, labels.reSqueezeAll, '#repeat-icon');
  updateButtonText(elements.bulkPathBtn, labels.directorySqueeze, '#play-button-round-icon');
  elements.bulkBtn.dataset.running = 'false';
  elements.bulkAgainBtn.dataset.running = 'false';
  elements.bulkPathBtn.dataset.running = 'false';
  elements.bulkPathRemoveBtns?.forEach((btn) => {
    btn.disabled = false;
  });

  restoreBulkActionItems();

  cachedMediaData.process = '';
  cachedMediaData.mediaIDs = [];
  cachedMediaData.page = 1;
}

const disableBulkButtons = () => {
  elements.bulkBtn.disabled = true;
  elements.bulkAgainBtn.disabled = true;
  elements.bulkPathBtn.disabled = true;
  if (elements.bulkPathRestoreBtn) elements.bulkPathRestoreBtn.disabled = true;
  elements.selectPathBtn.disabled = true;
  elements.bulkPathRemoveBtns?.forEach((btn) => btn.disabled = true);
}

const disableAllButtons = (buttons) => {
  if (!buttons) return;
  buttons.forEach((btn) => btn.disabled = true);
}

const removeAllButtons = (buttons) => {
  if (!buttons) return;
  buttons.forEach((btn) => btn.remove());
}

const updateButtonText = (button, text, svgAnchor = false) => {
  button.childNodes.forEach((node) => {
    if (node.nodeName === '#text' && node.textContent.trim() !== '') {
      node.textContent = text;
    }
    if (svgAnchor && node.nodeName === 'svg') {
      node.querySelector('use').setAttribute('xlink:href', svgAnchor);
    }
  });
}

// Function to render directories in the dialog
const renderDirectories = async (dirs, parentDir = null, listeners = {}) => {
  if (!dirs) return;
  if (typeof dirs === 'object') dirs = Object.values(dirs);
  if (!elements.dirContainer.classList.contains("loaded")) elements.dirContainer.innerHTML = "";

  if (dirs.length === 0 && !parentDir) {
    const listItem = await renderTemplate(squeezeOptions.templates.directoryItemEmpty, { emptyText: __('No directories found!', 'squeeze') }, elements.dirContainer);
    return;
  }

  const selectedFolders = JSON.parse(elements.pathInput.value);
  let target;

  for (const dir of dirs) {
    const listItemClasses = [];
    const isBlocked = Boolean(dir.is_blocked);

    if (dir.parent === '/') {
      listItemClasses.push("loaded", "opened");
    }
    if (isBlocked) {
      listItemClasses.push("directory-item--blocked");
    }

    if (parentDir) {
      target = parentDir;
    } else if (dir.parent) {
      const parentElement = elements.dirContainer.querySelector(`[data-path="${dir.parent}"]`);
      if (parentElement) {
        target = parentElement;
      } else {
        target = elements.dirContainer;
      }
    } else {
      target = elements.dirContainer;
    }

    const listItem = await renderTemplate(
      squeezeOptions.templates.directoryItem,
      {
        parent: dir.parent,
        path: dir.path,
        label: dir.name,
        classes: listItemClasses.join(" "),
        isWritable: !isBlocked && dir.is_writeable && !(Array.isArray(selectedFolders) && selectedFolders.includes(dir.path)),
        isChecked: !isBlocked && dir.is_writeable && Array.isArray(selectedFolders) && selectedFolders.includes(dir.path),
        isBlocked,
        blockedTitle: isBlocked
          ? __('Media Library year/month folders cannot be selected. Use Bulk Media Library Squeeze instead.', 'squeeze')
          : '',
      },
      target
    )

    if (!isBlocked) {
      listItem.querySelector("label").addEventListener("click", listeners.handleDirectoryClick);
      listItem.querySelector("input[type='checkbox']")?.addEventListener("change", listeners.handleDirectoryCheck);
    }
  }

  elements.dirContainer.classList.add("loaded");
}

/**
 * Normalize directory path strings so checkbox values and hidden JSON compare reliably.
 */
const normalizeDirectoryPathKey = (p) => {
  let s = String(p ?? "").trim().replace(/\\/g, "/");
  s = s.replace(/\/+/g, "/");
  if (!s) {
    return "/";
  }
  if (s !== "/" && !s.endsWith("/")) {
    s += "/";
  }
  return s;
};

/**
 * Align checkboxes in #squeeze-bulk-directory-list with the hidden path JSON (e.g. after Clear path).
 */
const syncDirectoryDialogCheckboxesFromPathInput = () => {
  if (!elements.dirContainer) {
    return;
  }
  let selectedFolders = [];
  try {
    const raw = elements.pathInput?.value;
    if (raw) {
      selectedFolders = JSON.parse(raw);
    }
  } catch (e) {
    return;
  }
  if (!Array.isArray(selectedFolders)) {
    return;
  }
  const selectedSet = new Set(selectedFolders.map((p) => normalizeDirectoryPathKey(p)));
  elements.dirContainer.querySelectorAll("input[type='checkbox']").forEach((cb) => {
    cb.checked = selectedSet.has(normalizeDirectoryPathKey(cb.value));
  });
  if (elements.savePathBtn) {
    elements.savePathBtn.disabled = !elements.dirContainer.querySelector("input[type='checkbox']:checked");
  }
};

const handleRemovePathButton = async (e) => {
  e.preventDefault();
  const item = e.target.closest(".squeeze-path-list__item");
  if (item) {
    item.remove();
    const currentPaths = Array.from(elements.pathList.querySelectorAll(".squeeze-path-list__input"))
      .map(input => input.value.trim())
      .filter(value => value !== '');
    elements.pathInput.value = JSON.stringify(currentPaths);
    await populatePathInput();
  }
}

const populatePathInput = async () => {
  const path = elements.pathInput.value;
  if (!path) return;

  try {
    const selectedFolders = JSON.parse(path);
    const items = elements.pathList.querySelectorAll(".squeeze-path-list__item");

    items.forEach(item => item.remove());

    const showRemove = selectedFolders.length > 1;

    for (const folder of selectedFolders) {
      const item = await renderTemplate(squeezeOptions.templates.pathListItem, {
        folder: folder,
        showRemove: showRemove,
        clearLabel: __('Clear path', 'squeeze'),
        clearTitle: __('Clear the path field', 'squeeze'),
      }, elements.pathList);
      const removeButton = item.querySelector(".squeeze-path-list__remove");
      removeButton?.addEventListener("click", handleRemovePathButton);
    }
    syncDirectoryDialogCheckboxesFromPathInput();
  } catch (error) {
    alert(__('Error parsing path input!', 'squeeze'));
    console.error('Error parsing path input:', error);
  }
}

const getHiddenProp = () => {
  var prefixes = ['webkit', 'moz', 'ms', 'o'];

  // if 'hidden' is natively supported just return it
  if ('hidden' in document) return 'hidden';

  // otherwise loop over all the known prefixes until we find one
  for (let i = 0; i < prefixes.length; i++) {
    if ((prefixes[i] + 'Hidden') in document)
      return prefixes[i] + 'Hidden';
  }

  // otherwise it's not supported
  return null;
}

const isDocHidden = () => {
  const prop = getHiddenProp();
  if (!prop) return false;

  return document[prop];
}

/**
 * @see https://stackoverflow.com/a/20732091
 * @param {number} size bytes
 * @param {number} decimals fraction digits (0 matches WP size_format default used in the media modal)
 */
const humanFileSize = (size, decimals = 2) => {
  let i = size == 0 ? 0 : Math.floor(Math.log(size) / Math.log(1024));
  const value = size / Math.pow(1024, i);
  const formatted = decimals === 0
    ? String(Math.round(value))
    : String(+value.toFixed(decimals));
  return formatted + ' ' + ['B', 'KB', 'MB', 'GB', 'TB'][i];
}

/**
 * Prefer the main compressed file size from a squeeze_update_attachment response.
 * @param {object} response
 * @returns {number|null} bytes, or null if unknown
 */
const getCompressedSizeFromSqueezeResponse = (response) => {
  if (response?.success === false) return null;
  const sizes = response?.data?.sizes;
  if (!sizes || typeof sizes !== 'object') return null;

  for (const key of ['original', 'scaled', 'full']) {
    const bytes = sizes[key]?.compressed_size;
    if (typeof bytes === 'number' && Number.isFinite(bytes) && bytes >= 0) {
      return bytes;
    }
  }
  return null;
};

/**
 * Reset per-run savings totals (call when starting a fresh bulk, not when resuming).
 */
const resetRunSavings = () => {
  cachedMediaData.runSavedBytes = 0;
  cachedMediaData.runImageCount = 0;
  cachedMediaData.siteSavedDelta = 0;
  cachedMediaData.siteImageDelta = 0;
  updateBulkSavingsDisplay();
};

/**
 * Add savings from a successful squeeze_update_attachment response to the current run totals.
 * @param {object} response
 */
const addRunSavingsFromResponse = (response) => {
  if (response?.success === false) return;

  const sizes = response?.data?.sizes;
  if (!sizes || typeof sizes !== 'object') return;

  let before = 0;
  let after = 0;
  for (const sizeData of Object.values(sizes)) {
    if (!sizeData || typeof sizeData !== 'object') continue;
    const original = Number(sizeData.original_size);
    const compressed = Number(sizeData.compressed_size);
    if (Number.isFinite(original) && original > 0) before += original;
    if (Number.isFinite(compressed) && compressed >= 0) after += compressed;
  }

  if (before <= 0 && after <= 0) return;

  const runSaved = Math.max(0, before - after);
  cachedMediaData.runSavedBytes = (cachedMediaData.runSavedBytes || 0) + runSaved;
  cachedMediaData.runImageCount = (cachedMediaData.runImageCount || 0) + 1;

  // Site "Total saved" only tracks Media Library meta (not Directory Squeeze).
  if (response?.data?.persisted_savings) {
    const delta = Number(response.data.savings_delta);
    cachedMediaData.siteSavedDelta = (cachedMediaData.siteSavedDelta || 0)
      + (Number.isFinite(delta) ? delta : runSaved);
    if (response.data.savings_is_new !== false) {
      cachedMediaData.siteImageDelta = (cachedMediaData.siteImageDelta || 0) + 1;
    }
    updateBulkSavingsDisplay();
  }
};

/**
 * Refresh the Bulk page "Total saved" label from page baseline + current run site deltas.
 */
const updateBulkSavingsDisplay = () => {
  const savingsEl = document.querySelector('.squeeze-bulk-media-stats-item--savings');
  if (!savingsEl) return;

  const valueEl = savingsEl.querySelector('.squeeze-bulk-media-stats-item-value');
  if (!valueEl) return;

  const baselineSaved = Number(savingsEl.dataset.baselineSaved) || 0;
  const baselineCount = Number(savingsEl.dataset.baselineCount) || 0;
  const saved = Math.max(0, baselineSaved + (cachedMediaData.siteSavedDelta || 0));
  const count = Math.max(0, baselineCount + (cachedMediaData.siteImageDelta || 0));

  if (saved <= 0 || count <= 0) {
    savingsEl.hidden = true;
    valueEl.textContent = '';
    return;
  }

  valueEl.textContent = sprintf(
    /* translators: 1: human-readable bytes saved, 2: number of images with savings data */
    __('%1$s on %2$d images', 'squeeze'),
    humanFileSize(saved, 0),
    count
  );
  savingsEl.hidden = false;
};

/**
 * Build the bulk-completion popup body: run savings + review CTA (no upsell).
 * @param {string} [extraHtml] Optional HTML appended after the review link (e.g. redirect notice).
 * @returns {string}
 */
const formatBulkCompletionMessage = (extraHtml = '') => {
  const saved = cachedMediaData.runSavedBytes || 0;
  const count = cachedMediaData.runImageCount || 0;
  const reviewUrl = (typeof squeezeOptions !== 'undefined' && squeezeOptions?.reviewUrl)
    ? squeezeOptions.reviewUrl
    : 'https://wordpress.org/support/plugin/squeeze/reviews/?rate=5#new-post';

  let message;
  if (count > 0 && saved > 0) {
    message = sprintf(
      /* translators: 1: human-readable bytes saved, 2: number of images */
      __('Saved %1$s on %2$d images', 'squeeze'),
      humanFileSize(saved, 0),
      count
    );
  } else if (count > 0) {
    message = sprintf(
      /* translators: %d: number of images processed */
      __('Processed %d images', 'squeeze'),
      count
    );
  } else {
    message = __('All images have been processed!', 'squeeze');
  }

  message += `<br><br><a class="squeeze-review-link" href="${reviewUrl}" target="_blank" rel="noopener noreferrer">${__('Enjoying Squeeze? Please leave a review', 'squeeze')}</a>`;

  if (extraHtml) {
    message += `<br>${extraHtml}`;
  }

  return message;
};

/**
 * Update WordPress media modal / attachment details .file-size label(s).
 * @param {Element|null} contextEl click target or any node inside the details UI
 * @param {{ bytes?: number|null, humanReadable?: string|null }} size
 * @returns {boolean} whether any label was updated
 */
const updateAttachmentFileSizeDisplay = (contextEl, { bytes = null, humanReadable = null } = {}) => {
  // Media modal uses WP size_format(..., 0) — keep integer units in sync.
  const label = humanReadable || (bytes != null ? humanFileSize(bytes, 0) : null);
  if (!label) return false;

  const root =
    contextEl?.closest?.('.attachment-details') ||
    contextEl?.closest?.('.media-modal') ||
    contextEl?.closest?.('.edit-attachment-frame') ||
    document;

  const fileSizeEls = root.querySelectorAll('.attachment-info .file-size, .details .file-size');
  if (!fileSizeEls.length) return false;

  fileSizeEls.forEach((el) => {
    const strong = el.querySelector('strong');
    if (strong) {
      el.innerHTML = `${strong.outerHTML} ${label}`;
    } else {
      el.textContent = label;
    }
  });

  return true;
};

/**
 * Keep the Backbone media attachment model in sync with a new file size.
 */
const syncAttachmentFileSizeModel = (attachmentID, { bytes = null, humanReadable = null } = {}) => {
  if (attachmentID == null || typeof wp === 'undefined' || !wp.media?.attachment) return;

  const model = wp.media.attachment(attachmentID);
  if (!model?.set) return;

  const attrs = {};
  if (bytes != null) attrs.filesizeInBytes = bytes;
  const label = humanReadable || (bytes != null ? humanFileSize(bytes, 0) : null);
  if (label) attrs.filesizeHumanReadable = label;
  if (Object.keys(attrs).length) model.set(attrs);
};

/**
 * Update File name / File type rows in the media modal or attachment details.
 *
 * @param {Element|null} contextEl
 * @param {{ filename?: string|null, mime?: string|null, url?: string|null }} identity
 * @returns {boolean}
 */
const updateAttachmentIdentityDisplay = (contextEl, { filename = null, mime = null, url = null } = {}) => {
  const root =
    contextEl?.closest?.('.attachment-details') ||
    contextEl?.closest?.('.media-modal') ||
    contextEl?.closest?.('.edit-attachment-frame') ||
    document;

  let updated = false;

  const setLabeledValue = (selector, value) => {
    if (!value) return;
    root.querySelectorAll(selector).forEach((el) => {
      const strong = el.querySelector('strong');
      if (strong) {
        el.innerHTML = `${strong.outerHTML} ${value}`;
      } else {
        el.textContent = value;
      }
      updated = true;
    });
  };

  setLabeledValue('.attachment-info .filename, .details .filename', filename);
  setLabeledValue('.attachment-info .file-type, .details .file-type', mime);

  // Live preview thumb (skip when compare is holding a HEIC stand-in data-URL).
  if (url) {
    root.querySelectorAll(
      '.attachment-media-view .thumbnail img, .wp_attachment_image img, img.details-image'
    ).forEach((img) => {
      if (img.dataset?.squeezeBeforeDataUrl) return;
      const sep = String(url).includes('?') ? '&' : '?';
      img.src = `${url}${sep}_sq=${Date.now()}`;
      updated = true;
    });
  }

  return updated;
};

/**
 * Keep Backbone media attachment model in sync after Direct WebP / HEIC rename.
 *
 * @param {number|string} attachmentID
 * @param {{ filename?: string|null, mime?: string|null, url?: string|null }} identity
 */
const syncAttachmentIdentityModel = (attachmentID, { filename = null, mime = null, url = null } = {}) => {
  if (attachmentID == null || typeof wp === 'undefined' || !wp.media?.attachment) return;

  const model = wp.media.attachment(attachmentID);
  if (!model?.set) return;

  const attrs = {};
  if (filename) {
    attrs.filename = filename;
    attrs.name = filename;
  }
  if (mime) {
    attrs.mime = mime;
    const slash = String(mime).indexOf('/');
    if (slash > 0) {
      attrs.type = mime.slice(0, slash);
      attrs.subtype = mime.slice(slash + 1);
    }
  }
  if (url) {
    attrs.url = url;
    attrs.link = url;
  }
  if (Object.keys(attrs).length) model.set(attrs);
};

const base64SizeInBytes = (base64) => {
  if (!base64 || typeof base64 !== 'string') return 0;
  // Remove data URL prefix if present
  const base64String = base64.split(',')[1] || base64;

  // Calculate padding characters ('=' at the end of Base64)
  const padding = (base64String.match(/=+$/) || [""])[0].length;

  // Compute byte size
  return (base64String.length * 3) / 4 - padding;
}

/**
 * Whether the MIME subtype is a Squeeze-supported raster format.
 * @param {string} attachmentType e.g. 'image'
 * @param {string} attachmentSubType e.g. 'jpeg', 'gif'
 * @returns {boolean}
 */
const isSupportedImageFormat = (attachmentType, attachmentSubType) => {
  // heic/heif: accepted on upload so we can decode → JPEG/WebP before transfer.
  const allowedMimeTypes = ['jpeg', 'png', 'webp', 'avif', 'heic', 'heif'];
  const sub = String(attachmentSubType || '').toLowerCase().replace('x-adobe-', '');
  return attachmentType === 'image' && (
    allowedMimeTypes.includes(sub)
    || sub.includes('heic')
    || sub.includes('heif')
  );
};

/**
 * Whether this MIME subtype is enabled under Image formats checkboxes.
 * When compress_formats is absent (unit tests / incomplete localize), treat as enabled.
 * @param {string} attachmentSubType e.g. 'jpeg', 'heic'
 * @param {object|null} compressOptions
 * @returns {boolean}
 */
const isCompressFormatEnabled = (attachmentSubType, compressOptions = null) => {
  const formats = compressOptions?.compress_formats;
  if (!formats || typeof formats !== 'object') {
    return true;
  }
  const sub = String(attachmentSubType || '').toLowerCase().replace('x-adobe-', '');
  if (sub.includes('heic') || sub.includes('heif')) {
    return Boolean(formats.heic);
  }
  const key = sub === 'jpeg' ? 'jpg' : sub;
  return Boolean(formats[key]);
};

/**
 * Whether the HEIC/HEIF format checkbox is enabled in plugin settings.
 * @param {object|null} compressOptions
 * @returns {boolean}
 */
const isHeicFormatEnabled = (compressOptions = null) => {
  return isCompressFormatEnabled('heic', compressOptions);
};

const maybeCompressAttachment = (attachmentType, attachmentSubType, compressOptions = null) => {
  const isAutoCompress = compressOptions?.auto_compress ?? true;
  if (!isSupportedImageFormat(attachmentType, attachmentSubType) || !isAutoCompress) {
    return false;
  }
  return isCompressFormatEnabled(attachmentSubType, compressOptions);
};

const base64ToBlob = (base64, type = 'image/jpeg') => {
  // Remove data URL prefix if present
  const base64String = base64.split(',')[1] || base64;

  // Decode Base64 string
  const byteCharacters = atob(base64String);
  const byteNumbers = new Array(byteCharacters.length);
  
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }

  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: type });
}

const base64ToFile = (base64, fileName = 'image.jpg', type = 'image/jpeg') => {
  const blob = base64ToBlob(base64, type);
  return new File([blob], fileName, { type: type });
}

/**
 * Direct WebP: upload as .webp / image/webp from the start so WordPress builds
 * WebP attachment metadata once (avoids after-upload wp_generate_attachment_metadata).
 *
 * @param {{ name?: string, type?: string }|null} file
 * @param {object} [compressOptions]
 * @param {{ isDirectWebp?: boolean }|null} [base64Obj]
 * @returns {{ name: string, type: string, isDirectWebp: boolean }}
 */
function resolveCompressedUploadTarget(file, compressOptions = {}, base64Obj = null) {
  const name = file?.name || 'image.jpg';
  const type = file?.type || 'image/jpeg';
  const alreadyWebp = type === 'image/webp' || /\.webp$/i.test(name);
  // AVIF stays AVIF — renaming AVIF bytes to .webp breaks the Media Library / Compare.
  // HEIC uses base64Obj.isDirectWebp after a dedicated decode→WebP path (not canvas).
  const isAvif = type === 'image/avif' || /\.avif$/i.test(name);
  const wantDirectWebp = !!(
    base64Obj?.isDirectWebp
    || (compressOptions?.direct_webp && !alreadyWebp && !isAvif)
  );

  if (!wantDirectWebp) {
    // HEIC decode yields JPEG; keep .heic name → GF/WP reject (extension vs content mismatch).
    const isHeic =
      /\.hei[cf]$/i.test(name)
      || /heic|heif/i.test(String(type));
    if (isHeic) {
      return {
        name: String(name).replace(/\.hei[cf]$/i, '.jpg'),
        type: 'image/jpeg',
        isDirectWebp: false,
      };
    }
    return { name, type, isDirectWebp: false };
  }

  return {
    name: name.replace(/\.[^.]+$/, '') + '.webp',
    type: 'image/webp',
    isDirectWebp: true,
  };
}

const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}

function objectToFormData(obj, fd = null, parentKey = null) {
  const formData = fd || new FormData();

  for (const key in obj) {
    if (!obj.hasOwnProperty(key)) continue;
    const value = obj[key];

    // build the form key: either "foo", "parent[foo]" or "parent[]" for arrays
    const formKey = parentKey
      ? Array.isArray(obj)
        ? `${parentKey}[]`
        : `${parentKey}[${key}]`
      : key;

    // Files or Blobs go straight in
    if (value instanceof File || value instanceof Blob) {
      formData.append(formKey, value, value.name);
    }
    // Arrays: recurse so they become key[]=val0, key[]=val1…
    else if (Array.isArray(value)) {
      objectToFormData(value, formData, formKey);
    }
    // Plain objects: recurse so they become key[subkey]=subval
    else if (
      value !== null &&
      typeof value === 'object' &&
      !(value instanceof Date)
    ) {
      objectToFormData(value, formData, formKey);
    }
    // Dates: convert to ISO string (or format as you like)
    else if (value instanceof Date) {
      formData.append(formKey, value.toISOString());
    }
    // Everything else (number, string, boolean, null, undefined)
    else {
      // Explicitly convert undefined to empty string so PHP sees it
      const stringVal =
        value === undefined || value === null ? '' : String(value);
      formData.append(formKey, stringVal);
    }
  }

  return formData;
}

/**
 * Extend the attachment object with additional data from the file.
 * @param {object} attachment 
 * @param {object} file 
 * @returns {object} — the extended attachment object.
 */
const extendAttachment = async (attachment, file) => {
  if (typeof attachment !== 'object' || !attachment.attributes) {
    console.warn('Invalid attachment object:', attachment);
    return;
  }

  const attributes = attachment.attributes;

  if (file?.base64) {
    attributes.base64Compressed = file.base64; // Use the base64 data from the attachment
  }

  if (file?.base64Webp) {
    attributes.base64WebpCompressed = file.base64Webp; // Use the WebP base64 data from the attachment
  }

  if (file?.originalFile) {
    attributes.originalFile = file.originalFile; // Use the original file from the attachment to be able to create a backup
  }

  if (file?.originalSize > 0) {
    attributes.originalSize = file.originalSize; // Pre-compress byte size for savings when originalFile is not sent
  }

  return attachment;
}

const getFileFromUrl = async (url, filename, format) => {
  const response = await fetch(url);
  const blob = await response.blob();
  // Soft 404 pages are text/html; forcing image/* MIME would break HEIC/WebP decoders.
  if (!response.ok) {
    throw new Error(`Failed to fetch image (${response.status}): ${url}`);
  }
  const mimeType = format ? `image/${format}` : blob.type;
  return new File([blob], filename, { type: mimeType });
}

function isSqueezeAvailable() {
  if (typeof Squeeze === 'undefined') return false;
  if (typeof Squeeze.compressBeforeUpload !== 'function') {
    console.warn('Squeeze.compressBeforeUpload is not a function');
    return false;
  }
  return true;
}

function isFileAlreadyProcessed(file) {
  return file?._isSqueezed || file?._isExcluded || file?._isFailed;
}

function isFileFailedAfterCompression(file) {
  if (file?._isExcluded || file?._isFailed) {
    console.warn(`File is ${file?._isExcluded ? 'excluded' : 'failed'} from compression:`, file.name);
    return true;
  }
  return false;
}

function isImageFile(file) {
  if (file?.type?.startsWith('image/')) return true;
  // Some browsers omit MIME for HEIC — detect by extension.
  const name = String(file?.name || '').toLowerCase();
  return /\.hei[cf]$/i.test(name);
}

function getNativeFile(pluploadFile) {
  return pluploadFile.getNative() || pluploadFile.getSource();
}

function parseMimeType(file) {
  const [type = '', subtype = ''] = file?.type?.split('/') ?? [];
  return { type, subtype };
}

async function isExcludedFile(pluploadFile, up) {
  
}

function markFileExcluded(pluploadFile) {
  pluploadFile.status = plupload.QUEUED;
  pluploadFile.loaded = 0;
  pluploadFile._isExcluded = true;
}

function markFileFailed(pluploadFile) {
  pluploadFile.status = plupload.QUEUED;
  pluploadFile.loaded = 0;
  pluploadFile._isFailed = true;
}

function markFileCompressed(pluploadFile, newSource, base64Obj, uploadTarget = null) {
  pluploadFile.getSource = () => newSource;
  pluploadFile.status = plupload.QUEUED;
  pluploadFile.loaded = 0;
  pluploadFile._isSqueezed = true;
  pluploadFile.base64 = base64Obj.base64;
  pluploadFile.base64Webp = base64Obj?.base64Webp;
  if (base64Obj?.isHugeForUpload) {
    pluploadFile._squeezeSkipAfterUploadThumbs = true;
  }
  if (uploadTarget?.name) {
    pluploadFile.name = uploadTarget.name;
  }
  if (uploadTarget?.type) {
    pluploadFile.type = uploadTarget.type;
  }
  if (uploadTarget?.isDirectWebp) {
    pluploadFile._squeezeDirectWebpUpload = true;
  }
}

/** Huge uploads: skip after-upload thumb AJAX (WP thumbs from squeezed original are enough). */
function shouldSkipAfterUploadThumbs(file) {
  return !!(file?._squeezeSkipAfterUploadThumbs);
}

/**
 * Tell PHP (add_attachment) this Plupload file was already squeezed in the browser.
 * Clears markers when the current file is not squeezed so the next upload cannot inherit them.
 *
 * @param {object} up Plupload uploader
 * @param {object} [pluploadFile]
 */
function syncClientCompressedMultipartParams(up, pluploadFile) {
  if (!up?.settings) return;
  if (!up.settings.multipart_params || typeof up.settings.multipart_params !== 'object') {
    up.settings.multipart_params = {};
  }
  const params = up.settings.multipart_params;
  delete params._squeeze_client;
  delete params._squeeze_client_nonce;
  delete params._squeeze_original_size;

  if (!pluploadFile?._isSqueezed) return;

  const nonce = (typeof Squeeze !== 'undefined' && Squeeze?.nonce) ? Squeeze.nonce : null;
  if (!nonce) return;

  params._squeeze_client = '1';
  params._squeeze_client_nonce = String(nonce);
  if (pluploadFile.originalSize > 0) {
    params._squeeze_original_size = String(pluploadFile.originalSize);
  }
}

/**
 * Append client-compressed markers to a FormData body (block editor / REST media).
 *
 * @param {FormData} formData
 * @param {{ originalSize?: number }|null} [meta]
 */
function appendClientCompressedFormFields(formData, meta = null) {
  if (!formData || typeof formData.append !== 'function') return;
  const nonce = (typeof Squeeze !== 'undefined' && Squeeze?.nonce) ? Squeeze.nonce : null;
  if (!nonce) return;
  formData.append('_squeeze_client', '1');
  formData.append('_squeeze_client_nonce', String(nonce));
  const originalSize = Number(meta?.originalSize) || 0;
  if (originalSize > 0) {
    formData.append('_squeeze_original_size', String(originalSize));
  }
}

/**
 * Light AJAX: mark attachment as squeezed when after-upload thumb squeeze was skipped.
 * Optionally ships a pre-built full-size sidecar WebP (auto_webp / sidecar mode).
 *
 * @param {number|string} attachmentId
 * @param {number} [originalSize]
 * @param {{ base64Webp?: string }} [options]
 * @returns {Promise<object|null>}
 */
async function markAttachmentClientCompressed(attachmentId, originalSize = 0, options = {}) {
  const id = Number(attachmentId) || 0;
  if (id <= 0 || typeof Squeeze === 'undefined' || !Squeeze?.ajaxUrl || !Squeeze?.nonce) {
    return null;
  }
  const base64Webp = typeof options?.base64Webp === 'string' ? options.base64Webp : '';
  try {
    let res;
    if (base64Webp) {
      const fd = new FormData();
      fd.append('action', 'squeeze_mark_client_compressed');
      fd.append('_ajax_nonce', String(Squeeze.nonce));
      fd.append('attachmentID', String(id));
      if (originalSize > 0) {
        fd.append('originalSize', String(originalSize));
      }
      fd.append('base64Webp', base64Webp);
      res = await fetch(Squeeze.ajaxUrl, {
        method: 'POST',
        credentials: 'same-origin',
        body: fd,
      });
    } else {
      const body = new URLSearchParams();
      body.set('action', 'squeeze_mark_client_compressed');
      body.set('_ajax_nonce', String(Squeeze.nonce));
      body.set('attachmentID', String(id));
      if (originalSize > 0) {
        body.set('originalSize', String(originalSize));
      }
      res = await fetch(Squeeze.ajaxUrl, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
        body: body.toString(),
      });
    }
    return await res.json();
  } catch (e) {
    console.error('[Squeeze] mark client compressed failed', e);
    return null;
  }
}

/** HTTP failures that mean the host is likely down — stop the upload queue. */
function isGatewayError(err) {
  const status = Number(err?.status ?? err?.statusCode ?? err?.response?.status ?? 0);
  // TasteWP / some shared hosts return 404 when PHP/nginx dies mid-batch.
  if (status === 404 || status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const msg = String(err?.message || err?.response || err || '');
  return /\b404\b|\b500\b|\b502\b|\b503\b|\b504\b|Bad Gateway|Gateway Time-?out/i.test(msg);
}

let uploadQueueHalted = false;

function isUploadQueueHalted() {
  return uploadQueueHalted;
}

const HALT_NOTICE_ID = 'squeeze-upload-halt-notice';

function removeUploadQueueHaltNotice() {
  try {
    document.getElementById(HALT_NOTICE_ID)?.remove();
  } catch (e) {
    /* ignore */
  }
}

function showUploadQueueHaltNotice() {
  if (typeof document === 'undefined') return;
  try {
    if (document.getElementById(HALT_NOTICE_ID)) return;
    const el = document.createElement('div');
    el.id = HALT_NOTICE_ID;
    el.className = 'notice notice-error squeeze-upload-halt-notice';
    el.setAttribute('role', 'alert');
    const p = document.createElement('p');
    p.textContent = __(
      'Squeeze stopped further uploads because the server returned an error (404/500/502/503/504). Wait a moment, then try the remaining files again.',
      'squeeze'
    );
    el.appendChild(p);
    const host =
      document.querySelector('#media-items')
      || document.querySelector('.media-frame-content')
      || document.querySelector('.media-frame')
      || document.querySelector('.wrap')
      || document.body;
    host?.insertBefore(el, host.firstChild);
  } catch (e) {
    /* ignore */
  }
}

function resetUploadQueueHalt() {
  uploadQueueHalted = false;
  removeUploadQueueHaltNotice();
}

/** Stop further Plupload restarts after a host crash (404/500/502/503/504). */
function haltUploadQueue(reason) {
  uploadQueueHalted = true;
  console.warn('[Squeeze] Upload queue halted:', reason || 'gateway error');
  showUploadQueueHaltNotice();
  try {
    cachedMediaData.uploadUploader?.stop?.();
  } catch (e) {
    /* ignore */
  }
}

function restartUploader(up) {
  if (!up) return;
  setTimeout(() => up.start(), 0);
}

async function maybeBackupOriginal(file, compressOptions) {
  const name = String(file?.name || '');
  const type = String(file?.type || '');
  const alreadyWebpOrAvif = type === 'image/webp'
    || type === 'image/avif'
    || /\.webp$/i.test(name)
    || /\.avif$/i.test(name);
  const isDirectWebp = !!(compressOptions?.direct_webp && !alreadyWebpOrAvif);

  if (!isDirectWebp) {
    return file;
  }

  // Direct WebP bak must be WebP (photo.bak.webp). HEIC cannot go through canvas convertFileToWebp.
  // Returning raw HEIC also breaks PHP: HEIC is often smaller than squeezed WebP, so
  // update_attachment aborts with "larger than original" before writing the bak.
  try {
    const { isHeicFile, convertHeicToWebpFile } = await Promise.all(/*! import() */[__webpack_require__.e("assets_js_memory_js"), __webpack_require__.e("assets_js_heic_js-_69c90")]).then(__webpack_require__.bind(__webpack_require__, /*! ./heic.js */ "./assets/js/heic.js"));
    if (isHeicFile(file)) {
      return await convertHeicToWebpFile(file, { quality: 100 });
    }
  } catch (e) {
    console.error('[Squeeze] HEIC backup conversion failed:', e);
    throw e;
  }

  return await Squeeze.convertFileToWebp(file);
}

function handleCompressionError(error, up, pluploadFile) {
  console.error('Error during compression before upload:', error);
  markFileFailed(pluploadFile);
  if (up) {
    restartUploader(up);
  }
}

function updateAttachmentUI(attachment, uploadData) {
  if (!attachment || !uploadData) return;
  if (uploadData.success === false) return;

  const compat = attachment.get('compat');
  const tempDiv = document.createElement('div');
  let compatItem = compat.item;

  tempDiv.innerHTML = compatItem;
  if (tempDiv.querySelector('.compat-field-squeeze_is_compressed .field')) {
    tempDiv.querySelector('.compat-field-squeeze_is_compressed .field').innerHTML = (0,_readable_message_js__WEBPACK_IMPORTED_MODULE_0__.toReadableMessage)(uploadData?.data?.message ?? uploadData?.data);
  }
  compat.item = tempDiv.innerHTML;

  attachment.set('compat', compat);
}

function updateAttachmentUIFailed(mediaItem, message) {
  if (!mediaItem) return;

  mediaItem.innerHTML += (0,_readable_message_js__WEBPACK_IMPORTED_MODULE_0__.toReadableMessage)(message);
  mediaItem.querySelector('.progress')?.remove();
}

/**
 * Wait for media item to load( 'async-upload.php' )
 * Ping every 1 second until the media item is loaded
 * @returns Promise
*/
const waitForItemLoad = (mediaItem, addProgressBar = true) => {
  return new Promise((resolve) => {
    let interval = setInterval(() => {
      if (mediaItem.querySelector('.media-item-wrapper')) {
        if (addProgressBar) {
          mediaItem.querySelector('.media-item-wrapper').innerHTML += `
            <div class="progress">
              <div class="percent">${__('Squeezing...', 'squeeze')}</div>
              <div class="bar" style="width: 200px;"></div>
            </div>
          `;
        }
        clearInterval(interval);
        resolve();
      }
    }, 1000);
  });
}

/**
 * Show a message in the status element after a delay
 * Useful for long-running operations
 * @param {string} message 
 * @param {HTMLElement} statusEl 
 * @param {integer} delay - delay in milliseconds (default: 5000)
 * @returns {integer} - timeout ID
 */
const waitMessage = (message, statusEl, delay = 5000) => {
  const timeoutId = setTimeout(() => {
    statusEl.innerHTML = message;
  }, delay);

  return timeoutId;
}

/**
 * After a delay, append a "still working" step to an in-progress bulk log entry.
 */
const waitBulkMessage = (mediaLogWrapper, filename, delay = 30000) => {
  return setTimeout(async () => {
    if (!mediaLogWrapper || mediaLogWrapper.classList.contains('media-log-wrapper--done')) {
      return;
    }

    await logMessage(
      sprintf(__('Still processing %s… Large images can take several minutes.', 'squeeze'), filename),
      { mediaLogWrapper, iconId: 'lemon-dot-icon', isProgress: true }
    );
  }, delay);
}

const squeezeLoadingAnimationHTML = `
  <div class="squeeze-loading-wrap" aria-live="polite" aria-label="Loading">
    <span class="squeeze-loading-icon">⌛</span>
  </div>
`;

/***/ }),

/***/ "./assets/js/logger.js":
/*!*****************************!*\
  !*** ./assets/js/logger.js ***!
  \*****************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__),
/* harmony export */   "flush": () => (/* binding */ flush),
/* harmony export */   "init": () => (/* binding */ init),
/* harmony export */   "isEnabled": () => (/* binding */ isEnabled),
/* harmony export */   "log": () => (/* binding */ log)
/* harmony export */ });
/* harmony import */ var _readable_message_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./readable-message.js */ "./assets/js/readable-message.js");
/**
 * Local activity log client.
 * Queues events and POSTs batches to admin-ajax (squeeze_log_events).
 *
 * State lives on window so script.bundle + admin.bundle share one queue when both load.
 */



const FLUSH_MS = 2000;
const MAX_QUEUE = 20;
const MAX_MSG_LEN = 2000;
const MAX_CTX_STRING = 512;
const STATE_KEY = '__squeezeLoggerState';

/** @type {Set<string>} */
const ALLOWED_LEVELS = new Set(['INFO', 'WARN', 'ERROR']);

/** @type {Set<string>} */
const ALLOWED_EVENTS = new Set([
	'session_start',
	'bulk',
	'bulk_started',
	'bulk_completed',
	'bulk_action',
	'directory',
	'recovery',
	'single_squeeze',
	'single_restore',
	'ui_message',
	'upload',
	'restore',
	'compress',
	'upload_squeeze',
	'form_compress',
	'js_error',
	'update',
	'restore_attachment',
	'restore_path',
	'mark_client_compressed',
	'webp_delivery',
	'error',
]);

/**
 * @returns {{
 *   queue: Array<object>,
 *   flushTimer: ReturnType<typeof setTimeout>|null,
 *   started: boolean,
 *   sessionLogged: boolean,
 * }}
 */
function getState() {
	if (typeof window === 'undefined') {
		if (!getState._node) {
			getState._node = {
				queue: [],
				flushTimer: null,
				started: false,
				sessionLogged: false,
			};
		}
		return getState._node;
	}
	if (!window[STATE_KEY]) {
		window[STATE_KEY] = {
			queue: [],
			flushTimer: null,
			started: false,
			sessionLogged: false,
		};
	}
	return window[STATE_KEY];
}

/**
 * @returns {Record<string, unknown>}
 */
function readOptions() {
	try {
		if (typeof squeezeOptions === 'undefined' || !squeezeOptions) {
			return {};
		}
		const raw = squeezeOptions.options;
		if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
			return raw;
		}
		if (typeof raw === 'string' && raw) {
			const parsed = JSON.parse(raw);
			return parsed && typeof parsed === 'object' ? parsed : {};
		}
	} catch (e) {
		// Ignore parse errors — treat as disabled.
	}
	return {};
}

/**
 * @returns {{ ajaxUrl: string, nonce: string }}
 */
function readConfig() {
	const empty = { ajaxUrl: '', nonce: '' };
	if (typeof squeezeOptions === 'undefined' || !squeezeOptions) {
		return empty;
	}
	return {
		ajaxUrl: typeof squeezeOptions.ajaxUrl === 'string' ? squeezeOptions.ajaxUrl : '',
		nonce: typeof squeezeOptions.nonce === 'string' ? squeezeOptions.nonce : '',
	};
}

/**
 * Activity logging is on by default; off when the option is explicitly falsy.
 * @returns {boolean}
 */
function isEnabled() {
	const opts = readOptions();
	if (!Object.prototype.hasOwnProperty.call(opts, 'logging_enabled')) {
		return true;
	}
	const v = opts.logging_enabled;
	return v !== false && v !== 0 && v !== '0' && v !== '' && v != null;
}

/**
 * @param {unknown} value
 * @returns {string}
 */
function toPlainText(value) {
	let text = (0,_readable_message_js__WEBPACK_IMPORTED_MODULE_0__.toReadableMessage)(value, '');
	if (!text) {
		return '';
	}
	text = String(text)
		.replace(/<[^>]*>/g, ' ')
		.replace(/[\r\n\t]+/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	if (text.length > MAX_MSG_LEN) {
		text = text.slice(0, MAX_MSG_LEN);
	}
	return text;
}

/**
 * @param {unknown} ctx
 * @returns {Record<string, string|number|boolean>}
 */
function sanitizeCtx(ctx) {
	/** @type {Record<string, string|number|boolean>} */
	const out = {};
	if (!ctx || typeof ctx !== 'object' || Array.isArray(ctx)) {
		return out;
	}
	for (const [key, value] of Object.entries(ctx)) {
		if (!/^[a-z][a-z0-9_]{0,31}$/.test(key)) {
			continue;
		}
		if (typeof value === 'boolean') {
			out[key] = value;
			continue;
		}
		if (typeof value === 'number' && Number.isFinite(value)) {
			out[key] = value;
			continue;
		}
		if (typeof value === 'string') {
			out[key] = value.length > MAX_CTX_STRING ? value.slice(0, MAX_CTX_STRING) : value;
		}
	}
	return out;
}

function scheduleFlush() {
	const state = getState();
	if (state.flushTimer != null) {
		return;
	}
	state.flushTimer = setTimeout(() => {
		state.flushTimer = null;
		flush();
	}, FLUSH_MS);
}

function maybeLogSessionStart() {
	const state = getState();
	if (state.sessionLogged) {
		return;
	}
	state.sessionLogged = true;

	/** @type {Record<string, string|number|boolean>} */
	const ctx = {};
	try {
		if (typeof navigator !== 'undefined') {
			if (typeof navigator.userAgent === 'string') {
				ctx.ua = navigator.userAgent.slice(0, MAX_CTX_STRING);
			}
			if (typeof navigator.deviceMemory === 'number') {
				ctx.device_memory = navigator.deviceMemory;
			}
			if (typeof navigator.hardwareConcurrency === 'number') {
				ctx.hardware_concurrency = navigator.hardwareConcurrency;
			}
		}
	} catch (e) {
		// Ignore navigator access failures.
	}

	// Push directly so we don't recurse through log() → maybeLogSessionStart().
	state.queue.push({
		level: 'INFO',
		event: 'session_start',
		msg: 'session start',
		ctx,
	});
}

/**
 * Queue one activity-log entry. Never throws.
 *
 * @param {string} level  INFO|WARN|ERROR
 * @param {string} event  Allow-listed event slug
 * @param {unknown} [msg]
 * @param {Record<string, unknown>} [ctx]
 */
function log(level, event, msg, ctx) {
	try {
		if (!isEnabled()) {
			return;
		}

		const cfg = readConfig();
		if (!cfg.ajaxUrl || !cfg.nonce) {
			return;
		}

		const lvl = String(level || 'INFO').toUpperCase();
		if (!ALLOWED_LEVELS.has(lvl)) {
			return;
		}

		const ev = typeof event === 'string' ? event.replace(/[^a-z0-9_]/gi, '').toLowerCase() : '';
		if (!ev || !ALLOWED_EVENTS.has(ev)) {
			return;
		}

		maybeLogSessionStart();

		const state = getState();
		state.queue.push({
			level: lvl,
			event: ev,
			msg: toPlainText(msg),
			ctx: sanitizeCtx(ctx),
		});

		if (state.queue.length >= MAX_QUEUE) {
			flush();
		} else {
			scheduleFlush();
		}
	} catch (e) {
		// Logging must never break compression.
	}
}

/**
 * @param {Array<object>} batch
 * @param {string} nonce
 * @returns {URLSearchParams}
 */
function buildBody(batch, nonce) {
	const body = new URLSearchParams();
	body.append('action', 'squeeze_log_events');
	body.append('_ajax_nonce', nonce);
	body.append('events', JSON.stringify(batch));
	return body;
}

/**
 * Send queued events. Failed flushes are dropped silently.
 */
function flush() {
	try {
		const state = getState();
		if (state.flushTimer != null) {
			clearTimeout(state.flushTimer);
			state.flushTimer = null;
		}

		if (!isEnabled() || state.queue.length === 0) {
			return;
		}

		const cfg = readConfig();
		if (!cfg.ajaxUrl || !cfg.nonce) {
			state.queue = [];
			return;
		}

		const batch = state.queue.splice(0, MAX_QUEUE);
		const body = buildBody(batch, cfg.nonce);
		const url = cfg.ajaxUrl;

		// Prefer sendBeacon on hide/unload paths; URLSearchParams is form-urlencoded.
		if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
			try {
				if (navigator.sendBeacon(url, body)) {
					return;
				}
			} catch (e) {
				// Fall through to fetch.
			}
		}

		if (typeof fetch === 'function') {
			fetch(url, {
				method: 'POST',
				headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
				body: body.toString(),
				credentials: 'same-origin',
				keepalive: true,
			}).catch(() => {
				// Drop silently — log must never break compression.
			});
		}
	} catch (e) {
		// Drop silently.
	}
}

function onVisibilityChange() {
	if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
		flush();
	}
}

/**
 * @param {string} [stack]
 * @returns {boolean}
 */
function isSqueezeStack(stack) {
	if (typeof stack !== 'string' || !stack) {
		return false;
	}
	return /squeeze|worker\.js|assets_js_worker/i.test(stack);
}

function installGlobalErrorHooks() {
	if (typeof window === 'undefined') {
		return;
	}

	window.addEventListener('error', (event) => {
		try {
			const err = event?.error;
			const stack = err?.stack || event?.filename || '';
			if (!isSqueezeStack(stack) && !isSqueezeStack(event?.filename || '')) {
				return;
			}
			log('ERROR', 'js_error', err || event?.message || 'window.onerror', {
				source: 'onerror',
			});
		} catch (e) {
			// Ignore.
		}
	});

	window.addEventListener('unhandledrejection', (event) => {
		try {
			const reason = event?.reason;
			const stack = reason?.stack || String(reason || '');
			if (!isSqueezeStack(stack)) {
				return;
			}
			log('ERROR', 'js_error', reason || 'unhandledrejection', {
				source: 'unhandledrejection',
			});
		} catch (e) {
			// Ignore.
		}
	});
}

/**
 * Start flush listeners. Safe to call more than once.
 */
function init() {
	const state = getState();
	if (state.started) {
		return;
	}
	state.started = true;

	if (typeof window !== 'undefined') {
		document.addEventListener('visibilitychange', onVisibilityChange);
		window.addEventListener('pagehide', flush);
		installGlobalErrorHooks();
	}
}

const SqueezeLogger = {
	log,
	flush,
	init,
	isEnabled,
};

if (typeof window !== 'undefined') {
	window.SqueezeLogger = SqueezeLogger;
	init();
}

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (SqueezeLogger);


/***/ }),

/***/ "./assets/js/readable-message.js":
/*!***************************************!*\
  !*** ./assets/js/readable-message.js ***!
  \***************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__),
/* harmony export */   "toReadableMessage": () => (/* binding */ toReadableMessage)
/* harmony export */ });


const { __, sprintf } = wp.i18n;

const UNKNOWN_ERROR = () => __('An unknown error occurred. Check the browser console for details.', 'squeeze');

// jQuery rejects `await jQuery.ajax()` with a jqXHR object (no `.message`) on HTTP/network failures.
const isHttpFailure = (value) => typeof value.status === 'number'
  && ('readyState' in value || 'statusText' in value || 'responseText' in value);

const describeHttpFailure = (xhr) => {
  const { status } = xhr;
  const statusText = typeof xhr.statusText === 'string' ? xhr.statusText : '';

  if (status === 0) {
    if (statusText === 'timeout') return __('The request timed out. The server took too long to respond.', 'squeeze');
    if (statusText === 'abort') return __('The request was cancelled.', 'squeeze');
    return __('No response from the server (network error, blocked request, or dropped connection).', 'squeeze');
  }
  if (status === 403) {
    return __('Request refused (HTTP 403). Your session or security token may have expired, or a firewall blocked the request. Reload the page and try again.', 'squeeze');
  }
  if (status === 413) {
    return __('The request is too large for the server to accept (HTTP 413). Ask your host to raise post_max_size and, for nginx, client_max_body_size.', 'squeeze');
  }
  if (status === 429) {
    return __('Too many requests (HTTP 429). The server is rate limiting this site. Wait a moment, then try again.', 'squeeze');
  }
  if (status === 502 || status === 503 || status === 504 || status === 508) {
    return sprintf(
      /* translators: %d: HTTP status code */
      __('The server is temporarily unavailable or overloaded (HTTP %d). Wait a moment, then try again.', 'squeeze'),
      status
    );
  }
  return sprintf(
    /* translators: 1: HTTP status code, 2: HTTP status text */
    __('Request failed (HTTP %1$d %2$s).', 'squeeze'),
    status,
    statusText
  ).trim();
};

/**
 * Turn anything thrown, rejected or returned by an AJAX call into text safe to show in the UI,
 * so users never see "[object Object]". Use only where the message is displayed.
 *
 * @param {*} value     string, Error, jqXHR, `{ success, data }` envelope, array, object...
 * @param {string} fallback  returned when nothing readable can be extracted
 * @returns {string}
 */
const toReadableMessage = (value, fallback = UNKNOWN_ERROR()) => {
  if (value === undefined || value === null) return fallback;

  if (typeof value === 'string') {
    const text = value.trim();
    return text === '' || text === '[object Object]' ? fallback : value;
  }
  if (typeof value !== 'object') return String(value);

  if (typeof value.message === 'string' && value.message.trim() !== '') return value.message;

  if (isHttpFailure(value)) {
    const body = value.responseJSON;
    const fromBody = body && typeof body === 'object' ? toReadableMessage(body.data ?? body.message, '') : '';
    return fromBody || describeHttpFailure(value);
  }

  if (Array.isArray(value)) {
    const parts = value.map((item) => toReadableMessage(item, '')).filter(Boolean);
    return parts.length ? parts.join('; ') : fallback;
  }

  // WordPress `{ success, data }` envelope (data may be a string, or an object with `message`).
  if ('data' in value) {
    const inner = toReadableMessage(value.data, '');
    if (inner) return inner;
  }

  try {
    const json = JSON.stringify(value);
    return json && json !== '{}' ? json : fallback;
  } catch (e) {
    return fallback;
  }
};

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (toReadableMessage);


/***/ }),

/***/ "./assets/js/telemetry.js":
/*!********************************!*\
  !*** ./assets/js/telemetry.js ***!
  \********************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__),
/* harmony export */   "flush": () => (/* binding */ flush),
/* harmony export */   "init": () => (/* binding */ init),
/* harmony export */   "isAllowed": () => (/* binding */ isAllowed),
/* harmony export */   "setAllowed": () => (/* binding */ setAllowed),
/* harmony export */   "track": () => (/* binding */ track)
/* harmony export */ });
/**
 * Opt-in anonymous usage telemetry client.
 * Queues events and POSTs batches to the first-party Worker (never PostHog directly).
 *
 * State lives on window so script.bundle + admin.bundle share one queue when both load.
 */

const STORAGE_KEY = 'squeeze_telemetry_queue';
const FLUSH_MS = 60_000;
const MAX_QUEUE = 20;
const MAX_STRING_LEN = 128;
const STATE_KEY = '__squeezeTelemetryState';

/**
 * @returns {{
 *   allowedOverride: null|boolean,
 *   queue: Array<object>,
 *   flushTimer: ReturnType<typeof setInterval>|null,
 *   started: boolean,
 * }}
 */
function getState() {
	if (typeof window === 'undefined') {
		if (!getState._node) {
			getState._node = {
				allowedOverride: null,
				queue: [],
				flushTimer: null,
				started: false,
			};
		}
		return getState._node;
	}
	if (!window[STATE_KEY]) {
		window[STATE_KEY] = {
			allowedOverride: null,
			queue: [],
			flushTimer: null,
			started: false,
		};
	}
	return window[STATE_KEY];
}

function readConfig() {
	const t =
		typeof squeezeOptions !== 'undefined' && squeezeOptions && squeezeOptions.telemetry
			? squeezeOptions.telemetry
			: {};
	return {
		allowed: !!t.allowed,
		endpoint: typeof t.endpoint === 'string' ? t.endpoint : '',
		token: typeof t.token === 'string' ? t.token : '',
		sid: typeof t.sid === 'string' ? t.sid : '',
		version: typeof t.version === 'string' ? t.version : '',
		edition: t.edition === 'premium' ? 'premium' : 'free',
	};
}

function isAllowed() {
	const state = getState();
	if (state.allowedOverride !== null) {
		return state.allowedOverride;
	}
	return readConfig().allowed;
}

/**
 * Sync consent after Share / No thanks without requiring a reload.
 * @param {boolean} value
 */
function setAllowed(value) {
	const state = getState();
	state.allowedOverride = !!value;
	if (typeof squeezeOptions !== 'undefined' && squeezeOptions) {
		squeezeOptions.telemetry = squeezeOptions.telemetry || {};
		squeezeOptions.telemetry.allowed = !!value;
		squeezeOptions.telemetry.decided = true;
	}
	if (!value) {
		state.queue = [];
		persistQueue();
	}
}

/**
 * @param {unknown} props
 * @returns {Record<string, string|number|boolean>}
 */
function sanitizeProps(props) {
	/** @type {Record<string, string|number|boolean>} */
	const out = {};
	if (!props || typeof props !== 'object' || Array.isArray(props)) {
		return out;
	}
	for (const [key, value] of Object.entries(props)) {
		if (!/^[a-z][a-z0-9_]{0,31}$/.test(key)) {
			continue;
		}
		if (typeof value === 'boolean') {
			out[key] = value;
			continue;
		}
		if (typeof value === 'number' && Number.isFinite(value)) {
			out[key] = value;
			continue;
		}
		if (typeof value === 'string' && value.length <= MAX_STRING_LEN) {
			out[key] = value;
		}
	}
	return out;
}

function loadQueue() {
	try {
		const raw = sessionStorage.getItem(STORAGE_KEY);
		if (!raw) {
			return [];
		}
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch (e) {
		return [];
	}
}

function persistQueue() {
	const state = getState();
	try {
		if (state.queue.length === 0) {
			sessionStorage.removeItem(STORAGE_KEY);
			return;
		}
		sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state.queue));
	} catch (e) {
		// Quota / private mode — keep in-memory only.
	}
}

/**
 * @param {string} event
 * @param {Record<string, string|number|boolean>} [props]
 */
function track(event, props) {
	if (!isAllowed()) {
		return;
	}
	if (typeof event !== 'string' || !event) {
		return;
	}

	const cfg = readConfig();
	if (!cfg.endpoint || !cfg.sid || !cfg.token) {
		return;
	}

	const state = getState();
	state.queue.push({
		e: event,
		ts: Date.now(),
		v: cfg.version,
		ed: cfg.edition,
		sid: cfg.sid,
		p: sanitizeProps(props),
	});
	persistQueue();

	if (state.queue.length >= MAX_QUEUE) {
		flush();
	}
}

/**
 * Send queued events to the Worker.
 */
function flush() {
	const state = getState();
	if (!isAllowed() || state.queue.length === 0) {
		return;
	}

	const cfg = readConfig();
	if (!cfg.endpoint || !cfg.token) {
		return;
	}

	const batch = state.queue.splice(0, MAX_QUEUE);
	persistQueue();

	const body = JSON.stringify({ events: batch });
	const url = cfg.endpoint.replace(/\/$/, '');
	const headers = {
		'Content-Type': 'application/json',
		'X-Squeeze-Telemetry-Token': cfg.token,
	};

	try {
		if (typeof fetch === 'function') {
			fetch(url, {
				method: 'POST',
				headers,
				body,
				keepalive: true,
				credentials: 'omit',
				mode: 'cors',
			}).catch(() => {
				state.queue = batch.concat(state.queue).slice(0, 50);
				persistQueue();
			});
			return;
		}
	} catch (e) {
		state.queue = batch.concat(state.queue).slice(0, 50);
		persistQueue();
	}
}

function onVisibilityChange() {
	if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
		flush();
	}
}

/**
 * Start flush timers / restore session queue. Safe to call more than once.
 */
function init() {
	const state = getState();
	if (state.started) {
		return;
	}
	state.started = true;
	state.queue = loadQueue();

	if (typeof window !== 'undefined') {
		state.flushTimer = setInterval(flush, FLUSH_MS);
		document.addEventListener('visibilitychange', onVisibilityChange);
		window.addEventListener('pagehide', flush);
	}
}

const SqueezeTelemetry = {
	track,
	flush,
	setAllowed,
	init,
	isAllowed,
};

if (typeof window !== 'undefined') {
	window.SqueezeTelemetry = SqueezeTelemetry;
	init();
}

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (SqueezeTelemetry);


/***/ }),

/***/ "./assets/js/upload-parallel.js":
/*!**************************************!*\
  !*** ./assets/js/upload-parallel.js ***!
  \**************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "applyUploadCompressionResult": () => (/* binding */ applyUploadCompressionResult),
/* harmony export */   "bindUploadHooks": () => (/* binding */ bindUploadHooks),
/* harmony export */   "decrementAfterUploadPending": () => (/* binding */ decrementAfterUploadPending),
/* harmony export */   "deferAlreadyReadyUpload": () => (/* binding */ deferAlreadyReadyUpload),
/* harmony export */   "ensureUploadTiming": () => (/* binding */ ensureUploadTiming),
/* harmony export */   "incrementAfterUploadPending": () => (/* binding */ incrementAfterUploadPending),
/* harmony export */   "noteUploadEnded": () => (/* binding */ noteUploadEnded),
/* harmony export */   "noteUploadStarted": () => (/* binding */ noteUploadStarted),
/* harmony export */   "notifyPluploadUploadComplete": () => (/* binding */ notifyPluploadUploadComplete),
/* harmony export */   "onPluploadFileUploaded": () => (/* binding */ onPluploadFileUploaded),
/* harmony export */   "recordUploadCompressMs": () => (/* binding */ recordUploadCompressMs),
/* harmony export */   "resetFileToQueued": () => (/* binding */ resetFileToQueued),
/* harmony export */   "scheduleNextUpload": () => (/* binding */ scheduleNextUpload),
/* harmony export */   "shouldDeferNextUpload": () => (/* binding */ shouldDeferNextUpload),
/* harmony export */   "tryFinalizeUploadTiming": () => (/* binding */ tryFinalizeUploadTiming)
/* harmony export */ });
/* harmony import */ var _helpers_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./helpers.js */ "./assets/js/helpers.js");
/* harmony import */ var _bulk_timing_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./bulk-timing.js */ "./assets/js/bulk-timing.js");
/* harmony import */ var _telemetry_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./telemetry.js */ "./assets/js/telemetry.js");
/* harmony import */ var _logger_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./logger.js */ "./assets/js/logger.js");
/**
 * Media Library upload helpers (sequential compress → upload):
 * - Timing summary for the batch
 * - Never start the next HTTP upload while after-upload AJAX is still running
 * - Apply pre-upload compress result onto the Plupload file (incl. huge → skip thumbs)
 */







let pendingAfterUpload = 0;
let pluploadComplete = false;
let httpUploadInFlight = false;
let restartTimer = null;
let restartScheduled = false;

const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

function getUploadTiming() {
  return _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadTiming || null;
}

function ensureUploadTiming() {
  if (!_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadBatchActive || !_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadTiming) {
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadTiming = (0,_bulk_timing_js__WEBPACK_IMPORTED_MODULE_1__.createBulkTiming)('sequential', { poolSize: 1, path: 'upload' });
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadHadHeic = false;
  } else {
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadTiming.resume();
  }

  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadBatchActive = true;
  pluploadComplete = false;
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.resetUploadQueueHalt();
  if (restartTimer) {
    clearTimeout(restartTimer);
    restartTimer = null;
  }
  restartScheduled = false;
  return _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadTiming;
}

function noteUploadStarted(pluploadFile) {
  if (!pluploadFile || !_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadBatchActive) return;
  pluploadFile._squeezeUploadStarted = now();
  httpUploadInFlight = true;
}

/** @returns {number} upload duration ms (0 if unknown) */
function noteUploadEnded(pluploadFile) {
  const timing = getUploadTiming();
  let uploadMs = 0;
  if (pluploadFile?._squeezeUploadStarted) {
    uploadMs = Math.round(now() - pluploadFile._squeezeUploadStarted);
    if (timing) timing.markUpload(uploadMs);
    delete pluploadFile._squeezeUploadStarted;
  }
  if (pluploadFile) pluploadFile._squeezeUploadDone = true;
  httpUploadInFlight = false;
  return uploadMs;
}

function recordUploadCompressMs(ms, { skipped = false } = {}) {
  const timing = getUploadTiming();
  if (!timing || !Number.isFinite(ms) || ms < 0) return;
  timing.markCompress(Math.round(ms));
  if (skipped) timing.markImage({ skipped: true });
}

function incrementAfterUploadPending() {
  pendingAfterUpload += 1;
}

function decrementAfterUploadPending() {
  pendingAfterUpload = Math.max(0, pendingAfterUpload - 1);
  tryFinalizeUploadTiming();
  scheduleNextUpload(_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadUploader);
}

function notifyPluploadUploadComplete() {
  pluploadComplete = true;
  tryFinalizeUploadTiming();
}

function tryFinalizeUploadTiming() {
  const timing = getUploadTiming();
  if (!timing || !_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadBatchActive || !pluploadComplete) return;
  if (pendingAfterUpload > 0 || httpUploadInFlight) return;

  const summary = timing.summary();
  timing.logSummary();
  _telemetry_js__WEBPACK_IMPORTED_MODULE_2__["default"].track('upload_squeeze', {
    count: summary.images || 0,
    heic: !!_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadHadHeic,
  });
  _logger_js__WEBPACK_IMPORTED_MODULE_3__["default"].log('INFO', 'upload_squeeze', 'upload squeeze batch done', {
    count: summary.images || 0,
    heic: !!_helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadHadHeic,
  });
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadHadHeic = false;
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadBatchActive = false;
  pluploadComplete = false;
}

/**
 * Plupload sets status=UPLOADING before BeforeUpload. Returning false without
 * resetting leaves the file invisible to uploadNext (QUEUED only).
 */
function resetFileToQueued(pluploadFile) {
  if (!pluploadFile || typeof plupload === 'undefined') return;
  if (pluploadFile.status === plupload.DONE || pluploadFile.status === plupload.FAILED) return;
  pluploadFile.status = plupload.QUEUED;
}

async function applyUploadCompressionResult(
  up,
  pluploadFile,
  file,
  base64Obj,
  compressOptions,
  { restart = false } = {}
) {
  if (!base64Obj?.base64) {
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.markFileFailed(pluploadFile);
    recordUploadCompressMs(0, { skipped: true });
    if (restart && up) _helpers_js__WEBPACK_IMPORTED_MODULE_0__.restartUploader(up);
    return false;
  }

  pluploadFile.originalSize = file.size;

  if (compressOptions?.backup_original) {
    const originalFile = await _helpers_js__WEBPACK_IMPORTED_MODULE_0__.maybeBackupOriginal(file, compressOptions);
    pluploadFile.originalFile = originalFile;
  }

  const uploadTarget = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.resolveCompressedUploadTarget(file, compressOptions, base64Obj);
  const compressedFile = _helpers_js__WEBPACK_IMPORTED_MODULE_0__.base64ToFile(
    base64Obj.base64,
    uploadTarget.name,
    uploadTarget.type
  );
  const newSource = new mOxie.File(null, compressedFile);
  if (!newSource) {
    console.error('Failed to create new mOxie.File from base64 data');
    _helpers_js__WEBPACK_IMPORTED_MODULE_0__.markFileFailed(pluploadFile);
    recordUploadCompressMs(0, { skipped: true });
    if (restart && up) _helpers_js__WEBPACK_IMPORTED_MODULE_0__.restartUploader(up);
    return false;
  }

  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.markFileCompressed(pluploadFile, newSource, base64Obj, uploadTarget);
  if (restart && up) _helpers_js__WEBPACK_IMPORTED_MODULE_0__.restartUploader(up);
  return true;
}

/** True when the next HTTP upload must wait for after-upload AJAX. */
function shouldDeferNextUpload() {
  return pendingAfterUpload > 0;
}

function hasPendingUploads(up) {
  if (!up?.files?.length) return false;
  return up.files.some((f) => {
    if (f._squeezeUploadDone) return false;
    if (typeof plupload !== 'undefined' && (f.status === plupload.DONE || f.status === plupload.FAILED)) {
      return false;
    }
    return true;
  });
}

/**
 * After upload (+ after-upload AJAX), restart Plupload for the next queued file.
 */
function scheduleNextUpload(up) {
  if (_helpers_js__WEBPACK_IMPORTED_MODULE_0__.isUploadQueueHalted()) {
    return;
  }
  if (!up || !hasPendingUploads(up)) return;
  if (pendingAfterUpload > 0 || httpUploadInFlight) {
    return;
  }
  if (restartScheduled) return;
  restartScheduled = true;

  if (restartTimer) clearTimeout(restartTimer);
  restartTimer = setTimeout(() => {
    restartScheduled = false;
    restartTimer = null;
    if (_helpers_js__WEBPACK_IMPORTED_MODULE_0__.isUploadQueueHalted()) return;
    if (pendingAfterUpload > 0 || httpUploadInFlight) {
      scheduleNextUpload(up);
      return;
    }
    if (!hasPendingUploads(up)) return;
    try {
      for (const f of up.files || []) {
        if (typeof plupload !== 'undefined' && f.status === plupload.UPLOADING && !f._squeezeUploadDone) {
          resetFileToQueued(f);
        }
      }
      _helpers_js__WEBPACK_IMPORTED_MODULE_0__.restartUploader(up);
    } catch (e) {
      console.error('Squeeze upload: restart failed', e);
    }
  }, 0);
}

/**
 * Sync BeforeUpload helper when the next file is already compressed but
 * after-upload AJAX is still running: stop + re-queue. Returns false.
 */
function deferAlreadyReadyUpload(up, pluploadFile) {
  up?.stop?.();
  resetFileToQueued(pluploadFile);
  scheduleNextUpload(up);
  return false;
}

function onPluploadFileUploaded(up, file) {
  noteUploadEnded(file);
  const timing = getUploadTiming();
  if (timing && _helpers_js__WEBPACK_IMPORTED_MODULE_0__.isFileAlreadyProcessed(file)) {
    timing.markImage({
      skipped: !!(file._isFailed || file._isExcluded),
    });
  }
  if (pendingAfterUpload === 0) {
    scheduleNextUpload(up);
  }
  tryFinalizeUploadTiming();
}

/**
 * Bind timing + after-upload serialization hooks.
 */
function bindUploadHooks(uploader, compressOptions) {
  if (!uploader || uploader._squeezeUploadHooksBound) return;
  uploader._squeezeUploadHooksBound = true;

  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadUploader = uploader;
  _helpers_js__WEBPACK_IMPORTED_MODULE_0__.cachedMediaData.uploadCompressOptions = compressOptions;

  uploader.bind('FilesAdded', () => {
    ensureUploadTiming();
  });

  uploader.bind('UploadComplete', (up) => {
    httpUploadInFlight = false;

    const stuck = (up.files || []).find(
      (f) => typeof plupload !== 'undefined'
        && f.status === plupload.UPLOADING
        && !f._squeezeUploadDone
    );
    if (stuck) {
      resetFileToQueued(stuck);
      scheduleNextUpload(up);
      return;
    }

    notifyPluploadUploadComplete();
  });

  uploader.bind('FileUploaded', (up, file) => {
    onPluploadFileUploaded(up, file);
  });

  uploader.bind('Error', (up, err) => {
    httpUploadInFlight = false;
    if (err?.file) err.file._squeezeUploadDone = true;
    if (_helpers_js__WEBPACK_IMPORTED_MODULE_0__.isGatewayError(err)) {
      _helpers_js__WEBPACK_IMPORTED_MODULE_0__.haltUploadQueue(`plupload ${err?.status || 'gateway'} error`);
      return;
    }
    scheduleNextUpload(up);
  });
}


/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/******/ 	// expose the modules object (__webpack_modules__)
/******/ 	__webpack_require__.m = __webpack_modules__;
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/ensure chunk */
/******/ 	(() => {
/******/ 		__webpack_require__.f = {};
/******/ 		// This file contains only the entry chunk.
/******/ 		// The chunk loading function for additional chunks
/******/ 		__webpack_require__.e = (chunkId) => {
/******/ 			return Promise.all(Object.keys(__webpack_require__.f).reduce((promises, key) => {
/******/ 				__webpack_require__.f[key](chunkId, promises);
/******/ 				return promises;
/******/ 			}, []));
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/get javascript chunk filename */
/******/ 	(() => {
/******/ 		// This function allow to reference async chunks
/******/ 		__webpack_require__.u = (chunkId) => {
/******/ 			// return url for filenames based on template
/******/ 			return "" + chunkId + ".bundle.js";
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/global */
/******/ 	(() => {
/******/ 		__webpack_require__.g = (function() {
/******/ 			if (typeof globalThis === 'object') return globalThis;
/******/ 			try {
/******/ 				return this || new Function('return this')();
/******/ 			} catch (e) {
/******/ 				if (typeof window === 'object') return window;
/******/ 			}
/******/ 		})();
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/load script */
/******/ 	(() => {
/******/ 		var inProgress = {};
/******/ 		// data-webpack is not used as build has no uniqueName
/******/ 		// loadScript function to load a script via script tag
/******/ 		__webpack_require__.l = (url, done, key, chunkId) => {
/******/ 			if(inProgress[url]) { inProgress[url].push(done); return; }
/******/ 			var script, needAttach;
/******/ 			if(key !== undefined) {
/******/ 				var scripts = document.getElementsByTagName("script");
/******/ 				for(var i = 0; i < scripts.length; i++) {
/******/ 					var s = scripts[i];
/******/ 					if(s.getAttribute("src") == url) { script = s; break; }
/******/ 				}
/******/ 			}
/******/ 			if(!script) {
/******/ 				needAttach = true;
/******/ 				script = document.createElement('script');
/******/ 		
/******/ 				script.charset = 'utf-8';
/******/ 				script.timeout = 120;
/******/ 				if (__webpack_require__.nc) {
/******/ 					script.setAttribute("nonce", __webpack_require__.nc);
/******/ 				}
/******/ 		
/******/ 				script.src = url;
/******/ 			}
/******/ 			inProgress[url] = [done];
/******/ 			var onScriptComplete = (prev, event) => {
/******/ 				// avoid mem leaks in IE.
/******/ 				script.onerror = script.onload = null;
/******/ 				clearTimeout(timeout);
/******/ 				var doneFns = inProgress[url];
/******/ 				delete inProgress[url];
/******/ 				script.parentNode && script.parentNode.removeChild(script);
/******/ 				doneFns && doneFns.forEach((fn) => (fn(event)));
/******/ 				if(prev) return prev(event);
/******/ 			}
/******/ 			var timeout = setTimeout(onScriptComplete.bind(null, undefined, { type: 'timeout', target: script }), 120000);
/******/ 			script.onerror = onScriptComplete.bind(null, script.onerror);
/******/ 			script.onload = onScriptComplete.bind(null, script.onload);
/******/ 			needAttach && document.head.appendChild(script);
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/publicPath */
/******/ 	(() => {
/******/ 		var scriptUrl;
/******/ 		if (__webpack_require__.g.importScripts) scriptUrl = __webpack_require__.g.location + "";
/******/ 		var document = __webpack_require__.g.document;
/******/ 		if (!scriptUrl && document) {
/******/ 			if (document.currentScript)
/******/ 				scriptUrl = document.currentScript.src;
/******/ 			if (!scriptUrl) {
/******/ 				var scripts = document.getElementsByTagName("script");
/******/ 				if(scripts.length) scriptUrl = scripts[scripts.length - 1].src
/******/ 			}
/******/ 		}
/******/ 		// When supporting browsers where an automatic publicPath is not supported you must specify an output.publicPath manually via configuration
/******/ 		// or pass an empty string ("") and set the __webpack_public_path__ variable from your code to use your own logic.
/******/ 		if (!scriptUrl) throw new Error("Automatic publicPath is not supported in this browser");
/******/ 		scriptUrl = scriptUrl.replace(/#.*$/, "").replace(/\?.*$/, "").replace(/\/[^\/]+$/, "/");
/******/ 		__webpack_require__.p = scriptUrl;
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/jsonp chunk loading */
/******/ 	(() => {
/******/ 		__webpack_require__.b = document.baseURI || self.location.href;
/******/ 		
/******/ 		// object to store loaded and loading chunks
/******/ 		// undefined = chunk not loaded, null = chunk preloaded/prefetched
/******/ 		// [resolve, reject, Promise] = chunk loading, 0 = chunk loaded
/******/ 		var installedChunks = {
/******/ 			"admin": 0
/******/ 		};
/******/ 		
/******/ 		__webpack_require__.f.j = (chunkId, promises) => {
/******/ 				// JSONP chunk loading for javascript
/******/ 				var installedChunkData = __webpack_require__.o(installedChunks, chunkId) ? installedChunks[chunkId] : undefined;
/******/ 				if(installedChunkData !== 0) { // 0 means "already installed".
/******/ 		
/******/ 					// a Promise means "currently loading".
/******/ 					if(installedChunkData) {
/******/ 						promises.push(installedChunkData[2]);
/******/ 					} else {
/******/ 						if(true) { // all chunks have JS
/******/ 							// setup Promise in chunk cache
/******/ 							var promise = new Promise((resolve, reject) => (installedChunkData = installedChunks[chunkId] = [resolve, reject]));
/******/ 							promises.push(installedChunkData[2] = promise);
/******/ 		
/******/ 							// start chunk loading
/******/ 							var url = __webpack_require__.p + __webpack_require__.u(chunkId);
/******/ 							// create error before stack unwound to get useful stacktrace later
/******/ 							var error = new Error();
/******/ 							var loadingEnded = (event) => {
/******/ 								if(__webpack_require__.o(installedChunks, chunkId)) {
/******/ 									installedChunkData = installedChunks[chunkId];
/******/ 									if(installedChunkData !== 0) installedChunks[chunkId] = undefined;
/******/ 									if(installedChunkData) {
/******/ 										var errorType = event && (event.type === 'load' ? 'missing' : event.type);
/******/ 										var realSrc = event && event.target && event.target.src;
/******/ 										error.message = 'Loading chunk ' + chunkId + ' failed.\n(' + errorType + ': ' + realSrc + ')';
/******/ 										error.name = 'ChunkLoadError';
/******/ 										error.type = errorType;
/******/ 										error.request = realSrc;
/******/ 										installedChunkData[1](error);
/******/ 									}
/******/ 								}
/******/ 							};
/******/ 							__webpack_require__.l(url, loadingEnded, "chunk-" + chunkId, chunkId);
/******/ 						} else installedChunks[chunkId] = 0;
/******/ 					}
/******/ 				}
/******/ 		};
/******/ 		
/******/ 		// no prefetching
/******/ 		
/******/ 		// no preloaded
/******/ 		
/******/ 		// no HMR
/******/ 		
/******/ 		// no HMR manifest
/******/ 		
/******/ 		// no on chunks loaded
/******/ 		
/******/ 		// install a JSONP callback for chunk loading
/******/ 		var webpackJsonpCallback = (parentChunkLoadingFunction, data) => {
/******/ 			var [chunkIds, moreModules, runtime] = data;
/******/ 			// add "moreModules" to the modules object,
/******/ 			// then flag all "chunkIds" as loaded and fire callback
/******/ 			var moduleId, chunkId, i = 0;
/******/ 			if(chunkIds.some((id) => (installedChunks[id] !== 0))) {
/******/ 				for(moduleId in moreModules) {
/******/ 					if(__webpack_require__.o(moreModules, moduleId)) {
/******/ 						__webpack_require__.m[moduleId] = moreModules[moduleId];
/******/ 					}
/******/ 				}
/******/ 				if(runtime) var result = runtime(__webpack_require__);
/******/ 			}
/******/ 			if(parentChunkLoadingFunction) parentChunkLoadingFunction(data);
/******/ 			for(;i < chunkIds.length; i++) {
/******/ 				chunkId = chunkIds[i];
/******/ 				if(__webpack_require__.o(installedChunks, chunkId) && installedChunks[chunkId]) {
/******/ 					installedChunks[chunkId][0]();
/******/ 				}
/******/ 				installedChunks[chunkId] = 0;
/******/ 			}
/******/ 		
/******/ 		}
/******/ 		
/******/ 		var chunkLoadingGlobal = self["webpackChunk"] = self["webpackChunk"] || [];
/******/ 		chunkLoadingGlobal.forEach(webpackJsonpCallback.bind(null, 0));
/******/ 		chunkLoadingGlobal.push = webpackJsonpCallback.bind(null, chunkLoadingGlobal.push.bind(chunkLoadingGlobal));
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry need to be wrapped in an IIFE because it need to be isolated against other modules in the chunk.
(() => {
/*!****************************!*\
  !*** ./assets/js/admin.js ***!
  \****************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _handlers_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./handlers.js */ "./assets/js/handlers.js");
/* harmony import */ var _helpers_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./helpers.js */ "./assets/js/helpers.js");
/* harmony import */ var _telemetry_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./telemetry.js */ "./assets/js/telemetry.js");
/* harmony import */ var _logger_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./logger.js */ "./assets/js/logger.js");





/**
 * Scalar snapshot of Basic settings for settings_saved (PostHog props).
 * @param {HTMLFormElement|null} form
 * @param {{ restored_defaults?: boolean, preset?: string }} [extra]
 * @returns {Record<string, string|number|boolean>}
 */
function collectSettingsSnapshot(form, extra = {}) {
    /** @type {Record<string, string|number|boolean>} */
    const props = {};
    if (!form) {
        return { ...extra, ...props };
    }

    const webp = form.querySelector('input[name="squeeze_options[webp_delivery_mode]"]:checked');
    props.webp_mode = webp && webp.value ? String(webp.value) : 'direct';

    ['auto_compress', 'form_compress', 'backup_original'].forEach((key) => {
        const el = form.querySelector(`input[type="checkbox"][name="squeeze_options[${key}]"]`);
        props[key] = !!(el && el.checked);
    });

    // Keys match SqueezeInit::ALLOWED_IMAGE_FORMATS (jpg, not jpeg).
    const formats = [];
    form.querySelectorAll('input[name^="squeeze_options[compress_formats]"]').forEach((el) => {
        if (!el.checked) {
            return;
        }
        const match = String(el.name).match(/\[compress_formats\]\[([^\]]+)\]/);
        if (match && match[1]) {
            formats.push(match[1]);
        }
    });
    props.formats = formats.join(',');

    const maxW = form.querySelector('[name="squeeze_options[max_width]"]');
    const maxH = form.querySelector('[name="squeeze_options[max_height]"]');
    props.has_max_width = !!(maxW && String(maxW.value).trim() !== '');
    props.has_max_height = !!(maxH && String(maxH.value).trim() !== '');

    const cdn = form.querySelector('[name="squeeze_options[cdn_url]"]');
    if (cdn) {
        props.cdn_set = String(cdn.value || '').trim() !== '';
    }

    if (extra.restored_defaults) {
        props.restored_defaults = true;
    }
    if (extra.preset && typeof extra.preset === 'string') {
        props.preset = extra.preset;
    }

    return props;
}

(function() {
    "use strict";
    
    const { __ } = wp.i18n;
    const restoreButton = document.querySelector("input[name='squeeze_restore_button']")
    const postsFilterForm = document.querySelector("#posts-filter")
    let applyingPreset = false;
    /** @type {string} Last preset key applied this page view (included on settings_saved). */
    let lastAppliedPreset = '';
    /**
     * Handle restore defaults button click
     */
    restoreButton?.addEventListener("click", (event) => {
        const form = event.target.closest("form");
        const squeeze_setting_restore_defaults = form.querySelector("#squeeze_setting_restore_defaults")
        squeeze_setting_restore_defaults.value = "1"; // triggers 'update_option_squeeze_options' hook
        // submit() skips the submit event. Form DOM still has old values — flag only.
        _telemetry_js__WEBPACK_IMPORTED_MODULE_2__["default"].track('settings_saved', { restored_defaults: true });
        _telemetry_js__WEBPACK_IMPORTED_MODULE_2__["default"].flush();
        HTMLFormElement.prototype.submit.call(form) // default method submit() doesn't work when form has input with name="submit"
    })

    postsFilterForm?.addEventListener("submit", (event) => {
        const action = postsFilterForm.querySelector("select[name='action']").value;

        if (action === "squeeze_bulk_delete_backup") {
            event.preventDefault();
            if (confirm("Are you sure you want to delete backups of the selected images?")) {
                postsFilterForm.submit();
            }
        }
    });

    document.addEventListener('DOMContentLoaded', () => {
        /**
         * Get Tab Key
         */
        const getTabKey = (href) => href.replace('#', '');
    
        /**
         * Hide all tabs
         */
        const hideAllTabs = (tabs) => {
            tabs.forEach((tab) => {
                const href = getTabKey(tab.getAttribute('href'));
                const content = document.getElementById(href);
                if (content) {
                    content.style.display = 'none';
                }
            });
        };
    
        /**
         * Activate Tab
         */
        const activateTab = (tab, tabs) => {
            const href = getTabKey(tab.getAttribute('href'));
            const content = document.getElementById(href);
    
            tabs.forEach((t) => t.classList.remove('nav-tab-active'));
            tab.classList.add('nav-tab-active');
    
            if (content) {
                content.style.display = '';
            }
    
            window.history.pushState({ tab: href }, tab.textContent, `#${href}`);

            if (href === 'squeeze_upgrade') {
                _telemetry_js__WEBPACK_IMPORTED_MODULE_2__["default"].track('upgrade_tab_view');
            }
        };
    
        /**
         * Initialize Tabs
         */
        const initializeTabs = () => {
            const tabs = Array.from(document.querySelectorAll('a.nav-tab'));
            let activeTab = null;
            let firstTab = null;
    
            hideAllTabs(tabs);
    
            tabs.forEach((tab, index) => {
                const href = getTabKey(tab.getAttribute('href'));
                if (!firstTab) firstTab = tab;
                if (tab.classList.contains('nav-tab-active')) activeTab = tab;
    
                tab.addEventListener('click', (e) => {
                    e.preventDefault();
                    hideAllTabs(tabs);
                    activateTab(tab, tabs);
                });
    
                if (window.location.hash === `#${href}`) {
                    activeTab = tab;
                }
            });
    
            if (!activeTab) {
                activeTab = firstTab;
            }
    
            if (activeTab) {
                activateTab(activeTab, tabs);
            }
        };
    
        /**
         * Handle Back/Forward Navigation
         */
        const handlePopState = () => {
            const hash = window.location.hash;
            const tab = document.querySelector(`a.nav-tab[href="${hash}"]`);
            if (tab) {
                const tabs = Array.from(document.querySelectorAll('a.nav-tab'));
                hideAllTabs(tabs);
                activateTab(tab, tabs);
            }
        };
    
        initializeTabs();
        window.addEventListener('popstate', handlePopState);

        // hide hidden options if no :has support
        if (!CSS.supports('selector(:has(*))')) {
            const hiddenOptions = document.querySelectorAll('.form-table .squeeze-hidden');
            hiddenOptions.forEach((option) => {
                const tr = option.closest('tr');
                tr.style.display = 'none';
            });
        }

        const settingsForm = document.querySelector('.squeeze-settings-form');
        const wpThumbDefaults = ['thumbnail', 'medium', 'medium_large', 'large', 'full'];

        function getSqueezeWebpMode() {
            if (!settingsForm) {
                return 'direct';
            }
            const selected = settingsForm.querySelector('input[name="squeeze_options[webp_delivery_mode]"]:checked');
            return selected ? selected.value : 'direct';
        }

        function syncSqueezeWebpDependentUi() {
            if (!settingsForm) {
                return;
            }
            const mode = getSqueezeWebpMode();
            const cdnInput = settingsForm.querySelector('#squeeze_setting_cdn_url');
            const cdnTr = cdnInput ? cdnInput.closest('tr') : null;
            if (cdnTr) {
                cdnTr.style.display = '';
                cdnInput?.classList.remove('squeeze-hidden');
            }
            const webpFormatCheckbox = settingsForm.querySelector('input[name="squeeze_options[compress_formats][webp]"]');
            if (webpFormatCheckbox) {
                const wrap = webpFormatCheckbox.closest('.squeeze-suboption');
                const hint = wrap ? wrap.querySelector('.squeeze-hint') : null;
                if (mode === 'direct') {
                    webpFormatCheckbox.checked = true;
                    if (wrap) {
                        wrap.classList.add('squeeze-disabled');
                    }
                    if (hint) {
                        hint.style.display = 'block';
                    }
                } else if (wrap) {
                    wrap.classList.remove('squeeze-disabled');
                    if (hint) {
                        hint.style.display = 'none';
                    }
                }
            }
            settingsForm.querySelectorAll('.squeeze-webp-mode-card').forEach((card) => {
                const inp = card.querySelector('input.squeeze-webp-mode-input');
                card.classList.toggle('is-selected', !!(inp && inp.checked));
            });

            // Keep advanced section open when an advanced mode is selected.
            const advancedDetails = settingsForm.querySelector('.squeeze-webp-advanced');
            if (advancedDetails && (mode === 'sidecar' || mode === 'sidecar_replace')) {
                advancedDetails.open = true;
            }

            // Toggle WP Offload Media incompatibility notices per selected mode.
            const htaccessWarning = settingsForm.querySelector('.squeeze-offload-htaccess-warning');
            if (htaccessWarning) {
                const htaccessRadio = settingsForm.querySelector('input[name="squeeze_options[webp_delivery_mode]"][value="sidecar"]');
                htaccessWarning.classList.toggle('squeeze-notice--hidden', !(htaccessRadio && htaccessRadio.checked));
            }
            const sidecarWarning = settingsForm.querySelector('.squeeze-offload-sidecar-warning');
            if (sidecarWarning) {
                const sidecarReplaceRadio = settingsForm.querySelector('input[name="squeeze_options[webp_delivery_mode]"][value="sidecar_replace"]');
                sidecarWarning.classList.toggle('squeeze-notice--hidden', !(sidecarReplaceRadio && sidecarReplaceRadio.checked));
            }
        }

        settingsForm?.querySelectorAll('input[name="squeeze_options[webp_delivery_mode]"]').forEach((radio) => {
            radio.addEventListener('change', (event) => {
                syncSqueezeWebpDependentUi();
                if (!event.target.checked) {
                    return;
                }
                const initial = settingsForm.dataset.squeezeInitialWebpMode || getSqueezeWebpMode();
                if (event.target.value === initial) {
                    return;
                }
                window.alert(
                    __(
                        'Switching WebP delivery mode does not migrate existing files. Re-squeeze images after saving. Leftover JPEG/PNG + WebP pairs or orphaned files under squeeze-webp may remain until cleaned up.',
                        'squeeze'
                    )
                );
            });
        });

        // Snapshot of saved options (not per-toggle). Flush before options.php navigation.
        settingsForm?.addEventListener('submit', () => {
            const extra = {};
            if (lastAppliedPreset) {
                extra.preset = lastAppliedPreset;
            }
            _telemetry_js__WEBPACK_IMPORTED_MODULE_2__["default"].track('settings_saved', collectSettingsSnapshot(settingsForm, extra));
            _telemetry_js__WEBPACK_IMPORTED_MODULE_2__["default"].flush();
        });

        /**
         * Settings presets — fill existing fields; user still clicks Save Changes.
         */
        const PRESETS = {
            webp_storage: {
                webp_delivery_mode: 'direct',
                auto_compress: true,
                jpeg_quality: 75,
                webp_quality: 75,
                max_width: 2560,
                max_height: '',
            },
            blog: {
                webp_delivery_mode: 'direct',
                auto_compress: true,
                jpeg_quality: 72,
                webp_quality: 72,
                max_width: 1200,
                max_height: '',
            },
            max_quality: {
                webp_delivery_mode: 'direct',
                auto_compress: true,
                jpeg_quality: 90,
                webp_quality: 90,
                avif_quality: 65,
                max_width: '',
                max_height: '',
            },
        };

        function setSqueezeOptionField(name, value) {
            if (!settingsForm) return;
            const checkbox = settingsForm.querySelector(`input[type="checkbox"][name="squeeze_options[${name}]"]`);
            if (checkbox) {
                checkbox.checked = !!value;
                checkbox.dispatchEvent(new Event('change', { bubbles: true }));
                return;
            }
            const radio = settingsForm.querySelector(`input[type="radio"][name="squeeze_options[${name}]"][value="${value}"]`);
            if (radio) {
                radio.checked = true;
                radio.dispatchEvent(new Event('change', { bubbles: true }));
                return;
            }
            const input = settingsForm.querySelector(`[name="squeeze_options[${name}]"]`);
            if (input) {
                input.value = value === undefined || value === null ? '' : String(value);
                input.dispatchEvent(new Event('input', { bubbles: true }));
                input.dispatchEvent(new Event('change', { bubbles: true }));
            }
            // Range sliders often have a paired number display.
            const range = settingsForm.querySelector(`#squeeze_setting_${name}`);
            if (range && range !== input && range.type === 'range') {
                range.value = value === undefined || value === null ? '' : String(value);
                range.dispatchEvent(new Event('input', { bubbles: true }));
            }
        }

        settingsForm?.querySelectorAll('[data-squeeze-preset]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const key = btn.getAttribute('data-squeeze-preset');
                const preset = PRESETS[key];
                if (!preset) return;
                applyingPreset = true;
                try {
                    Object.keys(preset).forEach((name) => {
                        setSqueezeOptionField(name, preset[name]);
                    });
                    syncSqueezeWebpDependentUi();
                    lastAppliedPreset = key;
                } finally {
                    applyingPreset = false;
                }
            });
        });

        document.querySelector('.squeeze-upgrade-cta__button')?.addEventListener('click', () => {
            _telemetry_js__WEBPACK_IMPORTED_MODULE_2__["default"].track('upgrade_cta_click');
        });

        document.querySelector('#squeeze-bulk-section-page.squeeze-bulk-section--locked a.button')?.addEventListener('click', () => {
            _telemetry_js__WEBPACK_IMPORTED_MODULE_2__["default"].track('bulk_page_locked_click');
        });

        document.querySelectorAll('.squeeze-env-hint__dismiss').forEach((btn) => {
            btn.addEventListener('click', () => {
                const wrap = btn.closest('[data-squeeze-env-hint]');
                const hint = wrap?.getAttribute('data-squeeze-env-hint');
                if (wrap) wrap.remove();
                if (!hint || typeof squeezeOptions === 'undefined') return;
                const body = new FormData();
                body.append('action', 'squeeze_dismiss_env_hint');
                body.append('_ajax_nonce', squeezeOptions.nonce);
                body.append('hint', hint);
                fetch(squeezeOptions.ajaxUrl, { method: 'POST', credentials: 'same-origin', body });
            });
        });
        if (settingsForm) {
            settingsForm.dataset.squeezeInitialWebpMode = getSqueezeWebpMode();
        }
        syncSqueezeWebpDependentUi();

        const billingSwitcher = document.querySelector('.squeeze-billing-switcher');
        if (billingSwitcher) {
            const priceEl = document.querySelector('.squeeze-upgrade-price');
            const ctaEl = document.querySelector('.squeeze-upgrade-cta__button');
            let prices = {};
            let urls = {};
            try {
                prices = JSON.parse(priceEl?.dataset.prices || '{}');
            } catch (e) {
                prices = {};
            }
            try {
                urls = JSON.parse(ctaEl?.dataset.urls || '{}');
            } catch (e) {
                urls = {};
            }

            const setCycle = (cycle) => {
                billingSwitcher.querySelectorAll('.squeeze-billing-switcher__btn').forEach((btn) => {
                    const active = btn.dataset.cycle === cycle;
                    btn.classList.toggle('is-active', active);
                    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
                });
                if (priceEl && prices[cycle]) {
                    priceEl.textContent = prices[cycle];
                }
                if (ctaEl && urls[cycle]) {
                    ctaEl.href = urls[cycle];
                }
            };

            billingSwitcher.addEventListener('click', (event) => {
                const btn = event.target.closest('.squeeze-billing-switcher__btn');
                if (!btn || !billingSwitcher.contains(btn)) {
                    return;
                }
                setCycle(btn.dataset.cycle);
                _telemetry_js__WEBPACK_IMPORTED_MODULE_2__["default"].track('upgrade_billing_toggle', { cycle: btn.dataset.cycle });
            });
        }

        const thumbGrid = settingsForm?.querySelector('.squeeze-thumb-grid');
        document.getElementById('squeeze-thumbs-select-all')?.addEventListener('click', () => {
            thumbGrid?.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
                cb.checked = true;
            });
        });
        document.getElementById('squeeze-thumbs-clear-all')?.addEventListener('click', () => {
            thumbGrid?.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
                cb.checked = false;
            });
        });
        document.getElementById('squeeze-thumbs-wp-defaults')?.addEventListener('click', () => {
            if (!thumbGrid) {
                return;
            }
            thumbGrid.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
                const id = cb.getAttribute('id') || '';
                const key = id.replace(/^squeeze_setting_compress_thumbs_/, '');
                cb.checked = wpThumbDefaults.includes(key);
            });
        });

        const webpLosslessCheckbox = document.querySelector('input[name="squeeze_options[webp_lossless]"]');
        webpLosslessCheckbox?.addEventListener('change', (event) => {
            const webpQualitySlider = document.querySelector('input[name="squeeze_options[webp_quality]"]');
            if (event.target.checked) {
                webpQualitySlider.classList.add('squeeze-hidden');
                webpQualitySlider.closest('tr').style.display = 'none';
            } else {
                webpQualitySlider.classList.remove('squeeze-hidden');
                webpQualitySlider.closest('tr').style.display = '';
            }
        });

    });

    /**
	 * Create a new MediaLibrarySqueezeFilter
     * 
     * @see https://gist.github.com/danielbachhuber/0e4ff7ad82ffc15ceacf
	 */
	const MediaLibrarySqueezeFilter = wp.media.view.AttachmentFilters.extend({
		id: 'media-attachment-squeeze-filter',

		createFilters() {
			this.filters = {
				all: {
					text: __('Squeeze: All images', 'squeeze'),
					props: { 
                        squeeze_filter: 'all'
                    },
					priority: 10,
				},

				nonsqueezed: {
					text: __('Non Squeezed Images', 'squeeze'),
					props: { 
                        squeeze_filter: 'non-squeezed'
                    },
					priority: 20,
				},
			};
		},
	});

    const MediaLibraryBulkSqueezeButton = wp.media.view.Button.extend({
        id: 'media-attachment-squeeze-button',
        className: 'media-button squeeze-bulk-button',
        text: __('Bulk Squeeze', 'squeeze'),
        initialize: function() {
            wp.media.view.Button.prototype.initialize.apply( this, arguments );
            this.controller.on( 'selection:toggle', this.toggleDisabled, this );
            this.controller.on( 'select:activate select:deactivate', this.toggleDisabled, this );
        },
        toggleDisabled: function() {
            this.model.set( 'disabled', ! this.controller.isModeActive( 'select' ) || ! this.controller.state().get( 'selection' ).length );
            //console.log(this.model.get('disabled'));
        },
        render() {
            wp.media.view.Button.prototype.render.apply( this, arguments );
            this.$el.html(this.text);
            this.toggleDisabled();
            return this;
        },
        events: {
            click: 'onClick',
            keydown: 'onKeydown',
        },
        handleThumbCheckbox(thumbCheckbox) {
            const thumbnail = thumbCheckbox.querySelector('.thumbnail');
            const centered = thumbnail.querySelector('.centered');
            const progressBar = document.createElement('div');
            const progressBarInner = document.createElement('div');
            progressBar.className = 'media-progress-bar';
            progressBar.appendChild(progressBarInner);
            thumbnail.appendChild(progressBar);
            progressBarInner.style.width = '50%';

            centered.style.display = 'none';
            thumbCheckbox.classList.add('uploading');
        },
        async onClick(event) {
            event.preventDefault();
            const btn = event.target;
            const deleteBtn = document.querySelector('.media-frame.mode-grid .delete-selected-button');
            const selected = this.controller.state().get('selection').toJSON();
            if (selected.length === 0) {
                alert(__('Please select at least one image.', 'squeeze'));
                return;
            }
            const uncompressedIDs = selected.map((attachment) => attachment.id);
        
            if (uncompressedIDs.length === 0) return;
        
            window.onbeforeunload = _handlers_js__WEBPACK_IMPORTED_MODULE_0__.handleOnLeave;
        
            uncompressedIDs.forEach((id) => {
                const thumbCheckbox = document.querySelector(`.media-frame.mode-grid .attachment[data-id="${id}"]`);
                this.handleThumbCheckbox(thumbCheckbox);
            });
        
            btn.disabled = true;
            deleteBtn.disabled = true;
            btn.textContent = __('Squeezing...', 'squeeze');

            _helpers_js__WEBPACK_IMPORTED_MODULE_1__.resetRunSavings();
            _telemetry_js__WEBPACK_IMPORTED_MODULE_2__["default"].track('bulk_started', { source: 'grid', mode: 'uncompressed' });
            _logger_js__WEBPACK_IMPORTED_MODULE_3__["default"].log('INFO', 'bulk_started', 'bulk started', { source: 'grid', mode: 'uncompressed' });
        
            try {
                const finalResponse = await (0,_handlers_js__WEBPACK_IMPORTED_MODULE_0__.handleRecursiveUpload)('uncompressed', uncompressedIDs, 1);
        
                if (finalResponse?.mediaIDs) {
                    if (finalResponse.mediaIDs.length === 0) {
                        _telemetry_js__WEBPACK_IMPORTED_MODULE_2__["default"].track('bulk_completed', { source: 'grid', mode: 'uncompressed' });
                        _logger_js__WEBPACK_IMPORTED_MODULE_3__["default"].log('INFO', 'bulk_completed', 'bulk completed', { source: 'grid', mode: 'uncompressed' });
                        _helpers_js__WEBPACK_IMPORTED_MODULE_1__.showPopupMessage( {
                            title: __('Squeezing complete', 'squeeze'),
                            message: _helpers_js__WEBPACK_IMPORTED_MODULE_1__.formatBulkCompletionMessage(),
                            type: 'success'
                        });
                    }
                }
            } catch (error) {
                console.error(error);
                _logger_js__WEBPACK_IMPORTED_MODULE_3__["default"].log('ERROR', 'bulk', error, { source: 'grid', mode: 'uncompressed' });
                alert(__('An error has occured. Check the console for details.', 'squeeze'));
            } finally {
                window.onbeforeunload = null;
                btn.disabled = false;
                deleteBtn.disabled = false;
                btn.textContent = __('Bulk Squeeze', 'squeeze');
                this.controller.state().get( 'selection' ).reset();
            }
        },
        onKeydown(event) {
            if (event.key === 'Enter' || event.key === ' ') {
                this.onClick(event);
            }
        },
    });

	/**
	 * Extend and override wp.media.view.AttachmentsBrowser to include our new filter.
	 */
	const AttachmentsBrowser = wp.media.view.AttachmentsBrowser;
	wp.media.view.AttachmentsBrowser = wp.media.view.AttachmentsBrowser.extend({
		createToolbar() {
			// Make sure to load the original toolbar
			AttachmentsBrowser.prototype.createToolbar.call(this);
			this.toolbar.set(
				'MediaLibrarySqueezeFilter',
				new MediaLibrarySqueezeFilter({
					controller: this.controller,
					model: this.collection.props,
					priority: -75,
				}).render()
			);
            this.toolbar.set(
                'MediaLibraryBulkSqueezeButton',
                new MediaLibraryBulkSqueezeButton({
                    controller: this.controller,
                    model: this.collection.props,
                    priority: -75,
                }).render()
            );
		},
	});

})()
})();

/******/ })()
;