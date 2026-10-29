<?php
namespace SqueezeFree;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Opt-in anonymous usage telemetry (consent, site id, privacy copy, admin UI).
 *
 * Events are sent from admin JS to a first-party Worker only when allowed.
 * The PostHog project API key never ships in the plugin.
 */
class Telemetry {

	const OPTION_KEY     = 'squeeze_telemetry';
	const SCHEMA_VERSION = 1;
	const ENDPOINT       = 'https://telemetry.pluginarium.com';
	/**
	 * Shared ingest secret for the Worker (not the PostHog phc_ key). Rotate if abused.
	 */
	const INGEST_TOKEN = 'sqz_t_a8f3c1e92b7d4e06';
	const AJAX_ACTION  = 'squeeze_telemetry_decision';

	public function __construct() {
		add_action( 'admin_notices', array( $this, 'maybe_render_notice' ) );
		add_action( 'wp_ajax_' . self::AJAX_ACTION, array( $this, 'ajax_save_decision' ) );
		add_action( 'admin_init', array( $this, 'register_privacy_policy_content' ) );
	}

	/**
	 * @return array{opt_in:bool,decided_at:?int,version:int,sid:string}
	 */
	public static function get_state() {
		$stored = get_option( self::OPTION_KEY, null );
		$defaults = array(
			'opt_in'     => false,
			'decided_at' => null,
			'version'    => self::SCHEMA_VERSION,
			'sid'        => '',
		);

		if ( ! is_array( $stored ) ) {
			return $defaults;
		}

		$state = array_merge( $defaults, $stored );
		$state['opt_in']     = ! empty( $state['opt_in'] );
		$state['decided_at'] = null === $state['decided_at'] || '' === $state['decided_at']
			? null
			: (int) $state['decided_at'];
		$state['version']    = (int) $state['version'];
		$state['sid']        = is_string( $state['sid'] ) ? $state['sid'] : '';

		return $state;
	}

	/**
	 * Whether the admin has made an opt-in/out choice for the current schema version.
	 *
	 * @return bool
	 */
	public static function has_decided() {
		$state = self::get_state();
		if ( empty( $state['decided_at'] ) ) {
			return false;
		}
		return (int) $state['version'] === self::SCHEMA_VERSION;
	}

	/**
	 * @return bool
	 */
	public static function is_allowed() {
		if ( ! self::has_decided() ) {
			return false;
		}
		$state = self::get_state();
		return ! empty( $state['opt_in'] );
	}

	/**
	 * Persist Share / No thanks (or settings checkbox).
	 *
	 * @param bool $opt_in Whether the site shares anonymous usage data.
	 * @return array Updated state.
	 */
	public static function save_decision( $opt_in ) {
		$state               = self::get_state();
		$state['opt_in']     = (bool) $opt_in;
		$state['decided_at'] = time();
		$state['version']    = self::SCHEMA_VERSION;

		// Anonymized site id is created only when the admin opts in (privacy by design).
		if ( $state['opt_in'] && '' === $state['sid'] ) {
			$state['sid'] = self::generate_sid();
		}

		update_option( self::OPTION_KEY, $state, false );

		return $state;
	}

	/**
	 * Stored anonymized site id, or empty string until the admin opts in.
	 *
	 * @return string
	 */
	public static function get_sid() {
		$state = self::get_state();
		return is_string( $state['sid'] ) ? $state['sid'] : '';
	}

	/**
	 * @return string
	 */
	private static function generate_sid() {
		return substr( hash_hmac( 'sha256', home_url(), wp_salt( 'auth' ) ), 0, 16 );
	}

	/**
	 * Args for wp_localize_script.
	 *
	 * - admin: endpoint + ingest token (needed so opt-in can flush without reload); sid only when opted in.
	 * - public: no ingest credentials (front-end form/Voxel pages must not expose the write token).
	 *
	 * @param string $context 'admin' or 'public'.
	 * @return array<string, mixed>
	 */
	public static function get_localize_args( $context = 'admin' ) {
		$edition = 'free';
		if ( function_exists( __NAMESPACE__ . '\\squeeze_freemius' ) && squeeze_freemius()->is__premium_only() ) {
			$edition = 'premium';
		}

		$args = array(
			'allowed'  => false,
			'endpoint' => '',
			'token'    => '',
			'sid'      => '',
			'version'  => SqueezeInit::VERSION,
			'edition'  => $edition,
			'decided'  => self::has_decided(),
		);

		if ( 'public' === $context ) {
			return $args;
		}

		$args['allowed']  = self::is_allowed();
		$args['endpoint'] = self::ENDPOINT;
		$args['token']    = self::INGEST_TOKEN;
		$args['sid']      = self::is_allowed() ? self::get_sid() : '';

		return $args;
	}

	/**
	 * Suggested privacy policy paragraph for Tools → Privacy.
	 */
	public function register_privacy_policy_content() {
		if ( ! function_exists( 'wp_add_privacy_policy_content' ) ) {
			return;
		}

		$content = '<p>' . __(
			'If you opt in under Settings → Squeeze, Squeeze may send anonymous product usage events (for example a settings_saved snapshot when you save options, or that a bulk or single squeeze started or finished). Events include the plugin version, free or premium edition, and an anonymized site identifier. Image files, filenames, and media contents are not sent. Individual setting toggles are not reported until you save. Data is forwarded through a first-party endpoint on telemetry.pluginarium.com to PostHog (EU cloud) for aggregate product analytics. You can opt out at any time; sharing is off by default and never required to use Squeeze.',
			'squeeze'
		) . '</p>';

		wp_add_privacy_policy_content(
			__( 'Squeeze', 'squeeze' ),
			wp_kses_post( $content )
		);
	}

	/**
	 * Checkbox + blurb for the Basic settings sidebar.
	 */
	public static function render_settings_checkbox() {
		$allowed     = self::is_allowed();
		$privacy_url = 'https://pluginarium.com/squeeze/privacy-policy';
		?>
		<div class="squeeze-card squeeze-card--aside">
			<div class="squeeze-card-header">
				<h2 class="squeeze-card-title"><?php esc_html_e( 'Privacy', 'squeeze' ); ?> <?php echo SqueezeInit::$SqueezeHelpers->get_new_tag(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in get_new_tag() ?></h2>
			</div>
			<div class="squeeze-card-body">
				<p>
					<input
						type="checkbox"
						id="squeeze_telemetry_opt_in"
						class="squeeze-ios8-switch"
						<?php checked( $allowed ); ?>
					/>
					<label for="squeeze_telemetry_opt_in">
						<?php esc_html_e( 'Share anonymous usage data', 'squeeze' ); ?>
					</label>
				</p>
				<p class="description">
					<?php esc_html_e( 'Helps improve Squeeze. No images or filenames are sent. Off by default; you can change this anytime.', 'squeeze' ); ?>
					<a href="<?php echo esc_url( $privacy_url ); ?>" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Privacy Policy', 'squeeze' ); ?></a>
				</p>
			</div>
		</div>
		<script>
		(function () {
			const el = document.getElementById('squeeze_telemetry_opt_in');
			if (!el) return;
			el.addEventListener('change', function () {
				const optIn = el.checked;
				const body = new FormData();
				body.append('action', <?php echo wp_json_encode( self::AJAX_ACTION ); ?>);
				body.append('_ajax_nonce', <?php echo wp_json_encode( wp_create_nonce( 'squeeze-nonce' ) ); ?>);
				body.append('opt_in', optIn ? '1' : '0');
				fetch(<?php echo wp_json_encode( admin_url( 'admin-ajax.php' ) ); ?>, {
					method: 'POST',
					credentials: 'same-origin',
					body: body
				}).then(function (res) { return res.json(); }).then(function (payload) {
					const data = payload && payload.data ? payload.data : {};
					const tel = (typeof squeezeOptions !== 'undefined' && squeezeOptions) ? (squeezeOptions.telemetry = squeezeOptions.telemetry || {}) : null;
					if (tel) {
						tel.allowed = !!optIn;
						tel.decided = true;
						if (data.sid) {
							tel.sid = data.sid;
						}
					}
					const t = window.SqueezeTelemetry;
					if (!t) return;
					if (optIn) {
						t.setAllowed(true);
						t.track('telemetry_opt_in');
						t.flush();
					} else {
						t.setAllowed(false);
					}
				});
			});
		})();
		</script>
		<?php
	}

	/**
	 * Opt-in notice only on Squeeze settings / bulk screens while undecided.
	 */
	public function maybe_render_notice() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		if ( self::has_decided() ) {
			return;
		}
		if ( ! $this->is_target_screen() ) {
			return;
		}
		?>
		<div class="notice notice-info" id="squeeze-telemetry-notice">
			<p>
				<strong><?php esc_html_e( 'Help improve Squeeze?', 'squeeze' ); ?></strong>
				<?php esc_html_e( 'Share anonymous usage data (feature events only—no images or filenames). You can change this later under Settings → Squeeze.', 'squeeze' ); ?>
			</p>
			<p>
				<button type="button" class="button button-primary" data-squeeze-telemetry-opt="1">
					<?php esc_html_e( 'Share anonymous data', 'squeeze' ); ?>
				</button>
				&nbsp;
				<button type="button" class="button button-secondary" data-squeeze-telemetry-opt="0">
					<?php esc_html_e( 'No thanks', 'squeeze' ); ?>
				</button>
			</p>
		</div>
		<script>
		(function () {
			const notice = document.getElementById('squeeze-telemetry-notice');
			if (!notice) return;
			notice.addEventListener('click', function (e) {
				const btn = e.target.closest('[data-squeeze-telemetry-opt]');
				if (!btn) return;
				e.preventDefault();
				const optIn = btn.getAttribute('data-squeeze-telemetry-opt') === '1';
				const body = new FormData();
				body.append('action', <?php echo wp_json_encode( self::AJAX_ACTION ); ?>);
				body.append('_ajax_nonce', <?php echo wp_json_encode( wp_create_nonce( 'squeeze-nonce' ) ); ?>);
				body.append('opt_in', optIn ? '1' : '0');
				fetch(<?php echo wp_json_encode( admin_url( 'admin-ajax.php' ) ); ?>, {
					method: 'POST',
					credentials: 'same-origin',
					body: body
				}).then(function (res) { return res.json(); }).then(function (payload) {
					notice.style.display = 'none';
					const cb = document.getElementById('squeeze_telemetry_opt_in');
					if (cb) {
						cb.checked = optIn;
					}
					const data = payload && payload.data ? payload.data : {};
					const tel = (typeof squeezeOptions !== 'undefined' && squeezeOptions) ? (squeezeOptions.telemetry = squeezeOptions.telemetry || {}) : null;
					if (tel) {
						tel.allowed = !!optIn;
						tel.decided = true;
						if (data.sid) {
							tel.sid = data.sid;
						}
					}
					const t = window.SqueezeTelemetry;
					if (!t) return;
					if (optIn) {
						t.setAllowed(true);
						t.track('telemetry_opt_in');
						t.flush();
					} else {
						t.setAllowed(false);
					}
				}).catch(function () {
					notice.style.display = 'none';
				});
			});
		})();
		</script>
		<?php
	}

	/**
	 * @return bool
	 */
	private function is_target_screen() {
		if ( ! function_exists( 'get_current_screen' ) ) {
			return false;
		}
		$screen = get_current_screen();
		if ( ! $screen ) {
			return false;
		}
		return in_array(
			$screen->id,
			array(
				'settings_page_squeeze',
				'media_page_squeeze-bulk',
			),
			true
		);
	}

	public function ajax_save_decision() {
		check_ajax_referer( 'squeeze-nonce', '_ajax_nonce' );

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( null, 403 );
		}

		$opt_in = isset( $_POST['opt_in'] ) && '1' === (string) wp_unslash( $_POST['opt_in'] );
		$state  = self::save_decision( $opt_in );

		wp_send_json_success(
			array(
				'opt_in'     => ! empty( $state['opt_in'] ),
				'decided_at' => $state['decided_at'],
				'sid'        => ! empty( $state['opt_in'] ) && is_string( $state['sid'] ) ? $state['sid'] : '',
			)
		);
	}
}
