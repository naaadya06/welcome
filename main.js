/**
 * main.js - Interactive features for Green World Coders / Young Coders Association
 */

document.addEventListener('DOMContentLoaded', function () {
  // ===== 1. Smooth Scrolling for Anchor Links =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Close mobile menu if open
        const nav = document.querySelector('nav');
        if (nav && nav.classList.contains('active')) {
          nav.classList.remove('active');
        }
      }
    });
  });

  // ===== 2. Scroll-Triggered Fade-In Animations =====
  const fadeElements = document.querySelectorAll('section, article, table, form');
  const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -40px 0px' };
  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in-visible');
        fadeObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);
  fadeElements.forEach(el => {
    el.classList.add('fade-in');
    fadeObserver.observe(el);
  });

  // ===== 3. Active Navigation Highlighting on Scroll =====
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('nav a[href^="#"]');
  if (sections.length > 0 && navLinks.length > 0) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => link.classList.remove('active'));
          const activeLink = document.querySelector(`nav a[href="#${entry.target.id}"]`);
          if (activeLink) activeLink.classList.add('active');
        }
      });
    }, { threshold: 0.5 });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // ===== 4. Back-to-Top Button =====
  const backToTopBtn = document.createElement('button');
  backToTopBtn.id = 'backToTop';
  backToTopBtn.innerHTML = '&#8679;';
  backToTopBtn.title = 'Back to top';
  backToTopBtn.setAttribute('aria-label', 'Back to top');
  document.body.appendChild(backToTopBtn);
  window.addEventListener('scroll', () => {
    backToTopBtn.classList.toggle('visible', window.scrollY > 300);
  });
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ===== 5. Mobile Hamburger Navigation =====
  const header = document.querySelector('header');
  const nav = document.querySelector('nav');
  if (header && nav) {
    const menuToggle = document.createElement('button');
    menuToggle.id = 'menuToggle';
    menuToggle.innerHTML = '&#9776;';
    menuToggle.setAttribute('aria-label', 'Toggle navigation menu');
    menuToggle.setAttribute('aria-expanded', 'false');
    header.insertBefore(menuToggle, nav);
    menuToggle.addEventListener('click', () => {
      const isActive = nav.classList.toggle('active');
      menuToggle.setAttribute('aria-expanded', isActive);
      menuToggle.innerHTML = isActive ? '&#10005;' : '&#9776;';
    });
  }

  // ===== 6. Form Validation Helper =====
  function validateForm(form) {
    let isValid = true;
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
      const value = input.value.trim();
      const type = input.type;
      let fieldValid = true;
      let message = '';

      // Required check
      if (input.hasAttribute('required') && !value) {
        fieldValid = false;
        message = 'This field is required.';
      }

      // Email format
      if (fieldValid && type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          fieldValid = false;
          message = 'Please enter a valid email address.';
        }
      }

      // Phone format (basic)
      if (fieldValid && type === 'tel' && value) {
        const phoneRegex = /^[\d\s\+\-\(\)]{7,20}$/;
        if (!phoneRegex.test(value)) {
          fieldValid = false;
          message = 'Please enter a valid phone number.';
        }
      }

      // Registration number format (for reg_no fields)
      if (fieldValid && input.classList.contains('reg-no-input') && value) {
        const regRegex = /^[A-Z]{2,4}\/\d{2}\/\d{4,6}$/i;
        if (!regRegex.test(value)) {
          fieldValid = false;
          message = 'Format: e.g., TUM/01/2024 or COM/20/123456';
        }
      }

      // Update visual state
      if (!fieldValid) {
        isValid = false;
        input.classList.add('invalid');
        input.classList.remove('valid');
        let errorEl = input.parentElement.querySelector('.field-error');
        if (!errorEl) {
          errorEl = document.createElement('span');
          errorEl.className = 'field-error';
          input.parentElement.appendChild(errorEl);
        }
        errorEl.textContent = message;
      } else {
        input.classList.remove('invalid');
        if (value && input.hasAttribute('required')) {
          input.classList.add('valid');
        }
        const errorEl = input.parentElement.querySelector('.field-error');
        if (errorEl) errorEl.remove();
      }
    });
    return isValid;
  }

  // Attach validation to all forms
  document.querySelectorAll('form').forEach(form => {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (validateForm(this)) {
        // Show success message
        let successEl = this.querySelector('.form-success');
        if (!successEl) {
          successEl = document.createElement('div');
          successEl.className = 'form-success';
          this.appendChild(successEl);
        }
        successEl.textContent = 'Thank you! Your submission has been received.';
        successEl.style.display = 'block';
        this.reset();
        setTimeout(() => {
          successEl.style.display = 'none';
        }, 4000);
      }
    });

    // Real-time validation on blur
    form.querySelectorAll('input, select, textarea').forEach(input => {
      input.addEventListener('blur', () => validateForm(form));
      input.addEventListener('input', function () {
        if (this.classList.contains('invalid')) {
          validateForm(form);
        }
      });
    });
  });

  // ===== 7. Course Table Filter (index.html) =====
  const courseTable = document.querySelector('#courses table tbody');
  if (courseTable) {
    const filterContainer = document.createElement('div');
    filterContainer.className = 'table-filter';
    filterContainer.innerHTML = `
      <input type="text" id="courseFilter" placeholder="Search courses..." aria-label="Search courses">
      <select id="levelFilter" aria-label="Filter by level">
        <option value="">All Levels</option>
        <option value="beginner">Beginner</option>
        <option value="intermediate">Intermediate</option>
        <option value="advanced">Advanced</option>
      </select>
    `;
    const coursesSection = document.querySelector('#courses');
    const table = coursesSection.querySelector('table');
    coursesSection.insertBefore(filterContainer, table);

    const courseFilter = document.getElementById('courseFilter');
    const levelFilter = document.getElementById('levelFilter');

    function filterTable() {
      const term = courseFilter.value.toLowerCase();
      const level = levelFilter.value.toLowerCase();
      const rows = courseTable.querySelectorAll('tr');
      rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        const courseText = cells[0]?.textContent.toLowerCase() || '';
        const levelText = cells[1]?.textContent.toLowerCase() || '';
        const matchesTerm = courseText.includes(term);
        const matchesLevel = !level || levelText.includes(level);
        row.style.display = matchesTerm && matchesLevel ? '' : 'none';
      });
    }
    courseFilter.addEventListener('input', filterTable);
    levelFilter.addEventListener('change', filterTable);
  }

  // ===== 8. Animated Counters (index.html stats) =====
  function animateCounter(el, target, duration = 2000) {
    let start = 0;
    const step = timestamp => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      el.textContent = Math.floor(progress * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    };
    requestAnimationFrame(step);
  }

  // Add stats section if on index page
  const aboutSection = document.querySelector('#about');
  if (aboutSection && document.title.toLowerCase().includes('young coders')) {
    const statsDiv = document.createElement('div');
    statsDiv.className = 'stats-container';
    statsDiv.innerHTML = `
      <div class="stat-item"><span class="stat-number" data-target="500">0</span><span class="stat-label">Students Trained</span></div>
      <div class="stat-item"><span class="stat-number" data-target="50">0</span><span class="stat-label">Workshops Held</span></div>
      <div class="stat-item"><span class="stat-number" data-target="120">0</span><span class="stat-label">Projects Built</span></div>
      <div class="stat-item"><span class="stat-number" data-target="15">0</span><span class="stat-label">Hackathons</span></div>
    `;
    aboutSection.appendChild(statsDiv);

    const statObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.stat-number').forEach(num => {
            const target = parseInt(num.dataset.target, 10);
            animateCounter(num, target);
          });
          statObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    statObserver.observe(statsDiv);
  }

  // ===== 9. Hobby Items Animation (student_profile.html) =====
  const hobbyList = document.querySelector('section ul');
  if (hobbyList && hobbyList.closest('section')?.querySelector('h2')?.textContent.toLowerCase().includes('hobby')) {
    const items = hobbyList.querySelectorAll('li');
    items.forEach((item, index) => {
      item.style.transitionDelay = `${index * 0.1}s`;
      item.classList.add('hobby-item');
    });
    const hobbyObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.hobby-item').forEach(item => {
            item.classList.add('hobby-visible');
          });
          hobbyObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    hobbyObserver.observe(hobbyList);
  }

  // ===== 10. Subject Rating Bars (student_profile.html) =====
  const subjectsTable = document.querySelector('table');
  if (subjectsTable && document.title.toLowerCase().includes('profile')) {
    const rows = subjectsTable.querySelectorAll('tbody tr');
    rows.forEach(row => {
      const ratingCell = row.querySelector('td:nth-child(3)');
      if (ratingCell) {
        const ratingText = ratingCell.textContent;
        const match = ratingText.match(/(\d+)\/10/);
        if (match) {
          const score = parseInt(match[1], 10);
          const barContainer = document.createElement('div');
          barContainer.className = 'rating-bar-container';
          const bar = document.createElement('div');
          bar.className = 'rating-bar';
          bar.style.width = '0%';
          bar.textContent = ratingText;
          barContainer.appendChild(bar);
          ratingCell.innerHTML = '';
          ratingCell.appendChild(barContainer);

          const barObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                setTimeout(() => { bar.style.width = `${score * 10}%`; }, 300);
                barObserver.unobserve(entry.target);
              }
            });
          }, { threshold: 0.5 });
          barObserver.observe(barContainer);
        }
      }
    });
  }

  // ===== 11. Dark/Light Mode Toggle =====
  const themeToggle = document.createElement('button');
  themeToggle.id = 'themeToggle';
  themeToggle.innerHTML = '&#9788;';
  themeToggle.title = 'Toggle dark/light mode';
  themeToggle.setAttribute('aria-label', 'Toggle dark and light mode');
  document.body.appendChild(themeToggle);

  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') document.body.classList.add('light-mode');

  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    themeToggle.innerHTML = isLight ? '&#9790;' : '&#9788;';
  });
  if (savedTheme === 'light') themeToggle.innerHTML = '&#9790;';

  // ===== 12. Typing Effect for Main Heading =====
  const mainHeading = document.querySelector('header h1');
  if (mainHeading) {
    const originalText = mainHeading.textContent;
    mainHeading.textContent = '';
    let charIndex = 0;
    function typeChar() {
      if (charIndex < originalText.length) {
        mainHeading.textContent += originalText.charAt(charIndex);
        charIndex++;
        setTimeout(typeChar, 80);
      }
    }
    setTimeout(typeChar, 400);
  }

  console.log('Green World Coders interactivity loaded successfully!');
});

