const express = require('express');
const session = require('express-session');
const path = require('path');
const multer = require('multer');
const sql = require('mssql');

const app = express();
const PORT = 3000;

// ================= DB CONFIG =================

const config = {
  server: "localhost",
  database: "Library_System", // change to your DB name
  options: {
    trustServerCertificate: true
  },
  authentication: {
    type: "ntlm",
    options: {
      domain: "",
      userName: "",
      password: ""
    }
  }
};

sql.connect(config)
  .then(() => console.log("✅ Connected using Windows Authentication"))
  .catch(err => console.error("❌ DB Error:", err));
let pool;

// Initialize database connection
async function initDB() {
  try {
    pool = await sql.connect(dbConfig);  // ← ADD THIS LINE
    console.log('✅ Connected to SQL Server');
    
    // Create additional tables for our web app (Users for login, Purchases, Reviews)
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='WebUsers' AND xtype='U')
      CREATE TABLE WebUsers (
        id INT IDENTITY(1,1) PRIMARY KEY,
        username NVARCHAR(50) UNIQUE NOT NULL,
        email NVARCHAR(100) UNIQUE NOT NULL,
        password NVARCHAR(255) NOT NULL,
        full_name NVARCHAR(100) NOT NULL,
        phone NVARCHAR(20),
        role NVARCHAR(20) DEFAULT 'client',
        profile_image NVARCHAR(255),
        created_at DATETIME DEFAULT GETDATE()
      )
    `);
    
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Purchases' AND xtype='U')
      CREATE TABLE Purchases (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT NOT NULL,
        book_id INT NOT NULL,
        quantity INT DEFAULT 1,
        total_price DECIMAL(10,2),
        purchase_date DATETIME DEFAULT GETDATE()
      )
    `);
    
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Reviews' AND xtype='U')
      CREATE TABLE Reviews (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT NOT NULL,
        book_id INT NOT NULL,
        rating INT CHECK(rating >= 1 AND rating <= 5),
        comment NVARCHAR(500),
        created_at DATETIME DEFAULT GETDATE()
      )
    `);
    
    // Insert default admin if not exists
    const adminCheck = await pool.request().query("SELECT id FROM WebUsers WHERE role = 'admin'");
    if (adminCheck.recordset.length === 0) {
      await pool.request().query(`
        INSERT INTO WebUsers (username, email, password, full_name, role) 
        VALUES ('admin', 'admin@library.com', 'admin123', 'System Admin', 'admin')
      `);
    }
    
    console.log('✅ Database tables ready');
  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
    console.log('⚠️  Make sure SQL Server is running and credentials are correct in server.js');
  }
}

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use(session({
  secret: 'library-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

// File upload config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

const fs = require('fs');
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// ==================== AUTH ROUTES ====================

app.post('/api/register', async (req, res) => {
  const { username, email, password, full_name, phone } = req.body;
  try {
    await pool.request()
      .input('username', sql.NVarChar, username)
      .input('email', sql.NVarChar, email)
      .input('password', sql.NVarChar, password)
      .input('full_name', sql.NVarChar, full_name)
      .input('phone', sql.NVarChar, phone || null)
      .query('INSERT INTO WebUsers (username, email, password, full_name, phone) VALUES (@username, @email, @password, @full_name, @phone)');
    res.json({ success: true, message: 'Registration successful' });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Username or email already exists' });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.request()
      .input('email', sql.NVarChar, email)
      .input('password', sql.NVarChar, password)
      .query('SELECT * FROM WebUsers WHERE email = @email AND password = @password');
    
    if (result.recordset.length > 0) {
      const user = result.recordset[0];
      req.session.user = { id: user.id, username: user.username, email: user.email, role: user.role, full_name: user.full_name };
      res.json({ success: true, user: req.session.user });
    } else {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

app.get('/api/me', async (req, res) => {
  if (req.session.user) {
    try {
      const result = await pool.request()
        .input('id', sql.Int, req.session.user.id)
        .query('SELECT id, username, email, full_name, phone, role, profile_image FROM WebUsers WHERE id = @id');
      res.json({ success: true, user: result.recordset[0] });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  } else {
    res.status(401).json({ success: false, message: 'Not logged in' });
  }
});

// ==================== BOOKS ROUTES ====================

app.get('/api/books', async (req, res) => {
  try {
    const result = await pool.request().query(`
      SELECT BID as id, BTitle as title, BPublisher as author, BISBN as isbn, 
             BType as category, BNotes as description, BPrice as price, 
             BPageNo as pages, BLanguage as language, BAvailabilityStatus as status,
             BEdition as edition, BPublishingYear as year
      FROM Books ORDER BY BID DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/books/:id', async (req, res) => {
  try {
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query('SELECT * FROM Books WHERE BID = @id');
    if (result.recordset.length > 0) res.json(result.recordset[0]);
    else res.status(404).json({ message: 'Book not found' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/books', async (req, res) => {
  const { title, author, isbn, category, description, price, pages, language, edition, year } = req.body;
  try {
    // Get required foreign keys (using first available records)
    const refs = await pool.request().query(`
      SELECT TOP 1 LID FROM Loans;
      SELECT TOP 1 EID FROM Employees;
      SELECT TOP 1 MID FROM Members;
      SELECT TOP 1 RoNo FROM Rooms;
      SELECT TOP 1 PID FROM PartneredCompanies;
      SELECT TOP 1 OLink FROM OnlineLibrary;
    `);
    
    const result = await pool.request()
      .input('title', sql.NVarChar, title)
      .input('author', sql.NVarChar, author)
      .input('isbn', sql.NVarChar, isbn)
      .input('category', sql.NVarChar, category)
      .input('description', sql.NVarChar, description)
      .input('price', sql.Decimal(10,2), price || 0)
      .input('pages', sql.Int, pages || 0)
      .input('language', sql.NVarChar, language || 'English')
      .input('edition', sql.NVarChar, edition)
      .input('year', sql.Int, year)
      .input('status', sql.NVarChar, 'Available')
      .query(`
        INSERT INTO Books (BISBN, BTitle, BPublisher, BType, BNotes, BPrice, BPageNo, BLanguage, BEdition, BPublishingYear, BAvailabilityStatus, LoID, EmID, MemID, RomNo, ParID, OnLink)
        OUTPUT INSERTED.BID
        SELECT @isbn, @title, @author, @category, @description, @price, @pages, @language, @edition, @year, @status,
               (SELECT TOP 1 LID FROM Loans), (SELECT TOP 1 EID FROM Employees), (SELECT TOP 1 MID FROM Members),
               (SELECT TOP 1 RoNo FROM Rooms), (SELECT TOP 1 PID FROM PartneredCompanies), (SELECT TOP 1 OLink FROM OnlineLibrary)
      `);
    res.json({ success: true, id: result.recordset[0].BID });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

app.put('/api/books/:id', async (req, res) => {
  const { title, author, isbn, category, description, price, pages, language, edition, year, status } = req.body;
  try {
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('title', sql.NVarChar, title)
      .input('author', sql.NVarChar, author)
      .input('isbn', sql.NVarChar, isbn)
      .input('category', sql.NVarChar, category)
      .input('description', sql.NVarChar, description)
      .input('price', sql.Decimal(10,2), price)
      .input('pages', sql.Int, pages)
      .input('language', sql.NVarChar, language)
      .input('edition', sql.NVarChar, edition)
      .input('year', sql.Int, year)
      .input('status', sql.NVarChar, status || 'Available')
      .query(`UPDATE Books SET BTitle=@title, BPublisher=@author, BISBN=@isbn, BType=@category, 
              BNotes=@description, BPrice=@price, BPageNo=@pages, BLanguage=@language, 
              BEdition=@edition, BPublishingYear=@year, BAvailabilityStatus=@status WHERE BID=@id`);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

app.delete('/api/books/:id', async (req, res) => {
  try {
    await pool.request().input('id', sql.Int, req.params.id).query('DELETE FROM Books WHERE BID = @id');
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ==================== MEMBERS ROUTES ====================

app.get('/api/members', async (req, res) => {
  try {
    const result = await pool.request().query(`
      SELECT m.MID as id, m.MName as full_name, m.MEmail as email, m.MGender as gender,
             m.MAddress as address, m.MNationality as nationality, m.MOccupation as occupation,
             m.MBD as birth_date, s.SType as membership_type, s.SRenewalStatus as status
      FROM Members m
      LEFT JOIN Subscription s ON m.Subid = s.S_ID
      ORDER BY m.MID DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/members/:id', async (req, res) => {
  try {
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query('SELECT * FROM Members WHERE MID = @id');
    if (result.recordset.length > 0) res.json(result.recordset[0]);
    else res.status(404).json({ message: 'Member not found' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/members', async (req, res) => {
  const { full_name, email, gender, address, nationality, occupation, birth_date, ssn } = req.body;
  try {
    // First create a subscription
    const subResult = await pool.request()
      .input('emid', sql.Int, 1)
      .query(`INSERT INTO Subscription (S_ID, SFee, SType, SDate, SRenewalStatus, EmID) 
              OUTPUT INSERTED.S_ID
              VALUES ((SELECT ISNULL(MAX(S_ID),0)+1 FROM Subscription), 50.00, 'Basic', GETDATE(), 'Active', @emid)`);
    
    const subId = subResult.recordset[0].S_ID;
    
    const result = await pool.request()
      .input('name', sql.NVarChar, full_name)
      .input('email', sql.NVarChar, email)
      .input('gender', sql.NVarChar, gender)
      .input('address', sql.NVarChar, address)
      .input('nationality', sql.NVarChar, nationality)
      .input('occupation', sql.NVarChar, occupation)
      .input('bd', sql.Date, birth_date || new Date())
      .input('ssn', sql.NVarChar, ssn || 'SSN' + Date.now())
      .input('subid', sql.Int, subId)
      .input('emid', sql.Int, 1)
      .query(`INSERT INTO Members (MID, MName, MEmail, MGender, MAddress, MNationality, MOccupation, MBD, MSsn, Subid, EmID)
              OUTPUT INSERTED.MID
              VALUES ((SELECT ISNULL(MAX(MID),0)+1 FROM Members), @name, @email, @gender, @address, @nationality, @occupation, @bd, @ssn, @subid, @emid)`);
    res.json({ success: true, id: result.recordset[0].MID });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

app.put('/api/members/:id', async (req, res) => {
  const { full_name, email, gender, address, nationality, occupation } = req.body;
  try {
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('name', sql.NVarChar, full_name)
      .input('email', sql.NVarChar, email)
      .input('gender', sql.NVarChar, gender)
      .input('address', sql.NVarChar, address)
      .input('nationality', sql.NVarChar, nationality)
      .input('occupation', sql.NVarChar, occupation)
      .query('UPDATE Members SET MName=@name, MEmail=@email, MGender=@gender, MAddress=@address, MNationality=@nationality, MOccupation=@occupation WHERE MID=@id');
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

app.delete('/api/members/:id', async (req, res) => {
  try {
    await pool.request().input('id', sql.Int, req.params.id).query('DELETE FROM Members WHERE MID = @id');
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ==================== EMPLOYEES ROUTES ====================

app.get('/api/employees', async (req, res) => {
  try {
    const result = await pool.request().query(`
      SELECT EID as id, Firstname + ' ' + ISNULL(Midname,'') + ' ' + Lastname as full_name,
             EEmail as email, EPhone as phone, EPosition as position, EGender as gender,
             ESalary as salary, EShift as shift, ESpecialization as specialization,
             EHireDate as hire_date, EJopType as job_type, EMartialStatus as marital_status
      FROM Employees ORDER BY EID
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/employees', async (req, res) => {
  const { firstname, midname, lastname, email, phone, position, gender, salary, shift, specialization, job_type } = req.body;
  try {
    const result = await pool.request()
      .input('firstname', sql.NVarChar, firstname)
      .input('midname', sql.NVarChar, midname)
      .input('lastname', sql.NVarChar, lastname)
      .input('email', sql.NVarChar, email)
      .input('phone', sql.NVarChar, phone)
      .input('position', sql.NVarChar, position)
      .input('gender', sql.NVarChar, gender)
      .input('salary', sql.Decimal(10,2), salary)
      .input('shift', sql.NVarChar, shift)
      .input('specialization', sql.NVarChar, specialization)
      .input('job_type', sql.NVarChar, job_type)
      .query(`INSERT INTO Employees (EID, Firstname, Midname, Lastname, EEmail, EPhone, EPosition, EGender, ESalary, EShift, ESpecialization, EJopType, ESSN, EHireDate, EmID)
              OUTPUT INSERTED.EID
              VALUES ((SELECT ISNULL(MAX(EID),0)+1 FROM Employees), @firstname, @midname, @lastname, @email, @phone, @position, @gender, @salary, @shift, @specialization, @job_type, 'SSN'+CAST(NEWID() as varchar(10)), GETDATE(), 1)`);
    res.json({ success: true, id: result.recordset[0].EID });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

app.put('/api/employees/:id', async (req, res) => {
  const { firstname, midname, lastname, email, phone, position, salary, shift, specialization, job_type } = req.body;
  try {
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('firstname', sql.NVarChar, firstname)
      .input('midname', sql.NVarChar, midname)
      .input('lastname', sql.NVarChar, lastname)
      .input('email', sql.NVarChar, email)
      .input('phone', sql.NVarChar, phone)
      .input('position', sql.NVarChar, position)
      .input('salary', sql.Decimal(10,2), salary)
      .input('shift', sql.NVarChar, shift)
      .input('specialization', sql.NVarChar, specialization)
      .input('job_type', sql.NVarChar, job_type)
      .query(`UPDATE Employees SET Firstname=@firstname, Midname=@midname, Lastname=@lastname, 
              EEmail=@email, EPhone=@phone, EPosition=@position, ESalary=@salary, 
              EShift=@shift, ESpecialization=@specialization, EJopType=@job_type WHERE EID=@id`);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

app.delete('/api/employees/:id', async (req, res) => {
  try {
    await pool.request().input('id', sql.Int, req.params.id).query('DELETE FROM Employees WHERE EID = @id');
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ==================== LOANS ROUTES ====================

app.get('/api/loans', async (req, res) => {
  try {
    const result = await pool.request().query(`
      SELECT l.LID as id, l.LDate as loan_date, l.LStatus as status, l.LBorrowType as borrow_type,
             l.LRenewCount as renew_count, l.LHandeldBy as handled_by,
             m.MName as member_name, e.Firstname + ' ' + e.Lastname as employee_name
      FROM Loans l
      LEFT JOIN Members m ON l.MemID = m.MID
      LEFT JOIN Employees e ON l.EmID = e.EID
      ORDER BY l.LID DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/loans', async (req, res) => {
  const { member_id, employee_id, borrow_type, handled_by } = req.body;
  try {
    const result = await pool.request()
      .input('memid', sql.Int, member_id)
      .input('emid', sql.Int, employee_id || 1)
      .input('borrow_type', sql.NVarChar, borrow_type || 'Out-Borrow')
      .input('handled_by', sql.NVarChar, handled_by || 'System')
      .query(`INSERT INTO Loans (LID, LDate, LStatus, LBorrowType, LHandeldBy, MemID, EmID)
              OUTPUT INSERTED.LID
              VALUES ((SELECT ISNULL(MAX(LID),0)+1 FROM Loans), GETDATE(), 'Active', @borrow_type, @handled_by, @memid, @emid)`);
    res.json({ success: true, id: result.recordset[0].LID });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

app.put('/api/loans/:id/return', async (req, res) => {
  try {
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .query("UPDATE Loans SET LStatus = 'Returned' WHERE LID = @id");
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ==================== PURCHASES ROUTES ====================

app.get('/api/purchases', async (req, res) => {
  if (!req.session.user) return res.status(401).json({ message: 'Not logged in' });
  try {
    const result = await pool.request()
      .input('userId', sql.Int, req.session.user.id)
      .query(`SELECT p.*, b.BTitle as title, b.BPublisher as author, b.BPrice as price
              FROM Purchases p
              JOIN Books b ON p.book_id = b.BID
              WHERE p.user_id = @userId
              ORDER BY p.purchase_date DESC`);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/purchases', async (req, res) => {
  if (!req.session.user) return res.status(401).json({ message: 'Not logged in' });
  const { book_id } = req.body;
  try {
    // Get book details and check availability
    const bookResult = await pool.request()
      .input('bookId', sql.Int, book_id)
      .query("SELECT BPrice, BAvailabilityStatus FROM Books WHERE BID = @bookId");
    
    if (bookResult.recordset.length === 0) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    
    const book = bookResult.recordset[0];
    if (book.BAvailabilityStatus === 'Borrowed') {
      return res.status(400).json({ success: false, message: 'Book is not available' });
    }
    
    // Create purchase
    await pool.request()
      .input('userId', sql.Int, req.session.user.id)
      .input('bookId', sql.Int, book_id)
      .input('price', sql.Decimal(10,2), book.BPrice || 0)
      .query('INSERT INTO Purchases (user_id, book_id, total_price) VALUES (@userId, @bookId, @price)');
    
    // Update book status to Borrowed (simulating stock decrease)
    await pool.request()
      .input('bookId', sql.Int, book_id)
      .query("UPDATE Books SET BAvailabilityStatus = 'Borrowed' WHERE BID = @bookId");
    
    res.json({ success: true, message: 'Purchase successful!' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ==================== REVIEWS ROUTES ====================

app.get('/api/reviews/:bookId', async (req, res) => {
  try {
    const result = await pool.request()
      .input('bookId', sql.Int, req.params.bookId)
      .query(`SELECT r.*, u.username, u.full_name 
              FROM Reviews r 
              JOIN WebUsers u ON r.user_id = u.id 
              WHERE r.book_id = @bookId
              ORDER BY r.created_at DESC`);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/reviews', async (req, res) => {
  if (!req.session.user) return res.status(401).json({ message: 'Not logged in' });
  const { book_id, rating, comment } = req.body;
  
  try {
    // Check if user purchased this book
    const purchaseCheck = await pool.request()
      .input('userId', sql.Int, req.session.user.id)
      .input('bookId', sql.Int, book_id)
      .query('SELECT id FROM Purchases WHERE user_id = @userId AND book_id = @bookId');
    
    if (purchaseCheck.recordset.length === 0) {
      return res.status(400).json({ success: false, message: 'You must purchase this book before reviewing' });
    }
    
    await pool.request()
      .input('userId', sql.Int, req.session.user.id)
      .input('bookId', sql.Int, book_id)
      .input('rating', sql.Int, rating)
      .input('comment', sql.NVarChar, comment)
      .query('INSERT INTO Reviews (user_id, book_id, rating, comment) VALUES (@userId, @bookId, @rating, @comment)');
    
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ==================== PROFILE ROUTES ====================

app.put('/api/profile', async (req, res) => {
  if (!req.session.user) return res.status(401).json({ message: 'Not logged in' });
  const { full_name, phone, email } = req.body;
  try {
    await pool.request()
      .input('id', sql.Int, req.session.user.id)
      .input('full_name', sql.NVarChar, full_name)
      .input('phone', sql.NVarChar, phone)
      .input('email', sql.NVarChar, email)
      .query('UPDATE WebUsers SET full_name=@full_name, phone=@phone, email=@email WHERE id=@id');
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

app.post('/api/profile/image', upload.single('image'), async (req, res) => {
  if (!req.session.user) return res.status(401).json({ message: 'Not logged in' });
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  
  const imagePath = '/uploads/' + req.file.filename;
  try {
    await pool.request()
      .input('id', sql.Int, req.session.user.id)
      .input('image', sql.NVarChar, imagePath)
      .query('UPDATE WebUsers SET profile_image = @image WHERE id = @id');
    res.json({ success: true, image: imagePath });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ==================== DASHBOARD STATS ====================

app.get('/api/stats', async (req, res) => {
  try {
    const stats = await pool.request().query(`
      SELECT 
        (SELECT COUNT(*) FROM Books) as totalBooks,
        (SELECT COUNT(*) FROM Members) as totalMembers,
        (SELECT COUNT(*) FROM Employees) as totalEmployees,
        (SELECT COUNT(*) FROM Loans) as totalLoans,
        (SELECT COUNT(*) FROM Purchases) as totalPurchases,
        (SELECT COUNT(*) FROM WebUsers) as totalUsers
    `);
    res.json(stats.recordset[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Serve HTML pages
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, 'public', 'register.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));
app.get('/books', (req, res) => res.sendFile(path.join(__dirname, 'public', 'books.html')));
app.get('/members', (req, res) => res.sendFile(path.join(__dirname, 'public', 'members.html')));
app.get('/employees', (req, res) => res.sendFile(path.join(__dirname, 'public', 'employees.html')));
app.get('/loans', (req, res) => res.sendFile(path.join(__dirname, 'public', 'loans.html')));
app.get('/profile', (req, res) => res.sendFile(path.join(__dirname, 'public', 'profile.html')));

// Initialize and start server
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Library Server running at http://localhost:${PORT}`);
    console.log(`📚 Admin login: admin@library.com / admin123`);
  });
});
