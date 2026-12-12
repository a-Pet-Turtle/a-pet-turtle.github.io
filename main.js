
/* ==========================================
   INTERACTION ENGINE
   ========================================== */


/* 1. THEME TOGGLE */

function initializeThemeToggle() {

    const root = document.documentElement;
    const button = document.getElementById('theme-toggle');

    if (!button) return;

    function getPreferredTheme() {
        const saved = localStorage.getItem('theme');
        if (saved === 'dark' || saved === 'light') {
            return saved;
        }

        return window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light';
    }

    function applyTheme(theme) {
        root.dataset.theme = theme;
        button.textContent = theme === 'dark' ? 'LIGHT MODE' : 'DARK MODE';
        button.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    }

    applyTheme(getPreferredTheme());

    button.addEventListener('click', () => {
        const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        localStorage.setItem('theme', next);
    });
}


/* 2. HOLO BADGE */

function initializeHoloBadge() {

    const holowrap = document.getElementById('holowrap');
    const holo = document.getElementById('holo');
    const holoshine = document.getElementById('holoshine');
    const holostars = document.getElementById('holostars');

    if (!holowrap || !holo || !holoshine || !holostars) return;

    // Spawn stars
    for (let i = 0; i < 30; i++) {
        const s = document.createElement('div');
        s.className = 'holo-star';
        s.style.left = Math.random() * 100 + '%';
        s.style.top = Math.random() * 100 + '%';
        s.style.animationDelay = Math.random() * 2 + 's';
        s.style.animationDuration = (1 + Math.random()) + 's';
        holostars.appendChild(s);
    }

    const maxTilt = 12;

    holowrap.addEventListener('mousemove', (e) => {
        const rect = holowrap.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
        const dy = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);

        // Tilt the card
        holo.style.transform = `rotateX(${-dy * maxTilt}deg) rotateY(${dx * maxTilt}deg)`;

        // Rotate the circular shine to follow the mouse angle
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        const dist = Math.sqrt(dx * dx + dy * dy);
        holoshine.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
        holoshine.style.opacity = (0.3 + dist * 0.5).toString();
    });

    holowrap.addEventListener('mouseleave', () => {
        holo.style.transition = 'transform 0.5s ease-out';
        holo.style.transform = 'rotateX(0deg) rotateY(0deg)';
        holoshine.style.opacity = '0';
        setTimeout(() => { holo.style.transition = 'transform 0.08s ease-out'; }, 500);
    });
}


/* 3. IMAGE POP ANIMATION */

function initializePopAnimations() {

    const images = document.querySelectorAll('.pop');

    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );

    images.forEach(element => {

        let animation = null;

        // Read settings from CSS

        function getSettings() {

            const css = getComputedStyle(element);

            const root = getComputedStyle(document.documentElement);

            function read(property) {
                return root.getPropertyValue(property).trim();
            }

            function readDuration(value) {
                if (value.endsWith('ms')) {
                    return parseFloat(value);
                }

                if (value.endsWith('s')) {
                    return parseFloat(value) * 1000;
                }

                return 450;
            }

            return {
                angle1: read('--pop-angle-1'),
                angle2: read('--pop-angle-2'),
                angle3: read('--pop-angle-3'),

                scale1: read('--pop-scale-1'),
                scale2: read('--pop-scale-2'),
                scale3: read('--pop-scale-3'),

                duration: readDuration(
                    read('--pop-duration')
                )
            };
        }


        // Build the three animation frames

        function playForward() {

            if (reducedMotion.matches) return;

            if (animation) {
                animation.playbackRate = 1;
                animation.play();
                return;
            }

            const settings = getSettings();

            const frames = [
                {
                    transform:
                        `rotate(${settings.angle1})
                         scale(${settings.scale1})`
                },
                {
                    transform:
                        `rotate(${settings.angle2})
                         scale(${settings.scale2})`
                },
                {
                    transform:
                        `rotate(${settings.angle3})
                         scale(${settings.scale3})`
                }
            ];

            animation = element.animate(frames, {
                duration: settings.duration,
                easing: 'ease-in-out',
                fill: 'forwards'
            });
        }


        // Reverse the existing animation

        function playBackward() {

            if (animation) {
                animation.reverse();
            }
        }


        // Mouse / pointer interaction

        element.addEventListener('pointerenter', playForward);
        element.addEventListener('pointerleave', playBackward);


        // Keyboard interaction for accessible links

        const parentLink = element.closest('a');

        if (parentLink) {

            parentLink.addEventListener('focus', playForward);
            parentLink.addEventListener('blur', playBackward);

        }

    });

}


/* 4. INITIALIZE */

initializeThemeToggle();

document.addEventListener('DOMContentLoaded', () => {

    initializeHoloBadge();
    initializePopAnimations();

    console.log('Yay! It worked! 🎉');

});
