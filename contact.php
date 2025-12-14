<?php
/**
 * Contact Page
 * User contact form
 */

require_once __DIR__ . '/includes/config.php';
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/includes/functions.php';

Auth::checkSessionTimeout();
$user = Auth::getCurrentUser();

$error = '';
$success = '';

// Handle contact form submission
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    global $db;
    
    $sender_name = sanitize($_POST['name'] ?? '');
    $sender_email = sanitize($_POST['email'] ?? '');
    $subject = sanitize($_POST['subject'] ?? '');
    $message = sanitize($_POST['message'] ?? '');
    $user_id = $user ? $user['user_id'] : null;

    // Validation
    if (empty($sender_name) || empty($sender_email) || empty($subject) || empty($message)) {
        $error = 'Please fill in all required fields';
    } elseif (!validateEmail($sender_email)) {
        $error = 'Invalid email address';
    } elseif (strlen($message) < 10) {
        $error = 'Message must be at least 10 characters';
    } else {
        try {
            $data = [
                'user_id' => $user_id,
                'sender_name' => $sender_name,
                'sender_email' => $sender_email,
                'subject' => $subject,
                'message' => $message,
                'status' => 'new'
            ];

            $db->insert('contact_messages', $data);
            $success = 'Thank you! Your message has been sent successfully. We will contact you soon.';
            
            // Clear form
            $_POST = [];
        } catch (Exception $e) {
            $error = 'Failed to send message. Please try again later.';
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Contact Us - <?php echo SITE_NAME; ?></title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
    <!-- Navigation Bar -->
    <nav class="navbar">
        <div class="nav-container">
            <div class="logo">
                <i class="fas fa-book"></i> <?php echo SITE_NAME; ?>
            </div>
            <ul class="nav-menu">
                <li><a href="index.php" class="nav-link">Home</a></li>
                <li><a href="about.html" class="nav-link">About</a></li>
                <li><a href="services.html" class="nav-link">Services</a></li>
                <li><a href="contact.php" class="nav-link active">Contact</a></li>
                <?php if ($user): ?>
                    <li><a href="user/profile.php" class="nav-link">Profile</a></li>
                    <li><a href="logout.php" class="nav-link">Logout</a></li>
                <?php else: ?>
                    <li><a href="login.php" class="nav-link">Login</a></li>
                    <li><a href="register.php" class="nav-link">Register</a></li>
                <?php endif; ?>
            </ul>
        </div>
    </nav>

    <!-- Page Header -->
    <section class="page-header">
        <h1>Contact Us</h1>
        <p>We'd love to hear from you. Get in touch with us today!</p>
    </section>

    <!-- Contact Content -->
    <section class="contact-section">
        <div class="container">
            <div class="contact-grid">
                <!-- Contact Information -->
                <div class="contact-info">
                    <h2>Get In Touch</h2>

                    <div class="info-card">
                        <i class="fas fa-map-marker-alt"></i>
                        <h3>Address</h3>
                        <p>Aswan, Egypt</p>
                    </div>

                    <div class="info-card">
                        <i class="fas fa-phone"></i>
                        <h3>Phone</h3>
                        <p>+20 97 2310 123</p>
                        <p class="small">Monday - Friday, 9AM - 5PM</p>
                    </div>

                    <div class="info-card">
                        <i class="fas fa-envelope"></i>
                        <h3>Email</h3>
                        <p><a href="mailto:info@misrlibrary.eg">info@misrlibrary.eg</a></p>
                    </div>

                    <div class="info-card">
                        <i class="fas fa-clock"></i>
                        <h3>Working Hours</h3>
                        <p>Monday - Friday: 9AM - 5PM</p>
                        <p>Saturday: 10AM - 2PM</p>
                        <p>Sunday: Closed</p>
                    </div>

                    <div class="social-links">
                        <h3>Follow Us</h3>
                        <a href="#" class="social-btn"><i class="fab fa-facebook"></i></a>
                        <a href="#" class="social-btn"><i class="fab fa-twitter"></i></a>
                        <a href="#" class="social-btn"><i class="fab fa-instagram"></i></a>
                    </div>
                </div>

                <!-- Contact Form -->
                <div class="contact-form-wrapper">
                    <h2>Send us a Message</h2>

                    <?php if ($error): ?>
                        <div class="alert alert-danger">
                            <i class="fas fa-exclamation-circle"></i> <?php echo $error; ?>
                        </div>
                    <?php endif; ?>

                    <?php if ($success): ?>
                        <div class="alert alert-success">
                            <i class="fas fa-check-circle"></i> <?php echo $success; ?>
                        </div>
                    <?php endif; ?>

                    <form method="POST" class="contact-form" id="contactForm">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="name">Full Name *</label>
                                <input 
                                    type="text" 
                                    id="name" 
                                    name="name" 
                                    required
                                    placeholder="Your name"
                                    value="<?php echo $user ? $user['full_name'] : ($_POST['name'] ?? ''); ?>"
                                >
                            </div>

                            <div class="form-group">
                                <label for="email">Email Address *</label>
                                <input 
                                    type="email" 
                                    id="email" 
                                    name="email" 
                                    required
                                    placeholder="your.email@example.com"
                                    value="<?php echo $user ? $user['email'] : ($_POST['email'] ?? ''); ?>"
                                >
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="subject">Subject *</label>
                            <input 
                                type="text" 
                                id="subject" 
                                name="subject" 
                                required
                                placeholder="What is this about?"
                                value="<?php echo $_POST['subject'] ?? ''; ?>"
                            >
                        </div>

                        <div class="form-group">
                            <label for="message">Message *</label>
                            <textarea 
                                id="message" 
                                name="message" 
                                rows="6" 
                                required
                                placeholder="Please type your message here..."
                            ><?php echo $_POST['message'] ?? ''; ?></textarea>
                        </div>

                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-paper-plane"></i> Send Message
                        </button>
                    </form>
                </div>
            </div>
        </div>
    </section>

    <!-- Footer -->
    <footer class="footer">
        <div class="footer-content">
            <div class="footer-section">
                <h4>About Us</h4>
                <p>Misr Library - Aswan is dedicated to providing access to knowledge and promoting a culture of reading.</p>
            </div>
            <div class="footer-section">
                <h4>Quick Links</h4>
                <ul>
                    <li><a href="index.php">Home</a></li>
                    <li><a href="about.html">About</a></li>
                    <li><a href="services.html">Services</a></li>
                    <li><a href="contact.php">Contact</a></li>
                </ul>
            </div>
        </div>
        <div class="footer-bottom">
            <p>&copy; 2025 Misr Library - Aswan. All rights reserved.</p>
        </div>
    </footer>

    <script src="assets/js/validation.js"></script>
</body>
</html>
