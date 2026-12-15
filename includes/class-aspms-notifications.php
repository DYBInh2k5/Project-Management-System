<?php
/**
 * Email & Webhook (Slack/Discord) Notifications for Agile Scrum PMS.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class ASPMS_Notifications {

	const OPTION_KEY = 'aspms_notification_settings';

	/**
	 * Get notification settings.
	 *
	 * @return array
	 */
	public static function get_settings() {
		$defaults = array(
			'email_enabled' => true,
			'webhook_url'   => '',
		);
		$saved = get_option( self::OPTION_KEY, array() );
		return wp_parse_args( is_array( $saved ) ? $saved : array(), $defaults );
	}

	/**
	 * Save notification settings.
	 *
	 * @param array $data Settings data.
	 * @return array
	 */
	public static function save_settings( $data ) {
		$clean = array(
			'email_enabled' => ! empty( $data['email_enabled'] ),
			'webhook_url'   => esc_url_raw( $data['webhook_url'] ?? '' ),
		);
		update_option( self::OPTION_KEY, $clean );
		return $clean;
	}

	/**
	 * Notify when a task is assigned or status changes.
	 *
	 * @param array  $task    Task row.
	 * @param string $event   Event description.
	 * @param int    $user_id Target user ID for email (optional).
	 */
	public static function notify( $task, $event, $user_id = 0 ) {
		$settings = self::get_settings();
		$actor    = wp_get_current_user();
		$actor_name = $actor && $actor->ID ? ( $actor->display_name ?: $actor->user_login ) : 'Hệ thống';
		$message    = sprintf( '[%s] %s — bởi %s', $task['task_code'], $event, $actor_name );

		if ( ! empty( $settings['email_enabled'] ) && $user_id ) {
			$user = get_user_by( 'id', (int) $user_id );
			if ( $user && ! empty( $user->user_email ) ) {
				@wp_mail(
					$user->user_email,
					'[Agile Scrum PMS] ' . $task['task_code'] . ': ' . $task['title'],
					$message . "\n\nTiêu đề: " . $task['title']
				);
			}
		}

		if ( ! empty( $settings['webhook_url'] ) ) {
			self::send_webhook( $settings['webhook_url'], $message . ' | ' . $task['title'] );
		}
	}

	/**
	 * Send non-blocking webhook JSON payload (compatible with Slack & Discord).
	 *
	 * @param string $url     Webhook URL.
	 * @param string $content Message text.
	 * @param bool   $blocking Whether to wait for response (used for Test button).
	 * @return array|WP_Error
	 */
	public static function send_webhook( $url, $content, $blocking = false ) {
		return wp_remote_post(
			$url,
			array(
				'timeout'  => 5,
				'blocking' => $blocking,
				'headers'  => array( 'Content-Type' => 'application/json' ),
				'body'     => wp_json_encode(
					array(
						'text'    => $content,
						'content' => $content,
					)
				),
			)
		);
	}
}
