const express = require('express');
const path = require('path');
const cors = require('cors');
const { execSync } = require('child_process');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Function to execute SQL queries using sqlcmd
function executeQuery(query) {
  try {
    const cmd = `sqlcmd -S localhost\\SQLEXPRESS -E -C -Q "${query}" -h -1 -s "," -w 300`;
    const result = execSync(cmd, { encoding: 'utf8' });
    
    // Parse CSV output
    const lines = result.trim().split('\n').filter(line => line.trim());
    if (lines.length === 0) return [];
    
    const headers = lines[0].split(',').map(h => h.trim());
    const data = lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim());
      const obj = {};
      headers.forEach((h, i) => {
        obj[h] = values[i];
      });
      return obj;
    });
    
    return data;
  } catch (error) {
    console.error('Query error:', error.message);
    return [];
  }
}

// ==================== EMPLOYEE ENDPOINTS ====================
app.get('/api/employees', async (req, res) => {
  try {
    const result = executeQuery('SELECT emp_id, emp_name, emp_email FROM Library_System.dbo.Employees ORDER BY emp_id');
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/employees/:id', async (req, res) => {
  try {
    const result = executeQuery(`SELECT TOP 1 * FROM Library_System.dbo.Employees WHERE emp_id = ${req.params.id}`);
    if (result.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.json(result[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== MEMBER ENDPOINTS ====================
app.get('/api/members', async (req, res) => {
  try {
    const result = executeQuery('SELECT MID, MName, MEmail FROM Library_System.dbo.Members ORDER BY MID');
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== BOOK ENDPOINTS ====================
app.get('/api/books', async (req, res) => {
  try {
    const result = executeQuery('SELECT BID, BTitle FROM Library_System.dbo.Books');
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== LOAN ENDPOINTS ====================
app.get('/api/loans', async (req, res) => {
  try {
    const result = executeQuery('SELECT LID FROM Library_System.dbo.Loans');
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== DASHBOARD STATS ====================
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const membersResult = executeQuery('SELECT COUNT(*) as total_members FROM Library_System.dbo.Members');
    const booksResult = executeQuery('SELECT COUNT(*) as total_books FROM Library_System.dbo.Books');
    const loansResult = executeQuery('SELECT COUNT(*) as active_loans FROM Library_System.dbo.Loans');
    const staffResult = executeQuery('SELECT COUNT(*) as total_staff FROM Library_System.dbo.Employees');
    
    res.json({
      total_members: parseInt(membersResult[0]?.total_members || 0),
      total_books: parseInt(booksResult[0]?.total_books || 0),
      active_loans: parseInt(loansResult[0]?.active_loans || 0),
      total_staff: parseInt(staffResult[0]?.total_staff || 0)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Serve index.html for all other routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 API Server running on http://localhost:${PORT}`);
  console.log(`✅ Database connection via SQL Command Line Tool`);
});

// ==================== EMPLOYEE ENDPOINTS ====================
app.get('/api/employees', async (req, res) => {
  try {
    const result = await pool.request()
      .query('SELECT emp_id, emp_name, emp_email, emp_phone FROM Library_System.dbo.Employees');
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/employees/:id', async (req, res) => {
  try {
    const result = await pool.request()
      .input('emp_id', sql.Int, req.params.id)
      .query('SELECT * FROM Library_System.dbo.Employees WHERE emp_id = @emp_id');
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.json(result.recordset[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/employees', async (req, res) => {
  try {
    const { emp_name, emp_email, emp_phone } = req.body;
    const result = await pool.request()
      .input('emp_name', sql.VarChar, emp_name)
      .input('emp_email', sql.VarChar, emp_email)
      .input('emp_phone', sql.VarChar, emp_phone)
      .query(`INSERT INTO Library_System.dbo.Employees 
              (emp_id, emp_name, emp_email, emp_phone, emp_created_date) 
              VALUES (
                (SELECT ISNULL(MAX(emp_id), 0) + 1 FROM Library_System.dbo.Employees),
                @emp_name, @emp_email, @emp_phone, GETDATE()
              );
              SELECT SCOPE_IDENTITY() as emp_id;`);
    res.status(201).json({ emp_id: result.recordset[0][''], message: 'Employee created' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/employees/:id', async (req, res) => {
  try {
    const { emp_name, emp_email, emp_phone } = req.body;
    await pool.request()
      .input('emp_id', sql.Int, req.params.id)
      .input('emp_name', sql.VarChar, emp_name)
      .input('emp_email', sql.VarChar, emp_email)
      .input('emp_phone', sql.VarChar, emp_phone)
      .query(`UPDATE Library_System.dbo.Employees 
              SET emp_name = @emp_name, emp_email = @emp_email, emp_phone = @emp_phone
              WHERE emp_id = @emp_id`);
    res.json({ message: 'Employee updated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/employees/:id', async (req, res) => {
  try {
    await pool.request()
      .input('emp_id', sql.Int, req.params.id)
      .query('DELETE FROM Library_System.dbo.Employees WHERE emp_id = @emp_id');
    res.json({ message: 'Employee deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== MEMBER ENDPOINTS ====================
app.get('/api/members', async (req, res) => {
  try {
    const result = await pool.request()
      .query('SELECT mem_id, mem_name, mem_email, mem_phone FROM Library_System.dbo.Members');
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/members/:id', async (req, res) => {
  try {
    const result = await pool.request()
      .input('mem_id', sql.Int, req.params.id)
      .query('SELECT * FROM Library_System.dbo.Members WHERE mem_id = @mem_id');
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Member not found' });
    }
    res.json(result.recordset[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/members', async (req, res) => {
  try {
    const { mem_name, mem_email, mem_phone } = req.body;
    const result = await pool.request()
      .input('mem_name', sql.VarChar, mem_name)
      .input('mem_email', sql.VarChar, mem_email)
      .input('mem_phone', sql.VarChar, mem_phone)
      .query(`INSERT INTO Library_System.dbo.Members 
              (mem_id, mem_name, mem_email, mem_phone, mem_created_date) 
              VALUES (
                (SELECT ISNULL(MAX(mem_id), 0) + 1 FROM Library_System.dbo.Members),
                @mem_name, @mem_email, @mem_phone, GETDATE()
              );
              SELECT SCOPE_IDENTITY() as mem_id;`);
    res.status(201).json({ mem_id: result.recordset[0][''], message: 'Member created' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== BOOK ENDPOINTS ====================
app.get('/api/books', async (req, res) => {
  try {
    const result = await pool.request()
      .query('SELECT book_id, book_title, book_author, book_isbn FROM Library_System.dbo.Books');
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== LOAN ENDPOINTS ====================
app.get('/api/loans', async (req, res) => {
  try {
    const result = await pool.request()
      .query('SELECT loan_id, mem_id, book_id, loan_date FROM Library_System.dbo.Loans');
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== DASHBOARD STATS ====================
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const result = await pool.request()
      .query(`
        SELECT 
          (SELECT COUNT(*) FROM Library_System.dbo.Members) as total_members,
          (SELECT COUNT(*) FROM Library_System.dbo.Books) as total_books,
          (SELECT COUNT(*) FROM Library_System.dbo.Loans) as active_loans,
          (SELECT COUNT(*) FROM Library_System.dbo.Employees) as total_staff
      `);
    res.json(result.recordset[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Serve index.html for all other routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
const PORT = 5000;
app.listen(PORT, async () => {
  console.log(`🚀 API Server running on http://localhost:${PORT}`);
  await initializeDatabase();
});

// Graceful shutdown
process.on('SIGINT', async () => {
  if (pool) {
    await pool.close();
  }
  process.exit(0);
});
