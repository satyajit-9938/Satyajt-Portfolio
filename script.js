window.onload = function () {
  try {
    TagCanvas.Start('myCanvas', '', {
      textColour: '#00bcd4',
      outlineColour: '#ffffff',
      reverse: true,
      depth: 0.8,
      maxSpeed: 0.05,
      initial: [0.1, -0.1],
      wheelZoom: false,
      dragControl: true,
    });
  } catch (e) {
    document.getElementById('myCanvasContainer').style.display = 'none';
  }
};

document.querySelector("form").addEventListener("submit", function (e) {
  e.preventDefault();
  alert("Form submitted!");
});


// mouse crusser effect
// Create and style the cursor element
const cursor = document.createElement('div');
cursor.classList.add('cursor-effect');
document.body.appendChild(cursor);

// Smooth follow effect
let mouseX = 0, mouseY = 0;
let currentX = 0, currentY = 0;
let scale = 1;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

function animateCursor() {
  currentX += (mouseX - currentX) * 0.15;
  currentY += (mouseY - currentY) * 0.15;
  cursor.style.transform = `translate(${currentX}px, ${currentY}px) scale(${scale})`;
  requestAnimationFrame(animateCursor);
}

animateCursor();

// Hover effects for cursor
document.querySelectorAll('a, button, .nav-btn').forEach(el => {
  el.addEventListener('mouseenter', () => {
    scale = 1.5;
  });
  el.addEventListener('mouseleave', () => {
    scale = 1;
  });
});

// Mobile menu toggle (animated icon + full-screen overlay)
const menuToggle = document.getElementById('menu-toggle');
const navUl = document.querySelector('nav ul');

menuToggle.addEventListener('click', () => {
  const opened = navUl.classList.toggle('active');
  menuToggle.classList.toggle('open', opened);
  menuToggle.setAttribute('aria-expanded', opened ? 'true' : 'false');
  // prevent body scroll when menu open
  document.body.style.overflow = opened ? 'hidden' : '';
});

// Close menu on link click
document.querySelectorAll('nav a').forEach(link => {
  link.addEventListener('click', () => {
    navUl.classList.remove('active');
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

// Close menu when clicking outside the menu content (overlay background)
if (navUl) {
  navUl.addEventListener('click', (e) => {
    if (e.target === navUl) {
      navUl.classList.remove('active');
      menuToggle.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });
}

// Close menu with Escape key and handle resize
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' || e.key === 'Esc') {
    if (navUl && navUl.classList.contains('active')) {
      navUl.classList.remove('active');
      menuToggle.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  }
});

// If user resizes to desktop, ensure overlay is closed
window.addEventListener('resize', () => {
  try {
    if (window.innerWidth > 768 && navUl && navUl.classList.contains('active')) {
      navUl.classList.remove('active');
      menuToggle.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  } catch (err) {}
});


// Contact form validation and EmailJS integration
document.getElementById('contact-form').addEventListener('submit', async function (e) {
  e.preventDefault();

  const form = this;
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const message = form.message.value.trim();

  // Clear previous errors
  document.getElementById('error-name').textContent = '';
  document.getElementById('error-email').textContent = '';
  document.getElementById('error-message').textContent = '';
  const statusEl = document.getElementById('contact-status');

  // Simple validation
  let valid = true;
  if (name.length < 2) { 
    document.getElementById('error-name').textContent = 'Please enter your name.'; 
    valid = false; 
  }
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRe.test(email)) { 
    document.getElementById('error-email').textContent = 'Please enter a valid email.'; 
    valid = false; 
  }
  if (message.length < 10) { 
    document.getElementById('error-message').textContent = 'Message must be at least 10 characters.'; 
    valid = false; 
  }
  if (!valid) return;

  // Rate limiting
  try {
    const last = localStorage.getItem('lastContactSent');
    if (last && (Date.now() - parseInt(last, 10)) < 30000) {
      statusEl.textContent = 'Please wait a few seconds before sending again.';
      statusEl.style.color = '#ff6b6b';
      return;
    }
  } catch (err) { /* ignore localStorage errors */ }

  const submitBtn = document.getElementById('contact-submit');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';
  statusEl.textContent = 'Sending your message...';
  statusEl.style.color = '#00bcd4';

  try {
    // Send email using EmailJS
    // IMPORTANT: Replace 'service_portfolio' and 'template_portfolio' with your actual IDs from EmailJS dashboard
    await emailjs.send('service_portfolio', 'template_portfolio', {
      from_name: name,
      from_email: email,
      message: message,
      to_email: 'satyajitmishra00007@gmail.com'
    });

    // Success
    document.getElementById('contact-success').style.display = 'block';
    statusEl.style.color = '#7be28b';
    statusEl.textContent = 'Message sent successfully — thank you!';
    form.reset();
    
    try { 
      localStorage.setItem('lastContactSent', Date.now().toString()); 
    } catch (e) {}

    // Hide success message after 5 seconds
    setTimeout(() => {
      document.getElementById('contact-success').style.display = 'none';
    }, 5000);
  } catch (err) {
    console.error('Email send error:', err);
    statusEl.style.color = '#ff6b6b';
    statusEl.textContent = 'Failed to send message. Please try again.';
  }

  submitBtn.disabled = false;
  submitBtn.textContent = 'Submit';
});

// Visitor Count (via Netlify Function proxy)
// Visitor Count (try Netlify Function proxy first, then fallback to CountAPI)
async function loadVisitorCount() {
  const el = document.getElementById('visitor-count');
  if (!el) return;
  el.textContent = 'Loading...';

  // helper to set value safely
  function setVal(v){ try{ el.textContent = v; } catch(e){} }

  // try proxy with timeout
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    const res = await fetch('/.netlify/functions/visitor-count', { signal: controller.signal });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data.value !== 'undefined') { setVal(data.value); return; }
    }
  } catch (err) {
    console.warn('Proxy fetch failed or timed out:', err);
  }

  // fallback to direct CountAPI (may be blocked by adblockers)
  try {
    const res2 = await fetch('https://api.countapi.xyz/hit/satyajit-portfolio/main');
    if (res2.ok) {
      const d2 = await res2.json();
      if (d2 && typeof d2.value !== 'undefined') { setVal(d2.value); return; }
    }
  } catch (err) {
    console.error('CountAPI fallback failed:', err);
  }

  // final fallback
  setVal('0');
}

loadVisitorCount();

// Scroll reveal: observe key text elements and animate on enter
(() => {
  const selectors = ['h1','h2','h3','p','.section-title','.skills-label','.project-details h3','.greet','.subtext','.about-text h2'];
  const nodes = new Set();
  selectors.forEach(s => document.querySelectorAll(s).forEach(el => nodes.add(el)));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  nodes.forEach(el => {
    el.classList.add('animate-on-scroll');
    observer.observe(el);
  });
})();


