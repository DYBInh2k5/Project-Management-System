<?php
/**
 * Admin page & Frontend Shortcode shell for Agile Scrum PMS.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class ASPMS_App {

	/**
	 * Hook into WordPress.
	 */
	public static function init() {
		add_action( 'init', array( 'ASPMS_DB', 'maybe_install' ) );
		add_action( 'admin_menu', array( __CLASS__, 'register_admin_menu' ) );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'enqueue_admin_assets' ) );
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'enqueue_frontend_assets' ) );
		add_shortcode( 'agile_scrum_pms', array( __CLASS__, 'render_shortcode' ) );
	}

	/**
	 * Ensure a frontend page with the shortcode exists.
	 */
	public static function ensure_frontend_page() {
		$slug = 'agile-scrum-pms';
		$page = get_page_by_path( $slug );
		if ( ! $page ) {
			wp_insert_post(
				array(
					'post_title'   => 'Agile Scrum PMS',
					'post_name'    => $slug,
					'post_content' => '[agile_scrum_pms]',
					'post_status'  => 'publish',
					'post_type'    => 'page',
				)
			);
		}
	}

	/**
	 * Register WP Admin menu.
	 */
	public static function register_admin_menu() {
		add_menu_page(
			'Agile Scrum PMS',
			'Agile Scrum PMS',
			'read',
			'agile-scrum-pms',
			array( __CLASS__, 'render_admin_page' ),
			'dashicons-columns',
			26
		);
	}

	/**
	 * Enqueue assets on plugin admin page.
	 */
	public static function enqueue_admin_assets( $hook ) {
		if ( 'toplevel_page_agile-scrum-pms' !== $hook ) {
			return;
		}
		self::enqueue_shared_assets();
	}

	/**
	 * Enqueue assets on frontend when shortcode is present.
	 */
	public static function enqueue_frontend_assets() {
		global $post;
		if ( is_a( $post, 'WP_Post' ) && has_shortcode( $post->post_content, 'agile_scrum_pms' ) ) {
			self::enqueue_shared_assets();
		}
	}

	/**
	 * Shared CSS/JS enqueue + localized config.
	 */
	private static function enqueue_shared_assets() {
		wp_enqueue_style(
			'aspms-style',
			ASPMS_PLUGIN_URL . 'assets/css/aspms.css',
			array(),
			ASPMS_VERSION
		);

		wp_enqueue_script(
			'aspms-app',
			ASPMS_PLUGIN_URL . 'assets/js/aspms.js',
			array(),
			ASPMS_VERSION,
			true
		);

		$user = wp_get_current_user();
		wp_localize_script(
			'aspms-app',
			'ASPMS_CONFIG',
			array(
				'restUrl'     => esc_url_raw( rest_url( 'aspms/v1' ) ),
				'nonce'       => wp_create_nonce( 'wp_rest' ),
				'isLoggedIn'  => is_user_logged_in(),
				'loginUrl'    => esc_url_raw( wp_login_url( get_permalink() ?: admin_url( 'admin.php?page=agile-scrum-pms' ) ) ),
				'currentUser' => is_user_logged_in() ? array(
					'id'         => (int) $user->ID,
					'name'       => $user->display_name ?: $user->user_login,
					'avatar'     => get_avatar_url( $user->ID, array( 'size' => 64 ) ),
					'scrum_role' => ASPMS_Roles::get_user_role( $user->ID ),
					'can_manage' => ASPMS_Roles::can_manage_scrum( $user->ID ),
				) : null,
				'scrumRoles'  => ASPMS_Roles::ROLES,
			)
		);
	}

	/**
	 * Render WP Admin page.
	 */
	public static function render_admin_page() {
		echo '<div class="wrap aspms-wp-wrap">';
		echo self::get_app_markup();
		echo '</div>';
	}

	/**
	 * Render Frontend shortcode.
	 */
	public static function render_shortcode() {
		if ( ! is_user_logged_in() ) {
			$login_url    = esc_url( wp_login_url( get_permalink() ) );
			$social_login = shortcode_exists( 'nextend_social_login' ) ? '<div style="margin-top:12px">' . do_shortcode( '[nextend_social_login]' ) . '</div>' : '';
			return '<div class="aspms-login-gate">
				<div class="aspms-login-card">
					<h2>Agile Scrum Project Management</h2>
					<p>Vui lòng đăng nhập tài khoản WordPress để truy cập không gian làm việc Agile/Scrum.</p>
					<a class="aspms-btn aspms-btn-primary" href="' . $login_url . '">Đăng nhập ngay</a>
					' . $social_login . '
				</div>
			</div>';
		}

		return self::get_app_markup();
	}

	/**
	 * App root markup.
	 */
	private static function get_app_markup() {
		return '<div id="aspms-root" class="aspms-app">
			<div class="aspms-loading">Đang tải hệ thống Agile/Scrum...</div>
		</div>';
	}
}
