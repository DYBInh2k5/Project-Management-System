<?php
/**
 * WordPress Plugin Integrations & Ecosystem Hooks for Agile Scrum PMS.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class ASPMS_Integrations {

	/**
	 * Initialize integration hooks with third-party WordPress plugins.
	 */
	public static function init() {
		// Grant aspms_manage_scrum capability to Administrator & Editor by default.
		add_action( 'init', array( __CLASS__, 'register_capabilities' ) );

		// Members plugin: register custom capability group & capabilities UI.
		add_action( 'members_register_cap_groups', array( __CLASS__, 'register_members_cap_group' ) );
		add_action( 'members_register_caps', array( __CLASS__, 'register_members_caps' ) );
	}

	/**
	 * Ensure default WordPress roles have aspms_manage_scrum capability.
	 */
	public static function register_capabilities() {
		if ( get_option( 'aspms_caps_version' ) === ASPMS_VERSION ) {
			return;
		}
		foreach ( array( 'administrator', 'editor' ) as $role_name ) {
			$role = get_role( $role_name );
			if ( $role && ! $role->has_cap( 'aspms_manage_scrum' ) ) {
				$role->add_cap( 'aspms_manage_scrum' );
			}
		}
		update_option( 'aspms_caps_version', ASPMS_VERSION );
	}

	/**
	 * Register capability group in the Members plugin UI.
	 */
	public static function register_members_cap_group() {
		if ( function_exists( 'members_register_cap_group' ) ) {
			members_register_cap_group(
				'aspms',
				array(
					'label'    => 'Agile Scrum PMS',
					'icon'     => 'dashicons-columns',
					'priority' => 30,
				)
			);
		}
	}

	/**
	 * Register capabilities in the Members plugin UI.
	 */
	public static function register_members_caps() {
		if ( function_exists( 'members_register_cap' ) ) {
			members_register_cap(
				'aspms_manage_scrum',
				array(
					'label' => 'Quản lý Dự án, Sprint & Cài đặt Scrum',
					'group' => 'aspms',
				)
			);
		}
	}

	/**
	 * Get project Wiki / Docs URL (integrates with BetterDocs or custom doc URL).
	 *
	 * @param int $project_id Project ID.
	 * @return string
	 */
	public static function get_project_wiki_url( $project_id ) {
		return (string) get_option( 'aspms_project_wiki_' . (int) $project_id, '' );
	}

	/**
	 * Save project Wiki / Docs URL.
	 *
	 * @param int    $project_id Project ID.
	 * @param string $url        Wiki URL.
	 */
	public static function set_project_wiki_url( $project_id, $url ) {
		update_option( 'aspms_project_wiki_' . (int) $project_id, esc_url_raw( $url ) );
	}

	/**
	 * Recommended WordPress plugins that integrate with Agile Scrum PMS.
	 */
	public static function get_recommended_plugins() {
		if ( ! function_exists( 'is_plugin_active' ) ) {
			require_once ABSPATH . 'wp-admin/includes/plugin.php';
		}

		$catalog = array(
			array(
				'slug'        => 'wp-mail-smtp',
				'file'        => 'wp-mail-smtp/wp_mail_smtp.php',
				'name'        => 'WP Mail SMTP',
				'category'    => 'Thông báo Email',
				'description' => 'Đảm bảo email giao việc (Task Assignment) và đổi trạng thái gửi qua Gmail/SMTP không bị vào Spam.',
			),
			array(
				'slug'        => 'members',
				'file'        => 'members/members.php',
				'name'        => 'Members (Phân quyền Role)',
				'category'    => 'Phân quyền',
				'description' => 'Đã kết nối nhóm quyền "Agile Scrum PMS" (aspms_manage_scrum) để phân quyền chi tiết theo Role.',
			),
			array(
				'slug'        => 'nextend-facebook-connect',
				'file'        => 'nextend-facebook-connect/nextend-facebook-connect.php',
				'name'        => 'Nextend Social Login',
				'category'    => 'Đăng nhập SSO',
				'description' => 'Tự động hiển thị nút đăng nhập Google/GitHub ở màn hình đăng nhập Frontend [agile_scrum_pms].',
			),
			array(
				'slug'        => 'betterdocs',
				'file'        => 'betterdocs/betterdocs.php',
				'name'        => 'BetterDocs (Wiki Dự án)',
				'category'    => 'Tài liệu / Wiki',
				'description' => 'Gắn link tài liệu BetterDocs trực tiếp vào từng dự án để team tra cứu SRS & API Docs.',
			),
			array(
				'slug'        => 'wp-webhooks',
				'file'        => 'wp-webhooks/wp-webhooks.php',
				'name'        => 'WP Webhooks / AutomatorWP',
				'category'    => 'Tự động hóa',
				'description' => 'Nhận sự kiện aspms_task_created, aspms_task_status_changed, aspms_sprint_started để tự động hóa.',
			),
		);

		foreach ( $catalog as &$item ) {
			$active              = function_exists( 'is_plugin_active' ) && is_plugin_active( $item['file'] );
			$installed           = file_exists( WP_PLUGIN_DIR . '/' . $item['file'] );
			$item['status']      = $active ? 'active' : ( $installed ? 'installed' : 'not_installed' );
			$item['install_url'] = admin_url( 'plugin-install.php?s=' . urlencode( $item['slug'] ) . '&tab=search&type=term' );
		}

		return $catalog;
	}
}
