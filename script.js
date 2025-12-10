// Theme Toggle Logic
const html = document.documentElement;
const themeToggleBtn = document.getElementById('theme-toggle');
const themeToggleMobileBtn = document.getElementById('theme-toggle-mobile');

// Check local storage for theme
const savedTheme = localStorage.getItem('theme');

// Logic: Default to 'dark' unless 'light' is explicitly saved.
if (savedTheme === 'light') {
    html.classList.remove('dark');
} else {
    html.classList.add('dark');
}

function toggleTheme() {
    if (html.classList.contains('dark')) {
        html.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    } else {
        html.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    }
}

if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);
if (themeToggleMobileBtn) themeToggleMobileBtn.addEventListener('click', toggleTheme);

// Back to top button
const backToTop = document.getElementById("backToTop");

if (backToTop) {
    backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

// Type effect
const texts = ["Next-Gen Mobile Apps.", "Your Vision, Our Code.", "Apps Users Love."];
const typedText = document.getElementById("typed-text");
let index = 0;
let charIndex = 0;
let typingDelay = 100;
let erasingDelay = 50;
let newTextDelay = 1500;

function type() {
    if (!typedText) return;
    if (charIndex < texts[index].length) {
        typedText.textContent += texts[index].charAt(charIndex);
        charIndex++;
        setTimeout(type, typingDelay);
    } else {
        setTimeout(erase, newTextDelay);
    }
}

function erase() {
    if (!typedText) return;
    if (charIndex > 0) {
        typedText.textContent = texts[index].substring(0, charIndex - 1);
        charIndex--;
        setTimeout(erase, erasingDelay);
    } else {
        index = (index + 1) % texts.length;
        setTimeout(type, typingDelay);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (typedText) setTimeout(type, newTextDelay);

    // Custom Cursor Logic (Moved inside DOMContentLoaded)
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');

    if (cursorDot && cursorOutline) {
        window.addEventListener('mousemove', (e) => {
            const posX = e.clientX;
            const posY = e.clientY;

            // Dot follows instantly
            cursorDot.style.left = `${posX}px`;
            cursorDot.style.top = `${posY}px`;

            // Outline follows with lag via Web Animations API
            cursorOutline.animate(
                { left: `${posX}px`, top: `${posY}px` },
                { duration: 500, fill: "forwards" }
            );
        });

        // Add hover effect
        document.querySelectorAll('a, button, .cursor-hover, input, textarea, select').forEach(el => {
            el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
            el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
        });
    }

    // Initialize GSAP Animations (Only if GSAP is available)
    if (typeof gsap !== 'undefined') {
        setTimeout(initGSAP, 100);
    }

    // ----------------------------------------------------------------
    // NON-GSAP SCROLL OBSERVER (For About Page and others)
    // ----------------------------------------------------------------
    const revealElements = document.querySelectorAll('.scroll-reveal');

    if (revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    // Optional: Stop observing once revealed
                    // revealObserver.unobserve(entry.target); 
                }
            });
        }, {
            threshold: 0.15, // Trigger when 15% visible
            rootMargin: "0px 0px -50px 0px"
        });

        revealElements.forEach((el) => revealObserver.observe(el));
    }

    // ----------------------------------------------------------------
    // PORTFOLIO PAGINATION LOGIC
    // ----------------------------------------------------------------
    const filterBtns = document.querySelectorAll('.tab-btn');
    const projectItems = document.querySelectorAll('.project-item');
    const paginationContainer = document.getElementById('pagination-controls');

    // Config
    const ITEMS_PER_PAGE = 6;
    let currentPage = 1;
    let currentCategory = 'all';

    if (filterBtns.length > 0 && projectItems.length > 0) {

        // Initial Load
        renderProjects();

        // Filter Click Listener
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active tab style
                filterBtns.forEach(b => {
                    b.classList.remove('active', 'bg-primary', 'text-white', 'shadow-md');
                    b.classList.add('bg-muted', 'text-muted-foreground');
                });
                btn.classList.remove('bg-muted', 'text-muted-foreground');
                btn.classList.add('active', 'bg-primary', 'text-white', 'shadow-md');

                // Update Logic
                currentCategory = btn.getAttribute('data-filter');
                currentPage = 1; // Reset to page 1 on filter change
                renderProjects();
            });
        });
    }

    function renderProjects() {
        // 1. Filter Items based on category
        const allItems = Array.from(projectItems);
        const visibleItems = allItems.filter(item => {
            const itemCategory = item.getAttribute('data-category');
            return currentCategory === 'all' || itemCategory === currentCategory;
        });

        // 2. Calculate Pagination
        const totalPages = Math.ceil(visibleItems.length / ITEMS_PER_PAGE);

        // Safety check for page range
        if (currentPage > totalPages) currentPage = 1;
        if (currentPage < 1) currentPage = 1;

        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;

        // 3. Hide all items first
        allItems.forEach(item => {
            item.style.display = 'none';
            item.style.opacity = '0';
            item.style.transform = 'scale(0.95) translateY(20px)';
        });

        // 4. Show current page items with animation
        const currentItems = visibleItems.slice(startIndex, endIndex);

        currentItems.forEach((item, index) => {
            item.style.display = 'block';
            // Staggered Fade In
            setTimeout(() => {
                item.style.opacity = '1';
                item.style.transform = 'scale(1) translateY(0)';
            }, index * 100);
        });

        // 5. Render Pagination Controls
        renderPagination(totalPages);
    }

    function renderPagination(totalPages) {
        if (!paginationContainer) return;
        paginationContainer.innerHTML = '';

        // Don't show pagination if only 1 page
        if (totalPages <= 1) return;

        // Prev Button
        if (currentPage > 1) {
            const prevBtn = createPageBtn('<i data-lucide="chevron-left" class="w-5 h-5"></i>', () => changePage(currentPage - 1));
            paginationContainer.appendChild(prevBtn);
        }

        // Page Numbers
        for (let i = 1; i <= totalPages; i++) {
            const pageBtn = createPageBtn(i, () => changePage(i), i === currentPage);
            paginationContainer.appendChild(pageBtn);
        }

        // Next Button
        if (currentPage < totalPages) {
            const nextBtn = createPageBtn('<i data-lucide="chevron-right" class="w-5 h-5"></i>', () => changePage(currentPage + 1));
            paginationContainer.appendChild(nextBtn);
        }

        // Re-init icons for arrows
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

    function createPageBtn(content, onClick, isActive = false) {
        const btn = document.createElement('button');
        btn.innerHTML = content;
        btn.onclick = onClick;

        const baseClasses = "w-10 h-10 rounded-full flex items-center justify-center font-medium transition-all duration-300 border border-border cursor-hover magnetic-btn";
        const activeClasses = "bg-primary text-white border-primary shadow-lg scale-110";
        const inactiveClasses = "bg-white dark:bg-slate-800 text-foreground hover:bg-muted hover:border-primary/50";

        btn.className = `${baseClasses} ${isActive ? activeClasses : inactiveClasses}`;
        return btn;
    }

    function changePage(newPage) {
        currentPage = newPage;
        renderProjects();
        // Smooth scroll to top of grid
        const grid = document.getElementById('portfolio-grid');
        if (grid) {
            const yOffset = -100; // Offset for navbar
            const y = grid.getBoundingClientRect().top + window.pageYOffset + yOffset;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    }
    
    // --- Portfolio Card Click Handler (Global) ---
    document.querySelectorAll('.project-item, .clickable-card').forEach(card => {
        card.addEventListener('click', (e) => {
            // Ignore if clicking on a link or button inside the card
            if (e.target.closest('a') || e.target.closest('button')) return;
            
            const url = card.getAttribute('data-url');
            if (url) {
                window.location.href = url;
            }
        });
    });
});

// Lucide Icons
if (typeof lucide !== 'undefined') {
    lucide.createIcons();
}

// Mobile Menu Toggle
const menuBtn = document.getElementById('menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const mobileLinks = mobileMenu ? mobileMenu.querySelectorAll('a') : [];

const toggleMenu = () => {
    if (!mobileMenu) return;
    const isHidden = mobileMenu.classList.contains('hidden');

    if (isHidden) {
        mobileMenu.classList.remove('hidden');
        // Simple animation check - if gsap exists use it, else generic css transition class
        if (typeof gsap !== 'undefined') {
            gsap.fromTo(mobileMenu, { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.3 });
        } else {
            mobileMenu.style.opacity = 0;
            mobileMenu.style.transform = 'translateY(-20px)';
            setTimeout(() => {
                mobileMenu.style.transition = 'all 0.3s ease';
                mobileMenu.style.opacity = 1;
                mobileMenu.style.transform = 'translateY(0)';
            }, 10);
        }
    } else {
        if (typeof gsap !== 'undefined') {
            gsap.to(mobileMenu, { opacity: 0, y: -20, duration: 0.3, onComplete: () => mobileMenu.classList.add('hidden') });
        } else {
            mobileMenu.style.opacity = 0;
            mobileMenu.style.transform = 'translateY(-20px)';
            setTimeout(() => mobileMenu.classList.add('hidden'), 300);
        }
    }
};

if (menuBtn) menuBtn.addEventListener('click', toggleMenu);
mobileLinks.forEach(link => link.addEventListener('click', toggleMenu));

// -------------------------------------------------------------------
// UPGRADED CANVAS ANIMATION: Neural Network Style (Connected Particles)
// -------------------------------------------------------------------
const canvas = document.getElementById("bgCanvas");
if (canvas) {
    const ctx = canvas.getContext("2d");

    canvas.width = innerWidth;
    canvas.height = innerHeight;

    let particlesArray = [];
    const numberOfParticles = (canvas.width * canvas.height) / 12000; // Adjust density

    window.addEventListener("resize", () => {
        canvas.width = innerWidth;
        canvas.height = innerHeight;
        initParticles();
    });

    // Particle Class
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = (Math.random() * 2) + 1; // 1 to 3
            this.speedX = (Math.random() * 1) - 0.5;
            this.speedY = (Math.random() * 1) - 0.5;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Bounce off edges
            if (this.x > canvas.width || this.x < 0) this.speedX = -this.speedX;
            if (this.y > canvas.height || this.y < 0) this.speedY = -this.speedY;
        }
        draw(isDark) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            // Color based on theme
            ctx.fillStyle = isDark ? "rgba(255, 255, 255, 0.7)" : "rgba(253, 92, 76, 0.7)";
            ctx.fill();
        }
    }

    function initParticles() {
        particlesArray = [];
        for (let i = 0; i < numberOfParticles; i++) {
            particlesArray.push(new Particle());
        }
    }

    function connect(isDark) {
        let opacityValue = 1;
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                let distance = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x)) +
                    ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
                if (distance < (canvas.width / 7) * (canvas.height / 7)) {
                    opacityValue = 1 - (distance / 20000);
                    // Line color based on theme
                    ctx.strokeStyle = isDark
                        ? `rgba(255, 255, 255, ${opacityValue * 0.15})`
                        : `rgba(253, 92, 76, ${opacityValue * 0.15})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const isDark = html.classList.contains('dark');

        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
            particlesArray[i].draw(isDark);
        }
        connect(isDark);
        requestAnimationFrame(animate);
    }

    initParticles();
    animate();
}

/* ---------------------------
   GSAP ANIMATIONS INIT
---------------------------- */
function initGSAP() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    // REMOVED LENIS INITIALIZATION to restore native smooth scroll.

    // 2. HERO SECTION: Load Animation sequence
    const tl = gsap.timeline();
    if (document.querySelector(".hero-badge")) {
        tl.from(".hero-badge", { y: -20, opacity: 0, duration: 0.8, ease: "power3.out" })
            .from(".hero-title", { y: 30, opacity: 0, duration: 1, ease: "power3.out" }, "-=0.5")
            .from(".hero-subtitle", { y: 20, opacity: 0, duration: 0.8, ease: "power3.out" }, "-=0.6")
            .from(".hero-text", { y: 20, opacity: 0, duration: 0.8, ease: "power3.out" }, "-=0.6")
            .from(".hero-btns", { y: 20, opacity: 0, duration: 0.8, ease: "power3.out" }, "-=0.6")
            .from(".hero-stats", { y: 20, opacity: 0, duration: 0.8, ease: "power3.out" }, "-=0.6")
            .from(".hero-image", { x: 30, opacity: 0, duration: 1, ease: "power3.out" }, "-=0.8");
    }

    // 3. PARALLAX EFFECTS (Scrubbing)
    // Find all elements with data-speed
    const parallaxElements = document.querySelectorAll("[data-speed]");

    parallaxElements.forEach((el) => {
        const speed = parseFloat(el.getAttribute("data-speed"));

        // Simple Y-axis parallax
        gsap.to(el, {
            y: -100 * speed, // Move up as we scroll down
            ease: "none",
            scrollTrigger: {
                trigger: el,
                start: "top bottom", // Start when top of element hits bottom of viewport
                end: "bottom top",   // End when bottom of element hits top of viewport
                scrub: 0 // Smooth scrubbing
            }
        });
    });

    // -----------------------------------------------------
    // SCROLL CHASER - REACT ATOM ZIG-ZAG (FULL WIDTH)
    // -----------------------------------------------------
    // Only run on home page or where logo container exists
    if (document.querySelector(".react-logo-container")) {
        const bodyHeight = document.body.scrollHeight - window.innerHeight;
        const windowWidth = window.innerWidth;

        // Ensure we have a valid height to scroll
        if (bodyHeight > 0) {
            const chaserTl = gsap.timeline({
                scrollTrigger: {
                    trigger: "body",
                    start: "top top",
                    end: "bottom bottom",
                    scrub: 1 // Moderate lag for smoother "chasing" feel
                }
            });

            // 1. Move Down linearly to the very bottom
            chaserTl.to(".react-logo-container", {
                y: bodyHeight,
                rotation: 1080, // Spin the whole container three times
                ease: "none",
                duration: 10
            }, 0);

            // 2. Wide Left/Right Motion (Sweeping)
            const halfWidth = windowWidth / 2 - 50;

            chaserTl.to(".react-logo-container", {
                keyframes: {
                    "0%": { x: -halfWidth },
                    "25%": { x: halfWidth },
                    "50%": { x: -halfWidth },
                    "75%": { x: halfWidth },
                    "100%": { x: 0 }
                },
                ease: "sine.inOut",
                duration: 10
            }, 0);
        }
    }

    // Specific Process Section Slide-Up Parallax
    const processSteps = document.querySelectorAll(".process-step");
    processSteps.forEach((step, index) => {
        gsap.to(step, {
            opacity: 1,
            x: 0,
            ease: "power2.out",
            scrollTrigger: {
                trigger: step,
                start: "top 85%", // Trigger slightly earlier
                end: "bottom 60%",
                scrub: 1 // Smooth slide in
            }
        });
    });

    // Process Line Drawing
    if (document.querySelector(".process-progress")) {
        gsap.to(".process-progress", {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
                trigger: ".process-steps",
                start: "top 60%",
                end: "bottom 60%",
                scrub: 0.5
            }
        });
    }

    // Process Code Block Slide
    if (document.querySelector(".process-visual")) {
        gsap.fromTo(".process-visual",
            { x: 50, opacity: 0 },
            {
                x: 0,
                opacity: 1,
                scrollTrigger: {
                    trigger: ".process-visual",
                    start: "top 80%",
                    end: "top 40%",
                    scrub: 1
                }
            }
        );
    }

    // 4. MAGNETIC BUTTONS (Mouse Tracking)
    const magneticBtns = document.querySelectorAll(".magnetic-btn");
    magneticBtns.forEach((btn) => {
        btn.addEventListener("mousemove", (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            gsap.to(btn, {
                duration: 0.3,
                x: x * 0.2,
                y: y * 0.2,
                ease: "power2.out"
            });
        });

        btn.addEventListener("mouseleave", () => {
            gsap.to(btn, {
                duration: 0.8,
                x: 0,
                y: 0,
                ease: "elastic.out(1, 0.3)"
            });
        });
    });

    // 5. Portfolio Section Entrance
    if (document.querySelector(".projectsectiondiv")) {
        gsap.to(".projectsectiondiv", {
            opacity: 1,
            y: 0,
            scrollTrigger: {
                trigger: "#portfolio",
                start: "top 80%",
                end: "top 50%",
                scrub: 1
            }
        });
    }

    // 6. Contact Form Entrance
    if (document.querySelector(".contact-content")) {
        gsap.fromTo(".contact-content",
            { x: -50, opacity: 0 },
            {
                x: 0,
                opacity: 1,
                scrollTrigger: {
                    trigger: "#contact",
                    start: "top 75%",
                    end: "top 45%",
                    scrub: 1
                }
            }
        );
    }

    if (document.querySelector(".contact-form-container")) {
        gsap.fromTo(".contact-form-container",
            { y: 100, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                scrollTrigger: {
                    trigger: "#contact",
                    start: "top 75%",
                    end: "top 45%",
                    scrub: 1
                }
            }
        );
    }
    
    // 7. FAQ Stagger Animation
    if (document.querySelectorAll(".faq-item").length > 0) {
        gsap.from(".faq-item", {
            y: 50,
            opacity: 0,
            duration: 0.6,
            stagger: 0.15,
            ease: "power2.out",
            scrollTrigger: {
                trigger: "#faq",
                start: "top 80%", // Start animating when top of FAQ section hits 80% viewport height
                toggleActions: "play none none reverse"
            }
        });
    }

    // Counter Animation (Independent of Scrub)
    if (document.querySelector(".counter-anim")) {
        gsap.from(".counter-anim", {
            textContent: 0,
            duration: 2,
            ease: "power1.out",
            snap: { textContent: 1 },
            stagger: 0.2,
            scrollTrigger: {
                trigger: "#about",
                start: "top 80%",
                toggleActions: "play none none reverse"
            }
        });
    }
}

/* ---------------------------
   PORTFOLIO CAROUSEL (Embla)
---------------------------- */
document.addEventListener('DOMContentLoaded', () => {
    const emblaNode = document.querySelector('.embla');
    if (!emblaNode) return;

    // Initialize Embla
    const embla = EmblaCarousel(emblaNode, { loop: true, align: 'center', skipSnaps: false });

    // Prev / Next buttons
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    if (prevBtn) prevBtn.addEventListener('click', () => embla.scrollPrev());
    if (nextBtn) nextBtn.addEventListener('click', () => embla.scrollNext());

    // Dots
    const dotsContainer = document.getElementById('carousel-dots');
    if (dotsContainer) {
        const slidesCount = embla.scrollSnapList().length;
        dotsContainer.innerHTML = '';

        for (let i = 0; i < slidesCount; i++) {
            const dot = document.createElement('button');
            dot.className = 'w-3 h-3 rounded-full bg-muted-foreground/30 transition-all duration-300';
            dot.addEventListener('click', () => embla.scrollTo(i));
            dotsContainer.appendChild(dot);
        }

        const updateDots = () => {
            const selectedIndex = embla.selectedScrollSnap();
            const dots = dotsContainer.querySelectorAll('button');
            dots.forEach((dot, idx) => {
                if (idx === selectedIndex) {
                    dot.classList.remove('bg-muted-foreground/30');
                    dot.classList.add('bg-primary', 'w-8');
                } else {
                    dot.classList.add('bg-muted-foreground/30');
                    dot.classList.remove('bg-primary', 'w-8');
                }
            });
        };

        embla.on('select', updateDots);
        updateDots();
    }

    // -------------------------------------------------------------
    // PORTFOLIO SPOTLIGHT & TILT LOGIC (Vanilla JS)
    // -------------------------------------------------------------
    const cards = document.querySelectorAll('.portfolio-card-wrapper');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Update Spotlight Position
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);

            // Calculate Tilt (Max tilt 10 degrees)
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const tiltX = ((y - centerY) / centerY) * -5; // Rotate around X axis (up/down moves)
            const tiltY = ((x - centerX) / centerX) * 5;  // Rotate around Y axis (left/right moves)

            card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            // Reset position
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)`;
        });
    });
});


/* ============================================
   CONTACT FORM: Multi-Select + Captcha
============================================ */

const form = document.querySelector("form");
const popup = document.getElementById("formPopup");

// Multi Select Logic
const serviceBtns = document.querySelectorAll('.service-btn');
const otherContainer = document.getElementById('other-detail-container');
const selectedServicesInput = document.getElementById('selected-services');
let selectedServices = [];

serviceBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const value = btn.getAttribute('data-value');

        if (selectedServices.includes(value)) {
            selectedServices = selectedServices.filter(s => s !== value);
            btn.classList.remove('selected');
        } else {
            selectedServices.push(value);
            btn.classList.add('selected');
        }

        selectedServicesInput.value = selectedServices.join(', ');

        // Toggle "Other" text area
        if (selectedServices.includes('Other')) {
            otherContainer.classList.remove('hidden');
            // GSAP fade for smoother toggle
            if (typeof gsap !== 'undefined') {
                gsap.fromTo(otherContainer, { opacity: 0, height: 0 }, { opacity: 1, height: "auto", duration: 0.3 });
            } else {
                otherContainer.style.opacity = 1;
                otherContainer.style.height = 'auto';
            }
        } else {
            if (typeof gsap !== 'undefined') {
                gsap.to(otherContainer, { opacity: 0, height: 0, duration: 0.3, onComplete: () => otherContainer.classList.add('hidden') });
            } else {
                otherContainer.classList.add('hidden');
            }
        }

        // Remove error if exists when selecting
        const serviceContainer = document.getElementById('service-options').parentNode;
        const error = serviceContainer.querySelector(".error-text");
        if (error) error.remove();
    });
});

// Create Captcha
let correctCaptcha = "";

function generateCaptcha() {
    correctCaptcha = Math.floor(10000 + Math.random() * 90000).toString(); // 5-digit number

    const captchaQuestion = document.getElementById("captchaQuestion");
    const captchaOptions = document.getElementById("captchaOptions");

    if (!captchaQuestion || !captchaOptions) return;

    // Show main captcha number
    captchaQuestion.innerHTML = `Select this number: <span class="text-primary">${correctCaptcha}</span>`;

    // Generate two wrong numbers
    let option1 = Math.floor(10000 + Math.random() * 90000).toString();
    let option2 = Math.floor(10000 + Math.random() * 90000).toString();

    // Ensure all options are unique
    while (option1 === correctCaptcha) option1 = Math.floor(10000 + Math.random() * 90000).toString();
    while (option2 === correctCaptcha || option2 === option1) option2 = Math.floor(10000 + Math.random() * 90000).toString();

    // Combine & shuffle options
    const options = [correctCaptcha, option1, option2].sort(() => Math.random() - 0.5);

    // Render buttons
    captchaOptions.innerHTML = "";
    options.forEach(opt => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = opt;
        btn.className =
            "w-full px-2 py-3 bg-background border border-border rounded-lg hover:bg-primary hover:text-white transition cursor-pointer text-sm font-medium flex items-center justify-center";

        btn.addEventListener("click", () => {
            const input = document.getElementById("captchaInput");
            if (input) input.value = opt;

            // Highlight selected
            captchaOptions.querySelectorAll("button").forEach(b => {
                b.classList.remove("bg-primary", "text-white");
            });
            btn.classList.add("bg-primary", "text-white");

            // Remove captcha error if exists
            if (input) removeError(input);
        });

        captchaOptions.appendChild(btn);
    });
}

// Init captcha on load
document.addEventListener('DOMContentLoaded', generateCaptcha);

// Show popup message
function showPopup(msg, isSuccess = true) {
    if (!popup) return;
    popup.textContent = msg;

    // GSAP Animation for Popup
    popup.classList.remove("opacity-0", "pointer-events-none");
    popup.classList.remove("bg-green-600", "bg-red-600");
    popup.classList.add(isSuccess ? "bg-green-600" : "bg-red-600");

    if (typeof gsap !== 'undefined') {
        gsap.fromTo(popup, { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "back.out(1.7)" });

        setTimeout(() => {
            gsap.to(popup, {
                y: -20, opacity: 0, duration: 0.5, onComplete: () => {
                    popup.classList.add("opacity-0", "pointer-events-none");
                }
            });
        }, 3000);
    } else {
        setTimeout(() => {
            popup.classList.add("opacity-0", "pointer-events-none");
        }, 3000);
    }
}

// Show error under input
function showError(input, message) {
    let error = input.parentNode.querySelector(".error-text");
    if (!error) {
        error = document.createElement("p");
        error.className = "error-text text-red-500 text-sm mt-1";
        input.parentNode.appendChild(error);

        if (typeof gsap !== 'undefined') {
            // Shake animation for error
            gsap.fromTo(input, { x: -5 }, { x: 5, duration: 0.1, repeat: 3, yoyo: true });
        }
    }
    error.textContent = message;
    // For hidden inputs like captcha or services, we might not want to style the border directly on the input if it's hidden
    if (input.type !== 'hidden') {
        input.classList.add("border-red-500");
    }
}

// Remove error under input
function removeError(input) {
    const error = input.parentNode.querySelector(".error-text");
    if (error) error.remove();
    if (input.type !== 'hidden') {
        input.classList.remove("border-red-500");
    }
}

if (form) {

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        // Inputs
        const name = document.getElementById("name");
        const email = document.getElementById("email");
        const message = document.getElementById("message");
        const captchaInput = document.getElementById("captchaInput");

        let valid = true;

        // Full Name Validation
        if (name.value.trim().length < 3) {
            showError(name, "Please enter a valid name.");
            valid = false;
        } else removeError(name);

        // Email Validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email.value)) {
            showError(email, "Invalid email address.");
            valid = false;
        } else removeError(email);

        // Service Validation
        const serviceContainer = document.getElementById('service-options').parentNode;
        if (selectedServices.length === 0) {
            let error = serviceContainer.querySelector(".error-text");
            if (!error) {
                error = document.createElement("p");
                error.className = "error-text text-red-500 text-sm mt-1";
                serviceContainer.appendChild(error);
            }
            error.textContent = "Please select at least one service.";
            valid = false;
        } else {
            const error = serviceContainer.querySelector(".error-text");
            if (error) error.remove();
        }

        // Message Validation
        if (message.value.trim().length < 10) {
            showError(message, "Message must be at least 10 characters.");
            valid = false;
        } else removeError(message);

        // Captcha Validation
        if (captchaInput.value !== correctCaptcha) {
            showError(captchaInput, "Wrong selection. Try again.");
            generateCaptcha();
            valid = false;
        } else removeError(captchaInput);

        // Final — All Good
        if (valid) {
            showPopup(`Message sent successfully, ${name.value}!`, true);
            form.reset();
            // Reset services
            selectedServices = [];
            selectedServicesInput.value = "";
            serviceBtns.forEach(b => b.classList.remove('selected'));
            if (otherContainer) otherContainer.classList.add('hidden');

            generateCaptcha();
        } else {
            showPopup("Please fix the errors in the form.", false);
        }
    });
}

// FAQ Logic
document.querySelectorAll('.faq-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const content = btn.nextElementSibling;
        const icon = btn.querySelector('.lucide-chevron-down');
        const isOpen = content.classList.contains('open');

        // Close all
        document.querySelectorAll('.accordion-content').forEach(c => {
            c.classList.remove('open');
            c.style.maxHeight = null;
        });
        document.querySelectorAll('.faq-btn span').forEach(s => s.classList.remove('text-primary'));
        document.querySelectorAll('.faq-btn .lucide-chevron-down').forEach(i => i.classList.remove('rotate-180', 'text-primary'));

        if (!isOpen) {
            content.classList.add('open');
            content.style.maxHeight = content.scrollHeight + "px";
            btn.querySelector('span').classList.add('text-primary');
            if(icon) icon.classList.add('rotate-180', 'text-primary');
        }
    });
});