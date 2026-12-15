<?php
/**
 * Demo data seeder for Agile Scrum PMS.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class ASPMS_Seeder {

	/**
	 * Seed initial demo data if projects table is empty.
	 */
	public static function seed_demo_data() {
		global $wpdb;

		$projects_table = ASPMS_DB::table( 'projects' );
		$count          = (int) $wpdb->get_var( "SELECT COUNT(*) FROM $projects_table" );
		if ( $count > 0 ) {
			return;
		}

		$team_ids = self::ensure_demo_users();
		$po_id    = $team_ids[0];
		$sm_id    = $team_ids[1];
		$dev1_id  = $team_ids[2];
		$dev2_id  = $team_ids[3];

		$now = current_time( 'mysql' );

		// 1. Projects
		$wpdb->insert(
			$projects_table,
			array(
				'name'        => 'Hệ thống Thương mại Điện tử',
				'project_key' => 'ECOM',
				'description' => 'Xây dựng nền tảng bán hàng trực tuyến tích hợp thanh toán, giỏ hàng và quản lý đơn hàng theo quy trình Scrum.',
				'status'      => 'active',
				'owner_id'    => $po_id,
				'created_at'  => $now,
				'updated_at'  => $now,
			)
		);
		$ecom_id = (int) $wpdb->insert_id;

		$wpdb->insert(
			$projects_table,
			array(
				'name'        => 'Ứng dụng Mobile Banking',
				'project_key' => 'MOB',
				'description' => 'Phát triển ứng dụng ngân hàng số hỗ trợ chuyển khoản QR, sinh trắc học và thông báo biến động số dư.',
				'status'      => 'active',
				'owner_id'    => $sm_id,
				'created_at'  => $now,
				'updated_at'  => $now,
			)
		);
		$mob_id = (int) $wpdb->insert_id;

		// 2. Sprints for ECOM
		$sprints_table = ASPMS_DB::table( 'sprints' );

		$wpdb->insert(
			$sprints_table,
			array(
				'project_id' => $ecom_id,
				'name'       => 'Sprint 1: Khởi tạo & Xác thực',
				'goal'       => 'Hoàn thiện kiến trúc cơ sở dữ liệu, đăng ký/đăng nhập và phân quyền người dùng.',
				'status'     => 'completed',
				'start_date' => gmdate( 'Y-m-d', strtotime( '-21 days' ) ),
				'end_date'   => gmdate( 'Y-m-d', strtotime( '-8 days' ) ),
				'created_at' => $now,
			)
		);
		$sprint1_id = (int) $wpdb->insert_id;

		$wpdb->insert(
			$sprints_table,
			array(
				'project_id' => $ecom_id,
				'name'       => 'Sprint 2: Giỏ hàng & Thanh toán',
				'goal'       => 'Xây dựng luồng thêm vào giỏ hàng, tính phí vận chuyển và tích hợp cổng thanh toán.',
				'status'     => 'active',
				'start_date' => gmdate( 'Y-m-d', strtotime( '-5 days' ) ),
				'end_date'   => gmdate( 'Y-m-d', strtotime( '+9 days' ) ),
				'created_at' => $now,
			)
		);
		$sprint2_id = (int) $wpdb->insert_id;

		$wpdb->insert(
			$sprints_table,
			array(
				'project_id' => $ecom_id,
				'name'       => 'Sprint 3: Báo cáo & Tối ưu hiệu năng',
				'goal'       => 'Dashboard thống kê doanh thu, xuất báo cáo Excel và tối ưu tốc độ tải trang.',
				'status'     => 'planning',
				'start_date' => gmdate( 'Y-m-d', strtotime( '+10 days' ) ),
				'end_date'   => gmdate( 'Y-m-d', strtotime( '+24 days' ) ),
				'created_at' => $now,
			)
		);
		$sprint3_id = (int) $wpdb->insert_id;

		// Sprint for MOB
		$wpdb->insert(
			$sprints_table,
			array(
				'project_id' => $mob_id,
				'name'       => 'Sprint 1: Core UI & eKYC',
				'goal'       => 'Hoàn thiện màn hình chính và xác thực eKYC bằng CCCD.',
				'status'     => 'active',
				'start_date' => gmdate( 'Y-m-d', strtotime( '-3 days' ) ),
				'end_date'   => gmdate( 'Y-m-d', strtotime( '+11 days' ) ),
				'created_at' => $now,
			)
		);
		$mob_sprint_id = (int) $wpdb->insert_id;

		// 3. Tasks for ECOM
		$tasks_table = ASPMS_DB::table( 'tasks' );
		$ecom_tasks  = array(
			// Sprint 1 (Completed)
			array( $sprint1_id, 'ECOM-1', 'Thiết kế ERD và khởi tạo Database', 'Thiết kế các bảng users, products, orders, order_items.', 'task', 'high', 'done', 5, $dev1_id, 1 ),
			array( $sprint1_id, 'ECOM-2', 'Xây dựng API Đăng ký / Đăng nhập JWT', 'Hỗ trợ refresh token và bảo mật mật khẩu bằng Argon2.', 'story', 'critical', 'done', 8, $dev2_id, 2 ),
			array( $sprint1_id, 'ECOM-3', 'Phân quyền RBAC cho Admin và Khách hàng', 'Kiểm tra middleware cho các route quản trị.', 'story', 'high', 'done', 5, $dev1_id, 3 ),

			// Sprint 2 (Active)
			array( $sprint2_id, 'ECOM-4', 'Xây dựng UI trang Danh sách & Chi tiết sản phẩm', 'Hiển thị bộ lọc giá, danh mục, biến thể màu sắc/kích cỡ.', 'story', 'high', 'done', 8, $dev1_id, 1 ),
			array( $sprint2_id, 'ECOM-5', 'Chức năng Giỏ hàng đồng bộ LocalStorage & Server', 'Cho phép thêm, cập nhật số lượng và xóa sản phẩm trong giỏ.', 'story', 'critical', 'in_review', 5, $dev2_id, 2 ),
			array( $sprint2_id, 'ECOM-6', 'Tích hợp cổng thanh toán VNPay / MoMo', 'Xử lý webhook callback xác nhận trạng thái giao dịch.', 'story', 'critical', 'in_progress', 13, $dev1_id, 3 ),
			array( $sprint2_id, 'ECOM-7', 'Sửa lỗi tính sai thuế VAT khi áp dụng mã giảm giá', 'Khi coupon > 50% giá trị đơn hàng, tổng tiền bị âm.', 'bug', 'high', 'in_progress', 3, $dev2_id, 4 ),
			array( $sprint2_id, 'ECOM-8', 'Gửi email xác nhận đơn hàng tự động', 'Sử dụng template HTML responsive kèm mã QR tra cứu.', 'task', 'medium', 'todo', 3, $sm_id, 5 ),
			array( $sprint2_id, 'ECOM-9', 'Kiểm thử luồng Checkout End-to-End', 'Viết test case cho các kịch bản thanh toán thành công và thất bại.', 'task', 'medium', 'todo', 5, $dev2_id, 6 ),

			// Sprint 3 (Planning)
			array( $sprint3_id, 'ECOM-10', 'Biểu đồ doanh thu theo ngày/tháng', 'Hiển thị doanh thu thực nhận, đơn hủy và tỷ lệ chuyển đổi.', 'story', 'medium', 'todo', 8, $dev1_id, 1 ),

			// Product Backlog (sprint_id = null)
			array( null, 'ECOM-11', 'Hệ thống đánh giá & bình luận sản phẩm', 'Cho phép khách hàng đã mua hàng đánh giá 1-5 sao kèm ảnh.', 'story', 'medium', 'backlog', 8, null, 1 ),
			array( null, 'ECOM-12', 'Gợi ý sản phẩm tương tự bằng AI', 'Dựa trên lịch sử xem và giỏ hàng để đề xuất sản phẩm.', 'epic', 'low', 'backlog', 13, null, 2 ),
			array( null, 'ECOM-13', 'Tích hợp tra cứu vận đơn Giao Hàng Nhanh', 'Cập nhật trạng thái giao hàng realtime từ API đối tác.', 'story', 'high', 'backlog', 5, $dev2_id, 3 ),
			array( null, 'ECOM-14', 'Tối ưu SEO Meta tags và Sitemap XML', 'Tự động sinh sitemap cho toàn bộ sản phẩm và bài viết.', 'task', 'low', 'backlog', 3, null, 4 ),
		);

		foreach ( $ecom_tasks as $t ) {
			$wpdb->insert(
				$tasks_table,
				array(
					'project_id'   => $ecom_id,
					'sprint_id'    => $t[0],
					'task_code'    => $t[1],
					'title'        => $t[2],
					'description'  => $t[3],
					'type'         => $t[4],
					'priority'     => $t[5],
					'status'       => $t[6],
					'story_points' => $t[7],
					'assignee_id'  => $t[8],
					'reporter_id'  => $po_id,
					'position'     => $t[9],
					'due_date'     => gmdate( 'Y-m-d', strtotime( '+7 days' ) ),
					'created_at'   => $now,
					'updated_at'   => $now,
				)
			);
		}

		// Tasks for MOB
		$mob_tasks = array(
			array( $mob_sprint_id, 'MOB-1', 'Thiết kế màn hình Dashboard tài khoản', 'Hiển thị số dư, thẻ ảo và các tác vụ nhanh.', 'story', 'high', 'done', 5, $dev1_id, 1 ),
			array( $mob_sprint_id, 'MOB-2', 'Quét mã VietQR chuyển khoản nhanh', 'Tích hợp camera nhận diện mã QR ngân hàng.', 'story', 'critical', 'in_progress', 8, $dev2_id, 2 ),
			array( $mob_sprint_id, 'MOB-3', 'Xác thực FaceID / Vân tay khi chuyển tiền', 'Sử dụng Biometric API trên iOS và Android.', 'task', 'high', 'todo', 5, $dev1_id, 3 ),
			array( null, 'MOB-4', 'Thông báo biến động số dư qua Push Notification', 'Tích hợp Firebase Cloud Messaging.', 'story', 'medium', 'backlog', 5, null, 1 ),
		);

		foreach ( $mob_tasks as $t ) {
			$wpdb->insert(
				$tasks_table,
				array(
					'project_id'   => $mob_id,
					'sprint_id'    => $t[0],
					'task_code'    => $t[1],
					'title'        => $t[2],
					'description'  => $t[3],
					'type'         => $t[4],
					'priority'     => $t[5],
					'status'       => $t[6],
					'story_points' => $t[7],
					'assignee_id'  => $t[8],
					'reporter_id'  => $sm_id,
					'position'     => $t[9],
					'due_date'     => gmdate( 'Y-m-d', strtotime( '+10 days' ) ),
					'created_at'   => $now,
					'updated_at'   => $now,
				)
			);
		}

		ASPMS_DB::log_activity( $ecom_id, null, 'project_created', 'Khởi tạo dự án mẫu Hệ thống Thương mại Điện tử và Sprint 2.' );
		ASPMS_DB::log_activity( $ecom_id, null, 'sprint_started', 'Bắt đầu Sprint 2: Giỏ hàng & Thanh toán.' );
	}

	/**
	 * Ensure there are at least 4 assignable WordPress users for demo purposes.
	 *
	 * @return int[]
	 */
	private static function ensure_demo_users() {
		$existing = get_users(
			array(
				'fields' => 'ID',
				'number' => 4,
			)
		);

		$demo_members = array(
			array( 'user_login' => 'minh.po', 'display_name' => 'Nguyễn Minh (PO)', 'email' => 'minh.po@example.com', 'role' => 'editor' ),
			array( 'user_login' => 'lan.sm', 'display_name' => 'Trần Lan (Scrum Master)', 'email' => 'lan.sm@example.com', 'role' => 'editor' ),
			array( 'user_login' => 'hung.dev', 'display_name' => 'Lê Hùng (Backend Dev)', 'email' => 'hung.dev@example.com', 'role' => 'author' ),
			array( 'user_login' => 'thao.dev', 'display_name' => 'Phạm Thảo (Frontend Dev)', 'email' => 'thao.dev@example.com', 'role' => 'author' ),
		);

		$ids = array_map( 'intval', $existing );

		foreach ( $demo_members as $member ) {
			if ( count( $ids ) >= 4 ) {
				break;
			}
			$user = get_user_by( 'login', $member['user_login'] );
			if ( $user ) {
				if ( ! in_array( (int) $user->ID, $ids, true ) ) {
					$ids[] = (int) $user->ID;
				}
				continue;
			}
			$new_id = wp_insert_user(
				array(
					'user_login'   => $member['user_login'],
					'user_pass'    => wp_generate_password( 16 ),
					'user_email'   => $member['email'],
					'display_name' => $member['display_name'],
					'role'         => $member['role'],
				)
			);
			if ( ! is_wp_error( $new_id ) ) {
				$ids[] = (int) $new_id;
			}
		}

		while ( count( $ids ) < 4 ) {
			$ids[] = $ids[0] ?? 1;
		}

		return $ids;
	}
}
