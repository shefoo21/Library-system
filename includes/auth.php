<?php
/**
 * Authentication Functions
 * Handles user authentication and session management
 */

require_once __DIR__ . '/database.php';

class Auth {
    private $db;

    public function __construct() {
        global $db;
        $this->db = $db;
    }

    /**
     * Hash password
     */
    public static function hashPassword($password) {
        return password_hash($password, PASSWORD_BCRYPT, ['cost' => PASSWORD_HASH_COST]);
    }

    /**
     * Verify password
     */
    public static function verifyPassword($password, $hash) {
        return password_verify($password, $hash);
    }

    /**
     * Register new user
     */
    public function register($username, $email, $password, $full_name, $phone = '', $address = '') {
        try {
            // Check if username exists
            $user = $this->db->getRow("SELECT user_id FROM users WHERE username = ?", [$username]);
            if ($user) {
                throw new Exception("Username already exists");
            }

            // Check if email exists
            $user = $this->db->getRow("SELECT user_id FROM users WHERE email = ?", [$email]);
            if ($user) {
                throw new Exception("Email already registered");
            }

            // Validate password strength
            if (strlen($password) < 6) {
                throw new Exception("Password must be at least 6 characters");
            }

            // Insert new user
            $hashed_password = self::hashPassword($password);
            
            $data = [
                'username' => $username,
                'email' => $email,
                'password' => $hashed_password,
                'full_name' => $full_name,
                'phone' => $phone,
                'address' => $address,
                'role' => 'member'
            ];

            $user_id = $this->db->insert('users', $data);
            
            return ['success' => true, 'user_id' => $user_id, 'message' => 'Registration successful'];
        } catch (Exception $e) {
            return ['success' => false, 'message' => $e->getMessage()];
        }
    }

    /**
     * Login user
     */
    public function login($username, $password, $remember_me = false) {
        try {
            // Get user from database
            $user = $this->db->getRow(
                "SELECT user_id, username, email, password, full_name, role, is_active FROM users WHERE username = ? OR email = ?",
                [$username, $username]
            );

            if (!$user) {
                throw new Exception("Invalid username or password");
            }

            if (!$user['is_active']) {
                throw new Exception("Your account has been deactivated");
            }

            // Verify password
            if (!self::verifyPassword($password, $user['password'])) {
                throw new Exception("Invalid username or password");
            }

            // Set session variables
            $_SESSION['user_id'] = $user['user_id'];
            $_SESSION['username'] = $user['username'];
            $_SESSION['full_name'] = $user['full_name'];
            $_SESSION['email'] = $user['email'];
            $_SESSION['role'] = $user['role'];
            $_SESSION['login_time'] = time();

            // Handle remember me
            if ($remember_me) {
                $token = bin2hex(random_bytes(32));
                setcookie('remember_me', $token, time() + REMEMBER_ME_DURATION, '/');
                
                // Store token in database
                $this->db->update('users', ['remember_token' => $token], ['user_id' => $user['user_id']]);
            }

            // Update last login
            $this->db->update('users', ['last_login' => date('Y-m-d H:i:s')], ['user_id' => $user['user_id']]);

            return ['success' => true, 'message' => 'Login successful', 'role' => $user['role']];
        } catch (Exception $e) {
            return ['success' => false, 'message' => $e->getMessage()];
        }
    }

    /**
     * Logout user
     */
    public function logout() {
        // Clear session
        session_destroy();
        
        // Clear remember me cookie
        setcookie('remember_me', '', time() - 3600, '/');
        
        return true;
    }

    /**
     * Check if user is logged in
     */
    public static function isLoggedIn() {
        return isset($_SESSION['user_id']);
    }

    /**
     * Get current user
     */
    public static function getCurrentUser() {
        if (self::isLoggedIn()) {
            return [
                'user_id' => $_SESSION['user_id'],
                'username' => $_SESSION['username'],
                'full_name' => $_SESSION['full_name'],
                'email' => $_SESSION['email'],
                'role' => $_SESSION['role']
            ];
        }
        return null;
    }

    /**
     * Check if user is admin
     */
    public static function isAdmin() {
        return self::isLoggedIn() && $_SESSION['role'] === 'admin';
    }

    /**
     * Require login
     */
    public static function requireLogin() {
        if (!self::isLoggedIn()) {
            header('Location: ' . SITE_URL . 'login.php');
            exit;
        }
    }

    /**
     * Require admin
     */
    public static function requireAdmin() {
        if (!self::isAdmin()) {
            header('Location: ' . SITE_URL . 'index.php');
            exit;
        }
    }

    /**
     * Check session timeout
     */
    public static function checkSessionTimeout() {
        if (self::isLoggedIn()) {
            $current_time = time();
            $login_time = $_SESSION['login_time'];

            if ($current_time - $login_time > SESSION_TIMEOUT) {
                self::logout();
                return false;
            }
            
            // Update login time
            $_SESSION['login_time'] = $current_time;
            return true;
        }
        return true;
    }

    /**
     * Change password
     */
    public function changePassword($user_id, $old_password, $new_password) {
        try {
            // Get user
            $user = $this->db->getRow("SELECT password FROM users WHERE user_id = ?", [$user_id]);
            
            if (!$user) {
                throw new Exception("User not found");
            }

            // Verify old password
            if (!self::verifyPassword($old_password, $user['password'])) {
                throw new Exception("Current password is incorrect");
            }

            // Validate new password
            if (strlen($new_password) < 6) {
                throw new Exception("New password must be at least 6 characters");
            }

            // Update password
            $hashed_password = self::hashPassword($new_password);
            $this->db->update('users', ['password' => $hashed_password], ['user_id' => $user_id]);

            return ['success' => true, 'message' => 'Password changed successfully'];
        } catch (Exception $e) {
            return ['success' => false, 'message' => $e->getMessage()];
        }
    }

    /**
     * Reset password (admin or forgot password)
     */
    public function resetPassword($email) {
        try {
            $user = $this->db->getRow("SELECT user_id, username FROM users WHERE email = ?", [$email]);
            
            if (!$user) {
                throw new Exception("Email not found in system");
            }

            // Generate reset token
            $reset_token = bin2hex(random_bytes(32));
            $token_expiry = date('Y-m-d H:i:s', time() + 3600); // 1 hour

            // Store token
            $this->db->update('users', [
                'reset_token' => $reset_token,
                'reset_token_expiry' => $token_expiry
            ], ['user_id' => $user['user_id']]);

            // In production, send email with reset link
            // For now, just return the token
            return [
                'success' => true,
                'message' => 'Reset token generated',
                'reset_token' => $reset_token
            ];
        } catch (Exception $e) {
            return ['success' => false, 'message' => $e->getMessage()];
        }
    }
}

// Create global auth instance
$auth = new Auth();

?>
