<?php
/**
 * REST API endpoints for Agile Scrum PMS.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class ASPMS_REST {

	const NAMESPACE = 'aspms/v1';

	/**
	 * Register REST routes.
	 */
	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'register_routes' ) );
	}

	/**
	 * Permission callback for authenticated users.
	 */
	public static function can_access() {
		return is_user_logged_in();
	}

	/**
	 * Permission callback for PO / Scrum Master / Admin actions.
	 */
	public static function can_manage_scrum() {
		return is_user_logged_in() && ASPMS_Roles::can_manage_scrum();
	}

	/**
	 * Register all routes.
	 */
	public static function register_routes() {
		// Projects.
		register_rest_route(
			self::NAMESPACE,
			'/projects',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'get_projects' ),
					'permission_callback' => array( __CLASS__, 'can_access' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, 'create_project' ),
					'permission_callback' => array( __CLASS__, 'can_manage_scrum' ),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/projects/(?P<id>\d+)',
			array(
				array(
					'methods'             => WP_REST_Server::EDITABLE,
					'callback'            => array( __CLASS__, 'update_project' ),
					'permission_callback' => array( __CLASS__, 'can_manage_scrum' ),
				),
				array(
					'methods'             => WP_REST_Server::DELETABLE,
					'callback'            => array( __CLASS__, 'delete_project' ),
					'permission_callback' => array( __CLASS__, 'can_manage_scrum' ),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/projects/(?P<id>\d+)/analytics',
			array(
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => array( __CLASS__, 'get_analytics' ),
				'permission_callback' => array( __CLASS__, 'can_access' ),
			)
		);

		// Sprints.
		register_rest_route(
			self::NAMESPACE,
			'/sprints',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'get_sprints' ),
					'permission_callback' => array( __CLASS__, 'can_access' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, 'create_sprint' ),
					'permission_callback' => array( __CLASS__, 'can_manage_scrum' ),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/sprints/(?P<id>\d+)',
			array(
				array(
					'methods'             => WP_REST_Server::EDITABLE,
					'callback'            => array( __CLASS__, 'update_sprint' ),
					'permission_callback' => array( __CLASS__, 'can_manage_scrum' ),
				),
				array(
					'methods'             => WP_REST_Server::DELETABLE,
					'callback'            => array( __CLASS__, 'delete_sprint' ),
					'permission_callback' => array( __CLASS__, 'can_manage_scrum' ),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/sprints/(?P<id>\d+)/start',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => array( __CLASS__, 'start_sprint' ),
				'permission_callback' => array( __CLASS__, 'can_manage_scrum' ),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/sprints/(?P<id>\d+)/complete',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => array( __CLASS__, 'complete_sprint' ),
				'permission_callback' => array( __CLASS__, 'can_manage_scrum' ),
			)
		);

		// Tasks.
		register_rest_route(
			self::NAMESPACE,
			'/tasks',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'get_tasks' ),
					'permission_callback' => array( __CLASS__, 'can_access' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, 'create_task' ),
					'permission_callback' => array( __CLASS__, 'can_access' ),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/tasks/reorder',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => array( __CLASS__, 'reorder_task' ),
				'permission_callback' => array( __CLASS__, 'can_access' ),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/tasks/(?P<id>\d+)',
			array(
				array(
					'methods'             => WP_REST_Server::EDITABLE,
					'callback'            => array( __CLASS__, 'update_task' ),
					'permission_callback' => array( __CLASS__, 'can_access' ),
				),
				array(
					'methods'             => WP_REST_Server::DELETABLE,
					'callback'            => array( __CLASS__, 'delete_task' ),
					'permission_callback' => array( __CLASS__, 'can_access' ),
				),
			)
		);

		// Users.
		register_rest_route(
			self::NAMESPACE,
			'/users',
			array(
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => array( __CLASS__, 'get_users' ),
				'permission_callback' => array( __CLASS__, 'can_access' ),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/users/(?P<id>\d+)/role',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => array( __CLASS__, 'update_user_role' ),
				'permission_callback' => array( __CLASS__, 'can_manage_scrum' ),
			)
		);

		// My Tasks across all projects.
		register_rest_route(
			self::NAMESPACE,
			'/my-tasks',
			array(
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => array( __CLASS__, 'get_my_tasks' ),
				'permission_callback' => array( __CLASS__, 'can_access' ),
			)
		);

		// Task Comments.
		register_rest_route(
			self::NAMESPACE,
			'/tasks/(?P<id>\d+)/comments',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'get_comments' ),
					'permission_callback' => array( __CLASS__, 'can_access' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, 'create_comment' ),
					'permission_callback' => array( __CLASS__, 'can_access' ),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/comments/(?P<id>\d+)',
			array(
				'methods'             => WP_REST_Server::DELETABLE,
				'callback'            => array( __CLASS__, 'delete_comment' ),
				'permission_callback' => array( __CLASS__, 'can_access' ),
			)
		);

		// Task Attachments.
		register_rest_route(
			self::NAMESPACE,
			'/tasks/(?P<id>\d+)/attachments',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'get_attachments' ),
					'permission_callback' => array( __CLASS__, 'can_access' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, 'create_attachment' ),
					'permission_callback' => array( __CLASS__, 'can_access' ),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/attachments/(?P<id>\d+)',
			array(
				'methods'             => WP_REST_Server::DELETABLE,
				'callback'            => array( __CLASS__, 'delete_attachment' ),
				'permission_callback' => array( __CLASS__, 'can_access' ),
			)
		);

		// Notification Settings.
		register_rest_route(
			self::NAMESPACE,
			'/settings',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'get_settings' ),
					'permission_callback' => array( __CLASS__, 'can_manage_scrum' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, 'save_settings' ),
					'permission_callback' => array( __CLASS__, 'can_manage_scrum' ),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/settings/test-webhook',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => array( __CLASS__, 'test_webhook' ),
				'permission_callback' => array( __CLASS__, 'can_manage_scrum' ),
			)
		);

		// Subtasks / Checklist.
		register_rest_route(
			self::NAMESPACE,
			'/tasks/(?P<id>\d+)/subtasks',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'get_subtasks' ),
					'permission_callback' => array( __CLASS__, 'can_access' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, 'create_subtask' ),
					'permission_callback' => array( __CLASS__, 'can_access' ),
				),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/subtasks/(?P<id>\d+)',
			array(
				array(
					'methods'             => WP_REST_Server::EDITABLE,
					'callback'            => array( __CLASS__, 'update_subtask' ),
					'permission_callback' => array( __CLASS__, 'can_access' ),
				),
				array(
					'methods'             => WP_REST_Server::DELETABLE,
					'callback'            => array( __CLASS__, 'delete_subtask' ),
					'permission_callback' => array( __CLASS__, 'can_access' ),
				),
			)
		);

		// Plugin Integrations & GitHub Webhook.
		register_rest_route(
			self::NAMESPACE,
			'/integrations',
			array(
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => array( __CLASS__, 'get_integrations' ),
				'permission_callback' => array( __CLASS__, 'can_manage_scrum' ),
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/webhooks/github',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => array( __CLASS__, 'handle_github_webhook' ),
				'permission_callback' => '__return_true',
			)
		);
	}

	/**
	 * List all projects with summary counts.
	 */
	public static function get_projects() {
		global $wpdb;
		$p_table = ASPMS_DB::table( 'projects' );
		$t_table = ASPMS_DB::table( 'tasks' );
		$s_table = ASPMS_DB::table( 'sprints' );

		$projects = $wpdb->get_results(
			"SELECT p.*,
				(SELECT COUNT(*) FROM $t_table t WHERE t.project_id = p.id) AS total_tasks,
				(SELECT COUNT(*) FROM $t_table t WHERE t.project_id = p.id AND t.status = 'done') AS done_tasks,
				(SELECT COUNT(*) FROM $s_table s WHERE s.project_id = p.id AND s.status = 'active') AS active_sprints
			FROM $p_table p
			ORDER BY p.id DESC",
			ARRAY_A
		);

		foreach ( $projects as &$p ) {
			$p['wiki_url'] = ASPMS_Integrations::get_project_wiki_url( $p['id'] );
		}

		return rest_ensure_response( $projects );
	}

	/**
	 * Create a new project.
	 */
	public static function create_project( WP_REST_Request $request ) {
		global $wpdb;
		$params = $request->get_json_params();

		$name = sanitize_text_field( $params['name'] ?? '' );
		$key  = strtoupper( preg_replace( '/[^A-Za-z0-9]/', '', $params['project_key'] ?? '' ) );
		if ( empty( $name ) || empty( $key ) ) {
			return new WP_Error( 'invalid_params', 'Tên dự án và Mã dự án (Key) là bắt buộc.', array( 'status' => 400 ) );
		}

		$p_table = ASPMS_DB::table( 'projects' );
		$exists  = $wpdb->get_var( $wpdb->prepare( "SELECT id FROM $p_table WHERE project_key = %s", $key ) );
		if ( $exists ) {
			return new WP_Error( 'duplicate_key', 'Mã dự án (Key) đã tồn tại.', array( 'status' => 409 ) );
		}

		$now = current_time( 'mysql' );
		$wpdb->insert(
			$p_table,
			array(
				'name'        => $name,
				'project_key' => substr( $key, 0, 20 ),
				'description' => sanitize_textarea_field( $params['description'] ?? '' ),
				'status'      => sanitize_text_field( $params['status'] ?? 'active' ),
				'owner_id'    => get_current_user_id(),
				'created_at'  => $now,
				'updated_at'  => $now,
			)
		);

		$id = (int) $wpdb->insert_id;
		if ( ! empty( $params['wiki_url'] ) ) {
			ASPMS_Integrations::set_project_wiki_url( $id, $params['wiki_url'] );
		}
		ASPMS_DB::log_activity( $id, null, 'project_created', "Tạo dự án mới: $name ($key)." );

		$project             = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $p_table WHERE id = %d", $id ), ARRAY_A );
		$project['wiki_url'] = ASPMS_Integrations::get_project_wiki_url( $id );
		return rest_ensure_response( $project );
	}

	/**
	 * Update a project.
	 */
	public static function update_project( WP_REST_Request $request ) {
		global $wpdb;
		$id     = (int) $request['id'];
		$params = $request->get_json_params();
		$table  = ASPMS_DB::table( 'projects' );

		$data = array( 'updated_at' => current_time( 'mysql' ) );
		if ( isset( $params['name'] ) ) {
			$data['name'] = sanitize_text_field( $params['name'] );
		}
		if ( isset( $params['description'] ) ) {
			$data['description'] = sanitize_textarea_field( $params['description'] );
		}
		if ( isset( $params['status'] ) ) {
			$data['status'] = sanitize_text_field( $params['status'] );
		}

		$wpdb->update( $table, $data, array( 'id' => $id ) );
		if ( array_key_exists( 'wiki_url', $params ) ) {
			ASPMS_Integrations::set_project_wiki_url( $id, (string) $params['wiki_url'] );
		}
		$project             = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $table WHERE id = %d", $id ), ARRAY_A );
		$project['wiki_url'] = ASPMS_Integrations::get_project_wiki_url( $id );
		return rest_ensure_response( $project );
	}

	/**
	 * Delete a project and its sprints, tasks, and logs.
	 */
	public static function delete_project( WP_REST_Request $request ) {
		global $wpdb;
		$id = (int) $request['id'];

		$wpdb->delete( ASPMS_DB::table( 'activity_logs' ), array( 'project_id' => $id ) );
		$wpdb->delete( ASPMS_DB::table( 'tasks' ), array( 'project_id' => $id ) );
		$wpdb->delete( ASPMS_DB::table( 'sprints' ), array( 'project_id' => $id ) );
		$wpdb->delete( ASPMS_DB::table( 'projects' ), array( 'id' => $id ) );

		return rest_ensure_response( array( 'deleted' => true, 'id' => $id ) );
	}

	/**
	 * Get sprints for a project.
	 */
	public static function get_sprints( WP_REST_Request $request ) {
		global $wpdb;
		$project_id = (int) $request->get_param( 'project_id' );
		$s_table    = ASPMS_DB::table( 'sprints' );
		$t_table    = ASPMS_DB::table( 'tasks' );

		$where = $project_id ? $wpdb->prepare( 'WHERE s.project_id = %d', $project_id ) : '';
		$rows  = $wpdb->get_results(
			"SELECT s.*,
				(SELECT COUNT(*) FROM $t_table t WHERE t.sprint_id = s.id) AS task_count,
				(SELECT COALESCE(SUM(t.story_points), 0) FROM $t_table t WHERE t.sprint_id = s.id) AS total_points,
				(SELECT COALESCE(SUM(t.story_points), 0) FROM $t_table t WHERE t.sprint_id = s.id AND t.status = 'done') AS done_points
			FROM $s_table s
			$where
			ORDER BY CASE s.status WHEN 'active' THEN 1 WHEN 'planning' THEN 2 ELSE 3 END, s.id DESC",
			ARRAY_A
		);

		return rest_ensure_response( $rows );
	}

	/**
	 * Create a sprint.
	 */
	public static function create_sprint( WP_REST_Request $request ) {
		global $wpdb;
		$params     = $request->get_json_params();
		$project_id = (int) ( $params['project_id'] ?? 0 );
		$name       = sanitize_text_field( $params['name'] ?? '' );

		if ( ! $project_id || empty( $name ) ) {
			return new WP_Error( 'invalid_params', 'Thiếu project_id hoặc tên Sprint.', array( 'status' => 400 ) );
		}

		$s_table = ASPMS_DB::table( 'sprints' );
		$wpdb->insert(
			$s_table,
			array(
				'project_id' => $project_id,
				'name'       => $name,
				'goal'       => sanitize_textarea_field( $params['goal'] ?? '' ),
				'status'     => 'planning',
				'start_date' => ! empty( $params['start_date'] ) ? sanitize_text_field( $params['start_date'] ) : null,
				'end_date'   => ! empty( $params['end_date'] ) ? sanitize_text_field( $params['end_date'] ) : null,
				'created_at' => current_time( 'mysql' ),
			)
		);

		$id = (int) $wpdb->insert_id;
		ASPMS_DB::log_activity( $project_id, null, 'sprint_created', "Tạo Sprint mới: $name." );

		$sprint = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $s_table WHERE id = %d", $id ), ARRAY_A );
		return rest_ensure_response( $sprint );
	}

	/**
	 * Update sprint.
	 */
	public static function update_sprint( WP_REST_Request $request ) {
		global $wpdb;
		$id      = (int) $request['id'];
		$params  = $request->get_json_params();
		$s_table = ASPMS_DB::table( 'sprints' );

		$data = array();
		foreach ( array( 'name', 'goal', 'start_date', 'end_date', 'status' ) as $field ) {
			if ( array_key_exists( $field, $params ) ) {
				$data[ $field ] = null === $params[ $field ] ? null : sanitize_text_field( $params[ $field ] );
			}
		}

		if ( ! empty( $data ) ) {
			$wpdb->update( $s_table, $data, array( 'id' => $id ) );
		}

		$sprint = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $s_table WHERE id = %d", $id ), ARRAY_A );
		return rest_ensure_response( $sprint );
	}

	/**
	 * Delete sprint (moves its tasks back to backlog).
	 */
	public static function delete_sprint( WP_REST_Request $request ) {
		global $wpdb;
		$id      = (int) $request['id'];
		$t_table = ASPMS_DB::table( 'tasks' );
		$s_table = ASPMS_DB::table( 'sprints' );

		$wpdb->query( $wpdb->prepare( "UPDATE $t_table SET sprint_id = NULL, status = 'backlog' WHERE sprint_id = %d", $id ) );
		$wpdb->delete( $s_table, array( 'id' => $id ) );

		return rest_ensure_response( array( 'deleted' => true, 'id' => $id ) );
	}

	/**
	 * Start a sprint (ensures only 1 active sprint per project).
	 */
	public static function start_sprint( WP_REST_Request $request ) {
		global $wpdb;
		$id      = (int) $request['id'];
		$s_table = ASPMS_DB::table( 'sprints' );
		$t_table = ASPMS_DB::table( 'tasks' );

		$sprint = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $s_table WHERE id = %d", $id ), ARRAY_A );
		if ( ! $sprint ) {
			return new WP_Error( 'not_found', 'Không tìm thấy Sprint.', array( 'status' => 404 ) );
		}

		// Complete any existing active sprint in this project? Or prevent if one is active.
		$active = $wpdb->get_var(
			$wpdb->prepare(
				"SELECT id FROM $s_table WHERE project_id = %d AND status = 'active' AND id != %d",
				$sprint['project_id'],
				$id
			)
		);
		if ( $active ) {
			return new WP_Error( 'active_sprint_exists', 'Dự án đang có một Sprint hoạt động. Vui lòng hoàn thành Sprint hiện tại trước.', array( 'status' => 409 ) );
		}

		$start = $sprint['start_date'] ?: current_time( 'Y-m-d' );
		$end   = $sprint['end_date'] ?: gmdate( 'Y-m-d', strtotime( '+14 days' ) );

		$wpdb->update(
			$s_table,
			array(
				'status'     => 'active',
				'start_date' => $start,
				'end_date'   => $end,
			),
			array( 'id' => $id )
		);

		// Move any 'backlog' status tasks in this sprint to 'todo'.
		$wpdb->query( $wpdb->prepare( "UPDATE $t_table SET status = 'todo' WHERE sprint_id = %d AND status = 'backlog'", $id ) );

		ASPMS_DB::log_activity( $sprint['project_id'], null, 'sprint_started', "Bắt đầu {$sprint['name']}." );

		return rest_ensure_response( $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $s_table WHERE id = %d", $id ), ARRAY_A ) );
	}

	/**
	 * Complete a sprint and move unfinished tasks back to Product Backlog.
	 */
	public static function complete_sprint( WP_REST_Request $request ) {
		global $wpdb;
		$id      = (int) $request['id'];
		$s_table = ASPMS_DB::table( 'sprints' );
		$t_table = ASPMS_DB::table( 'tasks' );

		$sprint = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $s_table WHERE id = %d", $id ), ARRAY_A );
		if ( ! $sprint ) {
			return new WP_Error( 'not_found', 'Không tìm thấy Sprint.', array( 'status' => 404 ) );
		}

		$wpdb->update( $s_table, array( 'status' => 'completed' ), array( 'id' => $id ) );

		// Move incomplete tasks back to Product Backlog.
		$moved = $wpdb->query(
			$wpdb->prepare(
				"UPDATE $t_table SET sprint_id = NULL, status = 'backlog' WHERE sprint_id = %d AND status != 'done'",
				$id
			)
		);

		ASPMS_DB::log_activity( $sprint['project_id'], null, 'sprint_completed', "Hoàn thành {$sprint['name']}. Chuyển $moved task chưa xong về Backlog." );

		return rest_ensure_response(
			array(
				'completed'   => true,
				'moved_tasks' => (int) $moved,
			)
		);
	}

	/**
	 * Get tasks for a project (optionally filtered by sprint_id).
	 */
	public static function get_tasks( WP_REST_Request $request ) {
		global $wpdb;
		$project_id = (int) $request->get_param( 'project_id' );
		$t_table    = ASPMS_DB::table( 'tasks' );

		$where = $project_id ? $wpdb->prepare( 'WHERE project_id = %d', $project_id ) : '';
		$tasks = $wpdb->get_results( "SELECT * FROM $t_table $where ORDER BY position ASC, id DESC", ARRAY_A );

		return rest_ensure_response( $tasks );
	}

	/**
	 * Create a task / user story.
	 */
	public static function create_task( WP_REST_Request $request ) {
		global $wpdb;
		$params     = $request->get_json_params();
		$project_id = (int) ( $params['project_id'] ?? 0 );
		$title      = sanitize_text_field( $params['title'] ?? '' );

		if ( ! $project_id || empty( $title ) ) {
			return new WP_Error( 'invalid_params', 'Thiếu project_id hoặc tiêu đề công việc.', array( 'status' => 400 ) );
		}

		$p_table = ASPMS_DB::table( 'projects' );
		$t_table = ASPMS_DB::table( 'tasks' );
		$project = $wpdb->get_row( $wpdb->prepare( "SELECT project_key FROM $p_table WHERE id = %d", $project_id ), ARRAY_A );
		$key     = $project ? $project['project_key'] : 'TASK';

		$existing_codes = $wpdb->get_col( $wpdb->prepare( "SELECT task_code FROM $t_table WHERE project_id = %d", $project_id ) );
		$max_num        = 0;
		foreach ( $existing_codes as $code ) {
			if ( preg_match( '/-(\d+)$/', (string) $code, $m ) ) {
				$max_num = max( $max_num, (int) $m[1] );
			}
		}
		$next_num  = $max_num + 1;
		$task_code = $key . '-' . $next_num;

		$sprint_id = ! empty( $params['sprint_id'] ) ? (int) $params['sprint_id'] : null;
		$status    = sanitize_text_field( $params['status'] ?? ( $sprint_id ? 'todo' : 'backlog' ) );
		$now       = current_time( 'mysql' );

		$wpdb->insert(
			$t_table,
			array(
				'project_id'   => $project_id,
				'sprint_id'    => $sprint_id,
				'task_code'    => $task_code,
				'title'        => $title,
				'description'  => sanitize_textarea_field( $params['description'] ?? '' ),
				'type'         => sanitize_text_field( $params['type'] ?? 'story' ),
				'priority'     => sanitize_text_field( $params['priority'] ?? 'medium' ),
				'status'       => $status,
				'story_points' => (int) ( $params['story_points'] ?? 3 ),
				'assignee_id'  => ! empty( $params['assignee_id'] ) ? (int) $params['assignee_id'] : null,
				'reporter_id'  => get_current_user_id(),
				'position'     => $next_num,
				'due_date'     => ! empty( $params['due_date'] ) ? sanitize_text_field( $params['due_date'] ) : null,
				'created_at'   => $now,
				'updated_at'   => $now,
			)
		);

		$id = (int) $wpdb->insert_id;
		ASPMS_DB::log_activity( $project_id, $id, 'task_created', "Tạo [$task_code] $title." );

		$created = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t_table WHERE id = %d", $id ), ARRAY_A );
		do_action( 'aspms_task_created', $created );
		return rest_ensure_response( $created );
	}

	/**
	 * Update a task.
	 */
	public static function update_task( WP_REST_Request $request ) {
		global $wpdb;
		$id      = (int) $request['id'];
		$params  = $request->get_json_params();
		$t_table = ASPMS_DB::table( 'tasks' );

		$old = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t_table WHERE id = %d", $id ), ARRAY_A );
		if ( ! $old ) {
			return new WP_Error( 'not_found', 'Không tìm thấy công việc.', array( 'status' => 404 ) );
		}

		$data = array( 'updated_at' => current_time( 'mysql' ) );

		$text_fields = array( 'title', 'type', 'priority', 'status', 'due_date' );
		foreach ( $text_fields as $field ) {
			if ( array_key_exists( $field, $params ) ) {
				$data[ $field ] = ( null === $params[ $field ] || '' === $params[ $field ] ) ? null : sanitize_text_field( $params[ $field ] );
			}
		}

		if ( array_key_exists( 'description', $params ) ) {
			$data['description'] = sanitize_textarea_field( $params['description'] );
		}
		if ( array_key_exists( 'story_points', $params ) ) {
			$data['story_points'] = (int) $params['story_points'];
		}
		if ( array_key_exists( 'sprint_id', $params ) ) {
			$data['sprint_id'] = ! empty( $params['sprint_id'] ) ? (int) $params['sprint_id'] : null;
			if ( null === $data['sprint_id'] && ! isset( $params['status'] ) ) {
				$data['status'] = 'backlog';
			} elseif ( null !== $data['sprint_id'] && 'backlog' === ( $data['status'] ?? $old['status'] ) ) {
				$data['status'] = 'todo';
			}
		}
		if ( array_key_exists( 'assignee_id', $params ) ) {
			$data['assignee_id'] = ! empty( $params['assignee_id'] ) ? (int) $params['assignee_id'] : null;
		}
		if ( array_key_exists( 'position', $params ) ) {
			$data['position'] = (int) $params['position'];
		}

		$wpdb->update( $t_table, $data, array( 'id' => $id ) );

		$updated = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t_table WHERE id = %d", $id ), ARRAY_A );

		if ( isset( $data['status'] ) && $data['status'] !== $old['status'] ) {
			ASPMS_DB::log_activity( $old['project_id'], $id, 'status_changed', "[{$old['task_code']}] chuyển trạng thái: {$old['status']} → {$data['status']}." );
			if ( in_array( $data['status'], array( 'in_review', 'done' ), true ) ) {
				ASPMS_Notifications::notify( $updated, "Chuyển trạng thái sang {$data['status']}", (int) $updated['reporter_id'] );
			}
		} elseif ( array_key_exists( 'assignee_id', $data ) && (int) $data['assignee_id'] !== (int) $old['assignee_id'] ) {
			ASPMS_DB::log_activity( $old['project_id'], $id, 'task_assigned', "[{$old['task_code']}] được phân công lại." );
			if ( ! empty( $data['assignee_id'] ) ) {
				ASPMS_Notifications::notify( $updated, 'Bạn vừa được giao công việc mới', (int) $data['assignee_id'] );
			}
		}

		return rest_ensure_response( $updated );
	}

	/**
	 * Reorder / move task (used by Kanban drag-and-drop and Sprint Planning).
	 */
	public static function reorder_task( WP_REST_Request $request ) {
		global $wpdb;
		$params  = $request->get_json_params();
		$task_id = (int) ( $params['task_id'] ?? 0 );
		$t_table = ASPMS_DB::table( 'tasks' );

		$old = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t_table WHERE id = %d", $task_id ), ARRAY_A );
		if ( ! $old ) {
			return new WP_Error( 'not_found', 'Không tìm thấy công việc.', array( 'status' => 404 ) );
		}

		$data = array( 'updated_at' => current_time( 'mysql' ) );
		if ( isset( $params['status'] ) ) {
			$data['status'] = sanitize_text_field( $params['status'] );
		}
		if ( array_key_exists( 'sprint_id', $params ) ) {
			$data['sprint_id'] = ! empty( $params['sprint_id'] ) ? (int) $params['sprint_id'] : null;
		}
		if ( isset( $params['position'] ) ) {
			$data['position'] = (int) $params['position'];
		}

		$wpdb->update( $t_table, $data, array( 'id' => $task_id ) );

		if ( isset( $data['status'] ) && $data['status'] !== $old['status'] ) {
			ASPMS_DB::log_activity( $old['project_id'], $task_id, 'status_changed', "[{$old['task_code']}] chuyển sang {$data['status']}." );
		}

		return rest_ensure_response( $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t_table WHERE id = %d", $task_id ), ARRAY_A ) );
	}

	/**
	 * Delete a task.
	 */
	public static function delete_task( WP_REST_Request $request ) {
		global $wpdb;
		$id = (int) $request['id'];
		$wpdb->delete( ASPMS_DB::table( 'tasks' ), array( 'id' => $id ) );
		return rest_ensure_response( array( 'deleted' => true, 'id' => $id ) );
	}

	/**
	 * Project analytics: progress, burndown, velocity, workload, recent activity.
	 */
	public static function get_analytics( WP_REST_Request $request ) {
		global $wpdb;
		$project_id = (int) $request['id'];
		$t_table    = ASPMS_DB::table( 'tasks' );
		$s_table    = ASPMS_DB::table( 'sprints' );
		$l_table    = ASPMS_DB::table( 'activity_logs' );

		$tasks   = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM $t_table WHERE project_id = %d", $project_id ), ARRAY_A );
		$sprints = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM $s_table WHERE project_id = %d ORDER BY id ASC", $project_id ), ARRAY_A );
		$logs    = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM $l_table WHERE project_id = %d ORDER BY id DESC LIMIT 12", $project_id ), ARRAY_A );

		$status_counts = array(
			'backlog'     => 0,
			'todo'        => 0,
			'in_progress' => 0,
			'in_review'   => 0,
			'done'        => 0,
		);
		$total_points  = 0;
		$done_points   = 0;
		$workload      = array();

		foreach ( $tasks as $t ) {
			$st = $t['status'];
			if ( isset( $status_counts[ $st ] ) ) {
				$status_counts[ $st ]++;
			}
			$pts           = (int) $t['story_points'];
			$total_points += $pts;
			if ( 'done' === $st ) {
				$done_points += $pts;
			}
			$uid = $t['assignee_id'] ? (int) $t['assignee_id'] : 0;
			if ( ! isset( $workload[ $uid ] ) ) {
				$workload[ $uid ] = array( 'user_id' => $uid, 'total' => 0, 'done' => 0, 'points' => 0 );
			}
			$workload[ $uid ]['total']++;
			$workload[ $uid ]['points'] += $pts;
			if ( 'done' === $st ) {
				$workload[ $uid ]['done']++;
			}
		}

		// Velocity per sprint.
		$velocity = array();
		foreach ( $sprints as $sp ) {
			$sp_total = 0;
			$sp_done  = 0;
			foreach ( $tasks as $t ) {
				if ( (int) $t['sprint_id'] === (int) $sp['id'] ) {
					$sp_total += (int) $t['story_points'];
					if ( 'done' === $t['status'] ) {
						$sp_done += (int) $t['story_points'];
					}
				}
			}
			$velocity[] = array(
				'id'           => (int) $sp['id'],
				'name'         => $sp['name'],
				'status'       => $sp['status'],
				'total_points' => $sp_total,
				'done_points'  => $sp_done,
			);
		}

		// Active sprint burndown data.
		$active_sprint = null;
		foreach ( $sprints as $sp ) {
			if ( 'active' === $sp['status'] ) {
				$active_sprint = $sp;
				break;
			}
		}

		$burndown = array();
		if ( $active_sprint ) {
			$sp_total = 0;
			$sp_done  = 0;
			foreach ( $tasks as $t ) {
				if ( (int) $t['sprint_id'] === (int) $active_sprint['id'] ) {
					$sp_total += (int) $t['story_points'];
					if ( 'done' === $t['status'] ) {
						$sp_done += (int) $t['story_points'];
					}
				}
			}
			$days         = 10;
			$start_ts     = $active_sprint['start_date'] ? strtotime( $active_sprint['start_date'] ) : strtotime( '-5 days' );
			$end_ts       = $active_sprint['end_date'] ? strtotime( $active_sprint['end_date'] ) : strtotime( '+5 days' );
			$total_days   = max( 2, (int) round( ( $end_ts - $start_ts ) / DAY_IN_SECONDS ) );
			$elapsed_days = max( 0, min( $total_days, (int) round( ( time() - $start_ts ) / DAY_IN_SECONDS ) ) );
			$remaining    = max( 0, $sp_total - $sp_done );

			for ( $d = 0; $d <= $total_days; $d++ ) {
				$ideal = round( $sp_total * ( 1 - ( $d / $total_days ) ), 1 );
				$actual = null;
				if ( $d <= $elapsed_days ) {
					$progress = $elapsed_days > 0 ? ( $d / $elapsed_days ) : 0;
					$actual   = round( $sp_total - ( $sp_done * $progress ), 1 );
				}
				$burndown[] = array(
					'day'    => 'Ngày ' . ( $d + 1 ),
					'ideal'  => $ideal,
					'actual' => $actual,
				);
			}
		}

		return rest_ensure_response(
			array(
				'total_tasks'   => count( $tasks ),
				'done_tasks'    => $status_counts['done'],
				'total_points'  => $total_points,
				'done_points'   => $done_points,
				'status_counts' => $status_counts,
				'workload'      => array_values( $workload ),
				'velocity'      => $velocity,
				'burndown'      => $burndown,
				'active_sprint' => $active_sprint,
				'logs'          => $logs,
			)
		);
	}

	/**
	 * List WordPress users for Task Assignment.
	 */
	public static function get_users() {
		$users = get_users(
			array(
				'fields' => array( 'ID', 'display_name', 'user_email', 'user_login' ),
				'number' => 50,
			)
		);

		$result = array();
		foreach ( $users as $u ) {
			$result[] = array(
				'id'         => (int) $u->ID,
				'name'       => $u->display_name ?: $u->user_login,
				'email'      => $u->user_email,
				'avatar'     => get_avatar_url( $u->ID, array( 'size' => 64 ) ),
				'scrum_role' => ASPMS_Roles::get_user_role( $u->ID ),
			);
		}

		return rest_ensure_response( $result );
	}

	/**
	 * Update a user's Scrum role.
	 */
	public static function update_user_role( WP_REST_Request $request ) {
		$user_id = (int) $request['id'];
		$params  = $request->get_json_params();
		$role    = sanitize_text_field( $params['role'] ?? '' );

		if ( ! ASPMS_Roles::set_user_role( $user_id, $role ) ) {
			return new WP_Error( 'invalid_role', 'Vai trò Scrum không hợp lệ.', array( 'status' => 400 ) );
		}

		return rest_ensure_response( array( 'user_id' => $user_id, 'scrum_role' => $role ) );
	}

	/**
	 * Get all tasks assigned to current user across all projects.
	 */
	public static function get_my_tasks() {
		global $wpdb;
		$uid     = get_current_user_id();
		$t_table = ASPMS_DB::table( 'tasks' );
		$p_table = ASPMS_DB::table( 'projects' );
		$s_table = ASPMS_DB::table( 'sprints' );

		$rows = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT t.*, p.name AS project_name, p.project_key, s.name AS sprint_name
				FROM $t_table t
				LEFT JOIN $p_table p ON p.id = t.project_id
				LEFT JOIN $s_table s ON s.id = t.sprint_id
				WHERE t.assignee_id = %d
				ORDER BY CASE t.status WHEN 'in_progress' THEN 1 WHEN 'in_review' THEN 2 WHEN 'todo' THEN 3 WHEN 'backlog' THEN 4 ELSE 5 END, t.due_date ASC, t.id DESC",
				$uid
			),
			ARRAY_A
		);

		return rest_ensure_response( $rows );
	}

	/**
	 * List comments for a task.
	 */
	public static function get_comments( WP_REST_Request $request ) {
		global $wpdb;
		$task_id = (int) $request['id'];
		$c_table = ASPMS_DB::table( 'comments' );

		$rows = $wpdb->get_results(
			$wpdb->prepare( "SELECT * FROM $c_table WHERE task_id = %d ORDER BY id ASC", $task_id ),
			ARRAY_A
		);

		foreach ( $rows as &$r ) {
			$u             = get_user_by( 'id', (int) $r['user_id'] );
			$r['user_name'] = $u ? ( $u->display_name ?: $u->user_login ) : 'Thành viên';
			$r['avatar']    = get_avatar_url( (int) $r['user_id'], array( 'size' => 48 ) );
		}

		return rest_ensure_response( $rows );
	}

	/**
	 * Add a comment to a task.
	 */
	public static function create_comment( WP_REST_Request $request ) {
		global $wpdb;
		$task_id = (int) $request['id'];
		$params  = $request->get_json_params();
		$content = sanitize_textarea_field( $params['content'] ?? '' );

		if ( empty( $content ) ) {
			return new WP_Error( 'empty_comment', 'Nội dung bình luận không được để trống.', array( 'status' => 400 ) );
		}

		$t_table = ASPMS_DB::table( 'tasks' );
		$task    = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t_table WHERE id = %d", $task_id ), ARRAY_A );
		if ( ! $task ) {
			return new WP_Error( 'not_found', 'Không tìm thấy công việc.', array( 'status' => 404 ) );
		}

		$c_table = ASPMS_DB::table( 'comments' );
		$uid     = get_current_user_id();
		$wpdb->insert(
			$c_table,
			array(
				'task_id'    => $task_id,
				'user_id'    => $uid,
				'content'    => $content,
				'created_at' => current_time( 'mysql' ),
			)
		);

		$id = (int) $wpdb->insert_id;
		ASPMS_DB::log_activity( $task['project_id'], $task_id, 'comment_added', "[{$task['task_code']}] có bình luận mới." );
		if ( ! empty( $task['assignee_id'] ) && (int) $task['assignee_id'] !== $uid ) {
			ASPMS_Notifications::notify( $task, 'Có bình luận mới: ' . wp_trim_words( $content, 12 ), (int) $task['assignee_id'] );
		}

		$row              = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $c_table WHERE id = %d", $id ), ARRAY_A );
		$u                = get_user_by( 'id', $uid );
		$row['user_name'] = $u ? ( $u->display_name ?: $u->user_login ) : 'Thành viên';
		$row['avatar']    = get_avatar_url( $uid, array( 'size' => 48 ) );

		return rest_ensure_response( $row );
	}

	/**
	 * Delete a comment.
	 */
	public static function delete_comment( WP_REST_Request $request ) {
		global $wpdb;
		$id = (int) $request['id'];
		$wpdb->delete( ASPMS_DB::table( 'comments' ), array( 'id' => $id ) );
		return rest_ensure_response( array( 'deleted' => true, 'id' => $id ) );
	}

	/**
	 * List attachments for a task.
	 */
	public static function get_attachments( WP_REST_Request $request ) {
		global $wpdb;
		$task_id = (int) $request['id'];
		$a_table = ASPMS_DB::table( 'attachments' );

		$rows = $wpdb->get_results(
			$wpdb->prepare( "SELECT * FROM $a_table WHERE task_id = %d ORDER BY id DESC", $task_id ),
			ARRAY_A
		);

		return rest_ensure_response( $rows );
	}

	/**
	 * Upload or attach a file to a task.
	 */
	public static function create_attachment( WP_REST_Request $request ) {
		global $wpdb;
		$task_id = (int) $request['id'];
		$t_table = ASPMS_DB::table( 'tasks' );
		$task    = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t_table WHERE id = %d", $task_id ), ARRAY_A );
		if ( ! $task ) {
			return new WP_Error( 'not_found', 'Không tìm thấy công việc.', array( 'status' => 404 ) );
		}

		$files     = $request->get_file_params();
		$file_name = '';
		$file_url  = '';
		$file_type = '';

		if ( ! empty( $files['file'] ) && ! empty( $files['file']['name'] ) ) {
			require_once ABSPATH . 'wp-admin/includes/file.php';
			$upload = wp_handle_upload( $files['file'], array( 'test_form' => false ) );
			if ( isset( $upload['error'] ) ) {
				return new WP_Error( 'upload_error', $upload['error'], array( 'status' => 400 ) );
			}
			$file_name = sanitize_file_name( $files['file']['name'] );
			$file_url  = esc_url_raw( $upload['url'] );
			$file_type = sanitize_text_field( $upload['type'] ?? '' );
		} else {
			$params    = $request->get_json_params();
			$file_name = sanitize_text_field( $params['file_name'] ?? '' );
			$file_url  = esc_url_raw( $params['file_url'] ?? '' );
			$file_type = sanitize_text_field( $params['file_type'] ?? 'link' );
		}

		if ( empty( $file_url ) ) {
			return new WP_Error( 'invalid_file', 'Vui lòng chọn tệp tải lên hoặc nhập URL hợp lệ.', array( 'status' => 400 ) );
		}

		$a_table = ASPMS_DB::table( 'attachments' );
		$wpdb->insert(
			$a_table,
			array(
				'task_id'    => $task_id,
				'user_id'    => get_current_user_id(),
				'file_name'  => $file_name ?: basename( $file_url ),
				'file_url'   => $file_url,
				'file_type'  => $file_type,
				'created_at' => current_time( 'mysql' ),
			)
		);

		$id = (int) $wpdb->insert_id;
		ASPMS_DB::log_activity( $task['project_id'], $task_id, 'attachment_added', "[{$task['task_code']}] đính kèm tệp {$file_name}." );

		return rest_ensure_response( $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $a_table WHERE id = %d", $id ), ARRAY_A ) );
	}

	/**
	 * Delete an attachment.
	 */
	public static function delete_attachment( WP_REST_Request $request ) {
		global $wpdb;
		$id = (int) $request['id'];
		$wpdb->delete( ASPMS_DB::table( 'attachments' ), array( 'id' => $id ) );
		return rest_ensure_response( array( 'deleted' => true, 'id' => $id ) );
	}

	/**
	 * Get notification settings.
	 */
	public static function get_settings() {
		return rest_ensure_response( ASPMS_Notifications::get_settings() );
	}

	/**
	 * Save notification settings.
	 */
	public static function save_settings( WP_REST_Request $request ) {
		$params = $request->get_json_params();
		return rest_ensure_response( ASPMS_Notifications::save_settings( is_array( $params ) ? $params : array() ) );
	}

	/**
	 * Send a test webhook notification.
	 */
	public static function test_webhook( WP_REST_Request $request ) {
		$params = $request->get_json_params();
		$url    = esc_url_raw( $params['webhook_url'] ?? ASPMS_Notifications::get_settings()['webhook_url'] );
		if ( empty( $url ) ) {
			return new WP_Error( 'missing_url', 'Chưa cấu hình Webhook URL.', array( 'status' => 400 ) );
		}
		$res = ASPMS_Notifications::send_webhook( $url, '[Agile Scrum PMS] Kiểm tra kết nối Webhook thành công!', true );
		if ( is_wp_error( $res ) ) {
			return new WP_Error( 'webhook_failed', $res->get_error_message(), array( 'status' => 500 ) );
		}
		return rest_ensure_response( array( 'sent' => true, 'code' => wp_remote_retrieve_response_code( $res ) ) );
	}

	/**
	 * List subtasks for a task.
	 */
	public static function get_subtasks( WP_REST_Request $request ) {
		global $wpdb;
		$task_id = (int) $request['id'];
		$table   = ASPMS_DB::table( 'subtasks' );
		$rows    = $wpdb->get_results(
			$wpdb->prepare( "SELECT * FROM $table WHERE task_id = %d ORDER BY id ASC", $task_id ),
			ARRAY_A
		);
		return rest_ensure_response( $rows );
	}

	/**
	 * Create a subtask.
	 */
	public static function create_subtask( WP_REST_Request $request ) {
		global $wpdb;
		$task_id = (int) $request['id'];
		$params  = $request->get_json_params();
		$title   = sanitize_text_field( $params['title'] ?? '' );
		if ( empty( $title ) ) {
			return new WP_Error( 'empty_title', 'Tiêu đề subtask không được để trống.', array( 'status' => 400 ) );
		}
		$table = ASPMS_DB::table( 'subtasks' );
		$wpdb->insert(
			$table,
			array(
				'task_id'    => $task_id,
				'title'      => $title,
				'is_done'    => 0,
				'created_at' => current_time( 'mysql' ),
			)
		);
		$id = (int) $wpdb->insert_id;
		return rest_ensure_response( $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $table WHERE id = %d", $id ), ARRAY_A ) );
	}

	/**
	 * Update subtask (toggle is_done or rename).
	 */
	public static function update_subtask( WP_REST_Request $request ) {
		global $wpdb;
		$id     = (int) $request['id'];
		$params = $request->get_json_params();
		$table  = ASPMS_DB::table( 'subtasks' );
		$data   = array();
		if ( array_key_exists( 'is_done', $params ) ) {
			$data['is_done'] = ! empty( $params['is_done'] ) ? 1 : 0;
		}
		if ( isset( $params['title'] ) ) {
			$data['title'] = sanitize_text_field( $params['title'] );
		}
		if ( ! empty( $data ) ) {
			$wpdb->update( $table, $data, array( 'id' => $id ) );
		}
		return rest_ensure_response( $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $table WHERE id = %d", $id ), ARRAY_A ) );
	}

	/**
	 * Delete a subtask.
	 */
	public static function delete_subtask( WP_REST_Request $request ) {
		global $wpdb;
		$id = (int) $request['id'];
		$wpdb->delete( ASPMS_DB::table( 'subtasks' ), array( 'id' => $id ) );
		return rest_ensure_response( array( 'deleted' => true, 'id' => $id ) );
	}

	/**
	 * Get WordPress plugin integration statuses and webhook URLs.
	 */
	public static function get_integrations() {
		return rest_ensure_response(
			array(
				'plugins'            => ASPMS_Integrations::get_recommended_plugins(),
				'github_webhook_url' => rest_url( self::NAMESPACE . '/webhooks/github' ),
			)
		);
	}

	/**
	 * Receive GitHub push/PR webhook and link commits to task codes (e.g. [ECOM-6]).
	 */
	public static function handle_github_webhook( WP_REST_Request $request ) {
		global $wpdb;
		$payload = $request->get_json_params();
		if ( empty( $payload ) || ! is_array( $payload ) ) {
			return rest_ensure_response( array( 'processed' => 0 ) );
		}

		$messages = array();
		if ( ! empty( $payload['commits'] ) && is_array( $payload['commits'] ) ) {
			foreach ( $payload['commits'] as $c ) {
				$messages[] = (string) ( $c['message'] ?? '' );
			}
		}
		if ( ! empty( $payload['pull_request']['title'] ) ) {
			$messages[] = (string) $payload['pull_request']['title'];
		}

		$t_table   = ASPMS_DB::table( 'tasks' );
		$processed = 0;
		foreach ( $messages as $msg ) {
			if ( preg_match_all( '/\b([A-Z]{2,10}-\d+)\b/', $msg, $matches ) ) {
				foreach ( array_unique( $matches[1] ) as $code ) {
					$task = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t_table WHERE task_code = %s", $code ), ARRAY_A );
					if ( $task ) {
						ASPMS_DB::log_activity( $task['project_id'], $task['id'], 'github_commit', "GitHub commit/PR nhắc tới [$code]: " . wp_trim_words( $msg, 15 ) );
						$processed++;
					}
				}
			}
		}

		return rest_ensure_response( array( 'processed' => $processed ) );
	}
}
