// ATIVAR ÍCONES LUCIDE
if (window.lucide) {
    lucide.createIcons();
}

// MENU MOBILE
const menuToggle = document.getElementById('menu-toggle');
const navLinks = document.getElementById('nav-links');

function setMobileMenuState(isOpen) {
    if (!menuToggle || !navLinks) return;
    navLinks.classList.toggle('active', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.innerHTML = isOpen
        ? '<i data-lucide="x"></i>'
        : '<i data-lucide="menu"></i>';
    if (window.lucide) {
        lucide.createIcons();
    }
}

if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
        const isOpen = !navLinks.classList.contains('active');
        setMobileMenuState(isOpen);
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => setMobileMenuState(false));
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && navLinks.classList.contains('active')) {
            setMobileMenuState(false);
        }
    });
}

// TEMA CLARO / ESCURO
const themeToggle = document.getElementById('theme-toggle');
const themeMeta = document.getElementById('theme-color-meta');

function applyTheme(theme) {
    const resolvedTheme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', resolvedTheme);

    if (themeMeta) {
        themeMeta.setAttribute('content', resolvedTheme === 'light' ? '#f2f6ff' : '#050a18');
    }

    if (themeToggle) {
        const nextLabel = resolvedTheme === 'light'
            ? 'Ativar modo escuro'
            : 'Ativar modo claro';
        themeToggle.setAttribute('aria-label', nextLabel);
        themeToggle.setAttribute('title', nextLabel);
    }

    try {
        localStorage.setItem('portfolio-theme', resolvedTheme);
    } catch (e) {}
}

applyTheme(document.documentElement.getAttribute('data-theme') || 'dark');

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        applyTheme(current === 'light' ? 'dark' : 'light');
    });
}

// BARRA DE PROGRESSO DE SCROLL + SEÇÃO ATIVA
const scrollProgress = document.getElementById('scroll-progress');
const sections = document.querySelectorAll('main section[id]');
const navTargets = document.querySelectorAll('[data-nav]');

function updateScrollUI() {
    if (scrollProgress) {
        const scrollTop = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const percent = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
        scrollProgress.style.width = `${percent}%`;
    }

    let currentId = 'inicio';
    const triggerY = window.scrollY + 180;

    sections.forEach(section => {
        if (triggerY >= section.offsetTop) {
            currentId = section.id;
        }
    });

    navTargets.forEach(item => {
        item.classList.toggle('active', item.dataset.nav === currentId);
    });
}

window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

// ANIMAÇÃO 3D AO ROLAR A PÁGINA
const revealElements = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1
    });

    revealElements.forEach(element => observer.observe(element));
} else {
    revealElements.forEach(element => element.classList.add('visible'));
}

// CARROSSEL SNAP DE PROJETOS NO MOBILE (DOTS SINCRONIZADOS)
const projectsGrid = document.getElementById('projects-grid');
const dotsContainer = document.getElementById('projects-dots');

if (projectsGrid && dotsContainer) {
    const cards = Array.from(projectsGrid.querySelectorAll('.project-card'));
    const dots = Array.from(dotsContainer.querySelectorAll('.carousel-dot'));

    function setActiveDot(index) {
        dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
    }

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            const targetCard = cards[index];
            if (targetCard) {
                targetCard.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
                setActiveDot(index);
            }
        });
    });

    let scrollTimer = null;
    projectsGrid.addEventListener('scroll', () => {
        if (scrollTimer) cancelAnimationFrame(scrollTimer);
        scrollTimer = requestAnimationFrame(() => {
            const gridLeft = projectsGrid.scrollLeft;
            let closestIndex = 0;
            let minDist = Infinity;

            cards.forEach((card, index) => {
                const dist = Math.abs(card.offsetLeft - gridLeft);
                if (dist < minDist) {
                    minDist = dist;
                    closestIndex = index;
                }
            });

            setActiveDot(closestIndex);
        });
    }, { passive: true });
}

// COPIAR NÚMERO COM TOAST DE FEEDBACK
const copyPhoneBtn = document.getElementById('copy-phone-btn');
const toast = document.getElementById('toast');
const toastText = document.getElementById('toast-text');
let toastTimeout = null;

function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 2600);
}

if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener('click', async () => {
        const phone = copyPhoneBtn.dataset.phone || '(19) 99792-0775';
        try {
            await navigator.clipboard.writeText(phone);
            showToast(`WhatsApp ${phone} copiado!`);
        } catch (err) {
            showToast(`WhatsApp: ${phone}`);
        }
    });
}

// EFEITO 3D INTERATIVO (TILT + REFLEXO DE LUZ)
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

if (!prefersReducedMotion && hasFinePointer) {
    const tiltElements = document.querySelectorAll('[data-tilt]');

    tiltElements.forEach(el => {
        const maxTilt = Number(el.dataset.tiltMax) || 10;
        let frameId = null;

        el.addEventListener('mouseenter', () => {
            el.classList.add('is-tilting');
            el.style.transition = 'transform 0.14s ease-out, box-shadow 0.3s ease, border-color 0.3s ease';
        });

        el.addEventListener('mousemove', (event) => {
            if (frameId) cancelAnimationFrame(frameId);

            frameId = requestAnimationFrame(() => {
                const rect = el.getBoundingClientRect();
                const x = event.clientX - rect.left;
                const y = event.clientY - rect.top;

                const percentX = (x / rect.width) - 0.5;
                const percentY = (y / rect.height) - 0.5;

                const rotateY = percentX * (maxTilt * 2);
                const rotateX = -percentY * (maxTilt * 2);

                el.style.setProperty('--mouse-x', `${x}px`);
                el.style.setProperty('--mouse-y', `${y}px`);
                el.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px) scale3d(1.015, 1.015, 1.015)`;
            });
        });

        el.addEventListener('mouseleave', () => {
            if (frameId) cancelAnimationFrame(frameId);
            el.classList.remove('is-tilting');
            el.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease, border-color 0.35s ease';
            el.style.transform = '';
        });
    });
}

// ANO AUTOMÁTICO NO RODAPÉ
const yearElement = document.getElementById('year');
if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}
