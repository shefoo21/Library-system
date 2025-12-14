// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
  const helloBtn = document.getElementById('helloBtn');
  const message = document.getElementById('message');

  // Button click event
  if (helloBtn) {
    helloBtn.addEventListener('click', async () => {
      try {
        const response = await fetch('/api/hello');
        const data = await response.json();
        if (message) {
          message.textContent = data.message;
        }
      } catch (error) {
        if (message) {
          message.textContent = 'Error: Could not fetch data';
        }
        console.error('Error:', error);
      }
    });
  }

  // Handle contact form submission
  const contactForm = document.querySelector('.contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const subject = document.getElementById('subject').value;
      const messageText = document.getElementById('message').value;

      // Show success message
      alert(`Thank you, ${name}! Your message has been sent successfully. We'll contact you at ${email} soon.`);
      
      // Reset form
      contactForm.reset();
    });
  }

  // Handle newsletter form submission
  const newsletterForm = document.querySelector('.newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const email = newsletterForm.querySelector('input[type="email"]').value;
      alert(`Thank you! You've been subscribed to our newsletter with email: ${email}`);
      
      // Reset form
      newsletterForm.reset();
    });
  }

  // Highlight active navigation link
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  console.log('Application loaded successfully!');
});
