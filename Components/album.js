(function () {
    var currentScript = document.currentScript;

    function computeBaseUrl() {
        if (window.base_url !== undefined && window.base_url !== null && window.base_url !== '') {
            return window.base_url;
        }
        var path = (window.location.pathname || '').replace(/\\/g, '/');
        var matches = path.match(/^(.*?)\/(Pages|api|Components|error)/);
        return matches ? matches[1] : '../..';
    }

    var albumCss = `
.album-section {
    padding: 80px 0;
    background-color: var(--bg-white);
}
.album-head {
    margin-bottom: 36px;
}
.album-kicker {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-family: 'Poppins', sans-serif;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--brand-primary);
    margin-bottom: 10px;
}
.album-kicker::before {
    content: "";
    display: inline-block;
    width: 24px;
    height: 2px;
    background-color: var(--brand-primary);
}
.album-title {
    font-family: 'Poppins', sans-serif;
    font-size: clamp(1.75rem, 3vw, 2.5rem);
    font-weight: 700;
    color: var(--text-primary);
    line-height: 1.2;
    letter-spacing: -0.02em;
    margin: 0 0 12px;
}
.album-sub {
    font-family: 'Poppins', sans-serif;
    font-size: clamp(0.95rem, 1vw, 1rem);
    color: var(--text-secondary);
    line-height: 1.65;
    margin: 0;
    max-width: 65ch;
}
.album-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-rows: 220px;
    gap: 16px;
}
.album-card {
    position: relative;
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid var(--border-default);
    background: var(--bg-surface);
    padding: 0;
    cursor: pointer;
    display: block;
    width: 100%;
    height: 100%;
    text-align: left;
}
.album-card--featured {
    grid-column: span 2;
    grid-row: span 2;
}
.album-card--wide {
    grid-column: span 2;
}
.album-card img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 400ms cubic-bezier(0.22, 1, 0.36, 1);
}
.album-card:hover img {
    transform: scale(1.03);
}
.album-card__caption {
    position: absolute;
    inset: auto 0 0 0;
    padding: 28px 18px 14px;
    background: linear-gradient(180deg, rgba(30, 30, 30, 0) 0%, rgba(30, 30, 30, 0.88) 100%);
    color: var(--text-on-dark);
    opacity: 0;
    transform: translateY(6px);
    transition: opacity 0.25s ease, transform 0.25s ease;
    pointer-events: none;
}
.album-card:hover .album-card__caption,
.album-card:focus-visible .album-card__caption {
    opacity: 1;
    transform: translateY(0);
}
.album-card__title {
    display: block;
    font-family: 'Poppins', sans-serif;
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--text-on-dark);
    line-height: 1.35;
}
.album-lightbox {
    position: fixed;
    inset: 0;
    z-index: 2000;
    background: rgba(17, 24, 39, 0.92);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition: opacity 0.25s ease, visibility 0.25s ease;
}
.album-lightbox.is-open {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
}
.album-lightbox__dialog {
    position: relative;
    max-width: 960px;
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 14px;
}
.album-lightbox__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: var(--text-on-dark);
}
.album-lightbox__counter {
    font-family: 'Poppins', sans-serif;
    font-size: 0.875rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--text-on-dark-muted);
}
.album-lightbox__close {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 1px solid var(--border-dark);
    background: var(--bg-dark-card);
    color: var(--text-on-dark);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 0.2s ease, border-color 0.2s ease;
}
.album-lightbox__close:hover {
    background: var(--brand-primary);
    border-color: var(--brand-primary);
}
.album-lightbox__close svg,
.album-lightbox__nav svg {
    width: 20px;
    height: 20px;
    stroke: currentColor;
    stroke-width: 1.75;
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
}
.album-lightbox__stage {
    position: relative;
    border-radius: 12px;
    overflow: hidden;
    background: var(--bg-dark);
    aspect-ratio: 16 / 10;
    display: flex;
    align-items: center;
    justify-content: center;
}
.album-lightbox__stage img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
}
.album-lightbox__nav {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 1px solid var(--border-dark);
    background: rgba(30, 30, 30, 0.85);
    color: var(--text-on-dark);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 0.2s ease, border-color 0.2s ease;
}
.album-lightbox__nav:hover {
    background: var(--brand-primary);
    border-color: var(--brand-primary);
}
.album-lightbox__nav--prev { left: 16px; }
.album-lightbox__nav--next { right: 16px; }
.album-lightbox__caption {
    font-family: 'Poppins', sans-serif;
    font-size: 0.95rem;
    font-weight: 500;
    color: var(--text-on-dark);
    margin: 0;
    text-align: center;
}
@media (max-width: 1024px) {
    .album-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 200px; }
    .album-card--featured { grid-column: span 2; grid-row: span 1; }
    .album-card--wide { grid-column: span 1; }
}
@media (max-width: 768px) {
    .album-section { padding: 56px 0; }
}
@media (max-width: 640px) {
    .album-grid { grid-template-columns: 1fr; grid-auto-rows: auto; }
    .album-card { aspect-ratio: 16 / 10; height: auto; }
    .album-card--featured,
    .album-card--wide { grid-column: span 1; }
}
`;

    function loadStyle() {
        if (window.PRONTOSERVE_ALBUM_CSS_LOADED) return;
        window.PRONTOSERVE_ALBUM_CSS_LOADED = true;
        var style = document.createElement('style');
        style.textContent = albumCss;
        document.head.appendChild(style);
    }

    function mountAlbumGallery(target) {
        if (!target) return;
        loadStyle();
        var base = computeBaseUrl();
        var photos = [
            { file: 'foto1.webp', title: 'Produksi Podcast JTI NOVA', cls: 'album-card--featured' },
            { file: 'foto2.webp', title: 'Diskusi Tim Pengembangan Produk', cls: '' },
            { file: 'foto3.webp', title: 'Aktivitas Laboratorium JTI Polije', cls: '' },
            { file: 'foto4.webp', title: 'Kolaborasi Proyek Digital Mahasiswa', cls: '' },
            { file: 'foto5.webp', title: 'Sesi Pelatihan dan Pendampingan Teknis', cls: '' },
            { file: 'foto6.webp', title: 'Dokumentasi Kegiatan Teaching Factory', cls: 'album-card--wide' },
            { file: 'foto7.webp', title: 'Presentasi dan Evaluasi Solusi Mitra', cls: 'album-card--wide' }
        ];

        var cardsHtml = photos.map(function (p, idx) {
            return '<button type="button" class="album-card ' + p.cls + '" data-album-idx="' + idx + '" aria-label="Buka foto: ' + p.title + '">' +
                '<img src="' + base + '/Assets/images/Foto-Carousel/' + p.file + '" alt="' + p.title + '" loading="lazy">' +
                '<span class="album-card__caption"><span class="album-card__title">' + p.title + '</span></span>' +
                '</button>';
        }).join('');

        var html = '' +
            '<section class="album-section" aria-labelledby="galeri-ttl">' +
            '<div class="site-container">' +
            '<div class="album-head">' +
            '<span class="album-kicker">Dokumentasi TEFA</span>' +
            '<h2 class="album-title" id="galeri-ttl">Galeri Dokumentasi Kegiatan</h2>' +
            '<p class="album-sub">Potret kegiatan produksi, podcast, pelatihan laboratorium, dan kolaborasi tim di lingkungan TEFA JTI Polije.</p>' +
            '</div>' +
            '<div class="album-grid">' + cardsHtml + '</div>' +
            '</div>' +
            '</section>' +
            '<div class="album-lightbox" id="albumLightbox" role="dialog" aria-modal="true" aria-labelledby="albumLightboxCaption">' +
            '<div class="album-lightbox__dialog">' +
            '<div class="album-lightbox__top">' +
            '<span class="album-lightbox__counter" id="albumLightboxCounter">01 / 07</span>' +
            '<button type="button" class="album-lightbox__close" id="albumLightboxClose" aria-label="Tutup galeri">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
            '</button>' +
            '</div>' +
            '<div class="album-lightbox__stage">' +
            '<button type="button" class="album-lightbox__nav album-lightbox__nav--prev" id="albumLightboxPrev" aria-label="Foto sebelumnya">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>' +
            '</button>' +
            '<img src="" alt="" id="albumLightboxImg">' +
            '<button type="button" class="album-lightbox__nav album-lightbox__nav--next" id="albumLightboxNext" aria-label="Foto berikutnya">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>' +
            '</button>' +
            '</div>' +
            '<p class="album-lightbox__caption" id="albumLightboxCaption"></p>' +
            '</div>' +
            '</div>';

        target.insertAdjacentHTML('beforeend', html);

        var cards = Array.prototype.slice.call(target.querySelectorAll('.album-card'));
        var lightbox = document.getElementById('albumLightbox');
        var lbImg = document.getElementById('albumLightboxImg');
        var lbCaption = document.getElementById('albumLightboxCaption');
        var lbCounter = document.getElementById('albumLightboxCounter');
        var lbClose = document.getElementById('albumLightboxClose');
        var lbPrev = document.getElementById('albumLightboxPrev');
        var lbNext = document.getElementById('albumLightboxNext');
        var activeIdx = 0;

        function fmt(n) { return n < 10 ? '0' + n : String(n); }

        function show(idx) {
            activeIdx = (idx + photos.length) % photos.length;
            var item = photos[activeIdx];
            lbImg.src = base + '/Assets/images/Foto-Carousel/' + item.file;
            lbImg.alt = item.title;
            lbCaption.textContent = item.title;
            lbCounter.textContent = fmt(activeIdx + 1) + ' / ' + fmt(photos.length);
            lightbox.classList.add('is-open');
            document.body.style.overflow = 'hidden';
        }

        function close() {
            lightbox.classList.remove('is-open');
            document.body.style.overflow = '';
        }

        cards.forEach(function (card, idx) {
            card.addEventListener('click', function () { show(idx); });
        });

        lbClose.addEventListener('click', close);
        lbPrev.addEventListener('click', function () { show(activeIdx - 1); });
        lbNext.addEventListener('click', function () { show(activeIdx + 1); });
        lightbox.addEventListener('click', function (e) {
            if (e.target === lightbox) close();
        });
        document.addEventListener('keydown', function (e) {
            if (!lightbox.classList.contains('is-open')) return;
            if (e.key === 'Escape') close();
            if (e.key === 'ArrowLeft') show(activeIdx - 1);
            if (e.key === 'ArrowRight') show(activeIdx + 1);
        });
    }

    window.mountAlbumGallery = mountAlbumGallery;

    if (window.album_autorender !== false && currentScript && currentScript.parentNode) {
        var holder = document.createElement('div');
        currentScript.parentNode.insertBefore(holder, currentScript);
        mountAlbumGallery(holder);
    }
})();
