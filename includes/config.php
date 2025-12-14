<?php
/**
 * Database Configuration File
 * This file contains database connection settings
 */

// Database Connection Parameters
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');  // Change this to your password
define('DB_NAME', 'misr_library');
define('DB_PORT', 3306);

// Site Configuration
define('SITE_NAME', 'Misr Library - Aswan');
define('SITE_URL', 'http://localhost/misr-library/');
define('ADMIN_EMAIL', 'admin@misrlibrary.eg');

// Session Configuration
define('SESSION_TIMEOUT', 3600); // 1 hour in seconds
define('REMEMBER_ME_DURATION', 2592000); // 30 days in seconds

// Security Configuration
define('PASSWORD_HASH_ALGORITHM', PASSWORD_BCRYPT);
define('PASSWORD_HASH_COST', 10);

// Fine Configuration
define('DAILY_FINE_RATE', 0.50); // EGP per day
define('MAX_BOOKS_PER_USER', 5); // Maximum books a user can borrow
define('BORROW_DURATION_DAYS', 14); // Default borrowing period

// File Upload Configuration
define('UPLOAD_DIR', __DIR__ . '/../assets/uploads/');
define('BOOK_COVER_DIR', __DIR__ . '/../assets/uploads/book-covers/');
define('USER_AVATAR_DIR', __DIR__ . '/../assets/uploads/user-avatars/');
define('MAX_FILE_SIZE', 5242880); // 5MB in bytes
define('ALLOWED_FILE_TYPES', ['jpg', 'jpeg', 'png', 'gif']);

// Email Configuration (if using email notifications)
define('MAIL_HOST', 'smtp.gmail.com');
define('MAIL_PORT', 587);
define('MAIL_USER', 'your-email@gmail.com');
define('MAIL_PASS', 'your-app-password');
define('MAIL_FROM_NAME', 'Misr Library');

// Error Reporting
error_reporting(E_ALL);
ini_set('display_errors', 0);  // Don't show errors in browser
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/errors.log');

// Timezone
date_default_timezone_set('Africa/Cairo');

// Enable CORS if needed
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Set content type
header('Content-Type: application/json; charset=utf-8');

// Set session configuration
ini_set('session.gc_maxlifetime', SESSION_TIMEOUT);
session_set_cookie_params([
    'lifetime' => SESSION_TIMEOUT,
    'path' => '/',
    'domain' => '',
    'secure' => false, // Set to true if using HTTPS
    'httponly' => true,
    'samesite' => 'Strict'
]);

// Start session
if (session_status() == PHP_SESSION_NONE) {
    session_start();
}

?>
