(function () {
    var currentScript = document.currentScript;

    function pick(value, fallback) {
        return value === undefined || value === null ? fallback : value;
    }

    function escapeHtml(value) {
        return String(value === null || value === undefined ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function isEmpty(value) {
        if (value === undefined || value === null || value === false || value === 0 || value === '' || value === '0') {
            return true;
        }
        if (Array.isArray(value) && value.length === 0) {
            return true;
        }
        return false;
    }

    function randomId() {
        var chars = 'abcdef0123456789';
        var out = '';
        for (var i = 0; i < 8; i++) {
            out += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return 'carousel_' + out;
    }

    function detectAssetBase() {
        if (window.asset_base !== undefined && window.asset_base !== null) {
            return window.asset_base;
        }
        var path = (window.location.pathname || '').replace(/\\/g, '/');
        var match = path.match(/\/Pages\/(.*)$/);
        if (match) {
            var parts = match[1].split('/');
            var depth = parts.length;
            var prefix = '';
            for (var i = 0; i < depth; i++) {
                prefix += '../';
            }
            return prefix + 'Assets/images/';
        }
        return 'Assets/images/';
    }

    function isUrlLike(value) {
        return /^(https?:)?\/\//i.test(value) || value.indexOf('data:') === 0 || value.indexOf('/') === 0;
    }

    function buttonRenderer(options) {
        if (typeof window.renderButton === 'function') {
            return window.renderButton(options);
        }
        return '';
    }

    var carouselCss = `
  .carousel-wrapper {
    position: relative;
    width: 100%;
    height: 440px;
    overflow: hidden;
    background-color: var(--bg-dark, #1E1E1E);
    border-bottom: 3px solid var(--brand-primary, #DC2626);
    font-family: 'Poppins', sans-serif;
    box-sizing: border-box;
  }

  @media (min-width: 768px) {
    .carousel-wrapper {
      height: 480px;
    }
  }

  @media (min-width: 1200px) {
    .carousel-wrapper {
      height: 500px;
    }
  }

  .carousel-vanta {
    position: absolute;
    inset: 0;
    z-index: 0;
    background-color: #1E1E1E;
  }

  .carousel-vanta .vanta-canvas {
    opacity: 0;
    transition: opacity 300ms ease-out;
  }

  .carousel-vanta.is-ready .vanta-canvas {
    opacity: 1;
  }

  .carousel-vignette {
    position: absolute;
    inset: 0;
    z-index: 1;
    background: linear-gradient(90deg, rgba(30, 30, 30, 0.78) 0%, rgba(30, 30, 30, 0.35) 100%);
    pointer-events: none;
  }

  .carousel-slide {
    position: relative;
    width: 100%;
    height: 100%;
    opacity: 1;
    visibility: visible;
    z-index: 2;
    pointer-events: auto;
  }

  .carousel-kicker {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-family: 'Poppins', sans-serif;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--brand-primary, #DC2626);
    font-variant-numeric: tabular-nums;
    margin-bottom: 14px;
  }

  .carousel-kicker::before {
    content: "";
    display: inline-block;
    width: 24px;
    height: 2px;
    background-color: var(--brand-primary, #DC2626);
  }

  .carousel-arrow {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 5;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 1px solid var(--border-dark, #374151);
    background-color: var(--bg-dark-card, #2A2A2A);
    color: var(--text-on-dark, #FFFFFF);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
  }

  .carousel-arrow:hover {
    background-color: var(--brand-primary, #DC2626);
    border-color: var(--brand-primary, #DC2626);
  }

  .carousel-arrow--prev { left: 20px; }
  .carousel-arrow--next { right: 20px; }

  @media (max-width: 900px) {
    .carousel-arrow { display: none; }
  }

  .carousel-content-wrap {
    position: relative;
    z-index: 3;
    height: 100%;
    display: flex;
    align-items: center;
    max-width: var(--container-max-width, 1280px);
    margin: 0 auto;
    padding: 0 var(--container-padding-x, clamp(1.25rem, 4vw, 3rem));
    box-sizing: border-box;
    width: 100%;
  }

  @media (max-width: 900px) {
    .carousel-content-wrap {
      padding: 0 var(--space-24, 24px);
    }
  }

  @media (max-width: 480px) {
    .carousel-content-wrap {
      padding: 0 var(--space-16, 16px);
    }
  }

  .carousel-text-box {
    max-width: 780px;
    width: 100%;
    color: var(--bg-white, #ffffff);
    opacity: 0;
    transform: translateY(24px);
    transition: opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1), transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
    will-change: opacity, transform;
    min-height: 270px;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
  }

  .carousel-slide.active .carousel-text-box {
    opacity: 1;
    transform: translateY(0);
  }

  .carousel-title {
    font-size: clamp(26px, 4.2vw, 44px);
    font-weight: 700;
    line-height: 1.3;
    margin: 0 0 var(--space-16, 16px) 0;
    color: var(--bg-white, #ffffff);
    white-space: pre-line;
    letter-spacing: -0.5px;
    min-height: calc(2 * 1.3em);
    box-sizing: border-box;
    padding-bottom: 2px;
  }

  .carousel-desc {
    font-size: clamp(14px, 1.6vw, 17px);
    line-height: 1.6;
    margin: 0;
    color: rgba(255, 255, 255, 0.9);
    max-width: 660px;
    min-height: calc(2 * 1.6em);
    box-sizing: border-box;
  }

  .carousel-desc--empty {
    visibility: hidden;
    user-select: none;
    pointer-events: none;
  }

  .carousel-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-16, 16px);
    align-items: center;
    margin-top: 32px;
  }

  .carousel-hero-btn,
  .carousel-buttons .blob-btn {
    width: 230px !important;
    flex: 0 0 230px !important;
    height: 52px !important;
    min-height: 52px !important;
    padding: 0 16px !important;
    font-size: 15px !important;
    font-weight: 600 !important;
    line-height: 1.4 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    text-align: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    border-radius: var(--radius-pill, 999px) !important;
  }

  .carousel-hero-btn .blob-btn__text,
  .carousel-buttons .blob-btn .blob-btn__text {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    text-align: center;
    line-height: 1.4;
    overflow: visible;
    padding-bottom: 2px;
  }

  @media (max-width: 768px) {
    .carousel-text-box {
      min-height: auto;
    }
    .carousel-title {
      min-height: auto;
      margin-bottom: var(--space-12, 12px);
    }
    .carousel-desc {
      min-height: auto;
      font-size: 14.5px;
      line-height: 1.5;
    }
    .carousel-buttons {
      margin-top: 24px;
      gap: var(--space-12, 12px);
    }
    .carousel-hero-btn,
    .carousel-buttons .blob-btn {
      width: 210px !important;
      flex: 0 0 210px !important;
      height: 50px !important;
      min-height: 50px !important;
      font-size: 14.5px !important;
    }
  }

  .carousel-dots {
    position: absolute;
    bottom: var(--space-24, 24px);
    left: 50%;
    transform: translateX(-50%);
    z-index: 10;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .carousel-dot {
    width: 10px;
    height: 10px;
    border-radius: var(--radius-pill, 999px);
    background-color: rgba(255, 255, 255, 0.45);
    border: none;
    padding: 0;
    cursor: pointer;
    transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .carousel-dot:hover {
    background-color: var(--bg-white, #ffffff);
  }

  .carousel-dot.active {
    width: 32px;
    background-color: var(--brand-primary, #DC2626);
  }

  .cards-carousel-section {
    width: 100%;
    max-width: var(--container-max-width, 1280px);
    margin: 0 auto;
    padding: var(--space-48, 48px) var(--container-padding-x, clamp(1.25rem, 4vw, 3rem));
    box-sizing: border-box;
    position: relative;
  }

  @media (max-width: 900px) {
    .cards-carousel-section {
      padding: var(--space-24, 24px);
    }
  }

  .cards-carousel-header {
    margin-bottom: var(--space-24, 24px);
  }

  .cards-carousel-h1 {
    font-size: clamp(24px, 3.5vw, 36px);
    font-weight: 700;
    color: var(--text-primary, #111827);
    margin: 0 0 var(--space-8, 8px) 0;
  }

  .cards-carousel-h2 {
    font-size: 16px;
    color: var(--text-secondary, #6B7280);
    margin: 0;
  }

  .cards-carousel-wrap {
    position: relative;
  }

  .cards-scroll-container {
    display: flex;
    gap: var(--space-24, 24px);
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    padding-bottom: var(--space-16, 16px);
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  .cards-scroll-container::-webkit-scrollbar {
    display: none;
  }

  .card-item-link {
    text-decoration: none;
    color: inherit;
    flex: 0 0 380px;
    max-width: 85vw;
    scroll-snap-align: start;
  }

  .carousel-card-box {
    display: flex;
    height: 150px;
    background-color: var(--bg-white, #ffffff);
    border-radius: var(--radius-card, 16px);
    border: 1px solid var(--border-default, #D1D5E0);
    overflow: hidden;
    box-shadow: var(--shadow-card, 0 4px 16px rgba(0, 0, 0, 0.08));
    transition: transform 0.25s ease, box-shadow 0.25s ease;
  }

  .carousel-card-box:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  }

  .carousel-card-img-wrap {
    width: 40%;
    position: relative;
    overflow: hidden;
    background-color: var(--bg-soft, #F3F4F6);
  }

  .carousel-card-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.4s ease;
  }

  .carousel-card-box:hover .carousel-card-img {
    transform: scale(1.06);
  }

  .carousel-card-body {
    width: 60%;
    padding: var(--space-16, 16px);
    display: flex;
    flex-direction: column;
    justify-content: center;
    box-sizing: border-box;
  }

  .carousel-card-title {
    font-size: 16px;
    font-weight: 700;
    color: var(--text-primary, #1F2937);
    margin: 0 0 var(--space-8, 8px) 0;
    line-height: 1.3;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .carousel-card-desc {
    font-size: 13px;
    color: var(--text-secondary, #6B7280);
    margin: 0;
    line-height: 1.5;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  @media (max-width: 640px) and (orientation: portrait) {
    .carousel-wrapper {
      display: grid;
      grid-template-columns: 1fr;
      grid-template-rows: 1fr;
      height: auto;
      min-height: 0;
      aspect-ratio: 9 / 16;
    }

    .carousel-slide {
      position: relative;
      inset: auto;
      grid-area: 1 / 1;
      width: 100%;
      height: 100%;
      min-height: 0;
    }

    .carousel-content-wrap {
      height: 100%;
      min-height: 0;
      align-items: center;
      padding: var(--space-24, 24px) var(--space-20, 20px);
    }

    .carousel-text-box {
      min-height: 0;
      max-width: 100%;
    }

    .carousel-kicker {
      font-size: 0.68rem;
      margin-bottom: 12px;
      gap: 8px;
    }

    .carousel-kicker::before {
      width: 18px;
    }

    .carousel-title {
      font-size: clamp(24px, 7vw, 34px);
      line-height: 1.25;
      min-height: 0;
      margin-bottom: 12px;
      letter-spacing: -0.3px;
    }

    .carousel-desc {
      font-size: clamp(13px, 3.6vw, 15px);
      line-height: 1.55;
      min-height: 0;
      max-width: 100%;
    }

    .carousel-buttons {
      flex-direction: column;
      align-items: stretch;
      width: 100%;
      gap: 10px;
      margin-top: 24px;
    }

    .carousel-hero-btn,
    .carousel-buttons .blob-btn {
      width: 100% !important;
      flex: 1 1 auto !important;
      height: 46px !important;
      min-height: 46px !important;
      font-size: 14px !important;
      padding: 0 20px !important;
    }

    .carousel-dots {
      bottom: 20px;
      gap: 7px;
    }

    .carousel-dot {
      width: 9px;
      height: 9px;
    }

    .carousel-dot.active {
      width: 26px;
    }
  }

  @media (max-width: 1000px) and (orientation: landscape) and (max-height: 520px) {
    .carousel-wrapper {
      display: grid;
      grid-template-columns: 1fr;
      grid-template-rows: 1fr;
      height: 100vh;
      max-height: 460px;
      min-height: 300px;
      aspect-ratio: auto;
    }

    .carousel-slide {
      position: relative;
      inset: auto;
      grid-area: 1 / 1;
      width: 100%;
      height: 100%;
      min-height: 0;
    }

    .carousel-content-wrap {
      height: 100%;
      min-height: 0;
      align-items: center;
      padding: var(--space-20, 20px) var(--space-24, 24px);
    }

    .carousel-text-box {
      min-height: 0;
      max-width: 100%;
    }

    .carousel-title {
      font-size: clamp(20px, 3.8vw, 28px);
      line-height: 1.25;
      min-height: 0;
      margin-bottom: 8px;
    }

    .carousel-desc {
      font-size: clamp(12.5px, 1.8vw, 14px);
      line-height: 1.5;
      min-height: 0;
    }

    .carousel-buttons {
      flex-direction: row;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 16px;
    }

    .carousel-hero-btn,
    .carousel-buttons .blob-btn {
      width: auto !important;
      flex: 0 0 auto !important;
      min-width: 0 !important;
      height: 42px !important;
      min-height: 42px !important;
      padding: 0 22px !important;
      font-size: 13px !important;
    }

    .carousel-dots {
      bottom: 12px;
      gap: 6px;
    }

    .carousel-dot {
      width: 8px;
      height: 8px;
    }

    .carousel-dot.active {
      width: 22px;
    }
  }
`;

    function loadStyle() {
        if (window.PRONTOSERVE_CAROUSEL_CSS_LOADED) {
            return;
        }
        window.PRONTOSERVE_CAROUSEL_CSS_LOADED = true;
        var style = document.createElement('style');
        style.textContent = carouselCss;
        document.head.appendChild(style);
    }

    function defaultSlides(assetBase) {
        return [
            {
            id: 1,
            image: assetBase + 'Foto-Carousel/foto1.webp',
            title: 'Podcast\nJTI NOVA',
            description: 'Behind The Scene Podcast JTI NOVA',
            buttons: [
                { text: 'Jelajahi Layanan', link: 'Pages/Pelayanan/index.html', variant: 'primary' },
                { text: 'Hubungi Kami', link: 'Pages/HubungiKami/index.html', variant: 'outline-white' }
            ]
        },
        {
            id: 2,
            image: assetBase + 'Foto-Carousel/foto2.webp',
            title: 'Simulasi\nS-LEARN',
            description: 'Pengujian Website S-LEARN.',
            buttons: [
                { text: 'Daftar Pelatihan', link: 'Pages/Pelatihan/index.html', variant: 'primary' },
                { text: 'Lihat Silabus', link: 'Pages/Pelatihan/index.html', variant: 'outline-white' }
            ]
        }
        ];
    }

    function defaultCards(assetBase) {
        return [
            {
                id: 1,
                title: 'Sistem Informasi Manajemen Terintegrasi',
                desc: 'Platform digital enterprise untuk otomatisasi operasional dan pelaporan terpadu.',
                img: assetBase + 'dummy.webp',
                link: 'Pages/Portofolio/index.php'
            },
            {
                id: 2,
                title: 'Aplikasi Pembelajaran Interaktif EduTech',
                desc: 'Media pembelajaran digital dengan fitur interaktif untuk meningkatkan kualitas edukasi.',
                img: assetBase + 'ajasendiri.webp',
                link: 'Pages/Portofolio/index.php'
            },
            {
                id: 3,
                title: 'Implementasi IoT Smart Monitoring',
                desc: 'Sensor jaringan cerdas dan dashboard analitik data real-time berbasis cloud.',
                img: assetBase + 'dummy.webp',
                link: 'Pages/Portofolio/index.php'
            }
        ];
    }

    function buildCardsCarousel(config, carouselId, assetBase) {
        var h1 = pick(config.cards_h1, 'Portofolio Terpilih');
        var h2 = pick(config.cards_h2, 'Jelajahi inovasi dan produk yang telah kami kembangkan bersama mitra industri.');
        var cards = pick(config.cards_data, defaultCards(assetBase));

        var cardsHtml = cards.map(function (card, idx) {
            var num = idx + 1 < 10 ? '0' + (idx + 1) : String(idx + 1);
            return '' +
                '<a href="' + escapeHtml(pick(card.link, '#')) + '" class="card-item-link">' +
                '<div class="carousel-card-box" style="padding: 24px; border: 1px solid var(--border-default); border-top: 3px solid var(--brand-primary);">' +
                '<div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:16px;">' +
                '<span style="width:40px; height:40px; border-radius:10px; background:var(--bg-surface); border:1px solid var(--border-default); display:inline-flex; align-items:center; justify-content:center; color:var(--brand-primary);">' +
                '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>' +
                '</span>' +
                '<span style="font-size:0.75rem; font-weight:600; color:var(--brand-primary); font-variant-numeric:tabular-nums;">' + num + '</span>' +
                '</div>' +
                '<div class="carousel-card-body" style="padding:0;">' +
                '<h3 class="carousel-card-title">' + escapeHtml(card.title) + '</h3>' +
                '<p class="carousel-card-desc">' + escapeHtml(card.desc) + '</p>' +
                '</div>' +
                '</div>' +
                '</a>';
        }).join('');

        return '' +
            '<section class="cards-carousel-section" id="' + escapeHtml(carouselId) + '">' +
            '<div class="cards-carousel-header">' +
            '<h2 class="cards-carousel-h1">' + escapeHtml(h1) + '</h2>' +
            '<p class="cards-carousel-h2">' + escapeHtml(h2) + '</p>' +
            '</div>' +
            '<div class="cards-carousel-wrap">' +
            '<div class="cards-scroll-container">' + cardsHtml + '</div>' +
            '</div>' +
            '</section>';
    }

    function buildHeroCarousel(config, carouselId) {
        var slides = config.carousel_slides;
        if (!Array.isArray(slides) || slides.length === 0) {
            slides = defaultSlides();
        }

        var slide = slides[0] || {};
        var buttons = [];

        if (!isEmpty(slide.buttons) && Array.isArray(slide.buttons)) {
            buttons = slide.buttons;
        } else if (!isEmpty(slide.ctaText) && !isEmpty(slide.ctaLink)) {
            buttons = [{ text: slide.ctaText, link: slide.ctaLink, variant: 'outline-white' }];
        }

        var descHtml = !isEmpty(slide.description)
            ? '<p class="carousel-desc">' + escapeHtml(slide.description) + '</p>'
            : '<p class="carousel-desc carousel-desc--empty" aria-hidden="true">&nbsp;</p>';

        var buttonsHtml = '';
        if (buttons.length > 0) {
            buttonsHtml = '<div class="carousel-buttons">' + buttons.map(function (btn) {
                var variant = pick(btn.variant, 'primary');
                if (variant === 'secondary' || variant === 'outline') {
                    variant = 'outline-white';
                }
                var href = pick(btn.link, pick(btn.href, null));
                return buttonRenderer({
                    variant: variant,
                    text: pick(btn.text, ''),
                    href: href,
                    size: pick(btn.size, 'md'),
                    icon: pick(btn.icon, null),
                    icon_position: pick(btn.icon_position, 'right'),
                    class: ('carousel-hero-btn ' + pick(btn.class, '')).trim()
                });
            }).join('') + '</div>';
        }

        var kickerText = !isEmpty(slide.kicker) ? slide.kicker : 'TEFA JTI POLIJE | JTI NOVA';

        var slideHtml = '' +
            '<div class="carousel-slide active" data-index="0">' +
            '<div class="carousel-content-wrap">' +
            '<div class="carousel-text-box">' +
            '<span class="carousel-kicker">' + escapeHtml(kickerText) + '</span>' +
            '<h1 class="carousel-title">' + escapeHtml(slide.title) + '</h1>' +
            descHtml +
            buttonsHtml +
            '</div>' +
            '</div>' +
            '</div>';

        return '' +
            '<div class="carousel-wrapper" id="' + escapeHtml(carouselId) + '">' +
            '<div class="carousel-vanta" id="page-vanta" aria-hidden="true"></div>' +
            '<div class="carousel-vignette" aria-hidden="true"></div>' +
            slideHtml +
            '</div>';
    }

    var vantaLoaderPromise = null;

    function loadScriptOnce(src) {
        return new Promise(function (resolve, reject) {
            var existing = document.querySelector('script[src="' + src + '"]');
            if (existing) {
                if (existing.getAttribute('data-loaded') === 'true') {
                    resolve();
                    return;
                }
                existing.addEventListener('load', resolve);
                existing.addEventListener('error', reject);
                return;
            }
            var script = document.createElement('script');
            script.src = src;
            script.async = true;
            script.onload = function () {
                script.setAttribute('data-loaded', 'true');
                resolve();
            };
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    function ensureVantaTopology() {
        if (window.VANTA && typeof window.VANTA.TOPOLOGY === 'function') {
            return Promise.resolve();
        }
        if (vantaLoaderPromise) {
            return vantaLoaderPromise;
        }
        var domReady = document.readyState === 'loading'
            ? new Promise(function (resolve) { document.addEventListener('DOMContentLoaded', resolve, { once: true }); })
            : Promise.resolve();

        vantaLoaderPromise = domReady.then(function () {
            if (window.VANTA && typeof window.VANTA.TOPOLOGY === 'function') {
                return;
            }
            var p5Ready = window.p5
                ? Promise.resolve()
                : loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.1.9/p5.min.js');
            return p5Ready.then(function () {
                return loadScriptOnce('https://cdn.jsdelivr.net/npm/vanta@latest/dist/vanta.topology.min.js');
            });
        });
        return vantaLoaderPromise;
    }

    function runPageVanta() {
        if (!window.VANTA || typeof window.VANTA.TOPOLOGY !== 'function') return;
        var target = document.getElementById('page-vanta');
        if (!target) return;
        var effect = window.VANTA.TOPOLOGY({
            el: '#page-vanta',
            mouseControls: true,
            touchControls: true,
            gyroControls: false,
            minHeight: 200.00,
            minWidth: 200.00,
            scale: 1.00,
            scaleMobile: 1.00,
            color: 0xdc2626,
            backgroundColor: 0x1e1e1e
        });
        try {
            if (effect && effect.p5 && typeof effect.p5.redraw === 'function') {
                for (var i = 0; i < 16; i++) {
                    effect.p5.redraw();
                }
            }
        } catch (err) {}
        requestAnimationFrame(function () {
            target.classList.add('is-ready');
        });
    }

    function initHeroVanta() {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }
        if (!document.getElementById('page-vanta')) return;
        if (window.VANTA && typeof window.VANTA.TOPOLOGY === 'function') {
            runPageVanta();
            return;
        }
        ensureVantaTopology().then(runPageVanta).catch(function () {});
    }

    function renderCarousel(config) {
        config = config || {};
        loadStyle();

        var type = pick(config.carousel_type, 'hero');
        var carouselId = randomId();
        var assetBase = detectAssetBase();

        var html = type === 'cards'
            ? buildCardsCarousel(config, carouselId, assetBase)
            : buildHeroCarousel(config, carouselId);

        return { html: html, id: carouselId, type: type };
    }

    function mountCarousel(target, config, position) {
        var result = renderCarousel(config);
        target.insertAdjacentHTML(position || 'beforeend', result.html);
        if (result.type !== 'cards') {
            initHeroVanta();
        }
        return result.id;
    }

    window.renderCarousel = renderCarousel;
    window.mountCarousel = mountCarousel;

    function autoMount() {
        if (!currentScript || !currentScript.parentNode) {
            return;
        }
        mountCarousel(currentScript, {
            carousel_type: window.carousel_type,
            carousel_slides: window.carousel_slides,
            auto_slide_interval: window.auto_slide_interval,
            cards_h1: window.cards_h1,
            cards_h2: window.cards_h2,
            cards_data: window.cards_data
        }, 'beforebegin');
    }

    if (window.carousel_autorender !== false) {
        autoMount();
    }
})();