/* ==========================================
   ML CONSULTING SERVICES — REDESIGN
   script.js
========================================== */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.addEventListener("DOMContentLoaded", () => {

    initPreloader();
    initNavbar();
    initHamburger();
    initScrollSpy();
    initSmoothAnchors();
    initBackToTop();
    initTestimonials();
    initButtonHover();
    initParallax();
    initAuth();
    checkFlash();
    initSnowfall();
    initFaqAccordion();
    initServiceInquiryModal();
    initHolidayAudio();

});


/* ==========================================
   PRELOADER
========================================== */

function initPreloader() {

    const preloader = document.getElementById("preloader");

    if (!preloader || reduceMotion) {

        startReveals();

        return;

    }

    document.body.classList.add("loading");

    let finished = false;

    const finish = () => {

        if (finished) return;

        finished = true;

        preloader.classList.add("loaded");

        document.body.classList.remove("loading");

        startReveals();

        setTimeout(() => preloader.remove(), 900);

    };

    window.addEventListener("load", finish);

    setTimeout(finish, 2200);

}


/* ==========================================
   REVEAL AL HACER SCROLL
========================================== */

function startReveals() {

    revealElements();

    animateCounters();

}

function revealElements() {

    if (reduceMotion) return;

    const groups = [

        { selector: ".hero-content,.hero-visual", delay: 150 },
        { selector: ".card", delay: 120 },
        { selector: ".stat", delay: 100 },
        { selector: ".contact-card", delay: 120 },
        { selector: ".section-head", delay: 0 },
        { selector: ".about-grid", delay: 100 },
        { selector: ".history-item", delay: 110 },
        { selector: ".mvv-card", delay: 120 },
        { selector: ".ceo-grid", delay: 100 },
        { selector: ".timeline-item", delay: 120 },
        { selector: ".slider", delay: 150 },
        { selector: ".faq-item", delay: 90 }

    ];

    groups.forEach(group => {

        const elements = document.querySelectorAll(group.selector);

        if (!elements.length) return;

        const observer = new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (!entry.isIntersecting) return;

                const el = entry.target;

                const index = Array.from(el.parentElement.children).indexOf(el);

                setTimeout(() => {

                    el.classList.add("show");

                    setTimeout(() => el.classList.remove("hidden"), 1000);

                }, group.delay * index);

                observer.unobserve(el);

            });

        }, { threshold: .12 });

        elements.forEach(el => {

            if (!el.classList.contains("show")) el.classList.add("hidden");

            observer.observe(el);

        });

    });

}


/* ==========================================
   NAVBAR
========================================== */

function initNavbar() {

    const header = document.querySelector(".header");

    window.addEventListener("scroll", () => {

        if (window.scrollY > 60) {

            header.classList.add("header-scroll");

        } else {

            header.classList.remove("header-scroll");

        }

    });

}


/* ==========================================
   MENÚ MÓVIL (Hamburguesa)
========================================== */

function initHamburger() {

    const hamburger = document.getElementById("hamburger");

    const nav = document.getElementById("nav");

    if (!hamburger || !nav) return;

    const toggleMenu = (open) => {

        hamburger.classList.toggle("open", open);

        nav.classList.toggle("open", open);

        document.body.classList.toggle("menu-open", open);

        hamburger.setAttribute("aria-expanded", String(open));

        hamburger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");

    };

    hamburger.addEventListener("click", () => {

        toggleMenu(!nav.classList.contains("open"));

    });

    nav.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => toggleMenu(false));

    });

    document.addEventListener("click", (e) => {

        if (nav.classList.contains("open") &&
            !nav.contains(e.target) &&
            !hamburger.contains(e.target)) {

            toggleMenu(false);

        }

    });

    document.addEventListener("keydown", (e) => {

        if (e.key === "Escape") toggleMenu(false);

    });

}


/* ==========================================
   SCROLLSPY
========================================== */

function initScrollSpy() {

    const sections = document.querySelectorAll("section[id]");

    const links = document.querySelectorAll('.menu a[href^="#"]');

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (!entry.isIntersecting) return;

            links.forEach(link => {

                link.classList.toggle("active",

                    link.getAttribute("href") === "#" + entry.target.id);

            });

        });

    }, { rootMargin: "-40% 0px -55% 0px" });

    sections.forEach(section => observer.observe(section));

}


/* ==========================================
   SCROLL SUAVE
========================================== */

function initSmoothAnchors() {

    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach(link => {

        link.addEventListener("click", function (e) {

            const target = document.querySelector(this.getAttribute("href"));

            if (!target) return;

            e.preventDefault();

            target.scrollIntoView({ behavior: "smooth" });

        });

    });

}


/* ==========================================
   CONTADORES ANIMADOS
========================================== */

function animateCounters() {

    const numbers = document.querySelectorAll(".stat-number");

    if (!numbers.length) return;

    if (reduceMotion) {

        numbers.forEach(el => {

            const target = parseInt(el.dataset.target, 10);

            const suffix = el.dataset.suffix || "";

            const formatted = el.dataset.noFormat === "true"
                ? String(target)
                : target.toLocaleString("en-US");

            el.textContent = formatted + suffix;

        });

        return;

    }

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (!entry.isIntersecting) return;

            countUp(entry.target);

            observer.unobserve(entry.target);

        });

    }, { threshold: .5 });

    numbers.forEach(number => observer.observe(number));

}

function countUp(el) {

    const target = parseInt(el.dataset.target, 10);

    const base = parseInt(el.dataset.base || "0", 10);

    const suffix = el.dataset.suffix || "";

    const duration = 1900;

    const start = performance.now();

    const tick = (now) => {

        const progress = Math.min((now - start) / duration, 1);

        const eased = 1 - Math.pow(1 - progress, 3);

        const value = Math.round(base + (target - base) * eased);

        const formatted = el.dataset.noFormat === "true"
            ? String(value)
            : value.toLocaleString("en-US");

        el.textContent = formatted +

            (progress === 1 ? suffix : "");

        if (progress < 1) requestAnimationFrame(tick);

    };

    requestAnimationFrame(tick);

}


/* ==========================================
   TESTIMONIOS SLIDER & MODAL
========================================== */

function getInitials(name) {
    if (!name) return "ML";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function renderStarsHtml(count) {
    const num = Math.max(1, Math.min(5, parseInt(count, 10) || 5));
    let html = "";
    for (let i = 0; i < num; i++) {
        html += '<i class="fa-solid fa-star"></i>\n';
    }
    return html;
}

function escapeHtml(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function initTestimonials() {
    const slider = document.getElementById("slider");
    if (!slider) return;

    const track = slider.querySelector(".slides-track");
    const dotsWrap = slider.querySelector(".slider-dots");

    let current = 0;
    let timer = null;

    function getVisibleCount() {
        if (window.innerWidth > 1180) return 4;
        if (window.innerWidth > 992) return 3;
        if (window.innerWidth > 600) return 2;
        return 1;
    }

    function setupSlider() {
        const slides = Array.from(slider.querySelectorAll(".slide"));
        const total = slides.length;
        if (!total) return;

        const visible = Math.min(getVisibleCount(), total);
        const maxIndex = Math.max(0, total - visible);
        if (current > maxIndex) current = maxIndex;

        dotsWrap.innerHTML = "";

        for (let i = 0; i <= maxIndex; i++) {
            const dot = document.createElement("button");
            dot.className = "dot" + (i === current ? " active" : "");
            dot.setAttribute("aria-label", "Ir al grupo de testimonios " + (i + 1));
            dot.addEventListener("click", () => {
                goTo(i);
                restart();
            });
            dotsWrap.appendChild(dot);
        }

        const dots = Array.from(dotsWrap.children);

        function goTo(i) {
            const v = Math.min(getVisibleCount(), total);
            const max = Math.max(0, total - v);
            current = ((i % (max + 1)) + (max + 1)) % (max + 1);
            const gap = parseFloat(getComputedStyle(track).gap) || 0;
            const step = slides[0].getBoundingClientRect().width + gap;
            track.style.transform = "translateX(-" + (current * step) + "px)";
            dots.forEach((dot, idx) => {
                dot.classList.toggle("active", idx === current);
            });
        }

        function restart() {
            clearInterval(timer);
            if (maxIndex === 0) return;
            timer = setInterval(() => goTo(current + 1), 6000);
        }

        // Limpiar handlers previos clonando nodos de control
        const prevBtn = slider.querySelector(".prev");
        const nextBtn = slider.querySelector(".next");
        if (prevBtn && nextBtn) {
            const newPrev = prevBtn.cloneNode(true);
            const newNext = nextBtn.cloneNode(true);
            prevBtn.parentNode.replaceChild(newPrev, prevBtn);
            nextBtn.parentNode.replaceChild(newNext, nextBtn);

            newPrev.addEventListener("click", () => {
                goTo(current - 1);
                restart();
            });

            newNext.addEventListener("click", () => {
                goTo(current + 1);
                restart();
            });
        }

        slider.onmouseenter = () => clearInterval(timer);
        slider.onmouseleave = restart;

        goTo(current);
        restart();
    }

    setupSlider();
    window.addEventListener("resize", setupSlider);

    let googleWriteReviewUrl = "https://share.google/4KZn5J8nzcc12GV5r";
    window.__mlGoogleReviewUrl = googleWriteReviewUrl;

    // Consultar testimonios aprobados del backend para sincronizar
    fetch("/api/testimonials")
        .then(res => res.ok ? res.json() : null)
        .then(data => {
            if (data && data.googleSummary) {
                const gs = data.googleSummary;
                if (gs.writeReviewUrl) {
                    googleWriteReviewUrl = gs.writeReviewUrl;
                    window.__mlGoogleReviewUrl = gs.writeReviewUrl;
                    const extLink = document.getElementById("googleReviewExternalLink");
                    if (extLink) extLink.href = gs.writeReviewUrl;
                }
                const summaryEl = document.getElementById("googleRatingSummary");
                if (summaryEl && typeof gs.rating === "number") {
                    const countText = typeof gs.userRatingCount === "number"
                        ? ` · ${gs.userRatingCount} reseñas en Google`
                        : " en Google";
                    summaryEl.innerHTML = `
                        <i class="fa-brands fa-google"></i>
                        <strong>${gs.rating.toFixed(1)}</strong>
                        <span class="google-pill-stars">${renderStarsHtml(Math.round(gs.rating))}</span>
                        <span>${escapeHtml(countText)}</span>
                    `;
                    summaryEl.hidden = false;
                }
            }

            if (data && data.ok && Array.isArray(data.testimonials) && data.testimonials.length > 0) {
                // Reconstruir el track con los testimonios aprobados actualizados
                track.innerHTML = "";
                data.testimonials.forEach(t => {
                    const slide = document.createElement("div");
                    slide.className = "slide";
                    const isGoogle = t.source === "google";
                    const avatarHtml = t.authorPhotoUrl
                        ? `<img class="author-avatar" src="${escapeHtml(t.authorPhotoUrl)}" alt="${escapeHtml(t.name)}" referrerpolicy="no-referrer" loading="lazy">`
                        : `<span class="author-initial">${escapeHtml(getInitials(t.name))}</span>`;
                    const badgeHtml = isGoogle
                        ? `<span class="google-source-badge"><i class="fa-brands fa-google"></i> Reseña de Google</span>`
                        : "";
                    slide.innerHTML = `
                        <div class="slide-top-meta">
                            <div class="slide-stars">
                                ${renderStarsHtml(t.rating)}
                            </div>
                            ${badgeHtml}
                        </div>
                        <p>${escapeHtml(t.content)}</p>
                        <div class="slide-author">
                            ${avatarHtml}
                            <div>
                                <strong>${escapeHtml(t.name)}</strong>
                                <small>${escapeHtml(t.service)}</small>
                            </div>
                        </div>
                    `;
                    track.appendChild(slide);
                });
                current = 0;
                setupSlider();
            }
        })
        .catch(() => {
            // Si falla la red, los testimonios iniciales en el HTML permanecen activos
        });

    initTestimonialModalAndForm();
}

function createCustomSelectController(container, placeholderText = "Selecciona un servicio") {
    if (!container) return null;
    const hiddenInput = container.querySelector('input[type="hidden"]');
    const trigger = container.querySelector(".custom-select-trigger");
    const menu = container.querySelector(".custom-select-menu");
    const valueLabel = trigger?.querySelector(".custom-select-value");

    if (!hiddenInput || !trigger || !menu || !valueLabel) return null;

    function close() {
        container.classList.remove("open");
        trigger.setAttribute("aria-expanded", "false");
        menu.hidden = true;
    }

    function setValue(val) {
        if (!val) {
            reset();
            return;
        }
        hiddenInput.value = val;
        valueLabel.textContent = val;
        valueLabel.classList.remove("placeholder");
        menu.querySelectorAll("li").forEach(li => {
            li.classList.toggle("selected", li.dataset.value === val);
        });
        close();
    }

    function reset() {
        hiddenInput.value = "";
        valueLabel.textContent = placeholderText;
        valueLabel.classList.add("placeholder");
        menu.querySelectorAll("li").forEach(li => li.classList.remove("selected"));
        close();
    }

    trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = container.classList.toggle("open");
        trigger.setAttribute("aria-expanded", String(isOpen));
        menu.hidden = !isOpen;
    });

    menu.querySelectorAll("li").forEach(option => {
        option.addEventListener("click", () => {
            setValue(option.dataset.value || "");
        });
    });

    document.addEventListener("click", (e) => {
        if (container.classList.contains("open") && !container.contains(e.target)) {
            close();
        }
    });

    return { setValue, reset, close, getValue: () => hiddenInput.value };
}

function initTestimonialModalAndForm() {
    const modal = document.getElementById("testimonialModal");
    const openBtn = document.getElementById("openTestimonialModalBtn");
    const closeBtn = document.getElementById("closeTestimonialModalBtn");
    const cancelBtn = document.getElementById("cancelTestimonialBtn");
    const overlay = document.getElementById("testimonialModalOverlay");
    const closeSuccessBtn = document.getElementById("closeSuccessBtn");
    const form = document.getElementById("testimonialForm");
    const successState = document.getElementById("testimonialSuccessState");
    const copyAndReviewGoogleBtn = document.getElementById("copyAndReviewGoogleBtn");
    const copyGoogleFeedback = document.getElementById("copyGoogleFeedback");
    let lastSubmittedContent = "";
    const contentTextarea = document.getElementById("testimonialContent");
    const charCount = document.getElementById("charCount");
    const alertBox = document.getElementById("testimonialAlert");

    if (!modal) return;

    function openModal() {
        prefillAuthenticatedNameFields(["testimonialName"]);
        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        if (form) form.hidden = false;
        if (successState) successState.hidden = true;
        if (alertBox) alertBox.hidden = true;
    }

    function closeModal() {
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
    }

    if (openBtn) openBtn.addEventListener("click", openModal);
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (cancelBtn) cancelBtn.addEventListener("click", closeModal);
    if (overlay) overlay.addEventListener("click", closeModal);
    if (closeSuccessBtn) closeSuccessBtn.addEventListener("click", closeModal);

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("active")) {
            closeModal();
        }
    });

    // Rating Picker interactivo
    const ratingPicker = document.getElementById("ratingPicker");
    const ratingValue = document.getElementById("ratingValue");
    const ratingLabel = document.getElementById("ratingLabel");

    const ratingDescriptions = {
        1: "Regular (1 de 5)",
        2: "Aceptable (2 de 5)",
        3: "Bueno (3 de 5)",
        4: "Muy bueno (4 de 5)",
        5: "Excelente (5 de 5)"
    };

    if (ratingPicker && ratingValue) {
        const starBtns = Array.from(ratingPicker.querySelectorAll(".star-btn"));

        function updateStarsVisual(rating) {
            starBtns.forEach(btn => {
                const r = parseInt(btn.dataset.rating, 10);
                btn.classList.toggle("active", r <= rating);
            });
            if (ratingLabel && ratingDescriptions[rating]) {
                ratingLabel.textContent = ratingDescriptions[rating];
            }
        }

        starBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                const r = parseInt(btn.dataset.rating, 10);
                ratingValue.value = r;
                updateStarsVisual(r);
            });

            btn.addEventListener("mouseenter", () => {
                const r = parseInt(btn.dataset.rating, 10);
                updateStarsVisual(r);
            });
        });

        ratingPicker.addEventListener("mouseleave", () => {
            const currentR = parseInt(ratingValue.value, 10) || 5;
            updateStarsVisual(currentR);
        });
    }

    // Selector personalizado de servicio
    const customSelect = document.getElementById("customServiceSelect");
    const testimonialSelectCtrl = createCustomSelectController(customSelect, "Selecciona un servicio");
    const resetCustomSelect = () => testimonialSelectCtrl?.reset();

    // Contador de caracteres
    if (contentTextarea && charCount) {
        contentTextarea.addEventListener("input", () => {
            charCount.textContent = contentTextarea.value.length + " / 600";
        });
    }

    // Envío del formulario
    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();

            const name = document.getElementById("testimonialName")?.value.trim();
            const service = document.getElementById("testimonialService")?.value;
            const content = contentTextarea?.value.trim();
            const rating = parseInt(ratingValue?.value, 10) || 5;

            if (!name || !service || !content) {
                showAlert("Por favor completa todos los campos requeridos.", "error");
                return;
            }

            if (content.length < 10) {
                showAlert("El comentario debe tener al menos 10 caracteres.", "error");
                return;
            }

            const submitBtn = document.getElementById("submitTestimonialBtn");
            const btnText = submitBtn?.querySelector(".btn-text");
            const btnSpinner = submitBtn?.querySelector(".btn-spinner");

            if (submitBtn) submitBtn.disabled = true;
            if (btnText) btnText.hidden = true;
            if (btnSpinner) btnSpinner.hidden = false;
            if (alertBox) alertBox.hidden = true;

            try {
                const response = await fetch("/api/testimonials", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, service, content, rating })
                });

                const result = await response.json();

                if (!response.ok || !result.ok) {
                    throw new Error(result.error || "No pudimos enviar tu testimonio. Por favor intenta de nuevo.");
                }

                lastSubmittedContent = content;
                form.reset();
                resetCustomSelect();
                if (charCount) charCount.textContent = "0 / 600";
                if (ratingValue) ratingValue.value = "5";
                if (ratingPicker) {
                    const starBtns = Array.from(ratingPicker.querySelectorAll(".star-btn"));
                    starBtns.forEach(btn => btn.classList.add("active"));
                    if (ratingLabel) ratingLabel.textContent = ratingDescriptions[5];
                }

                if (copyGoogleFeedback) copyGoogleFeedback.hidden = true;
                form.hidden = true;
                if (successState) successState.hidden = false;
            } catch (err) {
                showAlert(err.message, "error");
            } finally {
                if (submitBtn) submitBtn.disabled = false;
                if (btnText) btnText.hidden = false;
                if (btnSpinner) btnSpinner.hidden = true;
            }
        });
    }

    if (copyAndReviewGoogleBtn) {
        copyAndReviewGoogleBtn.addEventListener("click", async () => {
            const targetUrl = window.__mlGoogleReviewUrl || "https://share.google/4KZn5J8nzcc12GV5r";
            if (lastSubmittedContent && navigator.clipboard && navigator.clipboard.writeText) {
                try {
                    await navigator.clipboard.writeText(lastSubmittedContent);
                    if (copyGoogleFeedback) {
                        copyGoogleFeedback.textContent = "¡Comentario copiado! Pega el texto en la ventana de Google Reseñas.";
                        copyGoogleFeedback.hidden = false;
                    }
                } catch (e) {
                    // Ignorar si el navegador bloquea el portapapeles
                }
            }
            window.open(targetUrl, "_blank", "noopener,noreferrer");
        });
    }

    function showAlert(msg, type) {
        if (!alertBox) return;
        alertBox.textContent = msg;
        alertBox.className = "testimonial-alert " + (type || "error");
        alertBox.hidden = false;
    }
}


/* ==========================================
   PARALLAX HERO
========================================== */

function initParallax() {

    if (reduceMotion) return;

    const hero = document.querySelector(".hero");

    const shapes = document.querySelector(".hero-shapes");

    if (!hero || !shapes) return;

    let ticking = false;

    const update = () => {

        const progress = window.scrollY - hero.offsetTop;

        const max = Math.max(hero.offsetHeight * 0.4, 1);

        const p = Math.min(Math.max(progress / max, 0), 1);

        shapes.style.transform = "translate3d(0," + (p * 70) + "px,0)";

        ticking = false;

    };

    window.addEventListener("scroll", () => {

        if (!ticking) {

            ticking = true;

            requestAnimationFrame(update);

        }

    }, { passive: true });

    update();

}


/* ==========================================
   BOTÓN VOLVER ARRIBA
========================================== */

function initBackToTop() {

    const button = document.createElement("button");

    button.innerHTML = '<i class="fa-solid fa-chevron-up"></i>';

    button.className = "back-to-top";

    button.setAttribute("aria-label", "Volver arriba");

    document.body.appendChild(button);

    window.addEventListener("scroll", () => {

        button.classList.toggle("visible", window.scrollY > 500);

    });

    button.addEventListener("click", () => {

        window.scrollTo({ top: 0, behavior: "smooth" });

    });

}


/* ==========================================
   EFECTO BOTONES
========================================== */

function initButtonHover() {

    const buttons = document.querySelectorAll(".btn-primary,.btn-secondary");

    buttons.forEach(button => {

        button.addEventListener("mouseenter", () => {

            button.style.transform = "translateY(-4px) scale(1.02)";

        });

        button.addEventListener("mouseleave", () => {

            button.style.transform = "";

        });

    });

}


/* ==========================================
   AUTENTICACIÓN (sesión desde el backend)
========================================== */

function escapeHtml(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

}

let currentAuthUser = null;

function getAuthenticatedUserName(user) {

    if (!user) return "";

    const fullName = String(user.name || "").trim();

    if (fullName) return fullName;

    return user.email ? String(user.email).split("@")[0] : "";

}

function prefillAuthenticatedNameFields(ids = ["inquiryName", "testimonialName"]) {

    if (!currentAuthUser) return;

    const userName = getAuthenticatedUserName(currentAuthUser);

    if (!userName) return;

    ids.forEach(id => {
        const input = document.getElementById(id);
        if (input && !input.value.trim()) {
            input.value = userName;
        }
    });

}

function initAuth() {

    const area = document.getElementById("navAuth");

    if (!area) return;

    if (window.location.protocol === "file:") return;

    const token = localStorage.getItem("sb_access_token");
    if (!token) {
        renderAuth(null, []);
        return;
    }

    authFetch("/api/auth/me")
        .then(res => (res && res.ok ? res.json() : Promise.resolve({ user: null, inscripciones: [] })))
        .then(data => renderAuth(data.user || null, data.inscripciones || []))
        .catch(() => { renderAuth(null, []); });

}

function renderAuth(user, inscripciones) {

    currentAuthUser = user || null;
    prefillAuthenticatedNameFields();

    const area = document.getElementById("navAuth");

    if (!area) return;

    area.hidden = false;

    area.classList.add("visible");

    if (user) {

        const fallbackName = user.email ? String(user.email).split("@")[0] : "usuario";
        const first = String(user.name || "").trim().split(" ")[0] || fallbackName;

        // Con sesión, el CTA de WhatsApp del header se oculta para que
        // el header quede limpio: menú + Hola, Nombre + Mis cursos + Cerrar.
        const cta = document.querySelector(".nav-cta");

        if (cta) cta.style.display = "none";

        let html = '<span class="auth-user">Hola, <strong>' + escapeHtml(first) + '</strong></span>';

        if (user.role === "admin") {

            html += '<a class="auth-admin" href="/admin.html"><i class="fa-solid fa-shield-halved"></i> Admin</a>';

        } else {

            html += '<a class="auth-mis-cursos" href="/mi-cuenta.html"><i class="fa-solid fa-graduation-cap"></i> Mis cursos</a>';

        }

        html += '<button class="auth-logout" id="authLogout"><i class="fa-solid fa-right-from-bracket"></i> Cerrar sesión</button>';

        area.innerHTML = html;

        const btn = document.getElementById("authLogout");

        if (btn) btn.addEventListener("click", logout);

    } else {

        // Sin sesión: el CTA de WhatsApp vuelve a aparecer.
        const cta = document.querySelector(".nav-cta");

        if (cta) cta.style.display = "";

        area.innerHTML = '<a class="auth-link" href="/login.html"><i class="fa-solid fa-user"></i> Iniciar sesión / Registrarse</a>';

    }

}

function logout(e) {

    if (e) e.preventDefault();

    doLogout()
        .catch(() => { /* ignore */ })
        .finally(() => { window.location.href = "/"; });

}


/* ==========================================
   FLASH / TOAST
========================================== */

function showToast(message) {

    let toast = document.getElementById("siteToast");

    if (!toast) {

        toast = document.createElement("div");

        toast.id = "siteToast";

        toast.className = "site-toast";

        document.body.appendChild(toast);

    }

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(showToast._timer);

    showToast._timer = setTimeout(() => toast.classList.remove("show"), 3800);

}

function checkFlash() {

    const params = new URLSearchParams(window.location.search);

    if (params.get("login") === "ok") {

        showToast("¡Sesión iniciada correctamente!");

        params.delete("login");

        const clean = params.toString() ? ("?" + params.toString()) : window.location.pathname;

        window.history.replaceState(null, "", clean);

    }

}


/* ==========================================
   COPOS DE NIEVE NAVIDEÑOS (6 PUNTAS)
========================================== */

function initSnowfall() {

    const canvas = document.getElementById("snowCanvas");

    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resizeCanvas() {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const colors = [
        "rgba(217, 188, 127, 0.92)",
        "rgba(168, 129, 60, 0.72)",
        "rgba(255, 250, 240, 0.90)"
    ];

    function createSnowflakeSprite(variant, color) {
        const size = 64;
        const off = document.createElement("canvas");
        off.width = size;
        off.height = size;
        const octx = off.getContext("2d");
        const R = 26;

        octx.translate(size / 2, size / 2);
        octx.strokeStyle = color;
        octx.fillStyle = color;
        octx.lineCap = "round";
        octx.lineJoin = "round";

        for (let i = 0; i < 6; i++) {
            octx.save();
            octx.rotate((Math.PI / 3) * i);

            octx.lineWidth = variant % 2 === 0 ? 2.2 : 3.2;
            octx.beginPath();
            octx.moveTo(0, 0);
            octx.lineTo(0, -R);
            octx.stroke();

            if (variant === 0) {
                [0.32, 0.56, 0.78].forEach((pos, idx) => {
                    const y = -R * pos;
                    const len = R * (0.42 - idx * 0.09);
                    octx.lineWidth = 1.7;
                    octx.beginPath();
                    octx.moveTo(0, y);
                    octx.lineTo(-len * 0.72, y - len * 0.65);
                    octx.moveTo(0, y);
                    octx.lineTo(len * 0.72, y - len * 0.65);
                    octx.stroke();
                });
            } else if (variant === 1) {
                [0.38, 0.68].forEach((pos, idx) => {
                    const y = -R * pos;
                    const len = R * (0.4 - idx * 0.1);
                    octx.lineWidth = 3;
                    octx.beginPath();
                    octx.moveTo(0, y);
                    octx.lineTo(-len * 0.75, y - len * 0.6);
                    octx.moveTo(0, y);
                    octx.lineTo(len * 0.75, y - len * 0.6);
                    octx.stroke();
                });
                octx.beginPath();
                octx.arc(0, -R * 0.22, 3, 0, Math.PI * 2);
                octx.fill();
            } else if (variant === 2) {
                [0.3, 0.52, 0.74].forEach((pos, idx) => {
                    const y = -R * pos;
                    const len = R * (0.44 - idx * 0.08);
                    octx.lineWidth = 2.4;
                    octx.beginPath();
                    octx.moveTo(0, y);
                    octx.lineTo(-len * 0.68, y - len * 0.7);
                    octx.moveTo(0, y);
                    octx.lineTo(len * 0.68, y - len * 0.7);
                    octx.stroke();
                });
            } else {
                [0.42, 0.72].forEach((pos, idx) => {
                    const y = -R * pos;
                    const len = R * (0.38 - idx * 0.09);
                    octx.lineWidth = 3.4;
                    octx.beginPath();
                    octx.moveTo(0, y);
                    octx.lineTo(-len * 0.78, y - len * 0.55);
                    octx.moveTo(0, y);
                    octx.lineTo(len * 0.78, y - len * 0.55);
                    octx.stroke();
                });
            }

            octx.restore();
        }

        octx.beginPath();
        octx.arc(0, 0, variant % 2 === 0 ? 2.5 : 3.5, 0, Math.PI * 2);
        octx.fill();

        return off;
    }

    const sprites = [];
    for (let v = 0; v < 4; v++) {
        for (const c of colors) {
            sprites.push(createSnowflakeSprite(v, c));
        }
    }

    const flakeCount = reduceMotion ? 16 : (width < 768 ? 26 : 40);
    const speedMultiplier = reduceMotion ? 0.45 : 1;

    const flakes = Array.from({ length: flakeCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 16 + 12,
        speedY: (Math.random() * 0.85 + 0.4) * speedMultiplier,
        speedX: (Math.random() * 0.45 - 0.225) * speedMultiplier,
        sway: Math.random() * Math.PI * 2,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.015 * speedMultiplier,
        alpha: Math.random() * 0.4 + 0.52,
        sprite: sprites[Math.floor(Math.random() * sprites.length)]
    }));

    function drawSnow() {
        ctx.clearRect(0, 0, width, height);

        for (const f of flakes) {
            f.sway += 0.015;
            f.y += f.speedY;
            f.x += f.speedX + Math.sin(f.sway) * 0.35;
            f.angle += f.spin;

            if (f.y > height + 32) {
                f.y = -32;
                f.x = Math.random() * width;
            }
            if (f.x > width + 32) f.x = -32;
            if (f.x < -32) f.x = width + 32;

            ctx.save();
            ctx.globalAlpha = f.alpha;
            ctx.translate(f.x, f.y);
            ctx.rotate(f.angle);
            ctx.drawImage(f.sprite, -f.size / 2, -f.size / 2, f.size, f.size);
            ctx.restore();
        }

        requestAnimationFrame(drawSnow);
    }

    drawSnow();

}


/* ==========================================
   PREGUNTAS FRECUENTES (ACORDEÓN)
========================================== */

function initFaqAccordion() {

    const items = document.querySelectorAll(".faq-item");
    if (!items.length) return;

    items.forEach(item => {
        const btn = item.querySelector(".faq-question");
        const answer = item.querySelector(".faq-answer");
        if (!btn || !answer) return;

        btn.addEventListener("click", () => {
            const isOpen = item.classList.contains("open");

            items.forEach(other => {
                other.classList.remove("open");
                const otherBtn = other.querySelector(".faq-question");
                const otherAns = other.querySelector(".faq-answer");
                if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
                if (otherAns) otherAns.hidden = true;
            });

            if (!isOpen) {
                item.classList.add("open");
                btn.setAttribute("aria-expanded", "true");
                answer.hidden = false;
            }
        });
    });

}


/* ==========================================
   CONSULTA DE SERVICIOS POR WHATSAPP
========================================== */

function initServiceInquiryModal() {
    const modal = document.getElementById("serviceInquiryModal");
    const serviceCards = document.querySelectorAll(".services .card[data-service]");
    const customSelectEl = document.getElementById("inquiryCustomServiceSelect");
    const serviceSelectCtrl = createCustomSelectController(customSelectEl, "Selecciona un servicio");
    const nameInput = document.getElementById("inquiryName");
    const messageInput = document.getElementById("inquiryMessage");
    const form = document.getElementById("serviceInquiryForm");
    const closeBtn = document.getElementById("closeServiceModalBtn");
    const cancelBtn = document.getElementById("cancelServiceModalBtn");
    const overlay = document.getElementById("serviceModalOverlay");

    if (!modal || !serviceCards.length || !form) return;

    const WHATSAPP_NUMBER = "16787919957";

    function openModal(selectedService) {
        if (serviceSelectCtrl && selectedService) {
            serviceSelectCtrl.setValue(selectedService);
        }
        prefillAuthenticatedNameFields(["inquiryName"]);
        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        const focusTarget = nameInput && !nameInput.value.trim() ? nameInput : messageInput;
        if (focusTarget) {
            setTimeout(() => focusTarget.focus(), 120);
        }
    }

    function closeModal() {
        serviceSelectCtrl?.close();
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
    }

    serviceCards.forEach(card => {
        const serviceName = card.dataset.service;
        card.addEventListener("click", () => openModal(serviceName));
        card.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openModal(serviceName);
            }
        });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (cancelBtn) cancelBtn.addEventListener("click", closeModal);
    if (overlay) overlay.addEventListener("click", closeModal);

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("active")) {
            closeModal();
        }
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const service = serviceSelectCtrl?.getValue() || "Servicios de ML Consulting";
        const name = nameInput?.value.trim() || "";
        const extraMessage = messageInput?.value.trim() || "";

        const greeting = name
            ? `Hola, mi nombre es ${name}.`
            : "Hola,";

        const lines = [
            `${greeting} Quisiera consultar sobre el servicio: *${service}*.`,
            "",
            extraMessage
                ? `Consulta adicional: ${extraMessage}`
                : "Me gustaría recibir más información y conocer disponibilidad para una cita."
        ];

        const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
        window.open(whatsappUrl, "_blank", "noopener,noreferrer");

        if (messageInput) messageInput.value = "";
        closeModal();
    });
}


/* ==========================================
   MÚSICA NAVIDEÑA EN BUCLE (DOMINIO PÚBLICO)
========================================== */

function initHolidayAudio() {
    const toggleBtn = document.getElementById("holidayAudioToggle");
    if (!toggleBtn) return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
        toggleBtn.hidden = true;
        return;
    }

    const icon = toggleBtn.querySelector("i");

    // "We Wish You a Merry Christmas" (Villancico tradicional s. XVI — Dominio público)
    // Arreglo polifónico cálido: [nota melodía Hz, duración ms, acorde opcional Hz[]]
    const N = {
        C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
        C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, A4: 440.00, B4: 493.88,
        C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99
    };

    const CHORD = {
        C:  [N.C3, N.E4, N.G4],
        F:  [N.F3, N.A3, N.C4],
        D7: [N.D3, N.Fs4, N.A4],
        G:  [N.G3, N.B3, N.D4],
        E7: [N.E3, N.G3, N.B3],
        Am: [N.A3, N.C4, N.E4]
    };

    const B = 430; // negra (~140 BPM vals alegre)
    const H = B * 2;
    const E = B / 2;

    const score = [
        [N.G4, B, null],
        [N.C5, B, CHORD.C], [N.C5, E, null], [N.D5, E, null], [N.C5, E, null], [N.B4, E, null],
        [N.A4, B, CHORD.F], [N.A4, B, null], [N.A4, B, null],
        [N.D5, B, CHORD.D7], [N.D5, E, null], [N.E5, E, null], [N.D5, E, null], [N.C5, E, null],
        [N.B4, B, CHORD.G], [N.G4, B, null], [N.G4, B, null],
        [N.E5, B, CHORD.E7], [N.E5, E, null], [N.F5, E, null], [N.E5, E, null], [N.D5, E, null],
        [N.C5, B, CHORD.Am], [N.A4, B, null], [N.G4, E, null], [N.G4, E, null],
        [N.A4, B, CHORD.F], [N.D5, B, CHORD.G], [N.B4, B, null],
        [N.C5, H, CHORD.C],

        // Segunda frase ("Good tidings we bring...")
        [N.G4, B, null],
        [N.C5, B, CHORD.C], [N.C5, B, null], [N.C5, B, null],
        [N.B4, H, CHORD.G], [N.B4, B, null],
        [N.C5, B, CHORD.Am], [N.B4, B, null], [N.A4, B, null],
        [N.G4, H, CHORD.G], [N.D5, B, null],
        [N.E5, B, CHORD.C], [N.D5, E, null], [N.D5, E, null], [N.C5, E, null], [N.C5, E, null],
        [N.G5, B, CHORD.G], [N.G4, B, null], [N.G4, E, null], [N.G4, E, null],
        [N.A4, B, CHORD.F], [N.D5, B, CHORD.G], [N.B4, B, null],
        [N.C5, H + B, CHORD.C]
    ];

    let ctx = null;
    let dryGain = null;
    let wetGain = null;
    let isPlaying = false;
    let stepIndex = 0;
    let timerId = null;

    function createWarmReverb(audioCtx) {
        const length = Math.floor(audioCtx.sampleRate * 1.6);
        const impulse = audioCtx.createBuffer(2, length, audioCtx.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
            const data = impulse.getChannelData(ch);
            for (let i = 0; i < length; i++) {
                const decay = Math.pow(1 - i / length, 2.6);
                data[i] = (Math.random() * 2 - 1) * decay;
            }
        }
        const convolver = audioCtx.createConvolver();
        convolver.buffer = impulse;
        return convolver;
    }

    function playPianoVoice(freq, durationMs, level, isHarmony = false) {
        if (!ctx || !dryGain || !wetGain || !isPlaying) return;
        const now = ctx.currentTime;
        const durSec = Math.max(durationMs / 1000, 0.28);

        const voiceGain = ctx.createGain();
        voiceGain.gain.setValueAtTime(0.0001, now);
        voiceGain.gain.linearRampToValueAtTime(level, now + (isHarmony ? 0.035 : 0.014));
        voiceGain.gain.exponentialRampToValueAtTime(level * 0.38, now + durSec * 0.45);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 1.45);

        const oscMain = ctx.createOscillator();
        oscMain.type = isHarmony ? "sine" : "triangle";
        oscMain.frequency.setValueAtTime(freq, now);

        const oscWarm = ctx.createOscillator();
        oscWarm.type = "sine";
        oscWarm.frequency.setValueAtTime(freq * (isHarmony ? 1 : 1.0025), now);

        const warmMix = ctx.createGain();
        warmMix.gain.value = isHarmony ? 0.5 : 0.65;

        oscMain.connect(voiceGain);
        oscWarm.connect(warmMix);
        warmMix.connect(voiceGain);

        voiceGain.connect(dryGain);
        voiceGain.connect(wetGain);

        oscMain.start(now);
        oscWarm.start(now);
        oscMain.stop(now + durSec * 1.5);
        oscWarm.stop(now + durSec * 1.5);
    }

    function scheduleNext() {
        if (!isPlaying) return;
        const [melodyFreq, duration, chordNotes] = score[stepIndex];
        playPianoVoice(melodyFreq, duration, 0.24, false);
        if (chordNotes) {
            chordNotes.forEach(cFreq => playPianoVoice(cFreq, duration * 2.1, 0.085, true));
        }
        stepIndex = (stepIndex + 1) % score.length;
        timerId = window.setTimeout(scheduleNext, duration);
    }

    function updateButtonState(playing) {
        toggleBtn.classList.toggle("is-playing", playing);
        toggleBtn.setAttribute("aria-pressed", String(playing));
        toggleBtn.setAttribute(
            "aria-label",
            playing ? "Pausar música navideña" : "Reproducir música navideña"
        );
        toggleBtn.title = playing ? "Pausar música navideña" : "Reproducir música navideña";
        if (icon) {
            icon.className = playing ? "fa-solid fa-pause" : "fa-solid fa-music";
        }
    }

    async function startAudio() {
        if (!ctx) {
            ctx = new AudioCtx();

            const filter = ctx.createBiquadFilter();
            filter.type = "lowpass";
            filter.frequency.value = 2400;
            filter.Q.value = 0.7;

            const compressor = ctx.createDynamicsCompressor();
            compressor.threshold.value = -18;
            compressor.ratio.value = 3;

            const master = ctx.createGain();
            master.gain.value = 0.32;

            dryGain = ctx.createGain();
            dryGain.gain.value = 0.72;

            wetGain = ctx.createGain();
            wetGain.gain.value = 0.34;

            const reverb = createWarmReverb(ctx);

            dryGain.connect(filter);
            wetGain.connect(reverb);
            reverb.connect(filter);
            filter.connect(compressor);
            compressor.connect(master);
            master.connect(ctx.destination);
        }
        if (ctx.state === "suspended") {
            await ctx.resume();
        }
        isPlaying = true;
        updateButtonState(true);
        scheduleNext();
    }

    async function pauseAudio() {
        isPlaying = false;
        if (timerId !== null) {
            clearTimeout(timerId);
            timerId = null;
        }
        if (ctx && ctx.state === "running") {
            await ctx.suspend();
        }
        updateButtonState(false);
    }

    toggleBtn.addEventListener("click", () => {
        if (isPlaying) {
            pauseAudio();
        } else {
            startAudio();
        }
    });
}

/* ======================================================
   ESTRELLA FUGAZ NAVIDEÑA (LOGO → ÁRBOL EN DESKTOP Y MÓVIL)
====================================================== */

(function initHeroShootingStar() {
    const canvas = document.getElementById("shootingStarCanvas");
    const logoEl = document.querySelector(".header .logo-img");
    const trees = Array.from(document.querySelectorAll(".hero-christmas-tree"));
    if (!canvas || !logoEl || trees.length === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const setAllTreesLit = (lit) => {
        trees.forEach((tree) => {
            const star = tree.querySelector("[data-tree-star]");
            if (star) star.classList.toggle("crowned", lit);
            tree.querySelectorAll("[data-tree-row]").forEach((rowEl) => {
                rowEl.classList.toggle("lit", lit);
            });
        });
    };

    const prefersReduced =
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
        setAllTreesLit(true);
        return;
    }

    const IGNITION_MS = 420;
    const FLIGHT_MS = 3800;
    const ROW_CASCADE_MS = 110;
    const HOLD_AFTER_ARRIVAL_MS = 4300;

    let rafId = null;
    const timers = [];

    const clearAllTimers = () => {
        while (timers.length > 0) {
            const id = timers.pop();
            if (id !== undefined) window.clearTimeout(id);
        }
    };

    let lastW = 0;
    let lastH = 0;
    let lastDpr = 0;

    const resizeCanvas = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (w === 0 || h === 0) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (w === lastW && h === lastH && dpr === lastDpr) return;
        lastW = w;
        lastH = h;
        lastDpr = dpr;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const catmullRomPoint = (pts, t) => {
        const n = pts.length - 1;
        const scaled = Math.max(0, Math.min(n - 0.0001, t * n));
        const i = Math.floor(scaled);
        const u = scaled - i;

        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[Math.min(n, i + 1)];
        const p3 = pts[Math.min(n, i + 2)];

        const u2 = u * u;
        const u3 = u2 * u;

        return {
            x:
                0.5 *
                (2 * p1.x +
                    (-p0.x + p2.x) * u +
                    (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * u2 +
                    (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * u3),
            y:
                0.5 *
                (2 * p1.y +
                    (-p0.y + p2.y) * u +
                    (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * u2 +
                    (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * u3),
        };
    };

    const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

    const getActiveTarget = () => {
        const activeTree = trees.find((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0;
        });
        if (!activeTree) return null;

        const svgEl = activeTree.querySelector("svg");
        const treeRect = (svgEl || activeTree).getBoundingClientRect();
        const logoRect = logoEl.getBoundingClientRect();
        if (logoRect.width === 0 || treeRect.width === 0 || treeRect.height === 0) {
            return null;
        }

        const starAnchor = activeTree.querySelector("[data-tree-star-anchor]");
        const starRect = starAnchor ? starAnchor.getBoundingClientRect() : null;

        const start = {
            x: logoRect.left + logoRect.width / 2,
            y: logoRect.top + logoRect.height / 2,
        };
        const end =
            starRect && starRect.width > 0 && starRect.height > 0
                ? {
                      x: starRect.left + starRect.width / 2,
                      y: starRect.top + starRect.height / 2,
                  }
                : {
                      x: treeRect.left + treeRect.width * (90 / 180),
                      y: treeRect.top + treeRect.height * (27 / 230),
                  };

        // Si el árbol está fuera del área visible del viewport, esperar antes de lanzar
        if (
            end.y <= start.y + 20 ||
            treeRect.bottom <= 0 ||
            treeRect.top > window.innerHeight + 220
        ) {
            return null;
        }

        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const vw = window.innerWidth;

        let waypoints;
        if (dx > 280) {
            // Trayectoria amplia en S para desktop (logo superior izq → árbol inferior der)
            waypoints = [
                start,
                { x: start.x + dx * 0.2, y: start.y + dy * 0.1 + 26 },
                { x: start.x + dx * 0.44, y: start.y + dy * 0.52 },
                { x: start.x + dx * 0.68, y: start.y + dy * 0.34 },
                { x: start.x + dx * 0.88, y: start.y + dy * 0.78 },
                end,
            ];
        } else {
            // Trayectoria en S elegante para móvil (logo superior izq → árbol centrado sobre botones)
            waypoints = [
                start,
                { x: Math.min(vw - 36, vw * 0.78), y: start.y + dy * 0.2 },
                { x: Math.max(32, vw * 0.18), y: start.y + dy * 0.46 },
                { x: Math.min(vw - 36, vw * 0.76), y: start.y + dy * 0.74 },
                end,
            ];
        }

        return { activeTree, waypoints, start, end };
    };

    const runCycle = () => {
        clearAllTimers();
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (document.hidden) {
            timers.push(window.setTimeout(runCycle, 600));
            return;
        }

        resizeCanvas();
        const target = getActiveTarget();
        if (!target) {
            timers.push(window.setTimeout(runCycle, 500));
            return;
        }

        const { activeTree, waypoints, start, end } = target;
        setAllTreesLit(false);
        logoEl.classList.add("logo-igniting");

        const particles = [];
        const trail = [];
        let startTime = null;
        let arrived = false;

        const spawnSparkle = (x, y, vx, vy, size, life, color) => {
            particles.push({ x, y, vx, vy, size, life, maxLife: life, color });
        };

        const spawnArrivalBurst = (x, y) => {
            const count = 16;
            for (let i = 0; i < count; i++) {
                const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
                const speed = 0.75 + Math.random() * 1.5;
                spawnSparkle(
                    x,
                    y,
                    Math.cos(angle) * speed,
                    Math.sin(angle) * speed,
                    1.6 + Math.random() * 1.8,
                    26 + Math.random() * 14,
                    i % 2 === 0 ? "#D4A84B" : "#FFFBEB"
                );
            }
        };

        const triggerCascade = () => {
            const star = activeTree.querySelector("[data-tree-star]");
            if (star) star.classList.add("crowned");

            for (let row = 1; row <= 3; row++) {
                const rowEl = activeTree.querySelector(`[data-tree-row="${row}"]`);
                if (rowEl) {
                    timers.push(
                        window.setTimeout(() => {
                            rowEl.classList.add("lit");
                        }, (row - 1) * ROW_CASCADE_MS)
                    );
                }
            }

            timers.push(window.setTimeout(runCycle, HOLD_AFTER_ARRIVAL_MS));
        };

        const tick = (now) => {
            try {
                if (startTime === null) startTime = now;
                const elapsed = Math.max(0, now - startTime);
                ctx.clearRect(0, 0, canvas.width, canvas.height);

                // Fase 1: Ignición en el logo
                if (elapsed < IGNITION_MS) {
                    const p = elapsed / IGNITION_MS;
                    const radius = Math.max(1, 8 + Math.sin(p * Math.PI) * 12);
                    const grad = ctx.createRadialGradient(
                        start.x,
                        start.y,
                        0,
                        start.x,
                        start.y,
                        radius * 2
                    );
                    grad.addColorStop(0, "rgba(255, 251, 235, 0.98)");
                    grad.addColorStop(0.45, "rgba(212, 168, 75, 0.78)");
                    grad.addColorStop(1, "rgba(200, 167, 107, 0)");
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.arc(start.x, start.y, radius * 2, 0, Math.PI * 2);
                    ctx.fill();
                }

            // Fase 2: Vuelo de la estrella fugaz
            if (elapsed >= IGNITION_MS && elapsed <= IGNITION_MS + FLIGHT_MS) {
                if (elapsed > IGNITION_MS + 180) {
                    logoEl.classList.remove("logo-igniting");
                }

                const rawT = (elapsed - IGNITION_MS) / FLIGHT_MS;
                const t = easeInOutSine(Math.min(1, rawT));
                const pos = catmullRomPoint(waypoints, t);

                trail.push({ x: pos.x, y: pos.y });
                if (trail.length > 44) trail.shift();

                if (trail.length > 1) {
                    for (let i = 1; i < trail.length; i++) {
                        const prev = trail[i - 1];
                        const curr = trail[i];
                        const ratio = i / trail.length;
                        ctx.strokeStyle = `rgba(184, 134, 45, ${ratio * 0.78})`;
                        ctx.lineWidth = ratio * 3.8;
                        ctx.lineCap = "round";
                        ctx.beginPath();
                        ctx.moveTo(prev.x, prev.y);
                        ctx.lineTo(curr.x, curr.y);
                        ctx.stroke();
                    }
                }

                if (Math.random() < 0.78) {
                    spawnSparkle(
                        pos.x + (Math.random() - 0.5) * 5,
                        pos.y + (Math.random() - 0.5) * 5,
                        (Math.random() - 0.5) * 0.45 - 0.15,
                        (Math.random() - 0.5) * 0.45 + 0.1,
                        1.2 + Math.random() * 1.6,
                        22 + Math.random() * 14,
                        Math.random() > 0.35 ? "#C89B3C" : "#F5D061"
                    );
                }

                const headGlow = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, 16);
                headGlow.addColorStop(0, "rgba(255, 255, 255, 1)");
                headGlow.addColorStop(0.32, "rgba(245, 208, 97, 0.92)");
                headGlow.addColorStop(0.68, "rgba(168, 129, 60, 0.42)");
                headGlow.addColorStop(1, "rgba(200, 167, 107, 0)");
                ctx.fillStyle = headGlow;
                ctx.beginPath();
                ctx.arc(pos.x, pos.y, 16, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = "#FFFDF5";
                ctx.beginPath();
                ctx.arc(pos.x, pos.y, 2.8, 0, Math.PI * 2);
                ctx.fill();
            }

            // Fase 3: Llegada y coronación del árbol
            if (elapsed > IGNITION_MS + FLIGHT_MS && !arrived) {
                arrived = true;
                logoEl.classList.remove("logo-igniting");
                spawnArrivalBurst(end.x, end.y);
                triggerCascade();
            }

            if (arrived && trail.length > 0) {
                trail.shift();
                for (let i = 1; i < trail.length; i++) {
                    const prev = trail[i - 1];
                    const curr = trail[i];
                    const ratio = i / trail.length;
                    ctx.strokeStyle = `rgba(184, 134, 45, ${ratio * 0.52})`;
                    ctx.lineWidth = ratio * 2.8;
                    ctx.lineCap = "round";
                    ctx.beginPath();
                    ctx.moveTo(prev.x, prev.y);
                    ctx.lineTo(curr.x, curr.y);
                    ctx.stroke();
                }
            }

            for (let i = particles.length - 1; i >= 0; i--) {
                const pt = particles[i];
                pt.x += pt.vx;
                pt.y += pt.vy;
                pt.life -= 1;
                if (pt.life <= 0) {
                    particles.splice(i, 1);
                    continue;
                }
                const alpha = pt.life / pt.maxLife;
                ctx.globalAlpha = alpha;
                ctx.fillStyle = pt.color;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, pt.size * alpha, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1;
            }

            if (!arrived || particles.length > 0 || trail.length > 0) {
                rafId = requestAnimationFrame(tick);
            } else {
                rafId = null;
            }
            } catch (_err) {
                logoEl.classList.remove("logo-igniting");
                rafId = null;
                timers.push(window.setTimeout(runCycle, 1200));
            }
        };

        rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("resize", resizeCanvas);

    const startAfterPreloader = () => {
        const preloader = document.getElementById("preloader");
        if (!preloader || preloader.classList.contains("loaded")) {
            timers.push(window.setTimeout(runCycle, 350));
            return;
        }

        let started = false;
        const launch = () => {
            if (started) return;
            started = true;
            observer.disconnect();
            timers.push(window.setTimeout(runCycle, 350));
        };

        const observer = new MutationObserver(() => {
            if (!document.body.contains(preloader) || preloader.classList.contains("loaded")) {
                launch();
            }
        });
        observer.observe(preloader, { attributes: true, attributeFilter: ["class"] });
        observer.observe(document.body, { childList: true });
        timers.push(window.setTimeout(launch, 2600));
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", startAfterPreloader, { once: true });
    } else {
        startAfterPreloader();
    }
})();
