<?php
/**
 * Home Page
 * Main landing page for the library
 */

require_once __DIR__ . '/includes/config.php';
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/includes/functions.php';

Auth::checkSessionTimeout();
$user = Auth::getCurrentUser();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Home - <?php echo SITE_NAME; ?></title>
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
                <li><a href="index.php" class="nav-link active">Home</a></li>
                <li><a href="about.html" class="nav-link">About</a></li>
                <li><a href="services.html" class="nav-link">Services</a></li>
                <li><a href="contact.php" class="nav-link">Contact</a></li>
                <?php if ($user): ?>
                    <li><a href="user/profile.php" class="nav-link">Profile</a></li>
                    <li><a href="user/browse-books.php" class="nav-link">Browse Books</a></li>
                    <li><a href="user/borrowing-history.php" class="nav-link">My Borrowings</a></li>
                    <?php if ($user['role'] === 'admin'): ?>
                        <li><a href="admin/dashboard.php" class="nav-link">Dashboard</a></li>
                    <?php endif; ?>
                    <li><a href="logout.php" class="nav-link">Logout</a></li>
                <?php else: ?>
                    <li><a href="login.php" class="nav-link">Login</a></li>
                    <li><a href="register.php" class="nav-link">Register</a></li>
                <?php endif; ?>
            </ul>
        </div>
    </nav>

    <!-- Hero Section -->
    <section class="hero">
        <div class="hero-content">
            <h1>Welcome to Misr Library - Aswan</h1>
            <p>Your Gateway to Knowledge and Learning</p>
            <div class="hero-buttons">
                <?php if (!$user): ?>
                    <a href="register.php" class="btn btn-primary">Get Started</a>
                    <a href="about.html" class="btn btn-secondary">Learn More</a>
                <?php else: ?>
                    <a href="user/browse-books.php" class="btn btn-primary">Browse Books</a>
                    <a href="user/my-reservations.php" class="btn btn-secondary">My Reservations</a>
                <?php endif; ?>
            </div>
        </div>
    </section>

    <!-- Features Section -->
    <section class="features">
        <h2>Why Choose Our Library?</h2>
        <div class="feature-grid">
            <div class="feature-card">
                <i class="fas fa-book-open"></i>
                <h3>Extensive Collection</h3>
                <p>Access thousands of books across various categories</p>
            </div>
            <div class="feature-card">
                <i class="fas fa-search"></i>
                <h3>Easy Search</h3>
                <p>Find books by title, author, or category instantly</p>
            </div>
            <div class="feature-card">
                <i class="fas fa-calendar-alt"></i>
                <h3>Flexible Borrowing</h3>
                <p>Borrow books for up to 14 days with easy renewals</p>
            </div>
            <div class="feature-card">
                <i class="fas fa-heart"></i>
                <h3>Member Benefits</h3>
                <p>Exclusive perks and special offers for members</p>
            </div>
        </div>
    </section>

    <!-- Popular Books Section -->
    <section class="popular-books">
        <h2>Popular Books</h2>
        <div class="books-grid">
            <?php
            global $db;
            try {
                $books = $db->getAll(
                    "SELECT b.book_id, b.title, b.cover_image, CONCAT(a.first_name, ' ', a.last_name) as author,
                     b.available_copies, b.total_copies, AVG(r.rating) as rating
                     FROM books b
                     JOIN authors a ON b.author_id = a.author_id
                     LEFT JOIN reviews r ON b.book_id = r.book_id AND r.is_approved = TRUE
                     GROUP BY b.book_id
                     ORDER BY b.book_id DESC LIMIT 6"
                );

                foreach ($books as $book):
                    $status = getBookStatus($book['available_copies'], $book['total_copies']);
                    $rating = round($book['rating'] ?? 0);
            ?>
                    <div class="book-card">
                        <div class="book-cover">
                            <img src="assets/images/book-covers/<?php echo $book['cover_image'] ?: 'default-cover.jpg'; ?>" 
                                 alt="<?php echo $book['title']; ?>">
                        </div>
                        <h3><?php echo sanitize($book['title']); ?></h3>
                        <p class="author"><?php echo sanitize($book['author']); ?></p>
                        <div class="rating">
                            <?php echo generateStars($rating); ?>
                        </div>
                        <p class="status <?php echo $status['class']; ?>">
                            <?php echo $status['text']; ?>
                        </p>
                        <?php if ($user): ?>
                            <a href="user/book-details.php?id=<?php echo $book['book_id']; ?>" class="btn btn-sm">
                                View Details
                            </a>
                        <?php else: ?>
                            <a href="login.php" class="btn btn-sm">Login to Borrow</a>
                        <?php endif; ?>
                    </div>
            <?php
                endforeach;
            } catch (Exception $e) {
                echo '<p class="error">Unable to load books. Please try again later.</p>';
            }
            ?>
        </div>
    </section>

    <!-- Services Section -->
    <section class="services">
        <h2>Our Services</h2>
        <div class="service-grid">
            <div class="service-card">
                <h3>Book Borrowing</h3>
                <p>Borrow books with flexible due dates and easy renewals</p>
            </div>
            <div class="service-card">
                <h3>Digital Library</h3>
                <p>Access digital versions of selected books online</p>
            </div>
            <div class="service-card">
                <h3>Reading Rooms</h3>
                <p>Quiet study spaces available for library members</p>
            </div>
            <div class="service-card">
                <h3>Events & Workshops</h3>
                <p>Regular author talks, book clubs, and educational events</p>
            </div>
        </div>
    </section>

    <!-- Call to Action Section -->
    <section class="cta">
        <h2>Ready to Explore Our Collection?</h2>
        <p>Join our library community and start your reading journey today</p>
        <?php if (!$user): ?>
            <a href="register.php" class="btn btn-large">Create Your Account</a>
        <?php else: ?>
            <a href="user/browse-books.php" class="btn btn-large">Browse Our Books</a>
        <?php endif; ?>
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
            <div class="footer-section">
                <h4>Contact Info</h4>
                <p><i class="fas fa-map-marker-alt"></i> Aswan, Egypt</p>
                <p><i class="fas fa-phone"></i> +20 97 2310 123</p>
                <p><i class="fas fa-envelope"></i> info@misrlibrary.eg</p>
            </div>
            <div class="footer-section">
                <h4>Follow Us</h4>
                <div class="social-links">
                    <a href="#"><i class="fab fa-facebook"></i></a>
                    <a href="#"><i class="fab fa-twitter"></i></a>
                    <a href="#"><i class="fab fa-instagram"></i></a>
                </div>
            </div>
        </div>
        <div class="footer-bottom">
            <p>&copy; 2025 Misr Library - Aswan. All rights reserved.</p>
        </div>
    </footer>

    <script src="assets/js/main.js"></script>
</body>
</html>
