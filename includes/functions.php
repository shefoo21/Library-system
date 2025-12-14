<?php
/**
 * Common Functions
 * Utility functions used throughout the application
 */

require_once __DIR__ . '/database.php';

/**
 * Sanitize input
 */
function sanitize($input) {
    return htmlspecialchars(trim($input), ENT_QUOTES, 'UTF-8');
}

/**
 * Validate email
 */
function validateEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}

/**
 * Validate phone number
 */
function validatePhone($phone) {
    return preg_match('/^[0-9\+\-\(\)\s]{10,}$/', $phone);
}

/**
 * Format date
 */
function formatDate($date, $format = 'Y-m-d H:i:s') {
    if (empty($date)) return '';
    return date($format, strtotime($date));
}

/**
 * Get book availability status
 */
function getBookStatus($available_copies, $total_copies) {
    if ($available_copies > 0) {
        return [
            'status' => 'available',
            'class' => 'badge-success',
            'text' => 'Available (' . $available_copies . '/' . $total_copies . ')'
        ];
    }
    return [
        'status' => 'unavailable',
        'class' => 'badge-danger',
        'text' => 'Not Available'
    ];
}

/**
 * Calculate fine for overdue book
 */
function calculateFine($due_date, $return_date = null) {
    $return_date = $return_date ?? date('Y-m-d');
    $due = new DateTime($due_date);
    $returned = new DateTime($return_date);
    
    if ($returned <= $due) {
        return 0;
    }

    $interval = $returned->diff($due);
    $days_late = $interval->days;
    return $days_late * DAILY_FINE_RATE;
}

/**
 * Get days until due
 */
function getDaysUntilDue($due_date) {
    $due = new DateTime($due_date);
    $today = new DateTime();
    
    if ($due < $today) {
        $interval = $today->diff($due);
        return -$interval->days;
    } else {
        $interval = $due->diff($today);
        return $interval->days;
    }
}

/**
 * Upload file
 */
function uploadFile($file, $upload_dir, $allowed_types = ALLOWED_FILE_TYPES) {
    try {
        // Check if file was uploaded
        if (!isset($file['tmp_name']) || empty($file['tmp_name'])) {
            throw new Exception("No file uploaded");
        }

        // Check file size
        if ($file['size'] > MAX_FILE_SIZE) {
            throw new Exception("File size exceeds maximum limit of 5MB");
        }

        // Get file extension
        $file_ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

        // Check file type
        if (!in_array($file_ext, $allowed_types)) {
            throw new Exception("File type not allowed. Allowed types: " . implode(', ', $allowed_types));
        }

        // Create filename
        $filename = uniqid() . '_' . time() . '.' . $file_ext;
        $filepath = $upload_dir . $filename;

        // Create directory if not exists
        if (!is_dir($upload_dir)) {
            mkdir($upload_dir, 0755, true);
        }

        // Move uploaded file
        if (move_uploaded_file($file['tmp_name'], $filepath)) {
            return ['success' => true, 'filename' => $filename, 'path' => $filepath];
        } else {
            throw new Exception("Failed to upload file");
        }
    } catch (Exception $e) {
        return ['success' => false, 'message' => $e->getMessage()];
    }
}

/**
 * Generate pagination
 */
function getPagination($total_records, $records_per_page, $current_page = 1) {
    $total_pages = ceil($total_records / $records_per_page);
    $offset = ($current_page - 1) * $records_per_page;

    return [
        'total_records' => $total_records,
        'records_per_page' => $records_per_page,
        'current_page' => max(1, min($current_page, $total_pages)),
        'total_pages' => $total_pages,
        'offset' => $offset,
        'has_prev' => $current_page > 1,
        'has_next' => $current_page < $total_pages,
        'prev_page' => $current_page - 1,
        'next_page' => $current_page + 1
    ];
}

/**
 * Send JSON response
 */
function sendResponse($data, $status_code = 200) {
    http_response_code($status_code);
    echo json_encode($data);
    exit;
}

/**
 * Log activity
 */
function logActivity($user_id, $action, $entity_type, $entity_id, $old_value = null, $new_value = null) {
    global $db;
    
    try {
        $data = [
            'user_id' => $user_id,
            'action' => $action,
            'entity_type' => $entity_type,
            'entity_id' => $entity_id,
            'old_value' => $old_value,
            'new_value' => $new_value,
            'ip_address' => $_SERVER['REMOTE_ADDR'] ?? null
        ];

        $db->insert('audit_log', $data);
    } catch (Exception $e) {
        error_log("Log Activity Error: " . $e->getMessage());
    }
}

/**
 * Format currency
 */
function formatCurrency($amount, $currency = 'EGP') {
    return number_format($amount, 2) . ' ' . $currency;
}

/**
 * Get user's current borrowing count
 */
function getUserBorrowingCount($user_id) {
    global $db;
    
    $result = $db->getRow(
        "SELECT COUNT(*) as count FROM borrowing WHERE user_id = ? AND status = 'borrowed'",
        [$user_id]
    );

    return $result['count'] ?? 0;
}

/**
 * Check if user can borrow more books
 */
function canUserBorrow($user_id) {
    return getUserBorrowingCount($user_id) < MAX_BOOKS_PER_USER;
}

/**
 * Get user's unpaid penalties
 */
function getUserUnpaidPenalties($user_id) {
    global $db;
    
    $result = $db->getRow(
        "SELECT SUM(penalty_amount) as total FROM penalties 
         WHERE is_paid = FALSE AND borrow_id IN 
         (SELECT borrow_id FROM borrowing WHERE user_id = ?)",
        [$user_id]
    );

    return $result['total'] ?? 0;
}

/**
 * Generate rating stars
 */
function generateStars($rating, $max = 5) {
    $stars = '';
    for ($i = 1; $i <= $max; $i++) {
        if ($i <= $rating) {
            $stars .= '<i class="fas fa-star"></i>';
        } else {
            $stars .= '<i class="far fa-star"></i>';
        }
    }
    return $stars;
}

?>
