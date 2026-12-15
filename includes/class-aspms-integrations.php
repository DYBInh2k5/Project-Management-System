<?php
/**
 * WordPress Plugin Integrations & Ecosystem Hooks for Agile Scrum PMS.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class ASPMS_Integrations {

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
				'description' => 'Tùy biến sâu các vai trò WordPress và cấp quyền aspms_manage_scrum cho từng nhóm nhân sự.',
			),
			array(
				'slug'        => 'nextend-facebook-connect',
				'file'        => 'nextend-facebook-connect/nextend-facebook-connect.php',
				'name'        => 'Nextend Social Login',
				'category'    => 'Đăng nhập SSO',
				'description' => 'Cho phép thành viên đăng nhập nhanh vào bảng Scrum bằng Google hoặc GitHub.',
			),
			array(
				'slug'        => 'betterdocs',
				'file'        => 'betterdocs/betterdocs.php',
				'name'        => 'BetterDocs (Wiki Dự án)',
				'category'    => 'Tài liệu / Wiki',
				'description' => 'Xây dựng tài liệu kỹ thuật, SRS và hướng dẫn nội bộ đi kèm với từng dự án.',
			),
			array(
				'slug'        => 'wp-webhooks',
				'file'        => 'wp-webhooks/wp-webhooks.php',
				'name'        => 'WP Webhooks / AutomatorWP',
				'category'    => 'Tự động hóa',
				'description' => 'Kết nối sự kiện aspms_task_status_changed với hơn 100+ ứng dụng (Google Sheets, Telegram, Zapier).',
			),
		);

		foreach ( $catalog as &$item ) {
			$active         = function_exists( 'is_plugin_active' ) && is_plugin_active( $item['file'] );
			$installed      = file_exists( WP_PLUGIN_DIR . '/' . $item['file'] );
			$item['status'] = $active ? 'active' : ( $installed ? 'installed' : 'not_installed' );
			$item['install_url'] = admin_url( 'plugin-install.php?s=' . urlencode( $item['slug'] ) . '&tab=search&type=term' );
		}

		return $catalog;
	}
}
