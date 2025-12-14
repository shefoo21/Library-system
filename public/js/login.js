/**
 * Login Form JavaScript
 * Handles form validation, submission, and password visibility toggle
 */

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const togglePasswordBtn = document.getElementById('togglePassword');
  const formMessage = document.getElementById('formMessage');
  const emailError = document.getElementById('emailError');
  const passwordError = document.getElementById('passwordError');

  // Toggle Password Visibility
  togglePasswordBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const type =
      passwordInput.getAttribute('type') === 'password'
        ? 'text'
        : 'password';
    passwordInput.setAttribute('type', type);
    
    // Change emoji
    const emoji = type === 'password' ? '👁️' : '👁️‍🗨️';
    togglePasswordBtn.querySelector('span').textContent = emoji;
  });

  // Email Validation
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Real-time Email Validation
  emailInput.addEventListener('blur', () => {
    clearError('email');
    if (emailInput.value && !validateEmail(emailInput.value)) {
      showError('email', 'Please enter a valid email address');
    }
  });

  // Password Validation
  const validatePassword = (password) => {
    return password.length >= 6;
  };

  // Real-time Password Validation
  passwordInput.addEventListener('blur', () => {
    clearError('password');
    if (passwordInput.value && !validatePassword(passwordInput.value)) {
      showError('password', 'Password must be at least 6 characters');
    }
  });

  // Show Error Message
  const showError = (field, message) => {
    const errorElement = document.getElementById(field + 'Error');
    const inputElement = document.getElementById(field);
    
    errorElement.textContent = message;
    errorElement.classList.add('show');
    inputElement.classList.add('error');
  };

  // Clear Error Message
  const clearError = (field) => {
    const errorElement = document.getElementById(field + 'Error');
    const inputElement = document.getElementById(field);
    
    errorElement.textContent = '';
    errorElement.classList.remove('show');
    inputElement.classList.remove('error');
  };

  // Form Submission
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Clear previous messages
    formMessage.className = 'form-message';
    clearError('email');
    clearError('password');

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    // Validation
    let isValid = true;

    if (!email) {
      showError('email', 'Email is required');
      isValid = false;
    } else if (!validateEmail(email)) {
      showError('email', 'Please enter a valid email address');
      isValid = false;
    }

    if (!password) {
      showError('password', 'Password is required');
      isValid = false;
    } else if (!validatePassword(password)) {
      showError('password', 'Password must be at least 6 characters');
      isValid = false;
    }

    if (!isValid) return;

    // Show loading state
    const loginBtn = document.querySelector('.login-btn');
    loginBtn.disabled = true;
    loginBtn.classList.add('loading');

    try {
      // Send login request
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          remember: document.getElementById('remember').checked,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Success
        formMessage.textContent = 'Login successful! Redirecting...';
        formMessage.className = 'form-message success';

        // Simulate redirect after 1.5 seconds
        setTimeout(() => {
          window.location.href = '/';
        }, 1500);
      } else {
        // Error from server
        formMessage.textContent = data.message || 'Login failed. Please try again.';
        formMessage.className = 'form-message error';
      }
    } catch (error) {
      console.error('Login error:', error);
      formMessage.textContent = 'An error occurred. Please try again.';
      formMessage.className = 'form-message error';
    } finally {
      loginBtn.disabled = false;
      loginBtn.classList.remove('loading');
    }
  });

  // Clear error on input
  emailInput.addEventListener('input', () => {
    if (emailInput.classList.contains('error')) {
      clearError('email');
    }
  });

  passwordInput.addEventListener('input', () => {
    if (passwordInput.classList.contains('error')) {
      clearError('password');
    }
  });

  console.log('Login page loaded successfully');
});
