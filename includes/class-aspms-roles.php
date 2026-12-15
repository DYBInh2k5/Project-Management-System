<?php
/**
 * Scrum Role-Based Access Control for Agile Scrum PMS.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class ASPMS_Roles {

	/**
	 * Valid Scrum roles.
	 */
	const ROLES = array(
		'po'  => 'Product Owner',
		'sm'  => 'Scrum Master',
		'dev' => 'Developer / Member',
	);

	/**
	 * Get a user's Scrum role ('po', 'sm', or 'dev').
	 *
	 * @param int $user_id WordPress User ID.
	 * @return string
	 */
	public static function get_user_role( $user_id = 0 ) {
		$user_id = $user_id ?: get_current_user_id();
		if ( ! $user_id ) {
			return 'dev';
		}

		$saved = get_user_meta( $user_id, 'aspms_scrum_role', true );
		if ( $saved && isset( self::ROLES[ $saved ] ) ) {
			return $saved;
		}

		if ( user_can( $user_id, 'manage_options' ) ) {
			return 'po';
		}
		if ( user_can( $user_id, 'edit_others_posts' ) ) {
			return 'sm';
		}

		return 'dev';
	}

	/**
	 * Set a user's Scrum role.
	 *
	 * @param int    $user_id User ID.
	 * @param string $role    Role key ('po', 'sm', 'dev').
	 * @return bool
	 */
	public static function set_user_role( $user_id, $role ) {
		if ( ! isset( self::ROLES[ $role ] ) ) {
			return false;
		}
		update_user_meta( (int) $user_id, 'aspms_scrum_role', $role );
		return true;
	}

	/**
	 * Check if user can manage Projects, Sprints, and Settings (Admin, PO, or Scrum Master).
	 *
	 * @param int $user_id User ID.
	 * @return bool
	 */
	public static function can_manage_scrum( $user_id = 0 ) {
		$user_id = $user_id ?: get_current_user_id();
		if ( ! $user_id ) {
			return false;
		}
		if ( user_can( $user_id, 'manage_options' ) || user_can( $user_id, 'aspms_manage_scrum' ) ) {
			return true;
		}
		$role = self::get_user_role( $user_id );
		return in_array( $role, array( 'po', 'sm' ), true );
	}
}
