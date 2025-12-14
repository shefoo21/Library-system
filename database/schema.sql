-- ============================================================================
-- Misr Library - Aswan Branch Database Schema
-- Database: misr_library
-- Created: 2025-12-13
-- Purpose: Complete database for library management system
-- ============================================================================

-- Create Database
CREATE DATABASE IF NOT EXISTS misr_library;
USE misr_library;

-- ============================================================================
-- TABLE CREATION (NORMALIZED TO 3NF)
-- ============================================================================

-- 1. USERS TABLE (Primary entity for all members)
CREATE TABLE users (
  user_id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  address TEXT,
  role ENUM('member', 'admin') NOT NULL DEFAULT 'member',
  join_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP NULL,
  profile_image VARCHAR(255),
  INDEX idx_username (username),
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. ADMINS TABLE (Extended information for admin users)
CREATE TABLE admins (
  admin_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT UNIQUE NOT NULL,
  access_level INT DEFAULT 1,
  department VARCHAR(50),
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  INDEX idx_access_level (access_level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. AUTHORS TABLE (Book authors - independent entity)
CREATE TABLE authors (
  author_id INT PRIMARY KEY AUTO_INCREMENT,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  bio TEXT,
  birth_year INT,
  country VARCHAR(50),
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_name (first_name, last_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. CATEGORIES TABLE (Book categories)
CREATE TABLE categories (
  category_id INT PRIMARY KEY AUTO_INCREMENT,
  category_name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  icon VARCHAR(255),
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_category_name (category_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. BOOKS TABLE (Main book entity)
CREATE TABLE books (
  book_id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  isbn VARCHAR(20) UNIQUE NOT NULL,
  author_id INT NOT NULL,
  primary_category_id INT NOT NULL,
  publication_date DATE,
  publisher VARCHAR(100),
  total_copies INT DEFAULT 1,
  available_copies INT DEFAULT 1,
  description TEXT,
  cover_image VARCHAR(255),
  pages INT,
  language VARCHAR(50) DEFAULT 'Arabic',
  added_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (author_id) REFERENCES authors(author_id) ON DELETE RESTRICT,
  FOREIGN KEY (primary_category_id) REFERENCES categories(category_id) ON DELETE RESTRICT,
  INDEX idx_title (title),
  INDEX idx_isbn (isbn),
  INDEX idx_author_id (author_id),
  INDEX idx_category_id (primary_category_id),
  INDEX idx_available (available_copies)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. BOOK_CATEGORIES TABLE (M:N relationship - books can have multiple categories)
CREATE TABLE book_categories (
  book_category_id INT PRIMARY KEY AUTO_INCREMENT,
  book_id INT NOT NULL,
  category_id INT NOT NULL,
  added_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_book_category (book_id, category_id),
  FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE CASCADE,
  INDEX idx_book_id (book_id),
  INDEX idx_category_id (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. BORROWING TABLE (Main transaction table)
CREATE TABLE borrowing (
  borrow_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  book_id INT NOT NULL,
  borrow_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  due_date DATE NOT NULL,
  return_date DATE,
  status ENUM('borrowed', 'returned', 'overdue', 'lost') NOT NULL DEFAULT 'borrowed',
  fine_amount DECIMAL(10, 2) DEFAULT 0.00,
  condition_on_return ENUM('good', 'fair', 'damaged', 'not_returned'),
  notes TEXT,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE RESTRICT,
  FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE RESTRICT,
  INDEX idx_user_id (user_id),
  INDEX idx_book_id (book_id),
  INDEX idx_status (status),
  INDEX idx_due_date (due_date),
  INDEX idx_borrow_date (borrow_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. PENALTIES TABLE (Track overdue fines)
CREATE TABLE penalties (
  penalty_id INT PRIMARY KEY AUTO_INCREMENT,
  borrow_id INT NOT NULL UNIQUE,
  days_late INT NOT NULL,
  daily_fine_rate DECIMAL(10, 2) DEFAULT 0.50,
  penalty_amount DECIMAL(10, 2) NOT NULL,
  is_paid BOOLEAN DEFAULT FALSE,
  paid_date DATE,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (borrow_id) REFERENCES borrowing(borrow_id) ON DELETE CASCADE,
  INDEX idx_is_paid (is_paid)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. RESERVATIONS TABLE (Book reservation system)
CREATE TABLE reservations (
  reservation_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  book_id INT NOT NULL,
  reserve_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status ENUM('pending', 'ready', 'collected', 'cancelled') DEFAULT 'pending',
  priority_position INT,
  notify_date TIMESTAMP NULL DEFAULT NULL,
  expiry_date DATE,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_book_id (book_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. REVIEWS TABLE (User reviews and ratings)
CREATE TABLE reviews (
  review_id INT PRIMARY KEY AUTO_INCREMENT,
  book_id INT NOT NULL,
  user_id INT NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  review_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_approved BOOLEAN DEFAULT FALSE,
  helpful_count INT DEFAULT 0,
  UNIQUE KEY unique_user_book_review (book_id, user_id),
  FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  INDEX idx_book_id (book_id),
  INDEX idx_rating (rating),
  INDEX idx_is_approved (is_approved)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. CONTACT_MESSAGES TABLE (User inquiries and feedback)
CREATE TABLE contact_messages (
  message_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  sender_name VARCHAR(100),
  sender_email VARCHAR(100) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('new', 'read', 'replied', 'closed') DEFAULT 'new',
  sent_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reply_message TEXT,
  replied_date TIMESTAMP,
  replied_by INT,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
  FOREIGN KEY (replied_by) REFERENCES users(user_id) ON DELETE SET NULL,
  INDEX idx_status (status),
  INDEX idx_sent_date (sent_date),
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. AUDIT_LOG TABLE (Track all important operations)
CREATE TABLE audit_log (
  log_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50),
  entity_id INT,
  old_value TEXT,
  new_value TEXT,
  action_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ip_address VARCHAR(45),
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
  INDEX idx_action_date (action_date),
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- View 1: Current Active Borrowing Records
CREATE VIEW active_borrowing AS
SELECT 
  b.borrow_id,
  b.user_id,
  u.full_name,
  b.book_id,
  bk.title,
  b.borrow_date,
  b.due_date,
  DATEDIFF(b.due_date, CURDATE()) AS days_remaining,
  b.status
FROM borrowing b
JOIN users u ON b.user_id = u.user_id
JOIN books bk ON b.book_id = bk.book_id
WHERE b.status IN ('borrowed', 'overdue')
  AND b.return_date IS NULL;

-- View 2: Overdue Books with Fine Calculation
CREATE VIEW overdue_books AS
SELECT 
  b.borrow_id,
  b.user_id,
  u.full_name,
  b.book_id,
  bk.title,
  b.due_date,
  CURDATE() AS current_date,
  DATEDIFF(CURDATE(), b.due_date) AS days_overdue,
  DATEDIFF(CURDATE(), b.due_date) * 0.50 AS calculated_fine
FROM borrowing b
JOIN users u ON b.user_id = u.user_id
JOIN books bk ON b.book_id = bk.book_id
WHERE b.status = 'overdue' 
  AND b.return_date IS NULL
  AND b.due_date < CURDATE();

-- View 3: Book Availability Status
CREATE VIEW book_availability AS
SELECT 
  b.book_id,
  b.title,
  b.isbn,
  a.first_name,
  a.last_name,
  b.total_copies,
  b.available_copies,
  (b.total_copies - b.available_copies) AS borrowed_copies,
  CASE 
    WHEN b.available_copies > 0 THEN 'Available'
    ELSE 'Not Available'
  END AS status,
  ROUND((b.available_copies / b.total_copies) * 100, 2) AS availability_percentage
FROM books b
JOIN authors a ON b.author_id = a.author_id;

-- View 4: User Borrowing Statistics
CREATE VIEW user_borrowing_stats AS
SELECT 
  u.user_id,
  u.full_name,
  u.username,
  COUNT(CASE WHEN b.status = 'borrowed' THEN 1 END) AS current_borrowings,
  COUNT(CASE WHEN b.status = 'returned' THEN 1 END) AS total_returned,
  COUNT(CASE WHEN b.status = 'overdue' THEN 1 END) AS overdue_books,
  SUM(CASE WHEN p.is_paid = FALSE THEN p.penalty_amount ELSE 0 END) AS total_unpaid_penalties,
  COUNT(DISTINCT b.book_id) AS unique_books_borrowed
FROM users u
LEFT JOIN borrowing b ON u.user_id = b.user_id
LEFT JOIN penalties p ON b.borrow_id = p.borrow_id
GROUP BY u.user_id, u.full_name, u.username;

-- View 5: Popular Books
CREATE VIEW popular_books AS
SELECT 
  b.book_id,
  b.title,
  a.first_name,
  a.last_name,
  COUNT(DISTINCT br.user_id) AS times_borrowed,
  AVG(r.rating) AS average_rating,
  COUNT(r.review_id) AS total_reviews,
  b.available_copies
FROM books b
LEFT JOIN authors a ON b.author_id = a.author_id
LEFT JOIN borrowing br ON b.book_id = br.book_id AND br.status = 'returned'
LEFT JOIN reviews r ON b.book_id = r.book_id AND r.is_approved = TRUE
GROUP BY b.book_id, b.title, a.first_name, a.last_name, b.available_copies
ORDER BY times_borrowed DESC;

-- ============================================================================
-- TRIGGERS FOR DATA INTEGRITY
-- ============================================================================

-- Trigger 1: Decrease available_copies when book is borrowed
DELIMITER //
CREATE TRIGGER update_available_on_borrow
AFTER INSERT ON borrowing
FOR EACH ROW
BEGIN
  UPDATE books 
  SET available_copies = available_copies - 1
  WHERE book_id = NEW.book_id;
END //
DELIMITER ;

-- Trigger 2: Increase available_copies when book is returned
DELIMITER //
CREATE TRIGGER update_available_on_return
AFTER UPDATE ON borrowing
FOR EACH ROW
BEGIN
  IF OLD.return_date IS NULL AND NEW.return_date IS NOT NULL THEN
    UPDATE books 
    SET available_copies = available_copies + 1
    WHERE book_id = NEW.book_id;
  END IF;
END //
DELIMITER ;

-- Trigger 3: Update borrowing status to overdue
DELIMITER //
CREATE TRIGGER update_overdue_status
BEFORE INSERT ON penalties
FOR EACH ROW
BEGIN
  UPDATE borrowing 
  SET status = 'overdue'
  WHERE borrow_id = NEW.borrow_id 
    AND return_date IS NULL
    AND due_date < CURDATE();
END //
DELIMITER ;

-- ============================================================================
-- STORED PROCEDURES FOR COMMON OPERATIONS
-- ============================================================================

-- Procedure 1: Borrow a book (transaction)
DELIMITER //
CREATE PROCEDURE borrow_book(
  IN p_user_id INT,
  IN p_book_id INT,
  IN p_borrow_days INT,
  OUT p_success BOOLEAN,
  OUT p_message VARCHAR(255)
)
BEGIN
  DECLARE available_count INT;
  
  START TRANSACTION;
  
  -- Check if book is available
  SELECT available_copies INTO available_count 
  FROM books 
  WHERE book_id = p_book_id;
  
  IF available_count > 0 THEN
    -- Insert borrowing record
    INSERT INTO borrowing (user_id, book_id, due_date)
    VALUES (p_user_id, p_book_id, DATE_ADD(CURDATE(), INTERVAL p_borrow_days DAY));
    
    SET p_success = TRUE;
    SET p_message = 'Book borrowed successfully';
    COMMIT;
  ELSE
    SET p_success = FALSE;
    SET p_message = 'Book is not available';
    ROLLBACK;
  END IF;
END //
DELIMITER ;

-- Procedure 2: Return a book
DELIMITER //
CREATE PROCEDURE return_book(
  IN p_borrow_id INT,
  IN p_condition VARCHAR(20),
  OUT p_success BOOLEAN,
  OUT p_fine_amount DECIMAL(10,2)
)
BEGIN
  DECLARE v_due_date DATE;
  DECLARE v_days_late INT;
  DECLARE v_user_id INT;
  
  START TRANSACTION;
  
  -- Get borrow details
  SELECT due_date, user_id INTO v_due_date, v_user_id
  FROM borrowing
  WHERE borrow_id = p_borrow_id;
  
  -- Update return date and status
  UPDATE borrowing
  SET return_date = CURDATE(),
      status = 'returned',
      condition_on_return = p_condition
  WHERE borrow_id = p_borrow_id;
  
  -- Calculate fine if overdue
  SET v_days_late = DATEDIFF(CURDATE(), v_due_date);
  
  IF v_days_late > 0 THEN
    SET p_fine_amount = v_days_late * 0.50;
    INSERT INTO penalties (borrow_id, days_late, penalty_amount)
    VALUES (p_borrow_id, v_days_late, p_fine_amount);
  ELSE
    SET p_fine_amount = 0.00;
  END IF;
  
  SET p_success = TRUE;
  COMMIT;
END //
DELIMITER ;

-- Procedure 3: Get user's borrowing history
DELIMITER //
CREATE PROCEDURE get_borrowing_history(
  IN p_user_id INT
)
BEGIN
  SELECT 
    b.borrow_id,
    bk.title,
    bk.isbn,
    a.first_name,
    a.last_name,
    b.borrow_date,
    b.due_date,
    b.return_date,
    b.status,
    b.condition_on_return,
    p.penalty_amount,
    p.is_paid
  FROM borrowing b
  JOIN books bk ON b.book_id = bk.book_id
  JOIN authors a ON bk.author_id = a.author_id
  LEFT JOIN penalties p ON b.borrow_id = p.borrow_id
  WHERE b.user_id = p_user_id
  ORDER BY b.borrow_date DESC;
END //
DELIMITER ;

-- Procedure 4: Search books with multiple criteria
DELIMITER //
CREATE PROCEDURE search_books(
  IN p_search_term VARCHAR(255),
  IN p_category_id INT,
  IN p_only_available BOOLEAN
)
BEGIN
  SELECT DISTINCT
    b.book_id,
    b.title,
    b.isbn,
    a.first_name,
    a.last_name,
    c.category_name,
    b.publication_date,
    b.available_copies,
    b.total_copies,
    AVG(r.rating) AS average_rating
  FROM books b
  JOIN authors a ON b.author_id = a.author_id
  JOIN categories c ON b.primary_category_id = c.category_id
  LEFT JOIN reviews r ON b.book_id = r.book_id AND r.is_approved = TRUE
  WHERE (b.title LIKE CONCAT('%', p_search_term, '%')
    OR a.first_name LIKE CONCAT('%', p_search_term, '%')
    OR a.last_name LIKE CONCAT('%', p_search_term, '%')
    OR b.isbn LIKE CONCAT('%', p_search_term, '%'))
    AND (p_category_id = 0 OR b.primary_category_id = p_category_id)
    AND (p_only_available = FALSE OR b.available_copies > 0)
  GROUP BY b.book_id
  ORDER BY b.title ASC;
END //
DELIMITER ;

-- ============================================================================
-- SAMPLE DATA INSERTION
-- ============================================================================

-- Insert sample users
INSERT INTO users (username, email, password, full_name, phone, address, role) VALUES
('admin', 'admin@misrlibrary.eg', SHA2('admin123', 256), 'Ahmed Admin', '01001234567', 'Aswan, Egypt', 'admin'),
('user1', 'user1@email.com', SHA2('pass123', 256), 'Mohamed Ahmed', '01001111111', 'Aswan', 'member'),
('user2', 'user2@email.com', SHA2('pass123', 256), 'Fatima Hassan', '01001111112', 'Aswan', 'member'),
('user3', 'user3@email.com', SHA2('pass123', 256), 'Ali Ibrahim', '01001111113', 'Aswan', 'member'),
('user4', 'user4@email.com', SHA2('pass123', 256), 'Layla Saleh', '01001111114', 'Aswan', 'member'),
('user5', 'user5@email.com', SHA2('pass123', 256), 'Omar Khaled', '01001111115', 'Aswan', 'member');

-- Insert admin entry
INSERT INTO admins (user_id, access_level, department) VALUES (1, 3, 'Management');

-- Insert sample authors
INSERT INTO authors (first_name, last_name, bio, birth_year, country) VALUES
('Naguib', 'Mahfouz', 'Egyptian Nobel laureate writer', 1911, 'Egypt'),
('Ahly', 'Mustaghalem', 'Algerian author', 1953, 'Algeria'),
('Paulo', 'Coelho', 'Brazilian author', 1947, 'Brazil'),
('George', 'Orwell', 'British author and journalist', 1903, 'United Kingdom'),
('Jane', 'Austen', 'English novelist', 1775, 'United Kingdom'),
('Leo', 'Tolstoy', 'Russian novelist', 1828, 'Russia'),
('J.K.', 'Rowling', 'British author', 1965, 'United Kingdom'),
('Stephen', 'King', 'American author', 1947, 'United States');

-- Insert sample categories
INSERT INTO categories (category_name, description, icon) VALUES
('Fiction', 'Fictional stories and novels', 'fiction.png'),
('Science Fiction', 'Science fiction and fantasy', 'scifi.png'),
('Non-Fiction', 'Educational and factual books', 'nonfiction.png'),
('History', 'Historical books and biographies', 'history.png'),
('Technology', 'Books about technology and computers', 'tech.png'),
('Self-Help', 'Personal development and motivation', 'selfhelp.png'),
('Children', 'Books for children', 'children.png'),
('Biography', 'Life stories and memoirs', 'biography.png');

-- Insert sample books
INSERT INTO books (title, isbn, author_id, primary_category_id, publication_date, publisher, total_copies, available_copies, description, pages, language) VALUES
('The Cairo Trilogy', '978-9774249975', 1, 1, '1957-01-01', 'Dar Al-Shorook', 5, 5, 'Epic novel set in Cairo', 1500, 'Arabic'),
('1984', '978-0451524935', 4, 2, '1949-06-08', 'Secker & Warburg', 3, 3, 'Dystopian novel', 328, 'English'),
('Pride and Prejudice', '978-0141040349', 5, 1, '1813-01-28', 'T. Egerton', 4, 4, 'Classic romance novel', 432, 'English'),
('War and Peace', '978-0199232765', 6, 4, '1869-01-01', 'Russian Messenger', 2, 2, 'Epic historical novel', 1200, 'English'),
('The Alchemist', '978-8532511010', 3, 6, '1988-01-01', 'HarperOne', 6, 6, 'Philosophical fiction', 224, 'English'),
('Harry Potter and the Sorcerer''s Stone', '978-0439708180', 7, 2, '1998-09-01', 'Bloomsbury', 5, 5, 'Fantasy adventure', 309, 'English'),
('The Shining', '978-0385333312', 8, 2, '1977-01-28', 'Doubleday', 3, 3, 'Horror novel', 447, 'English'),
('Invisible Man', '978-0307555409', 4, 1, '1952-01-01', 'Random House', 2, 2, 'Classic novel', 581, 'English'),
('The Great Gatsby', '978-0743273565', 4, 1, '1925-04-10', 'Scribner', 4, 4, 'American classic', 180, 'English'),
('To Kill a Mockingbird', '978-0061120084', 4, 1, '1960-07-11', 'J. B. Lippincott', 3, 3, 'Classic American novel', 324, 'English');

-- Insert book categories relationships
INSERT INTO book_categories (book_id, category_id) VALUES
(1, 1), (1, 4),
(2, 1), (2, 2),
(3, 1),
(4, 1), (4, 4),
(5, 1), (5, 6),
(6, 2), (6, 7),
(7, 2),
(8, 1), (8, 4),
(9, 1),
(10, 1), (10, 4);

-- Insert sample borrowing records
INSERT INTO borrowing (user_id, book_id, borrow_date, due_date, return_date, status, condition_on_return) VALUES
(2, 1, '2025-12-01', '2025-12-15', '2025-12-14', 'returned', 'good'),
(3, 2, '2025-12-02', '2025-12-16', '2025-12-17', 'returned', 'good'),
(4, 5, '2025-12-05', '2025-12-19', NULL, 'borrowed', NULL),
(2, 6, '2025-12-08', '2025-12-22', NULL, 'borrowed', NULL),
(5, 3, '2025-12-10', '2025-12-24', NULL, 'borrowed', NULL),
(3, 7, '2025-12-03', '2025-12-17', NULL, 'overdue', NULL),
(4, 9, '2025-11-20', '2025-12-04', NULL, 'overdue', NULL),
(6, 10, '2025-12-12', '2025-12-26', NULL, 'borrowed', NULL);

-- Insert sample penalties (for overdue books)
INSERT INTO penalties (borrow_id, days_late, daily_fine_rate, penalty_amount, is_paid) VALUES
(6, 3, 0.50, 1.50, FALSE),
(7, 9, 0.50, 4.50, FALSE);

-- Insert sample reviews
INSERT INTO reviews (book_id, user_id, rating, review_text, is_approved) VALUES
(1, 2, 5, 'Amazing classic! Loved every part of it.', TRUE),
(1, 3, 4, 'Great story but quite long to read.', TRUE),
(2, 4, 5, 'Dystopian masterpiece. Highly recommend.', TRUE),
(5, 5, 5, 'Life-changing book about finding your purpose.', TRUE),
(6, 6, 5, 'Perfect for all ages. Magical adventure!', TRUE),
(9, 2, 4, 'Beautiful prose and great storytelling.', TRUE),
(10, 3, 5, 'Classic that everyone should read.', TRUE);

-- Insert sample contact messages
INSERT INTO contact_messages (user_id, sender_name, sender_email, subject, message, status) VALUES
(2, 'Mohamed Ahmed', 'user1@email.com', 'Book Request', 'Can you add more books by Naguib Mahfouz?', 'new'),
(3, 'Fatima Hassan', 'user2@email.com', 'Membership Question', 'How to renew my membership?', 'read'),
(NULL, 'Ahmed Salim', 'external@email.com', 'Partnership Proposal', 'Interested in collaborating with your library.', 'new'),
(4, 'Ali Ibrahim', 'user3@email.com', 'Technical Issue', 'Cannot access my account.', 'replied'),
(5, 'Layla Saleh', 'user4@email.com', 'Book Report', 'Lost one of the borrowed books.', 'new');

-- ============================================================================
-- COMPLEX QUERIES FOR DEMONSTRATION
-- ============================================================================

-- Query 1: Get all users with overdue books and their penalties
SELECT 
  u.user_id,
  u.full_name,
  u.email,
  COUNT(DISTINCT b.borrow_id) AS overdue_count,
  SUM(p.penalty_amount) AS total_penalty,
  SUM(CASE WHEN p.is_paid = FALSE THEN p.penalty_amount ELSE 0 END) AS unpaid_penalty
FROM users u
JOIN borrowing b ON u.user_id = b.user_id AND b.status = 'overdue'
LEFT JOIN penalties p ON b.borrow_id = p.borrow_id
GROUP BY u.user_id
HAVING unpaid_penalty > 0
ORDER BY total_penalty DESC;

-- Query 2: Find most popular books (borrowed most times)
SELECT 
  b.book_id,
  b.title,
  CONCAT(a.first_name, ' ', a.last_name) AS author,
  COUNT(br.borrow_id) AS times_borrowed,
  AVG(r.rating) AS avg_rating,
  b.available_copies
FROM books b
JOIN authors a ON b.author_id = a.author_id
LEFT JOIN borrowing br ON b.book_id = br.book_id
LEFT JOIN reviews r ON b.book_id = r.book_id
GROUP BY b.book_id
ORDER BY times_borrowed DESC
LIMIT 10;

-- Query 3: Get books expiring soon (due date within 3 days)
SELECT 
  b.borrow_id,
  u.full_name,
  u.email,
  bk.title,
  b.due_date,
  DATEDIFF(b.due_date, CURDATE()) AS days_remaining
FROM borrowing b
JOIN users u ON b.user_id = u.user_id
JOIN books bk ON b.book_id = bk.book_id
WHERE b.status = 'borrowed'
  AND b.due_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 3 DAY)
ORDER BY b.due_date ASC;

-- Query 4: Library statistics dashboard
SELECT 
  (SELECT COUNT(*) FROM users WHERE role = 'member') AS total_members,
  (SELECT COUNT(*) FROM books) AS total_books,
  (SELECT COUNT(*) FROM borrowing WHERE status = 'borrowed') AS active_borrows,
  (SELECT COUNT(*) FROM borrowing WHERE status = 'overdue') AS overdue_count,
  (SELECT SUM(penalty_amount) FROM penalties WHERE is_paid = FALSE) AS total_unpaid_fines,
  (SELECT SUM(available_copies) FROM books) AS available_books;

-- Query 5: User activity report
SELECT 
  u.user_id,
  u.full_name,
  u.join_date,
  COUNT(DISTINCT b.book_id) AS books_borrowed,
  COUNT(r.review_id) AS reviews_submitted,
  MAX(b.borrow_date) AS last_borrow_date,
  CASE 
    WHEN COUNT(b.borrow_id) > 10 THEN 'Active'
    WHEN COUNT(b.borrow_id) > 5 THEN 'Regular'
    ELSE 'Inactive'
  END AS activity_level
FROM users u
LEFT JOIN borrowing b ON u.user_id = b.user_id
LEFT JOIN reviews r ON u.user_id = r.user_id
WHERE u.role = 'member'
GROUP BY u.user_id
ORDER BY COUNT(b.borrow_id) DESC;

-- ============================================================================
-- UPDATE SAMPLE DATA
-- ============================================================================

-- Update book availability (reduce for demonstration)
UPDATE books SET available_copies = 2 WHERE book_id = 1;
UPDATE books SET available_copies = 1 WHERE book_id = 2;
UPDATE books SET available_copies = 3 WHERE book_id = 5;

-- ============================================================================
-- END OF DATABASE SCHEMA AND SAMPLE DATA
-- ============================================================================
