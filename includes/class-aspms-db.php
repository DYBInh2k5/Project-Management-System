<?php
/**
 * Database schema and helper methods for Agile Scrum PMS.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class ASPMS_DB {

	/**
	 * Get prefixed table name.
	 *
	 * @param string $name Short table name without prefix.
	 * @return string
	 */
	public static function table( $name ) {
		global $wpdb;
		return $wpdb->prefix . 'aspms_' . $name;
	}

	/**
	 * Create custom database tables using dbDelta.
	 */
	public static function create_tables() {
		global $wpdb;

		require_once ABSPATH . 'wp-admin/includes/upgrade.php';

		$charset_collate = $wpdb->get_charset_collate();

		$projects_table    = self::table( 'projects' );
		$sprints_table     = self::table( 'sprints' );
		$tasks_table       = self::table( 'tasks' );
		$logs_table        = self::table( 'activity_logs' );
		$comments_table    = self::table( 'comments' );
		$attachments_table = self::table( 'attachments' );
		$subtasks_table    = self::table( 'subtasks' );

		$sql_projects = "CREATE TABLE $projects_table (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			name varchar(191) NOT NULL,
			project_key varchar(20) NOT NULL,
			description text NULL,
			status varchar(32) NOT NULL DEFAULT 'active',
			owner_id bigint(20) unsigned NOT NULL DEFAULT 0,
			created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
			updated_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
			PRIMARY KEY  (id),
			UNIQUE KEY project_key (project_key)
		) $charset_collate;";

		$sql_sprints = "CREATE TABLE $sprints_table (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			project_id bigint(20) unsigned NOT NULL,
			name varchar(191) NOT NULL,
			goal text NULL,
			status varchar(32) NOT NULL DEFAULT 'planning',
			start_date date NULL,
			end_date date NULL,
			created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
			PRIMARY KEY  (id),
			KEY project_id (project_id),
			KEY status (status)
		) $charset_collate;";

		$sql_tasks = "CREATE TABLE $tasks_table (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			project_id bigint(20) unsigned NOT NULL,
			sprint_id bigint(20) unsigned NULL DEFAULT NULL,
			task_code varchar(32) NOT NULL DEFAULT '',
			title varchar(255) NOT NULL,
			description longtext NULL,
			type varchar(32) NOT NULL DEFAULT 'story',
			priority varchar(32) NOT NULL DEFAULT 'medium',
			status varchar(32) NOT NULL DEFAULT 'backlog',
			story_points int(11) NOT NULL DEFAULT 0,
			assignee_id bigint(20) unsigned NULL DEFAULT NULL,
			reporter_id bigint(20) unsigned NOT NULL DEFAULT 0,
			position int(11) NOT NULL DEFAULT 0,
			due_date date NULL,
			created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
			updated_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
			PRIMARY KEY  (id),
			KEY project_id (project_id),
			KEY sprint_id (sprint_id),
			KEY status (status),
			KEY assignee_id (assignee_id)
		) $charset_collate;";

		$sql_logs = "CREATE TABLE $logs_table (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			project_id bigint(20) unsigned NOT NULL,
			task_id bigint(20) unsigned NULL DEFAULT NULL,
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			action varchar(64) NOT NULL,
			details text NULL,
			created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
			PRIMARY KEY  (id),
			KEY project_id (project_id),
			KEY task_id (task_id)
		) $charset_collate;";

		$sql_comments = "CREATE TABLE $comments_table (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			task_id bigint(20) unsigned NOT NULL,
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			content text NOT NULL,
			created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
			PRIMARY KEY  (id),
			KEY task_id (task_id)
		) $charset_collate;";

		$sql_attachments = "CREATE TABLE $attachments_table (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			task_id bigint(20) unsigned NOT NULL,
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			file_name varchar(255) NOT NULL,
			file_url text NOT NULL,
			file_type varchar(100) NOT NULL DEFAULT '',
			created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
			PRIMARY KEY  (id),
			KEY task_id (task_id)
		) $charset_collate;";

		$sql_subtasks = "CREATE TABLE $subtasks_table (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			task_id bigint(20) unsigned NOT NULL,
			title varchar(255) NOT NULL,
			is_done tinyint(1) NOT NULL DEFAULT 0,
			created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
			PRIMARY KEY  (id),
			KEY task_id (task_id)
		) $charset_collate;";

		dbDelta( $sql_projects );
		dbDelta( $sql_sprints );
		dbDelta( $sql_tasks );
		dbDelta( $sql_logs );
		dbDelta( $sql_comments );
		dbDelta( $sql_attachments );
		dbDelta( $sql_subtasks );

		update_option( 'aspms_db_version', ASPMS_VERSION );
	}

	/**
	 * Ensure tables exist (useful when plugin is mounted without activation hook).
	 */
	public static function maybe_install() {
		if ( get_option( 'aspms_db_version' ) !== ASPMS_VERSION ) {
			self::create_tables();
			ASPMS_Seeder::seed_demo_data();
			ASPMS_App::ensure_frontend_page();
		}
	}

	/**
	 * Record an activity log entry.
	 *
	 * @param int      $project_id Project ID.
	 * @param int|null $task_id    Task ID.
	 * @param string   $action     Action slug.
	 * @param string   $details    Human-readable details.
	 */
	public static function log_activity( $project_id, $task_id, $action, $details ) {
		global $wpdb;
		$wpdb->insert(
			self::table( 'activity_logs' ),
			array(
				'project_id' => (int) $project_id,
				'task_id'    => $task_id ? (int) $task_id : null,
				'user_id'    => get_current_user_id(),
				'action'     => sanitize_text_field( $action ),
				'details'    => sanitize_text_field( $details ),
				'created_at' => current_time( 'mysql' ),
			),
			array( '%d', '%d', '%d', '%s', '%s', '%s' )
		);
	}
}
