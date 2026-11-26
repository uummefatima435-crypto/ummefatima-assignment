document.addEventListener('DOMContentLoaded', () => {
    const CART_KEY = 'veronaCart';
    const body = document.body;
    const preloader = document.getElementById('preloader');
    const header = document.getElementById('siteHeader');
    const navCollapse = document.getElementById('mainNav');
    const navLinks = document.querySelectorAll('.verona-nav .nav-link');
    const cartCountEl = document.getElementById('cartCount');
    const cartItemsEl = document.getElementById('cartItems');
    const cartTotalEl = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const clearBtn = document.getElementById('clearCart');
    const backTop = document.getElementById('backTop');
    const toastEl = document.getElementById('appToast');
    const toastBody = document.getElementById('toastBody');
    const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2600 });
    const quickModal = new bootstrap.Modal(document.getElementById('quickModal'));
    const products = document.querySelectorAll('.product');
    const sections = Array.from(document.querySelectorAll('main section[id]'));

    let cart = loadCart();
    let currentProduct = null;
    let preloaderClosed = false;

    const fallbackImage = 'data:image/svg+xml;utf8,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 480">' +
        '<rect width="400" height="480" fill="#11100E"/>' +
        '<rect x="172" y="96" width="56" height="44" fill="#C6A46A"/>' +
        '<rect x="115" y="140" width="170" height="250" rx="10" fill="none" stroke="#C6A46A" stroke-width="3"/>' +
        '<text x="200" y="272" text-anchor="middle" font-family="Georgia,serif" font-size="30" fill="#C6A46A" letter-spacing="7">VERONA</text>' +
        '<text x="200" y="300" text-anchor="middle" font-family="Arial,sans-serif" font-size="9" fill="#E9DFD0" letter-spacing="5">FRAGRANCE</text>' +
        '</svg>'
    );

    function applyFallback(img) {
        if (img.dataset.fallback === '1') return;
        img.dataset.fallback = '1';
        img.src = fallbackImage;
    }

    document.querySelectorAll('img').forEach((img) => {
        img.addEventListener('error', () => applyFallback(img));
        if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) applyFallback(img);
    });

    function closePreloader() {
        if (preloaderClosed) return;
        preloaderClosed = true;
        preloader.classList.add('done');
        body.classList.remove('is-loading');
        body.classList.add('ready');
    }

    body.classList.add('is-loading');
    const minimumShow = new Promise((resolve) => setTimeout(resolve, 2300));
    const pageLoaded = new Promise((resolve) => {
        if (document.readyState === 'complete') resolve();
        else window.addEventListener('load', resolve, { once: true });
    });
    Promise.all([minimumShow, pageLoaded]).then(closePreloader);
    setTimeout(closePreloader, 5000);

    function formatPrice(value) {
        return 'Rs. ' + Number(value).toLocaleString('en-PK');
    }

    function showToast(message) {
        toastBody.textContent = message;
        toast.show();
    }

    function loadCart() {
        try {
            const data = JSON.parse(localStorage.getItem(CART_KEY));
            return Array.isArray(data) ? data : [];
        } catch (error) {
            return [];
        }
    }

    function saveCart() {
        try {
            localStorage.setItem(CART_KEY, JSON.stringify(cart));
        } catch (error) {
            return;
        }
    }

    function starsHtml(rating) {
        let html = '';
        for (let i = 1; i <= 5; i++) {
            if (rating >= i) html += '<i class="bi bi-star-fill"></i>';
            else if (rating >= i - 0.5) html += '<i class="bi bi-star-half"></i>';
            else html += '<i class="bi bi-star"></i>';
        }
        return html;
    }

    function getProduct(el) {
        const img = el.querySelector('img');
        return {
            id: el.dataset.id,
            name: el.dataset.name,
            category: el.dataset.category,
            price: Number(el.dataset.price),
            rating: Number(el.dataset.rating),
            notes: el.dataset.notes,
            desc: el.dataset.desc,
            img: img ? img.src : fallbackImage
        };
    }

    function updateCount(animate) {
        const total = cart.reduce((sum, item) => sum + item.qty, 0);
        cartCountEl.textContent = total;
        if (animate) {
            cartCountEl.classList.remove('bump');
            void cartCountEl.offsetWidth;
            cartCountEl.classList.add('bump');
        }
    }

    function renderCart() {
        cartItemsEl.innerHTML = '';
        if (cart.length === 0) {
            cartItemsEl.innerHTML = '<div class="cart-empty"><i class="bi bi-bag"></i><p>Your bag is empty.<br>Discover a fragrance you will love.</p></div>';
            checkoutBtn.disabled = true;
            clearBtn.hidden = true;
        } else {
            checkoutBtn.disabled = false;
            clearBtn.hidden = false;
            cart.forEach((item) => {
                const row = document.createElement('div');
                row.className = 'cart-line';
                row.innerHTML =
                    '<img src="' + item.img + '" alt="' + item.name + '">' +
                    '<div class="cart-line-info">' +
                    '<h6>' + item.name + '</h6>' +
                    '<div class="cart-line-price">' + formatPrice(item.price) + '</div>' +
                    '<div class="qty">' +
                    '<button type="button" data-action="dec" data-id="' + item.id + '" aria-label="Decrease quantity"><i class="bi bi-dash"></i></button>' +
                    '<span>' + item.qty + '</span>' +
                    '<button type="button" data-action="inc" data-id="' + item.id + '" aria-label="Increase quantity"><i class="bi bi-plus"></i></button>' +
                    '</div></div>' +
                    '<button type="button" class="cart-remove" data-action="remove" data-id="' + item.id + '" aria-label="Remove ' + item.name + '"><i class="bi bi-trash3"></i></button>';
                cartItemsEl.appendChild(row);
                const rowImg = row.querySelector('img');
                rowImg.addEventListener('error', () => applyFallback(rowImg));
            });
        }
        const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        cartTotalEl.textContent = formatPrice(total);
    }

    function addToCart(product) {
        const existing = cart.find((item) => item.id === product.id);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ id: product.id, name: product.name, price: product.price, img: product.img, qty: 1 });
        }
        saveCart();
        updateCount(true);
        renderCart();
        showToast(product.name + ' added to your bag');
    }

    document.addEventListener('click', (event) => {
        const addBtn = event.target.closest('.btn-cart');
        if (addBtn) {
            const item = addBtn.closest('.product');
            if (item) addToCart(getProduct(item));
            return;
        }

        const quickBtn = event.target.closest('.quick-btn');
        if (quickBtn) {
            const item = quickBtn.closest('.product');
            if (!item) return;
            currentProduct = getProduct(item);
            const qvImg = document.getElementById('qvImg');
            qvImg.dataset.fallback = '';
            qvImg.src = currentProduct.img;
            qvImg.alt = currentProduct.name;
            document.getElementById('qvCat').textContent = currentProduct.category;
            document.getElementById('qvName').textContent = currentProduct.name;
            document.getElementById('qvStars').innerHTML = starsHtml(currentProduct.rating);
            document.getElementById('qvPrice').textContent = formatPrice(currentProduct.price);
            document.getElementById('qvDesc').textContent = currentProduct.desc;
            document.getElementById('qvNotes').textContent = currentProduct.notes;
            quickModal.show();
            return;
        }

        const lineBtn = event.target.closest('[data-action]');
        if (lineBtn && cartItemsEl.contains(lineBtn)) {
            const id = lineBtn.dataset.id;
            const action = lineBtn.dataset.action;
            const target = cart.find((entry) => entry.id === id);
            if (!target) return;
            if (action === 'inc') target.qty += 1;
            if (action === 'dec') target.qty -= 1;
            if (action === 'remove' || target.qty <= 0) {
                cart = cart.filter((entry) => entry.id !== id);
            }
            saveCart();
            updateCount(false);
            renderCart();
        }
    });

    document.getElementById('qvAdd').addEventListener('click', () => {
        if (!currentProduct) return;
        addToCart(currentProduct);
        quickModal.hide();
    });

    clearBtn.addEventListener('click', () => {
        cart = [];
        saveCart();
        updateCount(false);
        renderCart();
        showToast('Your bag has been cleared');
    });

    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) return;
        cart = [];
        saveCart();
        updateCount(false);
        renderCart();
        const drawer = bootstrap.Offcanvas.getInstance(document.getElementById('cartDrawer'));
        if (drawer) drawer.hide();
        showToast('Thank you. Your order has been received.');
    });

    const filterButtons = document.querySelectorAll('.filter-btn');
    const filterEmpty = document.getElementById('filterEmpty');

    filterButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const filter = button.dataset.filter;
            let visible = 0;
            filterButtons.forEach((btn) => btn.classList.toggle('active', btn === button));
            products.forEach((item) => {
                const show = filter === 'all' || item.dataset.gender === filter;
                item.classList.toggle('is-hidden', !show);
                if (show) {
                    visible += 1;
                    item.classList.add('visible');
                    item.classList.remove('pop');
                    void item.offsetWidth;
                    item.classList.add('pop');
                }
            });
            filterEmpty.hidden = visible !== 0;
        });
    });

    function scrollToHash(hash) {
        if (hash === '#home') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        const target = document.querySelector(hash);
        if (!target) return;
        const offset = hash === '#fragrance' ? 0 : header.offsetHeight - 1;
        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });
    }

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener('click', (event) => {
            const hash = link.getAttribute('href');
            if (hash.length < 2) return;
            event.preventDefault();
            if (navCollapse.classList.contains('show')) {
                bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
            }
            scrollToHash(hash);
        });
    });

    const navMap = { home: 'home', essence: 'home', collection: 'collection', fragrance: 'fragrance', why: 'fragrance', about: 'about', reviews: 'reviews', newsletter: 'reviews', contact: 'contact' };

    function onScroll() {
        const y = window.pageYOffset;
        header.classList.toggle('scrolled', y > 60);
        backTop.classList.toggle('show', y > 600);
        const probe = y + header.offsetHeight + 160;
        let current = 'home';
        sections.forEach((section) => {
            if (section.offsetTop <= probe) current = section.id;
        });
        const active = navMap[current] || 'home';
        navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === '#' + active);
        });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    navCollapse.addEventListener('show.bs.collapse', () => header.classList.add('scrolled'));
    navCollapse.addEventListener('hidden.bs.collapse', onScroll);

    backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    const revealItems = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealItems.forEach((el, index) => {
            el.style.transitionDelay = (index % 3) * 0.1 + 's';
            observer.observe(el);
        });
    } else {
        revealItems.forEach((el) => el.classList.add('visible'));
    }

    const heroVideo = document.getElementById('heroVideo');
    heroVideo.addEventListener('error', () => {
        heroVideo.hidden = true;
    }, true);
    const heroSource = heroVideo.querySelector('source');
    if (heroSource) {
        heroSource.addEventListener('error', () => {
            heroVideo.hidden = true;
        });
    }

    const videoWrap = document.getElementById('videoWrap');
    const brandVideo = document.getElementById('brandVideo');
    const playBtn = document.getElementById('playBtn');
    const videoNote = document.getElementById('videoNote');
    const brandSource = brandVideo.querySelector('source');
    let brandVideoFailed = false;

    if (brandSource) {
        brandSource.addEventListener('error', () => {
            brandVideoFailed = true;
        });
    }

    playBtn.addEventListener('click', () => {
        if (brandVideoFailed) {
            videoNote.textContent = 'Add your video file named brand-video.mp4 next to index.html to play it here.';
            return;
        }
        videoWrap.classList.add('playing');
        brandVideo.controls = true;
        const attempt = brandVideo.play();
        if (attempt && typeof attempt.catch === 'function') {
            attempt.catch(() => {
                videoWrap.classList.remove('playing');
                brandVideo.controls = false;
                videoNote.textContent = 'Add your video file named brand-video.mp4 next to index.html to play it here.';
            });
        }
    });

    brandVideo.addEventListener('ended', () => {
        videoWrap.classList.remove('playing');
        brandVideo.controls = false;
    });

    brandVideo.addEventListener('error', () => {
        brandVideoFailed = true;
    });

    function isValidEmail(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    }

    const newsletterForm = document.getElementById('newsletterForm');
    const newsletterEmail = document.getElementById('newsletterEmail');
    const newsletterMsg = document.getElementById('newsletterMsg');

    newsletterForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const value = newsletterEmail.value.trim();
        newsletterMsg.className = 'form-feedback';
        if (value === '') {
            newsletterMsg.textContent = 'Please enter your email address.';
            newsletterMsg.classList.add('error');
        } else if (!isValidEmail(value)) {
            newsletterMsg.textContent = 'That email address does not look right. Please check it and try again.';
            newsletterMsg.classList.add('error');
        } else {
            newsletterMsg.textContent = 'Welcome to VÉRONA. You are on the list.';
            newsletterMsg.classList.add('success');
            newsletterForm.reset();
        }
    });

    const contactForm = document.getElementById('contactForm');
    const contactMsg = document.getElementById('contactMsg');
    const fields = {
        name: document.getElementById('contactName'),
        email: document.getElementById('contactEmail'),
        subject: document.getElementById('contactSubject'),
        message: document.getElementById('contactMessage')
    };

    function checkField(key) {
        const field = fields[key];
        const value = field.value.trim();
        let valid = true;
        if (key === 'name') valid = value.length >= 2;
        if (key === 'email') valid = isValidEmail(value);
        if (key === 'subject') valid = value.length >= 3;
        if (key === 'message') valid = value.length >= 10;
        field.classList.toggle('is-invalid', !valid);
        field.classList.toggle('is-valid', valid);
        return valid;
    }

    Object.keys(fields).forEach((key) => {
        fields[key].addEventListener('input', () => {
            if (fields[key].classList.contains('is-invalid') || fields[key].classList.contains('is-valid')) {
                checkField(key);
            }
        });
    });

    contactForm.addEventListener('submit', (event) => {
        event.preventDefault();
        contactMsg.className = 'form-feedback';
        let allValid = true;
        Object.keys(fields).forEach((key) => {
            if (!checkField(key)) allValid = false;
        });
        if (!allValid) {
            contactMsg.textContent = 'Please correct the highlighted fields and try again.';
            contactMsg.classList.add('error');
            return;
        }
        contactMsg.textContent = 'Thank you. Your message has been sent and we will reply within one working day.';
        contactMsg.classList.add('success');
        contactForm.reset();
        Object.keys(fields).forEach((key) => fields[key].classList.remove('is-valid', 'is-invalid'));
        showToast('Message sent');
    });

    document.getElementById('year').textContent = new Date().getFullYear();

    updateCount(false);
    renderCart();
});