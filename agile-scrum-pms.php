<?php
/**
 * Plugin Name: Agile Scrum Project Management System
 * Plugin URI:  https://github.com/DYBInh2k5/Project-Management-System
 * Description: Hệ thống quản lý dự án theo mô hình Agile/Scrum (Dự án, Product Backlog, Sprint Planning, Kanban Board, Task Assignment, Theo dõi tiến độ).
 * Version:     1.0.0
 * Author:      DYBInh2k5
 * Text Domain: agile-scrum-pms
 * Requires PHP: 7.4
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ASPMS_VERSION', '1.2.0' );
define( 'ASPMS_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'ASPMS_PLUGIN_URL', plugin_dir_url( __FILE__ ) );

require_once ASPMS_PLUGIN_DIR . 'includes/class-aspms-db.php';
require_once ASPMS_PLUGIN_DIR . 'includes/class-aspms-roles.php';
require_once ASPMS_PLUGIN_DIR . 'includes/class-aspms-notifications.php';
require_once ASPMS_PLUGIN_DIR . 'includes/class-aspms-integrations.php';
require_once ASPMS_PLUGIN_DIR . 'includes/class-aspms-seeder.php';
require_once ASPMS_PLUGIN_DIR . 'includes/class-aspms-rest.php';
require_once ASPMS_PLUGIN_DIR . 'includes/class-aspms-app.php';

/**
 * Plugin activation hook.
 */
function aspms_activate() {
	ASPMS_DB::create_tables();
	ASPMS_Seeder::seed_demo_data();
	ASPMS_App::ensure_frontend_page();
	flush_rewrite_rules();
}
register_activation_hook( __FILE__, 'aspms_activate' );

/**
 * Initialize plugin components.
 */
function aspms_init() {
	ASPMS_Integrations::init();
	ASPMS_REST::init();
	ASPMS_App::init();
}
add_action( 'plugins_loaded', 'aspms_init' );
