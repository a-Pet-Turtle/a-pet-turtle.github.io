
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


/* 2. IMAGE POP ANIMATION */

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


/* 3. INITIALIZE */

initializeThemeToggle();

document.addEventListener('DOMContentLoaded', () => {

    initializePopAnimations();

    console.log('Yay! It worked! 🎉');

});
