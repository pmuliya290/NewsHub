/* =========================================================
   NewsHub - Main JavaScript
   Features:
   1. Form Validation (login, register, contact)
   2. Light / Dark Mode toggle
   3. Interactive responsive navigation menu
   4. Image slider + gallery lightbox preview
   5. Search functionality
   ========================================================= */

(function () {
    'use strict';

    /* -------------------------------------------------------
       Helper: Toast notification
    ------------------------------------------------------- */
    function showToast(message) {
        let toast = document.querySelector('.toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'toast';
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toast._timer);
        toast._timer = setTimeout(function () {
            toast.classList.remove('show');
        }, 2500);
    }

    /* -------------------------------------------------------
       Helper: Form validation utilities
    ------------------------------------------------------- */
    function setError(input, message) {
        input.classList.add('error');
        let errorEl = input.parentElement.querySelector('.form-error');
        if (!errorEl) {
            errorEl = document.createElement('div');
            errorEl.className = 'form-error';
            input.parentElement.appendChild(errorEl);
        }
        errorEl.textContent = message;
        errorEl.classList.add('show');
    }

    function clearError(input) {
        input.classList.remove('error');
        const errorEl = input.parentElement.querySelector('.form-error');
        if (errorEl) errorEl.classList.remove('show');
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    }

    function isValidPhone(phone) {
        // Count digits only: 10-15 digits, allows +, spaces, dashes, parentheses
        const digits = phone.replace(/\D/g, '');
        return digits.length >= 10 && digits.length <= 15;
    }

    function validateField(input, validator) {
        const value = input.value.trim();
        if (validator.required && !value) {
            setError(input, validator.requiredMsg || 'This field is required.');
            return false;
        }
        if (value && validator.email && !isValidEmail(value)) {
            setError(input, 'Please enter a valid email address.');
            return false;
        }
        if (value && validator.phone && !isValidPhone(value)) {
            setError(input, 'Please enter a valid mobile number (10+ digits).');
            return false;
        }
        if (value && validator.minLength && value.length < validator.minLength) {
            setError(input, 'Must be at least ' + validator.minLength + ' characters.');
            return false;
        }
        if (value && validator.pattern && !validator.pattern.test(value)) {
            setError(input, validator.patternMsg || 'Invalid format.');
            return false;
        }
        clearError(input);
        return true;
    }

    /* -------------------------------------------------------
       1. FORM VALIDATION
    ------------------------------------------------------- */

    // --- Contact form ---
    const contactForm = document.querySelector('form.contact-form');
    if (contactForm) {
        const nameInput = contactForm.querySelector('#name');
        const emailInput = contactForm.querySelector('#email');
        const phoneInput = contactForm.querySelector('#phone');
        const subjectInput = contactForm.querySelector('#subject');
        const messageInput = contactForm.querySelector('#message');
        const consentInput = contactForm.querySelector('input[name="copy"]');

        contactForm.addEventListener('submit', function (e) {
            let valid = true;

            if (!validateField(nameInput, { required: true, requiredMsg: 'Name is required.' })) valid = false;
            if (!validateField(emailInput, { required: true, email: true, requiredMsg: 'Email is required.' })) valid = false;
            if (phoneInput && !validateField(phoneInput, { required: true, phone: true, requiredMsg: 'Mobile number is required.' })) valid = false;
            if (!validateField(subjectInput, { required: true, requiredMsg: 'Please select a subject.' })) valid = false;
            if (!validateField(messageInput, { required: true, minLength: 10, requiredMsg: 'Message is required.', patternMsg: 'Message must be at least 10 characters.' })) {
                // custom message-length check
                if (messageInput.value.trim().length > 0 && messageInput.value.trim().length < 10) {
                    setError(messageInput, 'Message must be at least 10 characters.');
                }
                valid = false;
            }

            if (consentInput && !consentInput.checked) {
                setError(consentInput, 'You must agree to the Privacy Policy.');
                valid = false;
            } else if (consentInput) {
                clearError(consentInput);
            }

            if (!valid) {
                e.preventDefault();
                const firstError = contactForm.querySelector('.error');
                if (firstError) firstError.focus();
            } else {
                showToast('Message sent successfully!');
            }
        });

        // Live validation on blur
        [nameInput, emailInput, phoneInput, subjectInput, messageInput].forEach(function (input) {
            if (input) input.addEventListener('blur', function () {
                if (input === messageInput) {
                    validateField(input, { required: true });
                    if (input.value.trim().length > 0 && input.value.trim().length < 10) {
                        setError(input, 'Message must be at least 10 characters.');
                    }
                } else if (input === subjectInput) {
                    validateField(input, { required: true });
                } else if (input === nameInput) {
                    validateField(input, { required: true });
                } else if (input === emailInput) {
                    validateField(input, { required: true, email: true });
                } else if (input === phoneInput) {
                    validateField(input, { required: true, phone: true });
                }
            });
        });
    }

    // --- Login form ---
    const loginForm = document.querySelector('form.auth-form');
    if (loginForm && document.title.toLowerCase().includes('login')) {
        const emailInput = loginForm.querySelector('#email');
        const passwordInput = loginForm.querySelector('#password');

        loginForm.addEventListener('submit', function (e) {
            let valid = true;
            if (!validateField(emailInput, { required: true, email: true, requiredMsg: 'Email is required.' })) valid = false;
            if (!validateField(passwordInput, { required: true, minLength: 6, requiredMsg: 'Password is required.' })) valid = false;

            if (!valid) {
                e.preventDefault();
                const firstError = loginForm.querySelector('.error');
                if (firstError) firstError.focus();
            } else {
                showToast('Login successful!');
            }
        });
    }

    // --- Register form ---
    const registerForm = document.querySelector('form.auth-form');
    if (registerForm && document.title.toLowerCase().includes('register')) {
        const fullNameInput = registerForm.querySelector('#fullName');
        const emailInput = registerForm.querySelector('#email');
        const passwordInput = registerForm.querySelector('#password');
        const confirmInput = registerForm.querySelector('#confirmPassword');
        const termsInput = registerForm.querySelector('input[name="terms"]');

        // Password strength: min 8 chars, letter + number
        function passwordRule(value) {
            return value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value);
        }

        registerForm.addEventListener('submit', function (e) {
            let valid = true;

            if (!validateField(fullNameInput, { required: true, requiredMsg: 'Full name is required.' })) valid = false;
            if (!validateField(emailInput, { required: true, email: true, requiredMsg: 'Email is required.' })) valid = false;

            const pwd = passwordInput.value;
            if (!pwd) {
                setError(passwordInput, 'Password is required.');
                valid = false;
            } else if (!passwordRule(pwd)) {
                setError(passwordInput, 'Password must be 8+ characters with letters and numbers.');
                valid = false;
            } else {
                clearError(passwordInput);
            }

            if (!confirmInput.value) {
                setError(confirmInput, 'Please confirm your password.');
                valid = false;
            } else if (confirmInput.value !== pwd) {
                setError(confirmInput, 'Passwords do not match.');
                valid = false;
            } else {
                clearError(confirmInput);
            }

            if (termsInput && !termsInput.checked) {
                setError(termsInput, 'You must accept the Terms of Service.');
                valid = false;
            } else if (termsInput) {
                clearError(termsInput);
            }

            if (!valid) {
                e.preventDefault();
                const firstError = registerForm.querySelector('.error');
                if (firstError) firstError.focus();
            } else {
                showToast('Account created successfully!');
            }
        });
    }

    /* -------------------------------------------------------
       2. LIGHT / DARK MODE
    ------------------------------------------------------- */
    const themeToggle = document.getElementById('themeToggle');

    function applyTheme(theme) {
        if (theme === 'dark') {
            document.body.classList.add('dark');
        } else {
            document.body.classList.remove('dark');
        }
        if (themeToggle) {
            themeToggle.innerHTML = theme === 'dark'
                ? '<i class="fas fa-sun"></i>'
                : '<i class="fas fa-moon"></i>';
        }
    }

    // Restore saved theme (default: light)
    const savedTheme = localStorage.getItem('theme') || 'light';
    applyTheme(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            const isDark = document.body.classList.toggle('dark');
            const theme = isDark ? 'dark' : 'light';
            localStorage.setItem('theme', theme);
            applyTheme(theme);
        });
    }

    /* -------------------------------------------------------
       3. INTERACTIVE NAVIGATION MENU
       (toggle animation handled inline; here we add
        close-on-link-click, outside click and Escape)
    ------------------------------------------------------- */
    const hamburger = document.getElementById('hamburger');
    const navMobile = document.getElementById('navMobile');

    function closeMobileNav() {
        if (hamburger) hamburger.classList.remove('active');
        if (navMobile) navMobile.classList.remove('active');
    }

    if (navMobile) {
        // Close menu after tapping a link
        navMobile.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', closeMobileNav);
        });

        // Close when clicking outside the menu
        document.addEventListener('click', function (e) {
            if (navMobile.classList.contains('active') &&
                !navMobile.contains(e.target) &&
                hamburger && !hamburger.contains(e.target)) {
                closeMobileNav();
            }
        });

        // Close with Escape key
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeMobileNav();
        });
    }

    /* -------------------------------------------------------
       4. IMAGE SLIDER + GALLERY LIGHTBOX
    ------------------------------------------------------- */

    // --- Hero slider (index.html) ---
    const slider = document.querySelector('.hero-slider');
    if (slider) {
        const slides = slider.querySelectorAll('.slide');
        const dotsContainer = slider.querySelector('.slider-dots');
        const prevBtn = slider.querySelector('.slider-btn.prev');
        const nextBtn = slider.querySelector('.slider-btn.next');
        let current = 0;
        let autoPlay;

        // Build dots
        slides.forEach(function (_, i) {
            const dot = document.createElement('button');
            dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
            dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
            dot.addEventListener('click', function () { goTo(i); restartAuto(); });
            dotsContainer.appendChild(dot);
        });
        const dots = dotsContainer.querySelectorAll('.slider-dot');

        function goTo(index) {
            slides[current].classList.remove('active');
            dots[current].classList.remove('active');
            current = (index + slides.length) % slides.length;
            slides[current].classList.add('active');
            dots[current].classList.add('active');
        }

        function restartAuto() {
            clearInterval(autoPlay);
            autoPlay = setInterval(function () { goTo(current + 1); }, 5000);
        }

        if (prevBtn) prevBtn.addEventListener('click', function () { goTo(current - 1); restartAuto(); });
        if (nextBtn) nextBtn.addEventListener('click', function () { goTo(current + 1); restartAuto(); });

        // Pause autoplay on hover
        slider.addEventListener('mouseenter', function () { clearInterval(autoPlay); });
        slider.addEventListener('mouseleave', restartAuto);

        restartAuto();
    }

    // --- Gallery lightbox ---
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');

    document.querySelectorAll('.gallery-item').forEach(function (img) {
        img.addEventListener('click', function () {
            if (!lightbox || !lightboxImg) return;
            lightboxImg.src = img.dataset.full || img.src;
            lightboxImg.alt = img.alt || 'Gallery preview';
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    function closeLightbox() {
        if (lightbox) lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (lightbox) {
        const closeBtn = lightbox.querySelector('.lightbox-close');
        if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', function (e) {
            if (e.target === lightbox) closeLightbox();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeLightbox();
        });
    }

    /* -------------------------------------------------------
       5. SEARCH FUNCTIONALITY
       Filters news cards on category pages and gallery items
       on the home page. Shows a toast when nothing is found.
    ------------------------------------------------------- */
    const searchInput = document.querySelector('.search-bar input');
    const searchBtn = document.querySelector('.search-bar button');

    function escapeRegExp(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function performSearch() {
        if (!searchInput) return;
        const query = searchInput.value.trim().toLowerCase();

        // Filter news cards (category pages)
        const cards = document.querySelectorAll('.news-card');
        if (cards.length) {
            let visible = 0;
            const regex = query ? new RegExp('(' + escapeRegExp(query) + ')', 'gi') : null;

            cards.forEach(function (card) {
                const text = card.textContent.toLowerCase();
                const match = !query || text.includes(query);
                card.style.display = match ? '' : 'none';
                if (match) {
                    visible++;
                    const title = card.querySelector('.news-card-title');
                    if (title) {
                        const txt = title.textContent;
                        title.innerHTML = regex ? txt.replace(regex, '<mark>$1</mark>') : txt;
                    }
                }
            });

            if (query) {
                showToast(visible > 0
                    ? visible + ' article' + (visible === 1 ? '' : 's') + ' found.'
                    : 'No articles found for "' + searchInput.value.trim() + '".');
            }
            return;
        }

        // Filter gallery images (home page)
        const galleryItems = document.querySelectorAll('.gallery-item');
        if (galleryItems.length) {
            let visible = 0;
            galleryItems.forEach(function (item) {
                const match = !query ||
                    (item.alt || '').toLowerCase().includes(query) ||
                    (item.dataset.category || '').toLowerCase().includes(query);
                item.style.display = match ? '' : 'none';
                if (match) visible++;
            });
            if (query) {
                showToast(visible > 0
                    ? visible + ' photo' + (visible === 1 ? '' : 's') + ' found.'
                    : 'No photos found for "' + searchInput.value.trim() + '".');
            }
            return;
        }

        if (query) {
            showToast('No searchable content on this page.');
        }
    }

    if (searchInput) {
        let debounce;
        searchInput.addEventListener('input', function () {
            clearTimeout(debounce);
            debounce = setTimeout(performSearch, 250);
        });
        searchInput.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                clearTimeout(debounce);
                performSearch();
            }
        });
    }
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
})();
