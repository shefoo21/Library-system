/**
 * Home Controller
 * Handles home page and basic API requests
 */

const getHome = (req, res) => {
  res.send('Welcome to the Web Project!');
};

const getHello = (req, res) => {
  res.json({
    message: 'Hello from Node.js!',
    timestamp: new Date().toISOString(),
  });
};

const getStatus = (req, res) => {
  res.json({
    status: 'Server is running',
    environment: process.env.NODE_ENV || 'development',
  });
};

const login = (req, res) => {
  const { email, password, remember } = req.body;

  // Basic validation
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required',
    });
  }

  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid email format',
    });
  }

  // Password length validation
  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters',
    });
  }

  // TODO: Add actual authentication logic here
  // This is a demo - in production, you would:
  // 1. Query database for user
  // 2. Hash and compare passwords
  // 3. Create session/JWT token
  // 4. Set secure cookies/return token

  // Demo user for testing
  const demoUser = {
    id: 1,
    email: 'user@example.com',
    password: 'password123', // In production, this would be hashed
  };

  if (email === demoUser.email && password === demoUser.password) {
    return res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: demoUser.id,
        email: demoUser.email,
      },
      remember: remember || false,
    });
  }

  res.status(401).json({
    success: false,
    message: 'Invalid email or password',
  });
};

module.exports = {
  getHome,
  getHello,
  getStatus,
  login,
};
