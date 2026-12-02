(function () {
    window.addEventListener('load', function () {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        var el = document.getElementById('detailHeroVanta');
        if (el && window.VANTA && typeof window.VANTA.TOPOLOGY === 'function') {
            window.VANTA.TOPOLOGY({
                el: el,
                mouseControls: true,
                touchControls: true,
                gyroControls: false,
                minHeight: 200.00,
                minWidth: 200.00,
                scale: 1.00,
                scaleMobile: 1.00,
                backgroundColor: 0x1e1e1e,
                color: 0xdc2626
            });
        }
    });
})();
