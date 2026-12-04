<?php
namespace SqueezeFree;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Local activity log written under uploads/squeeze-logs/.
 *
 * JS batches events to squeeze_log_events; PHP owns the file, rotation, and a few
 * server-authoritative entries via Logger::log().
 */
class Logger {

	const TOKEN_OPTION           = 'squeeze_log_token';
	const DIR_NAME               = 'squeeze-logs';
	const MAX_EVENTS_PER_REQUEST = 200;
	const MAX_BYTES_PER_REQUEST  = 65536; // 64 KB.

	/**
	 * Levels accepted from AJAX (and preferred for server-side calls).
	 *
	 * @var string[]
	 */
	const ALLOWED_LEVELS = array( 'INFO', 'WARN', 'ERROR' );

	/**
	 * Event names accepted from the AJAX ingest endpoint.
	 *
	 * @var string[]
	 */
	const ALLOWED_EVENTS = array(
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
	);

	public function __construct() {
		add_action( 'wp_ajax_squeeze_log_events', array( $this, 'ajax_log_events' ) );
		add_action( 'wp_ajax_squeeze_download_log', array( $this, 'ajax_download_log' ) );
		add_action( 'wp_ajax_squeeze_clear_log', array( $this, 'ajax_clear_log' ) );
	}

	/**
	 * Whether activity logging is enabled in settings (default on).
	 *
	 * @return bool
	 */
	public static function is_enabled() {
		$val = self::get_setting( 'logging_enabled', true );
		if ( is_bool( $val ) ) {
			return $val;
		}
		return (bool) absint( $val );
	}

	/**
	 * Append one event line. No-op when logging is disabled.
	 *
	 * @param string               $level   INFO|WARN|ERROR (other values coerced to INFO).
	 * @param string               $event   Short event slug.
	 * @param string               $message Human-readable message (newlines stripped).
	 * @param array<string, mixed> $context Optional structured context (JSON on the line).
	 */
	public static function log( $level, $event, $message, array $context = array() ) {
		if ( ! self::is_enabled() ) {
			return;
		}

		$level = strtoupper( (string) $level );
		if ( ! in_array( $level, self::ALLOWED_LEVELS, true ) ) {
			$level = 'INFO';
		}

		$event = sanitize_key( (string) $event );
		if ( '' === $event ) {
			$event = 'error';
		}

		$message = self::sanitize_one_line( (string) $message );
		$line    = self::format_line( $level, $event, $message, $context );

		self::append_line( $line );
	}

	/**
	 * Absolute path to the active log file (creates token/dir as needed).
	 *
	 * @return string Empty when uploads dir is unavailable.
	 */
	public static function get_log_path() {
		$dir = self::get_dir();
		if ( '' === $dir ) {
			return '';
		}
		return trailingslashit( $dir ) . 'squeeze-' . self::get_token() . '.log';
	}

	/**
	 * Absolute path to the rotated segment (.log.1).
	 *
	 * @return string
	 */
	public static function get_rotated_path() {
		$path = self::get_log_path();
		return '' === $path ? '' : $path . '.1';
	}

	/**
	 * @return string Absolute path to squeeze-logs/, or empty string.
	 */
	public static function get_dir() {
		$uploads = wp_upload_dir();
		if ( ! empty( $uploads['error'] ) || empty( $uploads['basedir'] ) ) {
			return '';
		}
		return trailingslashit( $uploads['basedir'] ) . self::DIR_NAME;
	}

	/**
	 * Combined size of active + rotated segments in bytes.
	 *
	 * @return int
	 */
	public static function get_total_size_bytes() {
		$total = 0;
		$path  = self::get_log_path();
		if ( $path && file_exists( $path ) ) {
			$size = filesize( $path );
			$total += false === $size ? 0 : (int) $size;
		}
		$rotated = self::get_rotated_path();
		if ( $rotated && file_exists( $rotated ) ) {
			$size = filesize( $rotated );
			$total += false === $size ? 0 : (int) $size;
		}
		return $total;
	}

	/**
	 * Configured size cap in bytes (total across both segments).
	 *
	 * @return int
	 */
	public static function get_max_size_bytes() {
		return self::get_max_size_mb() * 1024 * 1024;
	}

	/**
	 * Configured size cap in MB (clamped 1–500, default 50).
	 *
	 * @return int
	 */
	public static function get_max_size_mb() {
		$mb = absint( self::get_setting( 'log_max_size_mb', 50 ) );
		if ( $mb < 1 || $mb > 500 ) {
			$mb = 50;
		}
		return $mb;
	}

	/**
	 * Whether any log segment exists on disk.
	 *
	 * @return bool
	 */
	public static function log_exists() {
		$path = self::get_log_path();
		if ( $path && file_exists( $path ) ) {
			return true;
		}
		$rotated = self::get_rotated_path();
		return (bool) ( $rotated && file_exists( $rotated ) );
	}

	/**
	 * Delete active and rotated log files (keeps directory + protections).
	 *
	 * @return bool True when both segments are gone.
	 */
	public static function clear_logs() {
		$ok = true;
		foreach ( array( self::get_log_path(), self::get_rotated_path() ) as $path ) {
			if ( $path && file_exists( $path ) ) {
				// phpcs:ignore WordPress.WP.AlternativeFunctions.unlink_unlink -- direct filesystem for log files.
				if ( ! unlink( $path ) ) {
					$ok = false;
				}
			}
		}
		return $ok;
	}

	/**
	 * Remove log directory contents, directory, and token option (uninstall).
	 */
	public static function uninstall_delete() {
		// Clear the token first so a filesystem failure cannot leave it behind.
		\delete_option( self::TOKEN_OPTION );

		$dir = self::get_dir();
		if ( '' === $dir || ! is_dir( $dir ) ) {
			return;
		}

		$entries = scandir( $dir );
		if ( is_array( $entries ) ) {
			foreach ( $entries as $name ) {
				if ( '.' === $name || '..' === $name ) {
					continue;
				}
				$file = trailingslashit( $dir ) . $name;
				if ( is_file( $file ) ) {
					// phpcs:ignore WordPress.WP.AlternativeFunctions.unlink_unlink
					unlink( $file );
				}
			}
		}

		// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_rmdir, WordPress.PHP.NoSilencedErrors.Discouraged -- best-effort uninstall cleanup.
		@rmdir( $dir );
	}

	/**
	 * Random filename token (lazy, non-autoloaded option).
	 *
	 * @return string
	 */
	public static function get_token() {
		$token = \get_option( self::TOKEN_OPTION, '' );
		if ( ! is_string( $token ) || '' === $token ) {
			$token = wp_generate_password( 32, false, false );
			\update_option( self::TOKEN_OPTION, $token, false );
		}
		return $token;
	}

	/**
	 * AJAX: ingest a JSON array of {level, event, msg, ctx}.
	 */
	public function ajax_log_events() {
		check_ajax_referer( 'squeeze-nonce', '_ajax_nonce' );

		if ( ! current_user_can( 'upload_files' ) ) {
			wp_send_json_error( null, 403 );
		}

		if ( ! self::is_enabled() ) {
			wp_send_json_success( array( 'written' => 0 ) );
		}

		$raw = isset( $_POST['events'] ) ? wp_unslash( $_POST['events'] ) : '';
		if ( ! is_string( $raw ) || '' === $raw ) {
			wp_send_json_error( array( 'message' => 'missing_events' ), 400 );
		}

		if ( strlen( $raw ) > self::MAX_BYTES_PER_REQUEST ) {
			wp_send_json_error( array( 'message' => 'payload_too_large' ), 413 );
		}

		$events = json_decode( $raw, true );
		if ( ! is_array( $events ) ) {
			wp_send_json_error( array( 'message' => 'invalid_json' ), 400 );
		}

		if ( count( $events ) > self::MAX_EVENTS_PER_REQUEST ) {
			$events = array_slice( $events, 0, self::MAX_EVENTS_PER_REQUEST );
		}

		$written = 0;
		foreach ( $events as $entry ) {
			if ( ! is_array( $entry ) ) {
				continue;
			}

			$level = isset( $entry['level'] ) ? strtoupper( (string) $entry['level'] ) : 'INFO';
			if ( ! in_array( $level, self::ALLOWED_LEVELS, true ) ) {
				continue;
			}

			$event = isset( $entry['event'] ) ? sanitize_key( (string) $entry['event'] ) : '';
			if ( ! in_array( $event, self::ALLOWED_EVENTS, true ) ) {
				continue;
			}

			$msg = isset( $entry['msg'] ) ? (string) $entry['msg'] : '';
			$ctx = array();
			if ( isset( $entry['ctx'] ) && is_array( $entry['ctx'] ) ) {
				$ctx = $entry['ctx'];
			}

			self::log( $level, $event, $msg, $ctx );
			++$written;
		}

		wp_send_json_success( array( 'written' => $written ) );
	}

	/**
	 * AJAX: stream concatenated rotated + active log as a download.
	 */
	public function ajax_download_log() {
		check_ajax_referer( 'squeeze-nonce', '_ajax_nonce' );

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( null, 403 );
		}

		if ( ! self::log_exists() ) {
			wp_send_json_error( array( 'message' => 'no_log' ), 404 );
		}

		$filename = 'squeeze-activity-' . gmdate( 'Y-m-d' ) . '.log';
		nocache_headers();
		header( 'Content-Type: text/plain; charset=utf-8' );
		header( 'Content-Disposition: attachment; filename="' . $filename . '"' );

		$rotated = self::get_rotated_path();
		if ( $rotated && file_exists( $rotated ) ) {
			// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_readfile
			readfile( $rotated );
		}

		$path = self::get_log_path();
		if ( $path && file_exists( $path ) ) {
			// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_readfile
			readfile( $path );
		}

		exit;
	}

	/**
	 * AJAX: delete log segments.
	 */
	public function ajax_clear_log() {
		check_ajax_referer( 'squeeze-nonce', '_ajax_nonce' );

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( null, 403 );
		}

		$ok = self::clear_logs();
		if ( ! $ok ) {
			wp_send_json_error( array( 'message' => 'clear_failed' ), 500 );
		}

		wp_send_json_success(
			array(
				'size'     => 0,
				'max_mb'   => self::get_max_size_mb(),
				'exists'   => false,
				'path'     => self::get_log_path(),
			)
		);
	}

	/**
	 * @param string               $level   Uppercase level.
	 * @param string               $event   Event slug.
	 * @param string               $message Already sanitized one-line message.
	 * @param array<string, mixed> $context Context array.
	 * @return string
	 */
	private static function format_line( $level, $event, $message, array $context ) {
		$user_id = get_current_user_id();
		$ts      = gmdate( 'Y-m-d H:i:s' );
		$line    = sprintf(
			'%s | %s | %s | user=%d | %s',
			$ts,
			$level,
			$event,
			(int) $user_id,
			$message
		);

		if ( ! empty( $context ) ) {
			$json = wp_json_encode( self::sanitize_context( $context ) );
			if ( is_string( $json ) && '[]' !== $json && '{}' !== $json ) {
				$line .= ' ' . self::sanitize_one_line( $json );
			}
		}

		return $line . "\n";
	}

	/**
	 * @param array<string, mixed> $context Raw context.
	 * @return array<string, mixed>
	 */
	private static function sanitize_context( array $context ) {
		$clean = array();
		foreach ( $context as $key => $value ) {
			$key = sanitize_key( (string) $key );
			if ( '' === $key ) {
				continue;
			}
			if ( is_scalar( $value ) || null === $value ) {
				if ( is_string( $value ) ) {
					// Cap string values; never store image payloads.
					if ( strlen( $value ) > 2048 ) {
						$value = substr( $value, 0, 2048 ) . '…';
					}
					$value = self::sanitize_one_line( $value );
				}
				$clean[ $key ] = $value;
			} elseif ( is_array( $value ) ) {
				// One level of nested scalars only.
				$nested = array();
				foreach ( $value as $nk => $nv ) {
					if ( is_scalar( $nv ) || null === $nv ) {
						$nested[ sanitize_key( (string) $nk ) ] = is_string( $nv )
							? self::sanitize_one_line( $nv )
							: $nv;
					}
				}
				$clean[ $key ] = $nested;
			}
		}
		return $clean;
	}

	/**
	 * @param string $text Raw text.
	 * @return string
	 */
	private static function sanitize_one_line( $text ) {
		$text = str_replace( array( "\r", "\n", "\t" ), ' ', (string) $text );
		$text = preg_replace( '/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $text );
		return is_string( $text ) ? trim( $text ) : '';
	}

	/**
	 * Ensure directory exists, rotate if needed, append.
	 *
	 * @param string $line Full line including trailing newline.
	 */
	private static function append_line( $line ) {
		if ( ! self::ensure_dir() ) {
			return;
		}

		$path = self::get_log_path();
		if ( '' === $path ) {
			return;
		}

		self::maybe_rotate( $path );

		$is_new = ! file_exists( $path ) || 0 === (int) filesize( $path );
		if ( $is_new ) {
			self::write_header( $path );
		}

		// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents -- intentional locked append for activity log.
		file_put_contents( $path, $line, FILE_APPEND | LOCK_EX );
	}

	/**
	 * Two-segment rotation: when active reaches half the cap, move to .1 and start fresh.
	 *
	 * @param string $path Active log path.
	 */
	private static function maybe_rotate( $path ) {
		if ( ! file_exists( $path ) ) {
			return;
		}

		$size = filesize( $path );
		if ( false === $size ) {
			return;
		}

		$half = (int) floor( self::get_max_size_bytes() / 2 );
		if ( $half < 1 || (int) $size < $half ) {
			return;
		}

		$rotated = $path . '.1';
		if ( file_exists( $rotated ) ) {
			// phpcs:ignore WordPress.WP.AlternativeFunctions.unlink_unlink
			unlink( $rotated );
		}

		// phpcs:ignore WordPress.WP.AlternativeFunctions.rename_rename
		rename( $path, $rotated );
	}

	/**
	 * Write a support-friendly header block at the start of a new segment.
	 *
	 * @param string $path Active log path.
	 */
	private static function write_header( $path ) {
		$edition = 'free';
		if ( function_exists( __NAMESPACE__ . '\\squeeze_freemius' ) && squeeze_freemius()->is__premium_only() ) {
			$edition = 'premium';
		}

		$theme = wp_get_theme();
		$theme_name = $theme->exists() ? $theme->get( 'Name' ) . ' ' . $theme->get( 'Version' ) : 'unknown';

		$formats = self::get_setting( 'compress_formats', array() );
		$format_keys = is_array( $formats ) ? implode( ',', array_keys( $formats ) ) : '';

		$lines = array(
			'# Squeeze activity log',
			'# Generated: ' . gmdate( 'c' ),
			'# Plugin: ' . SqueezeInit::VERSION . ' (' . $edition . ')',
			'# WordPress: ' . get_bloginfo( 'version' ),
			'# PHP: ' . PHP_VERSION,
			'# memory_limit: ' . (string) ini_get( 'memory_limit' ),
			'# post_max_size: ' . (string) ini_get( 'post_max_size' ),
			'# upload_max_filesize: ' . (string) ini_get( 'upload_max_filesize' ),
			'# Theme: ' . self::sanitize_one_line( $theme_name ),
			'# Options: jpeg_quality=' . self::get_setting( 'jpeg_quality', '' )
				. '; png_quality=' . self::get_setting( 'png_quality', '' )
				. '; webp_quality=' . self::get_setting( 'webp_quality', '' )
				. '; webp_method=' . self::get_setting( 'webp_method', '' )
				. '; avif_cqLevel=' . self::get_setting( 'avif_cqLevel', '' )
				. '; auto_compress=' . self::setting_flag( 'auto_compress' )
				. '; form_compress=' . self::setting_flag( 'form_compress' )
				. '; backup_original=' . self::setting_flag( 'backup_original' )
				. '; direct_webp=' . self::setting_flag( 'direct_webp' )
				. '; auto_webp=' . self::setting_flag( 'auto_webp' )
				. '; webp_replace_urls=' . self::setting_flag( 'webp_replace_urls' )
				. '; compress_formats=' . $format_keys
				. '; max_width=' . self::get_setting( 'max_width', '' )
				. '; max_height=' . self::get_setting( 'max_height', '' )
				. '; timeout=' . self::get_setting( 'timeout', '' )
				. '; log_max_size_mb=' . self::get_max_size_mb(),
			'#',
		);

		$header = implode( "\n", $lines ) . "\n";

		// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents
		file_put_contents( $path, $header, LOCK_EX );
	}

	/**
	 * Create squeeze-logs/ if it does not exist.
	 *
	 * Do not drop index.php or .htaccess here. TasteWP treats a new PHP file
	 * under uploads as a backdoor and suspends the site.
	 *
	 * @return bool
	 */
	private static function ensure_dir() {
		$dir = self::get_dir();
		if ( '' === $dir ) {
			return false;
		}

		if ( ! is_dir( $dir ) ) {
			if ( ! wp_mkdir_p( $dir ) ) {
				return false;
			}
		}

		return true;
	}

	/**
	 * Read a squeeze_options key with fallback (works before helpers are ready).
	 *
	 * @param string $key     Option key.
	 * @param mixed  $default Default when unset.
	 * @return mixed
	 */
	private static function get_setting( $key, $default = null ) {
		if ( isset( SqueezeInit::$SqueezeHelpers ) && SqueezeInit::$SqueezeHelpers instanceof SqueezeHelpers ) {
			return SqueezeInit::$SqueezeHelpers->get_option( $key );
		}

		$options = \get_option( 'squeeze_options', array() );
		if ( is_array( $options ) && array_key_exists( $key, $options ) ) {
			return $options[ $key ];
		}

		return $default;
	}

	/**
	 * Normalize a checkbox-style option to '1' or '0' for the header line.
	 *
	 * @param string $key Option key.
	 * @return string
	 */
	private static function setting_flag( $key ) {
		$val = self::get_setting( $key, false );
		if ( is_bool( $val ) ) {
			return $val ? '1' : '0';
		}
		return absint( $val ) ? '1' : '0';
	}

	/**
	 * Path, size, Download, and Clear controls for the Basic settings sidebar.
	 */
	public static function render_settings_card() {
		$enabled  = self::is_enabled();
		$exists   = self::log_exists();
		$path     = self::get_log_path();
		$size     = self::get_total_size_bytes();
		$max_mb   = self::get_max_size_mb();
		$size_lbl = size_format( $size, 1 );
		if ( ! is_string( $size_lbl ) || '' === $size_lbl ) {
			$size_lbl = '0 B';
		}

		$download_url = add_query_arg(
			array(
				'action'      => 'squeeze_download_log',
				'_ajax_nonce' => wp_create_nonce( 'squeeze-nonce' ),
			),
			admin_url( 'admin-ajax.php' )
		);
		?>
		<div class="squeeze-card squeeze-card--aside" id="squeeze-activity-log-card">
			<div class="squeeze-card-header">
				<h2 class="squeeze-card-title"><?php esc_html_e( 'Activity log', 'squeeze' ); ?></h2>
			</div>
			<div class="squeeze-card-body">
				<?php if ( ! $enabled ) : ?>
					<p class="description" id="squeeze-activity-log-status">
						<?php esc_html_e( 'Logging is turned off. Enable Activity log under Basic settings to record compression activity.', 'squeeze' ); ?>
					</p>
				<?php elseif ( ! $exists ) : ?>
					<p class="description" id="squeeze-activity-log-status">
						<?php esc_html_e( 'No log file yet. Activity will appear here after compression or restore actions.', 'squeeze' ); ?>
					</p>
				<?php else : ?>
					<p class="description" id="squeeze-activity-log-status">
						<?php esc_html_e( 'Attach this file to support requests. It stays on your site and is never sent automatically.', 'squeeze' ); ?>
					</p>
				<?php endif; ?>

				<?php if ( $exists && $path ) : ?>
					<p>
						<code id="squeeze-activity-log-path" style="word-break: break-all;"><?php echo esc_html( $path ); ?></code>
					</p>
				<?php endif; ?>

				<p id="squeeze-activity-log-size">
					<?php
					echo esc_html(
						sprintf(
							/* translators: 1: current log size, 2: max size in MB */
							__( 'Size: %1$s / %2$d MB', 'squeeze' ),
							$size_lbl,
							$max_mb
						)
					);
					?>
				</p>

				<p>
					<a
						id="squeeze-activity-log-download"
						class="button button-secondary<?php echo $exists ? '' : ' disabled'; ?>"
						href="<?php echo esc_url( $download_url ); ?>"
						<?php echo $exists ? '' : ' aria-disabled="true" tabindex="-1"'; ?>
					>
						<?php esc_html_e( 'Download log', 'squeeze' ); ?>
					</a>
					&nbsp;
					<button
						type="button"
						id="squeeze-activity-log-clear"
						class="button button-secondary"
						<?php disabled( ! $exists ); ?>
					>
						<?php esc_html_e( 'Clear log', 'squeeze' ); ?>
					</button>
				</p>
			</div>
		</div>
		<script>
		(function () {
			const clearBtn = document.getElementById('squeeze-activity-log-clear');
			const download = document.getElementById('squeeze-activity-log-download');
			const sizeEl = document.getElementById('squeeze-activity-log-size');
			const statusEl = document.getElementById('squeeze-activity-log-status');
			const pathEl = document.getElementById('squeeze-activity-log-path');
			if (!clearBtn) return;

			function setControlsEnabled(enabled) {
				clearBtn.disabled = !enabled;
				if (download) {
					if (enabled) {
						download.removeAttribute('aria-disabled');
						download.removeAttribute('tabindex');
						download.classList.remove('disabled');
					} else {
						download.setAttribute('aria-disabled', 'true');
						download.setAttribute('tabindex', '-1');
						download.classList.add('disabled');
					}
				}
			}

			if (download) {
				download.addEventListener('click', function (e) {
					if (download.getAttribute('aria-disabled') === 'true' || download.classList.contains('disabled')) {
						e.preventDefault();
					}
				});
			}

			clearBtn.addEventListener('click', function () {
				if (clearBtn.disabled) return;
				if (!window.confirm(<?php echo wp_json_encode( __( 'Clear the activity log? This cannot be undone.', 'squeeze' ) ); ?>)) {
					return;
				}
				const body = new FormData();
				body.append('action', 'squeeze_clear_log');
				body.append('_ajax_nonce', <?php echo wp_json_encode( wp_create_nonce( 'squeeze-nonce' ) ); ?>);
				clearBtn.disabled = true;
				fetch(<?php echo wp_json_encode( admin_url( 'admin-ajax.php' ) ); ?>, {
					method: 'POST',
					credentials: 'same-origin',
					body: body
				}).then(function (res) { return res.json(); }).then(function (payload) {
					if (!payload || !payload.success) {
						setControlsEnabled(true);
						return;
					}
					const data = payload.data || {};
					const maxMb = typeof data.max_mb === 'number' ? data.max_mb : <?php echo (int) $max_mb; ?>;
					if (sizeEl) {
						sizeEl.textContent = <?php echo wp_json_encode( __( 'Size: %1$s / %2$d MB', 'squeeze' ) ); ?>
							.replace('%1$s', '0 B')
							.replace('%2$d', String(maxMb));
					}
					if (statusEl) {
						statusEl.textContent = <?php echo wp_json_encode( __( 'No log file yet. Activity will appear here after compression or restore actions.', 'squeeze' ) ); ?>;
					}
					if (pathEl) {
						const pathWrap = pathEl.parentElement;
						if (pathWrap && pathWrap.tagName === 'P') {
							pathWrap.remove();
						} else {
							pathEl.remove();
						}
					}
					setControlsEnabled(false);
				}).catch(function () {
					setControlsEnabled(true);
				});
			});
		})();
		</script>
		<?php
	}
}
