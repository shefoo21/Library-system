# Misr Library – Aswan Branch
## Web-Based Database Management System

**University Database Course Project**

---

## Table of Contents
1. [Project Overview](#project-overview)
2. [System Features](#system-features)
3. [Technology Stack](#technology-stack)
4. [Database Design (ERD)](#database-design)
5. [Entity Descriptions](#entity-descriptions)
6. [User Roles & Permissions](#user-roles--permissions)
7. [Functional Requirements](#functional-requirements)
8. [File Structure](#file-structure)
9. [Installation & Setup](#installation--setup)
10. [API Endpoints](#api-endpoints)

---

## Project Overview

**Misr Library – Aswan Branch** is a comprehensive web-based library management system designed to:
- Manage library users and authentication
- Track book inventory and availability
- Handle book borrowing and returning processes
- Maintain borrowing history and statistics
- Provide online services and information
- Enable admin dashboard for library management

### Objectives
✓ Provide users with an intuitive interface to browse and borrow books  
✓ Allow administrators to manage books, users, and borrowing records  
✓ Maintain data integrity with proper database design  
✓ Implement user authentication and role-based access control  
✓ Support advanced search and filtering capabilities  

---

## System Features

### User Features
- **User Registration & Login** - Secure authentication system
- **Book Search** - Search by title, author, category, ISBN
- **Browse Books** - View book details, availability status
- **Borrow Books** - Request books with due date tracking
- **Return Books** - Submit book returns with condition tracking
- **Borrowing History** - View past and current borrowing records
- **Reservations** - Reserve unavailable books
- **User Profile** - View and update profile information
- **Contact Form** - Send messages to library staff
- **Notifications** - Due date reminders and penalties

### Admin Features
- **User Management** - Create, view, update, delete users
- **Book Management** - Add, update, delete books
- **Inventory Control** - Track book copies and availability
- **Borrowing Records** - View all borrowing transactions
- **Reports & Analytics** - Generate usage statistics
- **Penalty Management** - Track late returns and fines
- **Contact Messages** - View and respond to user inquiries
- **Category Management** - Create and manage book categories
- **Author Management** - Add and update author information
- **System Settings** - Configure library policies

### Additional Features
- **Advanced Search** - Multiple filter options
- **Book Ratings & Reviews** - User feedback system
- **Reading Room Booking** - Reserve study spaces
- **Event Calendar** - Library events and workshops
- **Fine Calculation** - Automatic late fee calculation
- **SMS/Email Notifications** - Alert users of important dates

---

## Technology Stack

```
Frontend:
├── HTML5 - Semantic markup
├── CSS3 - Responsive styling
├── JavaScript - Client-side validation
└── Bootstrap - Responsive framework (optional)

Backend:
├── PHP 7.4+ - Server-side logic
├── Apache/Nginx - Web server
└── MySQL 5.7+ - Database management

Development:
├── Version Control - Git
├── Documentation - Markdown
└── Testing - Manual & Unit tests
```

---

## Database Design

### Database Name: `misr_library`

### Normalization: Third Normal Form (3NF)
- All tables have primary keys
- No partial dependencies
- No transitive dependencies
- Proper foreign key relationships

### Entity Relationship Diagram (ERD)

```
┌─────────────┐
│   USERS     │
├─────────────┤
│ user_id (PK)│◄──────────────┐
│ username    │               │
│ email       │               │
│ password    │               │ 1:N
│ full_name   │               │
│ phone       │               │
│ address     │────────┐      │
│ role        │        │      │
│ join_date   │        │      │
│ is_active   │        │      │
└─────────────┘        │      │
                       │      │
┌─────────────┐        │      │
│   ADMINS    │        │      │
├─────────────┤        │      │
│ admin_id(PK)│────────┘      │
│ user_id(FK) │               │
│ access_level│               │
│ department  │               │
└─────────────┘               │
                              │
┌──────────────────┐          │
│  BORROWING       │◄─────────┘
├──────────────────┤
│ borrow_id (PK)   │
│ user_id (FK)     │
│ book_id (FK)     │
│ borrow_date      │
│ due_date         │
│ return_date      │
│ status           │
│ fine_amount      │
└──────────────────┘
         ▲
         │ M:N
         │
┌─────────────┐
│    BOOKS    │
├─────────────┤
│ book_id (PK)│◄─────┐
│ title       │      │ M:1
│ isbn        │      │
│ author_id───┼──────┤
│ category_id─┼──────┤
│ pub_date    │      │
│ pub_year    │      │
│ total_copies│      │
│ available   │      │
│ description │      │
│ cover_image │      │
└─────────────┘      │
                     │
┌──────────────┐     │
│   AUTHORS    │◄────┘
├──────────────┤
│ author_id(PK)│
│ first_name   │
│ last_name    │
│ bio          │
│ birth_year   │
└──────────────┘

┌──────────────┐
│ CATEGORIES   │
├──────────────┤
│ category_id(PK)│◄─┐
│ category_name│  │
│ description  │  │
└──────────────┘  │
                  │
┌──────────────────┐
│ BOOK_CATEGORIES  │
├──────────────────┤
│ book_id (FK)     │M:N
│ category_id (FK) │
└──────────────────┘

┌──────────────────┐
│ CONTACT_MESSAGES │
├──────────────────┤
│ message_id(PK)   │
│ user_id (FK)     │
│ subject          │
│ message          │
│ status           │
│ sent_date        │
└──────────────────┘

┌──────────────────┐
│    PENALTIES     │
├──────────────────┤
│ penalty_id(PK)   │
│ borrow_id(FK)    │
│ days_late        │
│ penalty_amount   │
│ is_paid          │
│ paid_date        │
└──────────────────┘

┌──────────────────┐
│   RESERVATIONS   │
├──────────────────┤
│ reservation_id   │
│ user_id(FK)      │
│ book_id(FK)      │
│ reserve_date     │
│ status           │
│ notify_date      │
└──────────────────┘

┌──────────────────┐
│   REVIEWS        │
├──────────────────┤
│ review_id(PK)    │
│ book_id(FK)      │
│ user_id(FK)      │
│ rating           │
│ review_text      │
│ review_date      │
└──────────────────┘
```

---

## Entity Descriptions

### 1. USERS Table
**Purpose:** Store information about all library members

| Field | Type | Constraints | Description |
|-------|------|-----------|---|
| user_id | INT | PK, AUTO_INCREMENT | Unique user identifier |
| username | VARCHAR(50) | UNIQUE, NOT NULL | Login username |
| email | VARCHAR(100) | UNIQUE, NOT NULL | Contact email |
| password | VARCHAR(255) | NOT NULL | Hashed password |
| full_name | VARCHAR(100) | NOT NULL | User's full name |
| phone | VARCHAR(20) | - | Contact phone number |
| address | TEXT | - | User's address |
| role | ENUM | NOT NULL | 'member' or 'admin' |
| join_date | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Registration date |
| is_active | BOOLEAN | DEFAULT TRUE | Account status |

**Relationships:**
- One-to-Many with BORROWING (1 user : N borrowing records)
- One-to-Many with CONTACT_MESSAGES
- One-to-Many with REVIEWS
- One-to-Many with RESERVATIONS

### 2. ADMINS Table
**Purpose:** Store admin-specific information

| Field | Type | Constraints | Description |
|-------|------|-----------|---|
| admin_id | INT | PK, AUTO_INCREMENT | Unique admin identifier |
| user_id | INT | FK, UNIQUE | Reference to USERS |
| access_level | INT | DEFAULT 1 | Admin level (1=basic, 2=manager, 3=super) |
| department | VARCHAR(50) | - | Department assigned to |

### 3. AUTHORS Table
**Purpose:** Store author information

| Field | Type | Constraints | Description |
|-------|------|-----------|---|
| author_id | INT | PK, AUTO_INCREMENT | Unique author identifier |
| first_name | VARCHAR(100) | NOT NULL | Author's first name |
| last_name | VARCHAR(100) | NOT NULL | Author's last name |
| bio | TEXT | - | Author biography |
| birth_year | INT | - | Year of birth |
| country | VARCHAR(50) | - | Author's country |

### 4. CATEGORIES Table
**Purpose:** Store book categories

| Field | Type | Constraints | Description |
|-------|------|-----------|---|
| category_id | INT | PK, AUTO_INCREMENT | Unique category identifier |
| category_name | VARCHAR(100) | UNIQUE, NOT NULL | Category name |
| description | TEXT | - | Category description |
| icon | VARCHAR(255) | - | Category icon path |

### 5. BOOKS Table
**Purpose:** Store book information

| Field | Type | Constraints | Description |
|-------|------|-----------|---|
| book_id | INT | PK, AUTO_INCREMENT | Unique book identifier |
| title | VARCHAR(255) | NOT NULL | Book title |
| isbn | VARCHAR(20) | UNIQUE, NOT NULL | ISBN number |
| author_id | INT | FK | Reference to AUTHORS |
| primary_category_id | INT | FK | Primary category |
| publication_date | DATE | - | Publication date |
| publisher | VARCHAR(100) | - | Publisher name |
| total_copies | INT | DEFAULT 1 | Total copies in library |
| available_copies | INT | DEFAULT 1 | Currently available copies |
| description | TEXT | - | Book description |
| cover_image | VARCHAR(255) | - | Cover image path |
| pages | INT | - | Number of pages |
| language | VARCHAR(50) | DEFAULT 'Arabic' | Book language |
| added_date | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date added |

### 6. BOOK_CATEGORIES Table (M:N relationship)
**Purpose:** Link books with multiple categories

| Field | Type | Constraints | Description |
|-------|------|-----------|---|
| book_category_id | INT | PK, AUTO_INCREMENT | Unique identifier |
| book_id | INT | FK | Reference to BOOKS |
| category_id | INT | FK | Reference to CATEGORIES |

### 7. BORROWING Table
**Purpose:** Track book borrowing transactions

| Field | Type | Constraints | Description |
|-------|------|-----------|---|
| borrow_id | INT | PK, AUTO_INCREMENT | Unique borrow transaction ID |
| user_id | INT | FK | Reference to USERS |
| book_id | INT | FK | Reference to BOOKS |
| borrow_date | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date borrowed |
| due_date | DATE | NOT NULL | Expected return date |
| return_date | DATE | - | Actual return date |
| status | ENUM | DEFAULT 'borrowed' | 'borrowed', 'returned', 'overdue' |
| fine_amount | DECIMAL(10,2) | DEFAULT 0 | Late fine amount |
| condition | ENUM | - | 'good', 'fair', 'damaged' |
| notes | TEXT | - | Additional notes |

### 8. PENALTIES Table
**Purpose:** Track overdue penalties

| Field | Type | Constraints | Description |
|-------|------|-----------|---|
| penalty_id | INT | PK, AUTO_INCREMENT | Unique penalty ID |
| borrow_id | INT | FK | Reference to BORROWING |
| days_late | INT | - | Number of days overdue |
| penalty_amount | DECIMAL(10,2) | - | Penalty amount |
| is_paid | BOOLEAN | DEFAULT FALSE | Payment status |
| paid_date | DATE | - | Date paid |

### 9. CONTACT_MESSAGES Table
**Purpose:** Store user inquiries and feedback

| Field | Type | Constraints | Description |
|-------|------|-----------|---|
| message_id | INT | PK, AUTO_INCREMENT | Unique message ID |
| user_id | INT | FK | Reference to USERS |
| subject | VARCHAR(255) | NOT NULL | Message subject |
| message | TEXT | NOT NULL | Message content |
| status | ENUM | DEFAULT 'new' | 'new', 'read', 'replied' |
| sent_date | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Sent date |
| reply_message | TEXT | - | Admin reply |
| replied_date | TIMESTAMP | - | Reply date |

### 10. RESERVATIONS Table
**Purpose:** Track book reservations

| Field | Type | Constraints | Description |
|-------|------|-----------|---|
| reservation_id | INT | PK, AUTO_INCREMENT | Unique reservation ID |
| user_id | INT | FK | Reference to USERS |
| book_id | INT | FK | Reference to BOOKS |
| reserve_date | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Reservation date |
| status | ENUM | DEFAULT 'pending' | 'pending', 'ready', 'cancelled' |
| notify_date | TIMESTAMP | - | When user was notified |

### 11. REVIEWS Table
**Purpose:** Store user reviews and ratings

| Field | Type | Constraints | Description |
|-------|------|-----------|---|
| review_id | INT | PK, AUTO_INCREMENT | Unique review ID |
| book_id | INT | FK | Reference to BOOKS |
| user_id | INT | FK | Reference to USERS |
| rating | INT | CHECK (1-5) | Rating from 1-5 |
| review_text | TEXT | - | Review content |
| review_date | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Review date |
| is_approved | BOOLEAN | DEFAULT FALSE | Moderation status |

---

## User Roles & Permissions

### Member Role
- Browse and search books
- Borrow and return books
- View borrowing history
- Make reservations
- View and update own profile
- Submit contact messages
- Leave reviews and ratings

### Admin Role
- All member permissions +
- User management (CRUD)
- Book management (CRUD)
- Category management
- Author management
- View all borrowing records
- Manage penalties and fines
- View contact messages
- Generate reports
- Configure settings

### Super Admin Role
- All admin permissions +
- Manage admin accounts
- Access system logs
- Configure system-wide settings
- Archive/restore data

---

## Functional Requirements

### Authentication System
- ✓ User registration with validation
- ✓ Login with password hashing (bcrypt)
- ✓ Session management
- ✓ Remember me functionality
- ✓ Password reset via email
- ✓ Account deactivation

### Book Management
- ✓ Add new books with details
- ✓ Update book information
- ✓ Delete books (soft delete)
- ✓ Track inventory (total & available copies)
- ✓ Category assignment (multiple)
- ✓ Cover image upload
- ✓ Advanced search and filtering

### Borrowing System
- ✓ Borrow books (check availability)
- ✓ Return books with condition tracking
- ✓ Due date management
- ✓ Overdue detection
- ✓ Late fine calculation (configurable)
- ✓ Borrowing history
- ✓ Active borrowing status

### Reservation System
- ✓ Reserve unavailable books
- ✓ Queue management for popular books
- ✓ Automatic notification when available
- ✓ Reservation cancellation

### Search & Filtering
- ✓ Search by title, author, ISBN
- ✓ Filter by category
- ✓ Filter by availability
- ✓ Filter by publication year
- ✓ Sort results by relevance, date, rating

### Admin Dashboard
- ✓ Dashboard overview with statistics
- ✓ User management interface
- ✓ Book inventory management
- ✓ Borrowing records viewer
- ✓ Penalty management
- ✓ Report generation
- ✓ Message management

---

## File Structure

```
misr-library/
├── index.php                    # Home page
├── login.php                    # Login page
├── register.php                 # Registration page
├── logout.php                   # Logout handler
├── about.html                   # About page
├── services.html                # Services page
├── contact.php                  # Contact page
│
├── user/                        # User pages
│   ├── profile.php             # User profile
│   ├── borrowing-history.php   # Borrowing history
│   ├── browse-books.php        # Browse & search books
│   ├── my-reservations.php     # User reservations
│   └── my-penalties.php        # View penalties & fines
│
├── admin/                       # Admin dashboard
│   ├── dashboard.php           # Admin home
│   ├── users.php               # User management
│   ├── books.php               # Book management
│   ├── borrowing.php           # Borrowing records
│   ├── penalties.php           # Penalty management
│   ├── messages.php            # Contact messages
│   ├── categories.php          # Category management
│   ├── authors.php             # Author management
│   ├── reports.php             # Reports & analytics
│   └── settings.php            # System settings
│
├── includes/                    # PHP includes
│   ├── config.php              # Database configuration
│   ├── database.php            # Database connection
│   ├── functions.php           # Common functions
│   ├── auth.php                # Authentication functions
│   └── mail.php                # Email functions
│
├── assets/                      # Static files
│   ├── css/
│   │   ├── style.css           # Main styles
│   │   ├── admin.css           # Admin styles
│   │   └── responsive.css      # Responsive styles
│   ├── js/
│   │   ├── main.js             # Main script
│   │   ├── validation.js       # Form validation
│   │   └── admin.js            # Admin script
│   ├── images/
│   │   ├── logo.png
│   │   ├── book-covers/
│   │   └── default-cover.jpg
│   └── uploads/
│       ├── book-covers/
│       └── user-avatars/
│
├── database/                    # SQL files
│   ├── schema.sql              # Table creation
│   ├── sample-data.sql         # Sample data
│   ├── queries.sql             # Common queries
│   └── procedures.sql          # Stored procedures
│
└── docs/                        # Documentation
    ├── ERD.md                  # Entity Relationship Diagram
    ├── DATABASE_DESIGN.md      # Database design details
    └── API_DOCUMENTATION.md    # API endpoints
```

---

## Installation & Setup

### Prerequisites
- PHP 7.4 or higher
- MySQL 5.7 or higher
- Apache web server
- Git

### Step 1: Clone Repository
```bash
git clone https://github.com/yourname/misr-library.git
cd misr-library
```

### Step 2: Create Database
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/sample-data.sql
```

### Step 3: Configure Database Connection
Edit `includes/config.php`:
```php
$DB_HOST = 'localhost';
$DB_USER = 'root';
$DB_PASS = 'your_password';
$DB_NAME = 'misr_library';
```

### Step 4: Set File Permissions
```bash
chmod 755 assets/uploads/
chmod 755 assets/uploads/book-covers/
chmod 755 assets/uploads/user-avatars/
```

### Step 5: Start Apache and MySQL
```bash
# Windows
# Start Apache: Start menu > Apache
# Start MySQL: Start menu > MySQL

# Linux/Mac
sudo systemctl start apache2
sudo systemctl start mysql
```

### Step 6: Access Application
```
http://localhost/misr-library/
```

### Default Admin Account
```
Username: admin
Password: admin123
```

---

## API Endpoints

### Authentication
- `POST /api/auth/login.php` - User login
- `POST /api/auth/register.php` - User registration
- `POST /api/auth/logout.php` - User logout

### Books
- `GET /api/books/list.php` - Get all books
- `GET /api/books/search.php?q=search_term` - Search books
- `GET /api/books/details.php?id=book_id` - Get book details
- `POST /api/books/add.php` - Add new book (Admin)
- `PUT /api/books/update.php?id=book_id` - Update book (Admin)
- `DELETE /api/books/delete.php?id=book_id` - Delete book (Admin)

### Borrowing
- `GET /api/borrowing/history.php?user_id=user_id` - Get borrowing history
- `POST /api/borrowing/borrow.php` - Borrow book
- `POST /api/borrowing/return.php` - Return book
- `GET /api/borrowing/active.php?user_id=user_id` - Get active borrows

### Categories
- `GET /api/categories/list.php` - Get all categories
- `POST /api/categories/add.php` - Add category (Admin)

### Users
- `GET /api/users/profile.php?id=user_id` - Get user profile
- `PUT /api/users/profile.php?id=user_id` - Update profile
- `POST /api/users/password.php` - Change password

### Contact
- `POST /api/contact/send.php` - Send contact message
- `GET /api/contact/messages.php` - Get messages (Admin)

---

## Additional Features

### Book Ratings & Reviews
- Users can rate books (1-5 stars)
- Users can write detailed reviews
- Admin moderation of reviews
- Average rating calculation

### Notification System
- Due date reminders (3 days before)
- Overdue notifications
- Reservation ready alerts
- Email notifications

### Fine Calculation
- Configurable daily fine amount
- Automatic calculation for overdue books
- Late fee tracking
- Payment tracking

### Search & Analytics
- Advanced search with multiple filters
- Popular books ranking
- User activity tracking
- Borrowing statistics
- Inventory reports

---

**Project Ready for University Submission**
This comprehensive system covers all database concepts required for a university course including:
- Proper database normalization (3NF)
- Entity relationships (1:1, 1:N, M:N)
- User authentication and authorization
- CRUD operations
- Complex queries
- Data integrity constraints
- Transaction handling
