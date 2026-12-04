<?php
namespace SqueezeFree;

// Exit if accessed directly.
if (!defined('ABSPATH')) {
	exit;
}

class SqueezeHelpers extends SqueezeInit {
	// Cache squeeze_options array per request to avoid repeated database queries
	private static $cached_squeeze_options = null;

	/** @var string[]|null */
	private static $cached_excluded_images = null;

	/** Per-attachment sum of original sizes (bytes) across all image sizes. */
	const META_SIZE_BEFORE = 'squeeze_size_before';

	/** Per-attachment sum of compressed sizes (bytes) across all image sizes. */
	const META_SIZE_AFTER = 'squeeze_size_after';

	/** Transient key for site-wide savings totals (SUM cache). */
	const TRANSIENT_SITE_SAVINGS = 'squeeze_site_savings';

	/**
	 * One-time flag: HEIC enabled in compress_formats for upgrades from pre-HEIC options.
	 */
	const OPTION_HEIC_FORMAT_DEFAULTED = 'squeeze_heic_format_defaulted';

	/**
	 * Plugin version that introduced savings tracking — used to label totals for
	 * older images that have no before/after meta.
	 */
	const SAVINGS_SINCE_VERSION = '1.8.0';

	public function __construct() {
		//parent::__construct(); // will cause infinite loop in SquuezeInit

		add_filter( 'posts_where', [$this, 'get_images_from_last_id'], 10, 2 );
		$this->maybe_enable_default_heic_format();
	}

	/**
	 * Sum original_size and compressed_size across a sizes array from compression.
	 *
	 * @param array $sizes Size name => [ original_size, compressed_size, ... ].
	 * @return array{before: int, after: int}
	 */
	public function sum_size_totals( $sizes ) {
		$before = 0;
		$after  = 0;

		if ( ! is_array( $sizes ) ) {
			return array(
				'before' => 0,
				'after'  => 0,
			);
		}

		foreach ( $sizes as $size_data ) {
			if ( ! is_array( $size_data ) ) {
				continue;
			}
			$before += isset( $size_data['original_size'] ) ? (int) $size_data['original_size'] : 0;
			$after  += isset( $size_data['compressed_size'] ) ? (int) $size_data['compressed_size'] : 0;
		}

		return array(
			'before' => $before,
			'after'  => $after,
		);
	}

	/**
	 * Store per-attachment size totals and invalidate the site savings cache.
	 *
	 * @param int $attach_id Attachment ID.
	 * @param int $before    Total original bytes.
	 * @param int $after     Total compressed bytes.
	 * @return void
	 */
	public function save_attachment_size_meta( $attach_id, $before, $after ) {
		$attach_id = (int) $attach_id;
		if ( $attach_id <= 0 ) {
			return;
		}

		update_post_meta( $attach_id, self::META_SIZE_BEFORE, max( 0, (int) $before ) );
		update_post_meta( $attach_id, self::META_SIZE_AFTER, max( 0, (int) $after ) );
		$this->invalidate_site_savings_cache();
	}

	/**
	 * Remove per-attachment size totals (e.g. on restore) and invalidate the cache.
	 *
	 * @param int $attach_id Attachment ID.
	 * @return void
	 */
	public function delete_attachment_size_meta( $attach_id ) {
		$attach_id = (int) $attach_id;
		if ( $attach_id <= 0 ) {
			return;
		}

		delete_post_meta( $attach_id, self::META_SIZE_BEFORE );
		delete_post_meta( $attach_id, self::META_SIZE_AFTER );
		$this->invalidate_site_savings_cache();
	}

	/**
	 * Drop the cached site-wide savings totals.
	 *
	 * @return void
	 */
	public function invalidate_site_savings_cache() {
		delete_transient( self::TRANSIENT_SITE_SAVINGS );
	}

	/**
	 * Site-wide savings: SQL SUM of before/after meta, cached in a transient.
	 *
	 * @return array{before: int, after: int, saved: int, count: int}
	 */
	public function get_site_savings() {
		$cached = get_transient( self::TRANSIENT_SITE_SAVINGS );
		if (
			is_array( $cached )
			&& isset( $cached['before'], $cached['after'], $cached['count'] )
		) {
			$cached['saved'] = isset( $cached['saved'] )
				? (int) $cached['saved']
				: max( 0, (int) $cached['before'] - (int) $cached['after'] );
			return $cached;
		}

		global $wpdb;

		$row = $wpdb->get_row(
			$wpdb->prepare(
				"SELECT
					COALESCE( SUM( CAST( before_meta.meta_value AS UNSIGNED ) ), 0 ) AS size_before,
					COALESCE( SUM( CAST( after_meta.meta_value AS UNSIGNED ) ), 0 ) AS size_after,
					COUNT( DISTINCT before_meta.post_id ) AS image_count
				FROM {$wpdb->postmeta} before_meta
				INNER JOIN {$wpdb->postmeta} after_meta
					ON before_meta.post_id = after_meta.post_id
				WHERE before_meta.meta_key = %s
					AND after_meta.meta_key = %s",
				self::META_SIZE_BEFORE,
				self::META_SIZE_AFTER
			),
			ARRAY_A
		);

		$result = array(
			'before' => (int) ( $row['size_before'] ?? 0 ),
			'after'  => (int) ( $row['size_after'] ?? 0 ),
			'count'  => (int) ( $row['image_count'] ?? 0 ),
		);
		$result['saved'] = max( 0, $result['before'] - $result['after'] );

		set_transient( self::TRANSIENT_SITE_SAVINGS, $result, DAY_IN_SECONDS );

		return $result;
	}

	public function get_upload_path($attach_id, $filename, $url) {
		if ($attach_id > 0) {
			// Use dirname() — never strip $filename via str_replace. For big images,
			// get_attached_file() is often *-scaled.* while wp_get_original_image_path()
			// is the unscaled original; a mismatched basename leaves the full file path
			// as "upload_path" and later concatenates (e.g. photo.webpphoto-scaled.webp).
			$original = wp_get_original_image_path( $attach_id );
			if ( is_string( $original ) && $original !== '' ) {
				$upload_dir = trailingslashit( dirname( $original ) );
			} else {
				$attached = get_attached_file( $attach_id );
				$upload_dir = ( is_string( $attached ) && $attached !== '' )
					? trailingslashit( dirname( $attached ) )
					: '';
			}
		} else {
			// Prefer resolving the file URL then taking dirname (same concat class of bug).
			$resolved_file = $this->resolve_media_url_to_abspath( $url );
			if ( $resolved_file !== '' ) {
				$upload_dir = is_dir( $resolved_file )
					? trailingslashit( $resolved_file )
					: trailingslashit( dirname( $resolved_file ) );
			} else {
				$upload_url = str_replace( $filename, '', $url );
				if ( strpos( $upload_url, '//' ) === 0 ) {
					$upload_url = ( is_ssl() ? 'https:' : 'http:' ) . $upload_url;
				}
				$upload_dir = str_replace( home_url( '/' ), ABSPATH, $upload_url );
			}
		}
		return str_replace('/', DIRECTORY_SEPARATOR, $upload_dir);
	}

	public function create_backup_filename($filename) {
		// Big-image attachments are often photo-scaled.webp while original_image / restore
		// use photo.webp — bak must share that unscaled stem (photo.bak.webp), not photo-scaled.bak.webp.
		$filename = $this->strip_wp_big_image_suffix( wp_basename( (string) $filename ) );
		$backup_filename = preg_replace("/(\.(?!.*\.))/", '.bak.', $filename);
		return $backup_filename;
	}

	/**
	 * True when the basename looks like a Squeeze (or compatible) .bak sidecar,
	 * e.g. photo.bak.jpg / photo.bak.webp — not a normal image to re-squeeze.
	 *
	 * @param string $filename Basename or path.
	 * @return bool
	 */
	public function is_squeeze_backup_filename( $filename ) {
		$base = wp_basename( (string) $filename );
		return false !== stripos( $base, '.bak.' );
	}

	/**
	 * Map a Squeeze backup basename to its in-place live twin.
	 * e.g. photo.bak.webp → photo.webp, photo.bak.jpg → photo.jpg.
	 *
	 * @param string $bak_basename Backup file basename.
	 * @return string Live basename, or empty string if not a valid backup name.
	 */
	public function get_live_filename_from_backup( $bak_basename ) {
		$bak_basename = wp_basename( (string) $bak_basename );
		if ( ! $this->is_squeeze_backup_filename( $bak_basename ) ) {
			return '';
		}
		$live = preg_replace( '/\.bak\.([^.]+)$/i', '.$1', $bak_basename );
		if ( ! is_string( $live ) || '' === $live || $live === $bak_basename ) {
			return '';
		}
		return $live;
	}

	/**
	 * Restore one Directory Squeeze .bak file in place, then delete the .bak.
	 *
	 * @param string $bak_abspath Absolute path to the .bak file.
	 * @return array|\WP_Error { bak, live, bak_path, live_path } on success.
	 */
	public function restore_directory_backup_file( $bak_abspath ) {
		$bak_abspath = wp_normalize_path( (string) $bak_abspath );
		if ( '' === $bak_abspath || ! file_exists( $bak_abspath ) ) {
			return new \WP_Error( 'squeeze_path_restore_missing', __( 'Backup file not found.', 'squeeze' ) );
		}

		$abs_base = wp_normalize_path( ABSPATH );
		if ( 0 !== strpos( $bak_abspath, $abs_base ) ) {
			return new \WP_Error( 'squeeze_path_restore_forbidden', __( 'Invalid backup path.', 'squeeze' ) );
		}

		$bak_name  = wp_basename( $bak_abspath );
		$live_name = $this->get_live_filename_from_backup( $bak_name );
		if ( '' === $live_name ) {
			return new \WP_Error( 'squeeze_path_restore_invalid', __( 'Invalid backup filename.', 'squeeze' ) );
		}

		$dir       = trailingslashit( dirname( $bak_abspath ) );
		$live_path = wp_normalize_path( $dir . $live_name );
		if ( 0 !== strpos( $live_path, $abs_base ) ) {
			return new \WP_Error( 'squeeze_path_restore_forbidden', __( 'Invalid restore path.', 'squeeze' ) );
		}

		if ( ! function_exists( 'WP_Filesystem' ) ) {
			require_once ABSPATH . 'wp-admin/includes/file.php';
		}
		global $wp_filesystem;
		WP_Filesystem();
		if ( ! $wp_filesystem || ! method_exists( $wp_filesystem, 'copy' ) ) {
			return new \WP_Error( 'squeeze_filesystem_api_error', __( 'Filesystem API is not available or failed to initialize.', 'squeeze' ) );
		}

		$copied = $wp_filesystem->copy( $bak_abspath, $live_path, true );
		if ( ! $copied ) {
			return new \WP_Error( 'squeeze_path_restore_failed', __( 'Restore failed.', 'squeeze' ) );
		}

		wp_delete_file( $bak_abspath );

		return array(
			'bak'       => $bak_name,
			'live'      => $live_name,
			'bak_path'  => $bak_abspath,
			'live_path' => $live_path,
		);
	}

	public function backup_original_image($upload_path, $filename, $original_file = null) {
		if ( ! function_exists( 'WP_Filesystem' ) ) {
			require_once ABSPATH . 'wp-admin/includes/file.php';
		}

		global $wp_filesystem;

		// Initialize the filesystem (this populates $wp_filesystem)
		WP_Filesystem();

		if ( ! $wp_filesystem || ! method_exists( $wp_filesystem, 'copy' ) ) {
			return new \WP_Error( 'squeeze_filesystem_api_error', 'Filesystem API is not available or failed to initialize.' );
		}

		$backup_filename = $this->create_backup_filename($filename);
		if (!file_exists($upload_path . $backup_filename)) {
			try {
				if (!$original_file) {
					$upload_backup_file = $wp_filesystem->copy($upload_path . $filename, $upload_path . $backup_filename, true);
					if ( ! $upload_backup_file || ! file_exists( $upload_path . $backup_filename ) ) {
						return new \WP_Error('squeeze_backup_original_image_failed', '❌ '.esc_html__('Backup original image failed', 'squeeze') . ': '. $upload_path . $backup_filename);
					}
				} else {
					// Prefer move_uploaded_file for real HTTP uploads; fall back to copy for
					// non-uploaded temp paths (tests, some hosts that rewrite tmp).
					$dest = $upload_path . $backup_filename;
					if ( is_uploaded_file( $original_file ) ) {
						$upload_backup_file = move_uploaded_file( $original_file, $dest );
					} else {
						$upload_backup_file = $wp_filesystem->copy( $original_file, $dest, true );
						if ( ! $upload_backup_file && @copy( $original_file, $dest ) ) {
							$upload_backup_file = true;
						}
					}
					if ( ! $upload_backup_file || ! file_exists( $dest ) ) {
						return new \WP_Error('squeeze_backup_original_image_failed', '❌ '.esc_html__('Backup original image failed', 'squeeze') . ': '. $dest);
					}
				}
			} catch (\Exception $e) {
				return new \WP_Error('squeeze_backup_original_image_failed', '❌ '.esc_html__('Backup original image failed', 'squeeze') . ': '. $upload_path . $backup_filename);
			}
		}

		return true;
	}

	public function decode_base64_image($base64, $file_format) {
		if ( ! is_string( $base64 ) || $base64 === '' ) {
			return false;
		}

		// FileReader emits MIME subtypes (data:image/jpeg;base64,...). update_attachment()
		// normalizes the allowlist key to "jpg", so a literal str_replace for image/jpg
		// left the jpeg prefix in place and prepended 15 garbage bytes to every JPG write
		// (sidecar mode). Split on the data-URL comma like JS base64ToBlob.
		if ( strpos( $base64, 'data:' ) === 0 ) {
			$comma = strpos( $base64, ',' );
			if ( false !== $comma ) {
				$base64 = substr( $base64, $comma + 1 );
			}
		} else {
			$fmt        = strtolower( (string) $file_format );
			$candidates = array( $fmt );
			if ( 'jpg' === $fmt ) {
				$candidates[] = 'jpeg';
			} elseif ( 'jpeg' === $fmt ) {
				$candidates[] = 'jpg';
			}
			foreach ( $candidates as $candidate ) {
				$prefix = 'data:image/' . $candidate . ';base64,';
				if ( strpos( $base64, $prefix ) === 0 ) {
					$base64 = substr( $base64, strlen( $prefix ) );
					break;
				}
			}
		}

		$base64 = str_replace( ' ', '+', $base64 );
		return base64_decode( $base64 );
	}

	public function upload_image($upload_path, $filename, $decoded_image, $is_file = false) {
		if ( ! function_exists( 'WP_Filesystem' ) ) {
			require_once ABSPATH . 'wp-admin/includes/file.php';
		}

		global $wp_filesystem;

		// Initialize the filesystem (this populates $wp_filesystem)
		WP_Filesystem();

		if ( ! $wp_filesystem || ! method_exists( $wp_filesystem, 'copy' ) ) {
			return new \WP_Error('squeeze_filesystem_api_error', 'Filesystem API is not available or failed to initialize.');
		}

		if ($is_file) {
			$upload_file = move_uploaded_file($decoded_image, $upload_path . $filename);
		} else {
			$upload_file = $wp_filesystem->put_contents($upload_path . $filename, $decoded_image);
		}
		if (!$upload_file) {
			return new \WP_Error('squeeze_upload_image_failed', '❌ '.esc_html__('Upload image failed', 'squeeze') . ': <br>upload_path: ' . $upload_path . '<br>filename: ' . $filename);
		}

		return $upload_file;
	}

	public function upload_image_thumbs($upload_path, $sizes, $file_format, $filename = '', $attach_id = 0) {
		if (!is_array($sizes) || empty($sizes)) {
			return new \WP_Error('squeeze_upload_image_thumbs_failed', '❌ '.esc_html__('No image data found', 'squeeze'));
		}

		if ( ! function_exists( 'WP_Filesystem' ) ) {
			require_once ABSPATH . 'wp-admin/includes/file.php';
		}

		global $wp_filesystem;

		// Initialize the filesystem (this populates $wp_filesystem)
		WP_Filesystem();

		if ( ! $wp_filesystem || ! method_exists( $wp_filesystem, 'copy' ) ) {
			return new \WP_Error('squeeze_filesystem_api_error', 'Filesystem API is not available or failed to initialize.');
		}

		$attach_meta = ( $attach_id > 0 ) ? wp_get_attachment_metadata( $attach_id ) : false;
		// HEIC is source-only (client decode); size uploads are JPEG/PNG/WebP/AVIF.
		$allowed_extensions = array_values( array_diff( array_keys( self::ALLOWED_IMAGE_FORMATS ), array( 'heic' ) ) );

		$is_direct_webp = $this->get_option('direct_webp');
		foreach ($sizes as $size_name => $size_data) {
			if ($size_name === 'original') {
				continue;
			}
			$new_size_url = '';
			if ($file_format === 'webp' && $is_direct_webp && $filename) {
				//$size_data['url'] = preg_replace('/\.[^.]+$/', '.webp', $size_data['url']);

				// remove extension from filename if it exists
				//$origin_filename = $filename;
				$new_filename = pathinfo($filename, PATHINFO_FILENAME); // DO NOT appennd to the $filename, causes bug with complex filenames
				// Live file may still be …-scaled.webp from an older convert; thumbs use unscaled stem.
				$new_filename = $this->strip_wp_big_image_suffix( $new_filename );


				// replace the filename in the URL before the last dash
				// e.g. 'http://localhost/test/wp-content/uploads/2025/08/image-thumbxsize.jpg' becomes
				// 'http://localhost/test/wp-content/uploads/2025/08/$new_filename-thumbxsize.webp'

				// 1. Match and capture path, base filename, suffix, and extension
				//if (preg_match('/^(.*\/)(.+)-([^-\/]+)\.((?:jpe?g|png))$/i', $size_data['url'], $m)) {
				if (preg_match('#^(?P<path>.*/wp-content/uploads/.*/)(?P<base>[^/]+?)(?P<suffix>-(?:\d+x\d+|scaled|rotated))?\.(?P<ext>jpe?g|png)$#i', $size_data['url'], $m)) {
					// $m[1] = the full path including trailing slash
					// $m[2] = the base filename (before the dash)
					// $m[3] = the suffix (between dash and extension)
					// $m[4] = the original extension

					$path      = $m[1];
					//$new_filename  = $m[2];   // <-- this is your variable
					$suffix    = $m[3];

					// 2. Rebuild URL with .webp
					$new_size_url = "{$path}{$new_filename}{$suffix}.webp";
				}
			}
			$size_base64 = sanitize_text_field($size_data['base64']);
			$size_decoded = $this->decode_base64_image($size_base64, $file_format);
			$size_filename = basename(sanitize_url($new_size_url ? $new_size_url : $size_data['url']));

			// Prefer the WordPress attachment metadata filename when available.
			$meta_size_key = ( $size_name === 'full' ) ? 'scaled' : $size_name;
			if ( is_array( $attach_meta ) && ! empty( $attach_meta['sizes'][ $meta_size_key ]['file'] ) ) {
				$size_filename = basename( $attach_meta['sizes'][ $meta_size_key ]['file'] );
			}

			$size_filename = sanitize_file_name( $size_filename );
			$extension     = strtolower( pathinfo( $size_filename, PATHINFO_EXTENSION ) );
			if ( $extension === 'jpeg' ) {
				$extension = 'jpg';
			}
			if ( $extension === '' || ! in_array( $extension, $allowed_extensions, true ) ) {
				return new \WP_Error( 'squeeze_upload_image_thumbs_failed', '❌ ' . esc_html__( 'Invalid image format', 'squeeze' ) );
			}

			if ($size_name === 'full') {
				$size_name = 'scaled';
				unset($sizes['full']);
			}

			// Direct WebP: skip writing photo-scaled.webp only when it would be a redundant orphan.
			// Keep/write it when: live still exceeds threshold, WP already attached *-scaled.webp,
			// or the source size URL was already a WP big-image *-scaled.jpg (dims ≤ threshold after
			// Imagick HEIC→JPEG, but the JPG twin existed and must be mirrored as WebP).
			if ( $file_format === 'webp' && $is_direct_webp && $filename ) {
				$live_stem = $this->strip_wp_big_image_suffix( pathinfo( (string) $filename, PATHINFO_FILENAME ) );
				$size_stem = $this->strip_wp_big_image_suffix( pathinfo( (string) $size_filename, PATHINFO_FILENAME ) );
				$is_scaled_twin = (bool) preg_match( '/-(?:scaled|rotated)\.webp$/i', (string) $size_filename );
				if ( $is_scaled_twin && $size_stem === $live_stem && wp_basename( (string) $filename ) === $live_stem . '.webp' ) {
					$attached_base = ( $attach_id > 0 ) ? wp_basename( (string) get_attached_file( $attach_id ) ) : '';
					$threshold     = (int) apply_filters( 'big_image_size_threshold', 2560 );
					$live_path     = $upload_path . wp_basename( (string) $filename );
					$dims          = ( $threshold > 0 && file_exists( $live_path ) ) ? @getimagesize( $live_path ) : false;
					$over_threshold = is_array( $dims )
						&& ( (int) $dims[0] > $threshold || (int) $dims[1] > $threshold );
					$scaled_is_attached = ( $attached_base === wp_basename( (string) $size_filename ) );
					$source_url_was_scaled = (bool) preg_match(
						'/-(?:scaled|rotated)\.(jpe?g|png)$/i',
						(string) ( $size_data['url'] ?? '' )
					);
					$will_skip = ( ! $scaled_is_attached && ! $over_threshold && ! $source_url_was_scaled );

					if ( $will_skip ) {
						$sizes[ $size_name ]['original_size']   = file_exists( $live_path ) ? (int) wp_filesize( $live_path ) : 0;
						$sizes[ $size_name ]['compressed_size'] = strlen( $size_decoded );
						continue;
					}
				}
			}

			$original_size = file_exists($upload_path . $size_filename) ? wp_filesize($upload_path . $size_filename) : 0;
			$compressed_size = strlen($size_decoded);
			$sizes[$size_name]['original_size'] = $original_size;
			$sizes[$size_name]['compressed_size'] = $compressed_size;

			// Missing or zero-byte original on disk (e.g. offloaded thumb) — upload compressed file, skip comparison.
			if ($original_size <= 0) {
				$upload_size_file = $wp_filesystem->put_contents($upload_path . $size_filename, $size_decoded);
				if (!$upload_size_file) {
					return new \WP_Error('squeeze_upload_image_thumbs_failed', '❌ '.esc_html__('Upload image failed', 'squeeze') . ': <br>upload_path: ' . $upload_path . '<br>filename: ' . $size_filename);
				}
				continue;
			}

			// if compressed size is larger than original, skip uploading and keep original
			if ($compressed_size > $original_size) {
				$sizes[$size_name]['compressed_size'] = $original_size;
				continue;
			}
			$upload_size_file = $wp_filesystem->put_contents($upload_path . $size_filename, $size_decoded);
			if (!$upload_size_file) {
				return new \WP_Error('squeeze_upload_image_thumbs_failed', '❌ '.esc_html__('Upload image failed', 'squeeze') . ': <br>upload_path: ' . $upload_path . '<br>filename: ' . $size_filename);
			} else {
				$sizes[$size_name]['compressed_size'] = $compressed_size;
			}
		}
		return $sizes;
	}

	/**
	 * Delete thumbnail files that are now larger than the current original, plus any WebP sidecars,
	 * and remove those size entries from attachment metadata.
	 *
	 * Pairs with max width/height resize. Always scans attachment metadata against the real
	 * original file dimensions (so restore → re-squeeze still cleans up sizes the worker never
	 * saw, e.g. not in compress_thumbs). Optional $delete_sizes from the worker are merged in.
	 *
	 * @param int   $attach_id    Attachment ID.
	 * @param array $delete_sizes Optional size keys from the worker's deleteSizes list.
	 * @return bool True if metadata was updated, false otherwise.
	 */
	public function delete_oversized_thumbs( $attach_id, $delete_sizes = array() ) {
		if ( empty( $attach_id ) ) {
			return false;
		}
		if ( ! is_array( $delete_sizes ) ) {
			$delete_sizes = array();
		}

		$metadata = wp_get_attachment_metadata( $attach_id );
		if ( empty( $metadata['sizes'] ) || ! is_array( $metadata['sizes'] ) ) {
			return false;
		}

		$original_path = wp_get_original_image_path( $attach_id );
		$attached_file = get_attached_file( $attach_id );
		$measure_path  = ( $original_path && file_exists( $original_path ) ) ? $original_path : $attached_file;
		if ( ! $measure_path || ! file_exists( $measure_path ) ) {
			return false;
		}

		$image_info = wp_getimagesize( $measure_path );
		if ( ! $image_info || empty( $image_info[0] ) || empty( $image_info[1] ) ) {
			return false;
		}
		$orig_width  = (int) $image_info[0];
		$orig_height = (int) $image_info[1];

		$sizes_to_delete = array();
		foreach ( $delete_sizes as $size_name ) {
			$size_name = sanitize_key( $size_name );
			if ( $size_name !== '' && $size_name !== 'full' && $size_name !== 'original' ) {
				$sizes_to_delete[] = $size_name;
			}
		}

		// Authoritative pass: any stored size >= the current original in either dimension.
		foreach ( $metadata['sizes'] as $size_name => $size_data ) {
			$w = isset( $size_data['width'] ) ? (int) $size_data['width'] : 0;
			$h = isset( $size_data['height'] ) ? (int) $size_data['height'] : 0;
			if ( ( $w > 0 && $w >= $orig_width ) || ( $h > 0 && $h >= $orig_height ) ) {
				$sizes_to_delete[] = $size_name;
			}
		}

		$sizes_to_delete = array_unique( $sizes_to_delete );
		if ( empty( $sizes_to_delete ) ) {
			return false;
		}

		$upload_dir = trailingslashit( dirname( $attached_file ? $attached_file : $measure_path ) );
		$updated    = false;

		foreach ( $sizes_to_delete as $size_name ) {
			if ( ! isset( $metadata['sizes'][ $size_name ]['file'] ) ) {
				continue;
			}

			$size_filename = $metadata['sizes'][ $size_name ]['file'];
			$file_path     = $upload_dir . $size_filename;

			if ( file_exists( $file_path ) ) {
				wp_delete_file( $file_path );
			}

			// WebP sidecar lives under squeeze-webp/ as {filename}.webp
			$webp_sidecar = $this->convert_image_path_to_webp_path( $file_path . '.webp' );
			if ( $webp_sidecar && file_exists( $webp_sidecar ) ) {
				wp_delete_file( $webp_sidecar );
			}

			unset( $metadata['sizes'][ $size_name ] );
			$updated = true;
		}

		if ( $updated ) {
			wp_update_attachment_metadata( $attach_id, $metadata );
		}

		return $updated;
	}

	public function upload_webp($upload_path, $base64_webp, $filename, $is_file = false) {
		if (!$base64_webp) {
			return new \WP_Error('squeeze_upload_webp_failed', '❌ '.esc_html__('No WebP data found', 'squeeze'));
		}

		$upload_webp_path = $this->convert_image_path_to_webp_path($upload_path);
		if (!file_exists($upload_webp_path)) {
			wp_mkdir_p($upload_webp_path);
		}
		$decoded_webp = $is_file ? $base64_webp : $this->decode_base64_image($base64_webp, 'webp');
		$filename_webp = $filename.'.webp';
		$upload_file_webp = $this->upload_image($upload_webp_path, $filename_webp, $decoded_webp, $is_file);

		return $upload_file_webp;
	}

	public function upload_webp_thumbs($upload_path, $sizes_webp) {
		if (!is_array($sizes_webp) || empty($sizes_webp)) {
			return new \WP_Error('squeeze_upload_webp_thumbs_failed', '❌ '.esc_html__('No WebP data found', 'squeeze'));
		}

		$upload_webp_path = $this->convert_image_path_to_webp_path($upload_path);
		if (!file_exists($upload_webp_path)) {
			wp_mkdir_p($upload_webp_path);
		}
		$allowed_extensions = array_values( array_diff( array_keys( self::ALLOWED_IMAGE_FORMATS ), array( 'heic' ) ) );
		foreach ($sizes_webp as $size_name => $size_data) {
			if ($size_name === 'original') {
				continue;
			}
			$size_base64 = sanitize_text_field($size_data['base64']);
			$size_decoded = $this->decode_base64_image($size_base64, 'webp');
			$size_filename = sanitize_file_name( basename( sanitize_url( $size_data['url'] ) ) );
			$extension    = strtolower( pathinfo( $size_filename, PATHINFO_EXTENSION ) );
			if ( $extension === 'jpeg' ) {
				$extension = 'jpg';
			}
			if ( $extension === '' || ! in_array( $extension, $allowed_extensions, true ) ) {
				return new \WP_Error( 'squeeze_upload_webp_thumbs_failed', '❌ ' . esc_html__( 'Invalid image format', 'squeeze' ) );
			}
			$size_filename = $size_filename . '.webp';
			$upload_size_file = $this->upload_image($upload_webp_path, $size_filename, $size_decoded);
		}
		return $sizes_webp;
	}

	/**
	 * Strip WordPress big-image suffixes (-scaled / -rotated) from a basename.
	 * Attached files are often photo-scaled.jpg while thumbs use photo-150x150.jpg.
	 * Direct WebP must use the unscaled stem or thumbs become photo-scaled-150x150.webp.
	 *
	 * @param string $filename Filename or stem (with or without extension).
	 * @return string
	 */
	public function strip_wp_big_image_suffix( $filename ) {
		$filename = (string) $filename;
		if ( $filename === '' ) {
			return $filename;
		}
		if ( preg_match( '/\.[^.]+$/', $filename ) ) {
			return (string) preg_replace( '/-(?:scaled|rotated)(?=\.[^.]+$)/i', '', $filename );
		}
		return (string) preg_replace( '/-(?:scaled|rotated)$/i', '', $filename );
	}

	/**
	 * Pick a Direct WebP filename, reclaiming an unreferenced orphan instead of minting photo-1.webp.
	 * Existing files referenced via _wp_attached_file, metadata file, or original_image (big-image -scaled) are kept unique.
	 *
	 * @param string $dirname Absolute directory (uploads year/month folder).
	 * @param string $desired_filename e.g. photo.webp
	 * @param int    $exclude_attach_id Attachment being converted; its own references are ignored.
	 * @return string Filename to write (desired name, or wp_unique_filename result if the path is owned).
	 */
	public function get_direct_webp_filename( $dirname, $desired_filename, $exclude_attach_id = 0 ) {
		$desired_filename = sanitize_file_name( $desired_filename );
		$desired_path     = trailingslashit( $dirname ) . $desired_filename;

		if ( ! file_exists( $desired_path ) ) {
			return $desired_filename;
		}

		if ( ! $this->is_uploads_path_owned_by_other_attachment( $desired_path, $exclude_attach_id ) ) {
			wp_delete_file( $desired_path );
			return $desired_filename;
		}

		return wp_unique_filename( $dirname, $desired_filename );
	}

	/**
	 * True when another attachment references this uploads path via _wp_attached_file,
	 * metadata file, or original_image (big-image -scaled twin).
	 *
	 * @param string $absolute_path Absolute filesystem path under uploads.
	 * @param int    $exclude_attach_id Attachment ID to ignore.
	 * @return bool
	 */
	public function is_uploads_path_owned_by_other_attachment( $absolute_path, $exclude_attach_id = 0 ) {
		$uploads = wp_upload_dir();
		if ( empty( $uploads['basedir'] ) ) {
			return true;
		}

		$basedir = wp_normalize_path( $uploads['basedir'] );
		$path    = wp_normalize_path( $absolute_path );
		if ( strpos( $path, $basedir ) !== 0 ) {
			return true;
		}

		$relative = ltrim( substr( $path, strlen( $basedir ) ), '/' );
		global $wpdb;
		$post_id = (int) $wpdb->get_var(
			$wpdb->prepare(
				"SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = '_wp_attached_file' AND meta_value = %s LIMIT 1",
				$relative
			)
		);

		if ( $post_id > 0 && $post_id !== (int) $exclude_attach_id ) {
			return true;
		}

		// Big images: _wp_attached_file is …-scaled.webp while the full file lives as original_image.
		$basename = wp_basename( $path );
		$dir_rel  = str_replace( '\\', '/', dirname( $relative ) );
		if ( $dir_rel === '.' || $dir_rel === '' ) {
			$like = $wpdb->esc_like( $basename );
			$candidates = $wpdb->get_col(
				$wpdb->prepare(
					"SELECT post_id FROM {$wpdb->postmeta}
					 WHERE meta_key = '_wp_attached_file'
					   AND ( meta_value = %s OR meta_value LIKE %s )",
					$basename,
					'%/' . $like
				)
			);
		} else {
			$candidates = $wpdb->get_col(
				$wpdb->prepare(
					"SELECT post_id FROM {$wpdb->postmeta}
					 WHERE meta_key = '_wp_attached_file'
					   AND meta_value LIKE %s",
					$wpdb->esc_like( $dir_rel . '/' ) . '%'
				)
			);
		}

		foreach ( (array) $candidates as $candidate_id ) {
			$candidate_id = (int) $candidate_id;
			if ( $candidate_id <= 0 || $candidate_id === (int) $exclude_attach_id ) {
				continue;
			}
			$meta = wp_get_attachment_metadata( $candidate_id );
			if ( ! is_array( $meta ) ) {
				continue;
			}
			if ( ! empty( $meta['original_image'] ) && $meta['original_image'] === $basename ) {
				return true;
			}
			if ( ! empty( $meta['file'] ) && wp_basename( $meta['file'] ) === $basename ) {
				return true;
			}
		}

		return false;
	}

	public function convert_image_path_to_webp_path($image_path) {
		//$webp_path = preg_replace('/wp-content[\/\\\\]/', 'wp-content/squeeze-webp/', $image_path, 1);
		//return str_replace(['/', '\\'], '/', $webp_path);

		// Grab your actual content folder name (e.g. "wp-content" or custom)
		$content_folder = basename( WP_CONTENT_DIR );

		// Build a regex to match that folder plus a slash or backslash
		$pattern     = sprintf(
			'#%s[\\/\\\\]#', 
			preg_quote( $content_folder, '#' )
		);
		// Replace with "{folder}/squeeze-webp/"
		$replacement = $content_folder . '/squeeze-webp/';

		// Do the one-time replacement…
		$webp_path = preg_replace( $pattern, $replacement, $image_path, 1 );

		// Normalize backslashes to forward slashes and return
		return str_replace( '\\', '/', $webp_path );
	}

	/**
	 * Map a full media URL (scheme or protocol-relative) to a path under ABSPATH.
	 * Strips the configured CDN base URL first when set, then home_url(), matching premium behavior.
	 *
	 * @param string $absolute_url Full URL, e.g. https://cdn.example.com/wp-content/uploads/...
	 * @return string Absolute filesystem path, or empty string if the URL does not map to this site.
	 */
	public function resolve_media_url_to_abspath( $absolute_url ) {
		if ( ! is_string( $absolute_url ) || $absolute_url === '' ) {
			return '';
		}
		if ( strpos( $absolute_url, '//' ) === 0 ) {
			$absolute_url = ( is_ssl() ? 'https:' : 'http:' ) . $absolute_url;
		}
		$cdn = trim( (string) $this->get_option( 'cdn_url' ) );

		/**
		 * Filter additional base URLs that should be stripped when resolving a media URL
		 * to an absolute filesystem path.
		 *
		 * Integrations that serve images from an external domain (e.g. WP Offload Media
		 * serving from an S3/GCS CDN) can add their provider URL(s) here so that Squeeze
		 * can correctly map CDN URLs back to local paths.
		 *
		 * @since 1.7.16
		 * @param string[] $urls Existing extra base URLs (empty by default).
		 */
		$additional_bases = (array) apply_filters( 'squeeze_additional_base_urls', array() );

		$bases = array_values( array_filter( array_unique( array_merge(
			$cdn !== '' ? array( $cdn ) : array(),
			$additional_bases,
			array( home_url() )
		) ) ) );

		$rel = str_replace( $bases, '', $absolute_url );
		$rel = ltrim( str_replace( '\\', '/', $rel ), '/' );
		// Browser/JS URLs may percent-encode spaces and unicode; disk paths are decoded.
		$rel = rawurldecode( $rel );
		if ( $rel === '' || strpos( $rel, '..' ) !== false ) {
			return '';
		}
		$content_folder = basename( WP_CONTENT_DIR );
		if ( stripos( $rel, $content_folder . '/' ) !== 0 && stripos( $rel, $content_folder ) !== 0 ) {
			return '';
		}
		return wp_normalize_path( ABSPATH . $rel );
	}

    public function can_restore($attach_id) {
		$original_img_path = wp_get_original_image_path((int) $attach_id);
        $backup_img_path = preg_replace("/(\.(?!.*\.))/", '.bak.', $original_img_path);
        $can_restore = file_exists($backup_img_path);

        return $can_restore;
	}

    public function restore_attachment($attach_id, $is_bulk = false) {
		if ( ! function_exists( 'WP_Filesystem' ) ) {
			require_once ABSPATH . 'wp-admin/includes/file.php';
		}

		global $wp_filesystem;

		// Initialize the filesystem (this populates $wp_filesystem)
		WP_Filesystem();

		if ( ! $wp_filesystem || ! method_exists( $wp_filesystem, 'copy' ) ) {
			if ($is_bulk) {
				wp_die( 'Filesystem API is not available or failed to initialize.' );
			} else {
				return new \WP_Error('squeeze_filesystem_api_error', 'Filesystem API is not available or failed to initialize.');
			}
		}

        $original_img_path = wp_get_original_image_path($attach_id);
        $backup_img_path = preg_replace("/(\.(?!.*\.))/", '.bak.', $original_img_path);

		if (!file_exists($backup_img_path)) {
			$error_message = '❌ ' . esc_html__('Backup image not found', 'squeeze');
			if ($is_bulk) {
				wp_die(esc_html($error_message));
			} else {
				return new \WP_Error('squeeze_restore_attachment_failed', $error_message);
			}
			return false;
		}

		$backup_img = $wp_filesystem->copy($backup_img_path, $original_img_path, true);
		if (!$backup_img) {
			$error_message = '❌ ' . esc_html__('Restore original image failed', 'squeeze');
			if ($is_bulk) {
				wp_die(esc_html($error_message));
			} else {
				return new \WP_Error('squeeze_restore_attachment_failed', $error_message);
			}
			return false;
		}

        $attachment_data = wp_create_image_subsizes($original_img_path, $attach_id);
        if (!delete_post_meta($attach_id, "squeeze_is_compressed")) {
            return false;
        }

		$this->delete_attachment_size_meta( $attach_id );

        wp_delete_file($backup_img_path);
        $this->delete_webp_images($original_img_path, $attachment_data);

		// Imagick HEIC leftovers: orphan .heic beside the restored live file.
		$__dir         = trailingslashit( dirname( (string) $original_img_path ) );
		$__stem        = $this->strip_wp_big_image_suffix( pathinfo( (string) $original_img_path, PATHINFO_FILENAME ) );
		$__attach_base = wp_basename( (string) get_attached_file( (int) $attach_id ) );
		foreach ( array( 'heic', 'heif' ) as $__ext ) {
			$__heic = $__dir . $__stem . '.' . $__ext;
			if ( file_exists( $__heic ) && wp_basename( $__heic ) !== $__attach_base ) {
				wp_delete_file( $__heic );
			}
		}

        $uncompressed_images = $this->get_stats_option('uncompressed_images');
        update_option('squeeze_stats', array('uncompressed_images' => ++$uncompressed_images));
        return true;
    }

    public function delete_webp_images($original_img_path, $attachment_data) {
		$result = false;
		
		if (!is_array($attachment_data) || empty($attachment_data)) {
			return $result;
		}

        $original_filename = pathinfo($original_img_path, PATHINFO_BASENAME);

        $webp_path = $this->convert_image_path_to_webp_path($original_img_path);
        $result = wp_delete_file($webp_path . '.webp');

		// Big-image (-scaled) attachments also keep a full-size original_image sidecar
		// e.g. classic-car-4.jpg.webp beside classic-car-4-scaled.jpg.webp.
		if ( ! empty( $attachment_data['original_image'] ) && is_string( $attachment_data['original_image'] ) ) {
			$orig_basename = wp_basename( $attachment_data['original_image'] );
			if ( $orig_basename !== '' && $orig_basename !== $original_filename ) {
				$orig_abs     = trailingslashit( dirname( $original_img_path ) ) . $orig_basename;
				$orig_sidecar = $this->convert_image_path_to_webp_path( $orig_abs ) . '.webp';
				if ( file_exists( $orig_sidecar ) ) {
					wp_delete_file( $orig_sidecar );
				}
			}
		}

        foreach ($attachment_data['sizes'] as $size_data) {
            $webp_thumb_path = str_replace($original_filename, $size_data['file'] . '.webp', $original_img_path);
            $result = wp_delete_file($this->convert_image_path_to_webp_path($webp_thumb_path));
        }

        $webp_scaled_filename = pathinfo($attachment_data['file'], PATHINFO_BASENAME);
        $webp_scaled_path = $this->convert_image_path_to_webp_path(str_replace($original_filename, $webp_scaled_filename . '.webp', $original_img_path));
		
		if (file_exists($webp_scaled_path)) {
        	$result = wp_delete_file($webp_scaled_path);
		}

		return $result;
    }

    public function get_stats_option($option) {
		$stats = get_option('squeeze_stats');
		$option_value = isset($stats[$option]) ? $stats[$option] : 0;

		return $option_value;
	}

	/**
	 * When neither Direct WebP nor sidecar Auto-WebP is enabled, treat mode as Direct WebP.
	 * Matches get_webp_delivery_mode() UI fallback so runtime conversion agrees with the settings screen.
	 *
	 * @param array $options Raw squeeze_options (or a JS options subset).
	 * @return array
	 */
	public function normalize_webp_delivery_options( array $options ) {
		if ( empty( $options['direct_webp'] ) && empty( $options['auto_webp'] ) ) {
			$options['direct_webp']       = true;
			$options['auto_webp']         = false;
			$options['webp_replace_urls'] = false;
		}
		return $options;
	}

	public function get_option($option) {
		// Cache squeeze_options array per request to avoid repeated database queries
		// This prevents hundreds of get_option('squeeze_options') calls during bulk operations
		if (self::$cached_squeeze_options === null) {
			$raw = get_option('squeeze_options');
			self::$cached_squeeze_options = is_array( $raw ) ? $raw : array();
		}

		$options = self::$cached_squeeze_options;
		if ( in_array( $option, array( 'direct_webp', 'auto_webp', 'webp_replace_urls' ), true ) ) {
			$options = $this->normalize_webp_delivery_options( $options );
		}

		$option_value = array_key_exists( $option, $options ) ? $options[ $option ] : $this->get_default_value( $option );

		return $option_value;
	}

	public function set_options($options) {
		$default_options = $this->get_default_value('all', true);
		$options = wp_parse_args($options, $default_options);

		// Strip any keys not present in the known defaults — prevents option-injection attacks.
		$options = array_intersect_key( $options, $default_options );

		// Constrain compress_formats to the hardcoded constant so callers cannot introduce
		// arbitrary extensions (e.g. 'php') that would later be accepted as upload targets.
		if ( isset( $options['compress_formats'] ) && is_array( $options['compress_formats'] ) ) {
			$options['compress_formats'] = array_intersect_key(
				$options['compress_formats'],
				self::ALLOWED_IMAGE_FORMATS
			);
			if ( empty( $options['compress_formats'] ) ) {
				$options['compress_formats'] = self::ALLOWED_IMAGE_FORMATS;
			}
		}

		$result = update_option('squeeze_options', $options);
		
		// Clear the cache when options are updated
		if ($result) {
			self::$cached_squeeze_options = $options;
			// New settings may produce smaller output — let all previously-failed images be retried
			$this->clear_compression_failed_meta();
		}
		
		return $result;
	}

	private function clear_compression_failed_meta() {
		global $wpdb;
		$wpdb->delete( $wpdb->postmeta, array( 'meta_key' => 'squeeze_compression_failed' ) );
	}

	/**
	 * Opt-in cleanup of plugin metadata on uninstall.
	 * Static so it can be used with register_uninstall_hook (free) and Freemius after_uninstall (premium).
	 * Does not delete image files (originals, backups, or WebP copies).
	 */
	public static function uninstall_cleanup() {
		$options = \get_option( 'squeeze_options', array() );
		if ( empty( $options['clear_data_on_uninstall'] ) ) {
			return;
		}

		\delete_option( 'squeeze_options' );
		\delete_option( 'squeeze_stats' );
		\delete_option( 'squeeze_telemetry' );
		\delete_option( self::OPTION_HEIC_FORMAT_DEFAULTED );
		\delete_transient( 'squeeze_bulk_path' );
		\delete_transient( self::TRANSIENT_SITE_SAVINGS );
		self::$cached_squeeze_options = null;

		Logger::uninstall_delete();

		global $wpdb;
		$wpdb->delete( $wpdb->postmeta, array( 'meta_key' => 'squeeze_is_compressed' ) );
		$wpdb->delete( $wpdb->postmeta, array( 'meta_key' => 'squeeze_compression_failed' ) );
		$wpdb->delete( $wpdb->postmeta, array( 'meta_key' => self::META_SIZE_BEFORE ) );
		$wpdb->delete( $wpdb->postmeta, array( 'meta_key' => self::META_SIZE_AFTER ) );
	}

    public function get_comparison_table($sizes) {
		if (!is_array($sizes) || empty($sizes)) {
			return '';
		}

		//$table = print_r($sizes, true);
		$table = '<div class="squeeze-comparison-table">';
		$table .= '<table class="wp-list-table widefat striped">';
		$table .= '<thead><tr><th>'.esc_html__('Size Name', 'squeeze').'</th><th>'.esc_html__('Original Size', 'squeeze').'</th><th>'.esc_html__('Squeezed Size', 'squeeze').'</th><th>'.esc_html__('Savings', 'squeeze').' (%)</th></tr></thead>';
		$table .= '<tbody>';

		foreach ($sizes as $size_name => $size_data) {
			/*if (!isset($size_data['url'])) {
				continue;
			}*/
			//$size_filename = basename(sanitize_url($size_data['url']));
			$original_size = $size_data['original_size'];
			$compressed_size = $size_data['compressed_size'];

			if ($original_size <= 0) {
				$savings_percent = esc_html__('N/A', 'squeeze');
				$savings_class = '';
			} else {
				$savings = $original_size - $compressed_size;
				$savings_percent = round(($savings / $original_size) * 100, 2) . '%';
				$savings_class = $savings > 0 ? 'squeeze-savings-positive' : 'squeeze-savings-negative';
			}

			$table .= '<tr>';
			$table .= '<td><strong>'.$size_name.'</strong></td>';
			$table .= '<td>'.($original_size > 0 ? size_format($original_size, 0) : esc_html__('N/A', 'squeeze')).'</td>';
			$table .= '<td>'.size_format($compressed_size, 0).'</td>';
			$table .= '<td><span class="squeeze-savings-label '.$savings_class.'">'.$savings_percent.'</span></td>';
			$table .= '</tr>';
		}

		$table .= '</tbody></table></div>';

		return $table;
	}

    public function is_webp_replace_urls() {
		$is_auto_webp = $this->get_option('auto_webp');
		$is_webp_replace_urls = $this->get_option('webp_replace_urls');

		if (!$is_auto_webp || !$is_webp_replace_urls) {
			return false;
		}
		
		return true;
	}

    public function get_image_formats($return_mimes = false, $custom_formats = []) {
		$allowed_image_formats = empty($custom_formats) ? $this->get_option('compress_formats') : $custom_formats;

		// Intersect with the hardcoded constant so a polluted option can never introduce
		// non-image extensions (e.g. 'php') into the upload allowlist.
		if ( is_array( $allowed_image_formats ) ) {
			$allowed_image_formats = array_intersect_key( $allowed_image_formats, self::ALLOWED_IMAGE_FORMATS );
		}
		if ( empty( $allowed_image_formats ) ) {
			$allowed_image_formats = self::ALLOWED_IMAGE_FORMATS;
		}

		$allowed_image_formats = array_keys($allowed_image_formats);

		// make values the same as keys
		$allowed_image_formats = array_combine($allowed_image_formats, $allowed_image_formats);

		if ($return_mimes) {
			$allowed_image_formats = array_map(function($format) {
				$format = $format === 'jpg' ? 'jpeg' : $format; // handle jpg/jpeg mime type
				return 'image/'.$format;
			}, $allowed_image_formats);
		}

		return $allowed_image_formats;
	}

	/**
	 * HEIC/HEIF mime types WordPress may store for iPhone uploads.
	 *
	 * @param string $mime Attachment mime type.
	 * @return bool
	 */
	public function is_heic_mime( $mime ) {
		$mime = strtolower( (string) $mime );
		return (bool) preg_match( '/^image\/(heic|heif)(-sequence)?$/', $mime );
	}

	/**
	 * Mimes that may show Squeeze UI (selected/allowed formats).
	 * HEIC/HEIF only when the HEIC format checkbox is enabled.
	 *
	 * @param string $mime Attachment mime type.
	 * @return bool
	 */
	public function is_ui_supported_image_mime( $mime ) {
		if ( $this->is_heic_mime( $mime ) ) {
			return $this->is_compress_format_enabled_for_mime( $mime );
		}
		$mimes = $this->get_image_formats( true, self::ALLOWED_IMAGE_FORMATS );
		return is_array( $mimes ) && in_array( $mime, $mimes, true );
	}

	/**
	 * Whether Squeeze is allowed to process this mime under current format checkboxes.
	 * HEIC requires the HEIC checkbox plus a JPEG or WebP target for client-side decode.
	 *
	 * @param string $mime Attachment mime type.
	 * @return bool
	 */
	public function is_compress_format_enabled_for_mime( $mime ) {
		$selected = $this->get_image_formats( true );
		if ( $this->is_heic_mime( $mime ) ) {
			$selected_keys = $this->get_image_formats( false );
			if ( ! is_array( $selected_keys ) || ! isset( $selected_keys['heic'] ) ) {
				return false;
			}
			return in_array( 'image/jpeg', $selected, true )
				|| in_array( 'image/webp', $selected, true );
		}
		return is_array( $selected ) && in_array( $mime, $selected, true );
	}

    public function get_total_images_count() {
		$total_images = $this->get_stats_option('total_images');

		if ($total_images > 0) {
			return $total_images;
		}

		$query_all = new \WP_Query(array(
			'post_type' => 'attachment',
			'post_status' => 'inherit',
			'post_mime_type' => $this->get_image_formats(true),
			'posts_per_page' => -1,
			'fields' => 'ids',
		));

		$total_images = $query_all->found_posts;

		$stats['total_images'] = $total_images;
		update_option('squeeze_stats', $stats);

		return $total_images;
	}

	/**
	 * Meta query for the Media Library "Non Squeezed Images" filter (list and grid).
	 *
	 * @return array<string, mixed>
	 */
	public function get_non_squeezed_media_meta_query() {
		return array(
			'relation' => 'AND',
			array(
				'relation' => 'OR',
				array(
					'key' => 'squeeze_is_compressed',
					'compare' => '!=',
					'value' => '1',
				),
				array(
					'key' => 'squeeze_is_compressed',
					'compare' => 'NOT EXISTS',
				),
			),
			array(
				'relation' => 'OR',
				array(
					'key' => 'squeeze_compression_failed',
					'compare' => 'NOT EXISTS',
				),
				array(
					'key' => 'squeeze_compression_failed',
					'value' => 'larger_than_original',
					'compare' => '!=',
				),
			),
		);
	}

	/**
	 * Meta query shared by bulk uncompressed image queries.
	 *
	 * @return array<string, mixed>
	 */
	public function get_uncompressed_meta_query() {
		return array(
			'relation' => 'AND',
			array(
				'relation' => 'OR',
				array(
					'key' => 'squeeze_is_compressed',
					'compare' => 'NOT EXISTS',
				),
				array(
					'key' => 'squeeze_is_compressed',
					'compare' => '!=',
					'value' => '1',
				),
			),
			array(
				'key' => 'squeeze_compression_failed',
				'compare' => 'NOT EXISTS',
			),
		);
	}

	/**
	 * @return array<string, mixed>
	 */
	private function get_uncompressed_images_query_args( $last_id = 0 ) {
		return array(
			'post_type'      => 'attachment',
			'post_status'    => 'inherit',
			'post_mime_type' => $this->get_image_formats( true ),
			'posts_per_page' => self::$MEDIA_PER_PAGE,
			'fields'         => 'ids',
			'orderby'        => 'ID',
			'order'          => 'DESC',
			'meta_query'     => $this->get_uncompressed_meta_query(),
			'squeeze_last_id' => $last_id,
		);
	}

    public function get_uncompressed_images_count() {
		$uncompressed_images = $this->get_stats_option('uncompressed_images');

		if ($uncompressed_images > 0) {
			return $uncompressed_images;
		}

		$args = $this->get_uncompressed_images_query_args();
		$args['posts_per_page'] = -1;
		$query_uncompressed = new \WP_Query( $args );

		$uncompressed_images = count( $this->filter_excluded_attachment_ids( $query_uncompressed->posts ) );

		$stats['uncompressed_images'] = $uncompressed_images;
		update_option('squeeze_stats', $stats);

		return $uncompressed_images;
	}

	public function get_images_from_last_id($where, $wp_query) {
		if ( $wp_query->get( 'squeeze_last_id' ) !== null && $wp_query->get( 'squeeze_last_id' ) > 0 ) {
			global $wpdb;
			$last = intval( $wp_query->get( 'squeeze_last_id' ) );
			$where .= $wpdb->prepare( " AND {$wpdb->posts}.ID < %d", $last );
		}
		return $where;
	}

    public function get_uncompressed_images( $last_id = 0 ) {
		$excluded_images = $this->get_excluded_images();
		$results         = array();
		$current_last_id = $last_id;
		// Cap how many batches we scan while backfilling after exclusions (~20 default pages of candidates).
		$max_iterations  = max( 2, (int) ceil( 1000 / self::$MEDIA_PER_PAGE ) );

		while ( count( $results ) < self::$MEDIA_PER_PAGE && $max_iterations-- > 0 ) {
			$query = new \WP_Query( $this->get_uncompressed_images_query_args( $current_last_id ) );
			$posts = $query->posts;

			if ( empty( $posts ) ) {
				break;
			}

			$batch = empty( $excluded_images )
				? $posts
				: $this->filter_excluded_attachment_ids( $posts, $excluded_images );

			$results = array_merge( $results, $batch );

			if ( count( $posts ) < self::$MEDIA_PER_PAGE ) {
				break;
			}

			$current_last_id = (int) end( $posts );
		}

		return array_slice( array_values( array_unique( array_map( 'intval', $results ) ) ), 0, self::$MEDIA_PER_PAGE );
	}

	public function get_total_images($paged = 1) {
		$args = array(
			'post_type' => 'attachment',
			'post_status' => 'inherit',
			'post_mime_type' => $this->get_image_formats(true),
			'posts_per_page' => self::$MEDIA_PER_PAGE,
			'paged' => $paged,
			'fields' => 'ids',
		);
	
		$query_all = new \WP_Query($args);
	
		return $query_all->posts;
	}

	public function get_hint($hint, $class = 'squeeze-hint') {
		return '<span class="' . esc_attr($class) . '">' . esc_html($hint) . '</span>';
	}

	/**
	 * Small “New” badge for settings field titles.
	 *
	 * @return string
	 */
	public function get_new_tag() {
		return '<span class="squeeze-option-new-tag">' . esc_html__( 'New', 'squeeze' ) . '</span>';
	}

	/**
	 * Parsed list of exclusion patterns (one per line in settings). Cached per request.
	 *
	 * @return string[]
	 */
	public function get_excluded_images() {
		if ( null !== self::$cached_excluded_images ) {
			return self::$cached_excluded_images;
		}

		$raw = $this->get_option( 'excluded_images' );
		if ( ! is_string( $raw ) || $raw === '' ) {
			self::$cached_excluded_images = array();
			return self::$cached_excluded_images;
		}

		$lines = explode( "\n", $raw );
		$lines = array_filter(
			array_map( 'trim', $lines ),
			static function ( $line ) {
				return $line !== '';
			}
		);

		self::$cached_excluded_images = array_values( $lines );
		return self::$cached_excluded_images;
	}

	/**
	 * Whether a URL or path matches any exclusion pattern (substring match, case-insensitive).
	 *
	 * @param string|null $image_path URL or path fragment.
	 * @param string[]|null $excluded_images Patterns from get_excluded_images(); null loads from options.
	 * @return array{is_excluded: true, exclude_reason: string}|false
	 */
	public function is_excluded_image( $image_path, $excluded_images = null ) {
		if ( ! $image_path ) {
			return false;
		}

		if ( null === $excluded_images ) {
			$excluded_images = $this->get_excluded_images();
		}

		if ( empty( $excluded_images ) ) {
			return false;
		}

		foreach ( $excluded_images as $excluded_image ) {
			$excluded_image = trim( $excluded_image );
			if ( $excluded_image === '' ) {
				continue;
			}
			if ( stripos( $image_path, $excluded_image ) !== false ) {
				return array(
					'is_excluded'      => true,
					'exclude_reason'   => $excluded_image,
				);
			}
		}

		return false;
	}

	/**
	 * Whether a media-library attachment matches excluded-images settings.
	 *
	 * @param int $attachment_id Attachment post ID.
	 * @param string[]|null $excluded_images Patterns from get_excluded_images(); null loads from options.
	 */
	public function is_attachment_excluded( $attachment_id, $excluded_images = null ) {
		if ( ! $attachment_id || 'attachment' !== get_post_type( $attachment_id ) ) {
			return false;
		}

		if ( null === $excluded_images ) {
			$excluded_images = $this->get_excluded_images();
		}

		if ( empty( $excluded_images ) ) {
			return false;
		}

		$candidates = array_filter(
			array(
				wp_get_attachment_url( $attachment_id ),
				wp_get_original_image_url( $attachment_id ),
				get_attached_file( $attachment_id ),
			)
		);

		$full_image = wp_get_attachment_image_src( $attachment_id, 'full' );
		if ( ! empty( $full_image[0] ) ) {
			$candidates[] = $full_image[0];
		}

		foreach ( array_unique( $candidates ) as $candidate ) {
			if ( $this->is_excluded_image( $candidate, $excluded_images ) ) {
				return true;
			}
		}

		return false;
	}

	/**
	 * @param int[] $attachment_ids
	 * @param string[]|null $excluded_images
	 * @return int[]
	 */
	public function filter_excluded_attachment_ids( array $attachment_ids, $excluded_images = null ) {
		if ( empty( $attachment_ids ) ) {
			return $attachment_ids;
		}

		if ( null === $excluded_images ) {
			$excluded_images = $this->get_excluded_images();
		}

		if ( empty( $excluded_images ) ) {
			return $attachment_ids;
		}

		return array_values(
			array_filter(
				$attachment_ids,
				function ( $attachment_id ) use ( $excluded_images ) {
					return ! $this->is_attachment_excluded( (int) $attachment_id, $excluded_images );
				}
			)
		);
	}

	public function clear_excluded_images_cache() {
		self::$cached_excluded_images = null;
	}

	public function clear_options_cache() {
		self::$cached_squeeze_options = null;
	}

	public function invalidate_uncompressed_stats_cache() {
		$stats = get_option( 'squeeze_stats', array() );
		if ( isset( $stats['uncompressed_images'] ) ) {
			unset( $stats['uncompressed_images'] );
			update_option( 'squeeze_stats', $stats );
		}
	}

	/**
	 * Ensure HEIC/HEIF is on by default for sites that saved formats before HEIC existed.
	 * Fresh installs already get heic via get_default_value() / ALLOWED_IMAGE_FORMATS.
	 * Runs once; later unchecks stay off.
	 */
	public function maybe_enable_default_heic_format() {
		if ( get_option( self::OPTION_HEIC_FORMAT_DEFAULTED, false ) ) {
			return;
		}

		$options = get_option( 'squeeze_options', null );
		if ( is_array( $options ) && isset( $options['compress_formats'] ) && is_array( $options['compress_formats'] )
			&& ! array_key_exists( 'heic', $options['compress_formats'] ) ) {
			$options['compress_formats']['heic'] = 'on';
			update_option( 'squeeze_options', $options );
			self::$cached_squeeze_options = $options;
		}

		update_option( self::OPTION_HEIC_FORMAT_DEFAULTED, 1, false );
	}

	public function get_default_value ( $option, $all = false ) {
		$options_defaults = apply_filters('squeeze_options_default', 
		array(
			// JPEG settings
			'jpeg_quality' => 80,
			'jpeg_baseline' => false,
			//'jpeg_arithmetic' => false,
			'jpeg_progressive' => true,
			'jpeg_optimize_coding' => true,
			'jpeg_smoothing' => 0,
			'jpeg_color_space' => 3,
			'jpeg_quant_table' => 3,
			'jpeg_trellis_multipass' => false,
			'jpeg_trellis_opt_zero' => false,
			'jpeg_trellis_opt_table' => false,
			'jpeg_trellis_loops' => 1,
			'jpeg_auto_subsample' => true,
			'jpeg_chroma_subsample' => 2,
			'jpeg_separate_chroma_quality' => false,
			'jpeg_chroma_quality' => 75,
	
			// PNG settings
			'png_level' => 2,
			'png_interlace' => false,
			'png_quality' => 0.7,
	
			// WEBP settings
			'webp_method' => 4,
			'webp_quality' => 80,
			'webp_lossless' => false,
			'webp_near_lossless' => 100,
	
			// AVIF settings
			'avif_cqLevel' => 70,
	
			// General settings
			'auto_compress' => true,
			'form_compress' => true,
			'auto_webp' => false, // needs to be false by default, because user has to save settings first in order to flush rewrite rules
			'webp_replace_urls' => false,
			'direct_webp' => true,
			'cdn_url' => '',
			'backup_original' => true,
			'clear_data_on_uninstall' => false,
			'logging_enabled' => true,
			'log_max_size_mb' => 50,
			'compress_formats' => self::ALLOWED_IMAGE_FORMATS,
			'compress_thumbs' => array('large' => 'on', 'full' => 'on'),
			'max_width' => '',
			'max_height' => '',
			'excluded_images' => '',
			'timeout' => 60,
			'restore_defaults' => false, // special option to trigger restore defaults
		)
		);
		if ($all) {
			return $options_defaults;
		}
		return in_array($option, array_keys($options_defaults)) ? $options_defaults[ $option ] : false;
	}

	public function get_thumb_sizes() {
		$sizes = wp_get_registered_image_subsizes();
		if ( !empty( $sizes ) && is_array( $sizes ) ) {
			// Add the scaled image size option if it fits the image dimensions
			$big_image_size_threshold = apply_filters('big_image_size_threshold', 2560);
			if ( $big_image_size_threshold ) {
				$sizes['full'] = array(
					'width' => $big_image_size_threshold,
					'height' => $big_image_size_threshold,
					'crop' => false,
				);
			}
		}
		return $sizes;
	}

	public function is_rest_enabled() {
		// Check if REST API is enabled
		if ( !function_exists( 'rest_get_server' ) || !rest_get_server() ) {
			return false;
		}

		return (bool) apply_filters( 'rest_enabled', true );
	}

	/**
	 * List Apache modules when PHP can report them (typically mod_php only).
	 *
	 * @return array|null Module list, or null when undetectable (CGI/FPM/nginx/etc.).
	 */
	public function apache_get_modules() {
		if ( ! function_exists( 'apache_get_modules' ) ) {
			return null;
		}
		return apache_get_modules();
	}

	/**
	 * Site-relative URI for the configured Media Library uploads directory.
	 * Uses wp_upload_dir() so custom UPLOADS / filters / multisite paths are respected.
	 *
	 * @return string e.g. /wp-content/uploads/ or /wp-content/uploads/sites/2/
	 */
	public function get_uploads_directory_uri() {
		$uploads = wp_upload_dir( null, false );
		if ( empty( $uploads['basedir'] ) ) {
			return $this->bulk_directory_uri_from_filesystem( trailingslashit( WP_CONTENT_DIR ) . 'uploads' );
		}
		return $this->bulk_directory_uri_from_filesystem( $uploads['basedir'] );
	}

	/**
	 * True when $path is a Media Library year or year/month folder under the uploads basedir
	 * (e.g. …/uploads/2024/ or …/uploads/2024/01/), including nested paths under YYYY/MM.
	 * Non-dated folders under uploads (elementor/, etc.) are not blocked.
	 *
	 * @param string $path Site-relative or absolute path (normalized internally).
	 * @return bool
	 */
	public function is_media_uploads_year_month_path( $path ) {
		$path        = $this->normalize_bulk_directory_storage_path( $path );
		$uploads_uri = $this->get_uploads_directory_uri();

		if ( '/' === $uploads_uri || 0 !== strpos( $path, $uploads_uri ) ) {
			return false;
		}

		$rel = substr( $path, strlen( $uploads_uri ) );
		if ( '' === $rel ) {
			return false;
		}

		// YYYY/ or YYYY/MM/ or YYYY/MM/…
		return (bool) preg_match( '#^\d{4}/(?:\d{2}(?:/|$)|$)#', $rel );
	}

	/**
	 * Convert a filesystem directory under ABSPATH to site-root-relative form (/wp-content/foo/).
	 *
	 * @param string $filesystem_dir Absolute directory path.
	 * @return string Leading slash, forward slashes, trailing slash (or '/' for site root).
	 */
	public function bulk_directory_uri_from_filesystem( $filesystem_dir ) {
		$abs_base = wp_normalize_path( ABSPATH );
		$full     = wp_normalize_path( rtrim( (string) $filesystem_dir, '/\\' ) );
		if ( strpos( $full, $abs_base ) !== 0 ) {
			$slash = preg_replace( '#/+#', '/', str_replace( '\\', '/', str_replace( ABSPATH, '/', (string) $filesystem_dir ) ) );
			if ( '/' === $slash || '' === $slash ) {
				return '/';
			}
			if ( '/' !== substr( $slash, 0, 1 ) ) {
				$slash = '/' . ltrim( $slash, '/' );
			}
			return substr( $slash, -1 ) === '/' ? $slash : $slash . '/';
		}
		$rel = substr( $full, strlen( $abs_base ) );
		$rel = trim( str_replace( '\\', '/', $rel ), '/' );
		return '' === $rel ? '/' : '/' . $rel . '/';
	}

	/**
	 * Turn browse API parentDir into a path relative to WP_CONTENT_DIR (uploads, themes/foo, or '').
	 *
	 * @param string $parent_directory Raw POST value (e.g. /wp-content/uploads/ or wp-content/uploads).
	 * @return string No leading/trailing slashes.
	 */
	public function bulk_parent_relative_to_content_dir( $parent_directory ) {
		$parent_directory = preg_replace( '#/+#', '/', str_replace( '\\', '/', (string) $parent_directory ) );
		$parent_directory = trim( $parent_directory, '/' );
		if ( '' === $parent_directory ) {
			return '';
		}
		if ( 'wp-content' === $parent_directory ) {
			return '';
		}
		if ( 0 === strpos( $parent_directory, 'wp-content/' ) ) {
			return trim( substr( $parent_directory, strlen( 'wp-content/' ) ), '/' );
		}
		return $parent_directory;
	}

	/**
	 * Normalize directory paths for bulk UI and JSON: never show filesystem absolute paths.
	 *
	 * @param string $path Raw path from transient, manual entry, etc.
	 * @return string Site-relative path like /wp-content/uploads/.
	 */
	public function normalize_bulk_directory_storage_path( $path ) {
		$path = trim( (string) $path );
		if ( '' === $path ) {
			return '/';
		}
		if ( preg_match( '#^https?://#i', $path ) ) {
			$parsed = wp_parse_url( $path );
			$path   = isset( $parsed['path'] ) ? $parsed['path'] : '/';
			$site   = wp_parse_url( home_url( '/' ), PHP_URL_PATH );
			if ( is_string( $site ) && strlen( $site ) > 1 ) {
				$site = untrailingslashit( $site );
				if ( $site && strpos( $path, $site . '/' ) === 0 ) {
					$path = substr( $path, strlen( $site ) );
				}
			}
		}
		$clean = preg_replace( '#/+#', '/', str_replace( '\\', '/', $path ) );
		$norm  = wp_normalize_path( $clean );
		$base  = wp_normalize_path( ABSPATH );
		if ( ( strlen( $norm ) >= 2 && ctype_alpha( $norm[0] ) && ':' === $norm[1] ) || ( strpos( $norm, $base ) === 0 ) ) {
			return $this->bulk_directory_uri_from_filesystem( $clean );
		}
		if ( '/' !== substr( $clean, 0, 1 ) ) {
			$clean = '/' . ltrim( $clean, '/' );
		}
		if ( '/' !== substr( $clean, -1 ) ) {
			$clean .= '/';
		}
		return $clean;
	}
}
