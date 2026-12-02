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

    function truthy(value) {
        if (value === undefined || value === null || value === false || value === 0 || value === '' || value === '0') {
            return false;
        }
        if (Array.isArray(value) && value.length === 0) {
            return false;
        }
        return true;
    }

    function computeBaseUrl() {
        if (window.base_url !== undefined && window.base_url !== null) {
            return window.base_url;
        }
        var scriptName = (window.location.pathname || '').replace(/\\/g, '/');
        var matches = scriptName.match(/^(.*?)\/(Pages|api|Components)/);
        var base;
        if (matches) {
            base = matches[1];
        } else {
            var idx = scriptName.lastIndexOf('/');
            base = idx > 0 ? scriptName.substring(0, idx) : '';
            base = base.replace(/[\/\\]+$/, '');
            if (base === '/' || base === '\\') {
                base = '';
            }
        }
        return base;
    }

    var baseUrl = computeBaseUrl();

    function detectAssetBase() {
        if (window.asset_base !== undefined && window.asset_base !== null) {
            return window.asset_base;
        }
        var path = (window.location.pathname || '').replace(/\\/g, '/');
        var match = path.match(/\/Pages\/(.*)$/);
        if (match) {
            var depth = match[1].split('/').length;
            var prefix = '';
            for (var i = 0; i < depth; i++) {
                prefix += '../';
            }
            return prefix + 'Assets/images/';
        }
        return (baseUrl !== '' ? baseUrl.replace(/\/+$/, '') + '/' : '/') + 'Assets/images/';
    }

    var assetBase = detectAssetBase();
    var defaultPlaceholderImage = assetBase + 'dummy.webp';

    function isUrl(value) {
        return /^[a-z][a-z0-9+.\-]*:\/\//i.test(value);
    }

    function resolveImage(image) {
        var result = truthy(image) ? image : defaultPlaceholderImage;
        if (!isUrl(result) && result.indexOf('data:') !== 0 && result.indexOf('/') === -1) {
            result = assetBase + result.replace(/^\/+/, '');
        }
        return result;
    }

    function joinInfo(info) {
        return Array.isArray(info) ? info.join(' · ') : info;
    }

    function renderBtn(options) {
        if (typeof window.renderButton === 'function') {
            return window.renderButton(options);
        }
        return '';
    }

    function buildButton(buttonConfig, defaults) {
        var params;
        if (buttonConfig !== null && typeof buttonConfig === 'object') {
            params = {};
            for (var key in buttonConfig) {
                if (Object.prototype.hasOwnProperty.call(buttonConfig, key)) {
                    params[key] = buttonConfig[key];
                }
            }
        } else {
            params = defaults;
        }
        if (params.size === undefined || params.size === null) {
            params.size = 'sm';
        }
        if (params.variant === undefined || params.variant === null) {
            params.variant = 'primary';
        }
        return renderBtn(params);
    }

    function titleHtml(title, href) {
        if (href) {
            return '<a href="' + escapeHtml(href) + '" class="card-title-link">' + escapeHtml(title) + '</a>';
        }
        return escapeHtml(title);
    }

    function badgeHtml(category) {
        if (!truthy(category)) {
            return '';
        }
        return '<div class="card-badge-wrap"><span class="btn btn-badge">' + escapeHtml(category) + '</span></div>';
    }

    function descHtml(description) {
        if (!truthy(description)) {
            return '';
        }
        return '<p class="card-desc">' + escapeHtml(description) + '</p>';
    }

    function renderCard(options) {
        options = options || {};

        var variant = pick(options.variant, 'service');
        var title = pick(options.title, '');
        var subtitle = pick(options.subtitle, '');
        var description = pick(options.description, '');
        var category = pick(options.category, '');
        var extraInfo = pick(options.extra_info, null);
        var buttonConfig = pick(options.button_config, null);
        var socialLinks = pick(options.social_links, null);
        var href = pick(options.href, null);
        var extraClass = pick(options.class, '');
        var id = pick(options.id, null);
        var attributes = pick(options.attributes, '');
        var gradient = pick(options.gradient, null);
        var icon = pick(options.icon, null);

        var image = resolveImage(options.image);

        var idAttr = id ? 'id="' + escapeHtml(id) + '"' : '';

        var isClickable = !!href && variant === 'team';
        var cardClasses = 'card custom-card card-' + escapeHtml(variant) +
            (isClickable ? ' custom-card-clickable' : '') +
            (extraClass ? ' ' + escapeHtml(extraClass) : '');

        var hasSocial = truthy(socialLinks) && Array.isArray(socialLinks);
        var subtitleText = truthy(subtitle) ? subtitle : description;
        var imgTag = '<img src="' + escapeHtml(image) + '" alt="' + escapeHtml(title) + '" class="card-img">';

        var arrowIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
        var portraitImg = '<img src="' + escapeHtml(image) + '" alt="' + escapeHtml(title) + '" class="card-img card-img-portrait">';
        var teamOverlay = '' +
            '<div class="card-team-scrim">' +
            '<div class="card-team-overlay-inner">' +
            '<span class="card-team-role">' + escapeHtml(subtitleText) + '</span>' +
            '<h3 class="card-team-name">' + escapeHtml(title) + '</h3>' +
            (href ? '<span class="card-team-cta">Lihat Profil ' + arrowIcon + '</span>' : '') +
            '</div>' +
            '</div>';

        if (variant === 'team' && href) {
            return '' +
                '<a href="' + escapeHtml(href) + '" class="' + cardClasses + '" ' + idAttr + ' ' + attributes + '>' +
                portraitImg + teamOverlay +
                '</a>';
        }

        var inner = '';

        if (variant === 'project') {
            var topStyle = gradient ? 'style="background: ' + escapeHtml(gradient) + ';"' : '';
            var topContent = icon
                ? '<div class="card-img-placeholder-icon">' + icon + '</div>'
                : '<img src="' + escapeHtml(image) + '" alt="' + escapeHtml(title) + '" class="card-img-top">';

            var projectBtn = buildButton(buttonConfig, {
                variant: 'primary',
                text: 'Lihat Detail',
                href: pick(href, '#'),
                size: 'sm'
            });

            inner = '' +
                '<div class="card-img-top-wrap" ' + topStyle + '>' + topContent + '</div>' +
                '<div class="card-body">' +
                badgeHtml(category) +
                '<h3 class="card-title">' + titleHtml(title, href) + '</h3>' +
                descHtml(description) +
                '<div class="card-action">' + projectBtn + '</div>' +
                '</div>';
        } else if (variant === 'training') {
            var trainingBtn = buildButton(buttonConfig, {
                variant: 'primary',
                text: 'Lihat Silabus',
                href: pick(href, 'Pages/HubungiKami/index.php'),
                size: 'sm'
            });

            var calendarIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>';
            var trainingExtra = truthy(extraInfo)
                ? '<div class="card-extra-info"><span class="card-extra-icon">' + calendarIcon + '</span><span>' + escapeHtml(joinInfo(extraInfo)) + '</span></div>'
                : '';

            inner = '' +
                '<div class="card-inner">' +
                '<div class="card-img-inset-wrap card-img-training">' + imgTag + '</div>' +
                '<div class="card-body">' +
                badgeHtml(category) +
                '<h3 class="card-title">' + titleHtml(title, href) + '</h3>' +
                descHtml(description) +
                trainingExtra +
                '<div class="card-action">' + trainingBtn + '</div>' +
                '</div>' +
                '</div>';
        } else if (variant === 'team') {
            inner = portraitImg + teamOverlay;
        } else {
            var serviceBtn = buildButton(buttonConfig, {
                variant: 'primary',
                text: 'Pelajari Selengkapnya',
                href: pick(href, '#'),
                size: 'sm'
            });

            var serviceExtra = truthy(extraInfo)
                ? '<div class="card-extra-info card-contact-info"><span>' + escapeHtml(joinInfo(extraInfo)) + '</span></div>'
                : '';

            inner = '' +
                '<div class="card-inner">' +
                '<div class="card-img-inset-wrap card-img-service">' + imgTag + '</div>' +
                '<div class="card-body">' +
                '<h3 class="card-title">' + titleHtml(title, href) + '</h3>' +
                descHtml(description) +
                serviceExtra +
                '<div class="card-action">' + serviceBtn + '</div>' +
                '</div>' +
                '</div>';
        }

        return '<div class="' + cardClasses + '" ' + idAttr + ' ' + attributes + '>' + inner + '</div>';
    }

    var cardCss = `
.custom-card {
    background-color: var(--bg-white);
    border-radius: var(--radius-card);
    border: 1px solid var(--border-default);
    box-shadow: var(--shadow-card);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
    box-sizing: border-box;
    position: relative;
    width: 100%;
    height: 100%;
}

.custom-card-clickable {
    text-decoration: none;
    color: inherit;
    cursor: pointer;
}

.custom-card-clickable:focus-visible {
    outline: 2px solid var(--brand-primary);
    outline-offset: 3px;
}

.custom-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.1);
    border-color: rgba(95, 122, 148, 0.4);
}

.custom-card-clickable:hover .card-title {
    color: var(--brand-primary);
}

.card-inner {
    padding: var(--space-16);
    display: flex;
    flex-direction: column;
    height: 100%;
    box-sizing: border-box;
}

.card-img-inset-wrap {
    width: 100%;
    height: 165px;
    border-radius: var(--radius-input);
    overflow: hidden;
    background-color: var(--bg-soft);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: var(--space-16);
    flex-shrink: 0;
}

.card-img-training {
    background-color: var(--bg-dark);
}

.card-img-service {
    background-color: var(--bg-soft);
}

.card-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.4s ease;
}

.custom-card:hover .card-img {
    transform: scale(1.04);
}

.card-img-top-wrap {
    width: 100%;
    height: 185px;
    overflow: hidden;
    background-color: var(--bg-soft);
    position: relative;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.card-img-placeholder-icon {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: rgba(255, 255, 255, 0.88);
}

.card-img-placeholder-icon svg {
    width: 44px;
    height: 44px;
}

.card-img-top {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.4s ease;
}

.custom-card:hover .card-img-top {
    transform: scale(1.04);
}

.card-body {
    display: flex;
    flex-direction: column;
    flex-grow: 1;
    box-sizing: border-box;
}

.card-project .card-body {
    padding: var(--space-24);
}

.card-badge-wrap {
    margin-bottom: var(--space-8);
}

.card-badge-wrap .btn-badge {
    pointer-events: none;
    font-size: 12px;
    padding: 4px 10px;
    border-radius: var(--radius-badge);
}

.card-title {
    font-family: 'Poppins', sans-serif;
    font-size: clamp(1.125rem, 1.5vw, 1.25rem);
    font-weight: 600;
    color: var(--text-primary);
    margin: 0 0 var(--space-8) 0;
    line-height: 1.35;
    letter-spacing: -0.01em;
    transition: color 0.2s ease;
}

.card-title-link {
    color: inherit;
    text-decoration: none;
    transition: color 0.2s ease;
}

.card-title-link:hover {
    color: var(--brand-primary);
}

.card-subtitle {
    font-family: 'Poppins', sans-serif;
    font-size: 13px;
    color: var(--text-secondary);
    margin: 0 0 var(--space-16) 0;
    line-height: 1.4;
}

.card-desc {
    font-family: 'Poppins', sans-serif;
    font-size: 13.5px;
    color: var(--text-secondary);
    margin: 0 0 var(--space-16) 0;
    line-height: 1.6;
    flex-grow: 1;
}

.card-extra-info {
    font-family: 'Poppins', sans-serif;
    font-variant-numeric: tabular-nums;
    font-size: 12.5px;
    color: var(--text-secondary);
    margin: 0 0 var(--space-16) 0;
    display: flex;
    align-items: center;
    gap: 6px;
    line-height: 1.4;
}

.card-extra-icon {
    color: var(--brand-primary);
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
}

.card-contact-info {
    font-size: 13px;
    color: var(--text-secondary);
    font-weight: 500;
    margin-bottom: var(--space-16);
}

.card-action {
    margin-top: auto;
    padding-top: var(--space-16);
}

.card-team {
    position: relative;
    display: block;
    width: 100%;
    aspect-ratio: 3 / 4;
    border-radius: 14px;
    overflow: hidden;
    border: 1px solid var(--border-default);
    background-color: var(--bg-dark);
    padding: 0;
    transition: border-color 360ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 360ms cubic-bezier(0.22, 1, 0.36, 1);
}

.card-team:hover,
.card-team:focus-visible,
.card-team:focus-within {
    border-color: var(--brand-primary);
    box-shadow: 0 14px 32px rgba(17, 24, 39, 0.14);
}

.card-img-portrait {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    display: block;
    transition: transform 450ms ease;
}

.card-team:hover .card-img-portrait,
.card-team:focus-visible .card-img-portrait,
.card-team:focus-within .card-img-portrait {
    transform: scale(1.04);
}

.card-team-scrim {
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(30, 30, 30, 0.95) 0%, rgba(30, 30, 30, 0.72) 55%, rgba(30, 30, 30, 0) 100%);
    display: flex;
    align-items: flex-end;
    padding: 20px;
    opacity: 0;
    transition: opacity 360ms cubic-bezier(0.22, 1, 0.36, 1);
}

.card-team:hover .card-team-scrim,
.card-team:focus-visible .card-team-scrim,
.card-team:focus-within .card-team-scrim {
    opacity: 1;
}

.card-team-overlay-inner {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    transform: translateY(10px);
    transition: transform 360ms cubic-bezier(0.22, 1, 0.36, 1);
}

.card-team:hover .card-team-overlay-inner,
.card-team:focus-visible .card-team-overlay-inner,
.card-team:focus-within .card-team-overlay-inner {
    transform: translateY(0);
}

.card-team-role {
    font-family: 'Poppins', sans-serif;
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--brand-primary);
    line-height: 1.3;
}

.card-team-name {
    font-family: 'Poppins', sans-serif;
    font-size: 1.02rem;
    font-weight: 700;
    color: var(--text-on-dark);
    line-height: 1.3;
    margin: 0;
}

.card-team-cta {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 6px;
    font-family: 'Poppins', sans-serif;
    font-size: 0.825rem;
    font-weight: 600;
    color: var(--text-on-dark);
}
`;

    function loadStyle() {
        if (window.PRONTOSERVE_CARD_CSS_LOADED) {
            return;
        }
        window.PRONTOSERVE_CARD_CSS_LOADED = true;
        var style = document.createElement('style');
        style.textContent = cardCss;
        document.head.appendChild(style);
    }

    loadStyle();

    function mountCard(target, options, position) {
        target.insertAdjacentHTML(position || 'beforeend', renderCard(options));
    }

    function renderFromGlobals() {
        var keys = ['card_variant', 'card_title', 'variant', 'title'];
        var hasAny = keys.some(function (key) {
            return window[key] !== undefined;
        });

        if (!hasAny || !currentScript || !currentScript.parentNode) {
            return;
        }

        var html = renderCard({
            variant: pick(window.card_variant, pick(window.variant, 'service')),
            title: pick(window.card_title, pick(window.title, '')),
            subtitle: pick(window.card_subtitle, pick(window.subtitle, '')),
            description: pick(window.card_description, pick(window.description, '')),
            image: pick(window.card_image, pick(window.image, null)),
            category: pick(window.card_category, pick(window.category, '')),
            extra_info: pick(window.card_extra_info, pick(window.extra_info, null)),
            button_config: pick(window.card_button_config, pick(window.button_config, null)),
            social_links: pick(window.card_social_links, pick(window.social_links, null)),
            href: pick(window.card_href, pick(window.href, null)),
            class: pick(window.card_class, pick(window.class, '')),
            id: pick(window.card_id, pick(window.id, null)),
            attributes: pick(window.card_attributes, pick(window.attributes, ''))
        });

        currentScript.insertAdjacentHTML('beforebegin', html);
    }

    renderFromGlobals();

    window.renderCard = renderCard;
    window.render_card = renderCard;
    window.mountCard = mountCard;
})();