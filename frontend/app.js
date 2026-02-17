document.addEventListener('DOMContentLoaded', () => {
    // --- 1. MATRIX BACKGROUND EFFECT ---
    const canvas = document.getElementById('matrix-bg');
    const ctx = canvas.getContext('2d');

    // Set canvas to full screen
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const chars = '01ABCDEFGHIJKLMNOPQRSTUVWXYZ01010101';
    const fontSize = 14;
    const columns = canvas.width / fontSize;
    const drops = Array(Math.floor(columns)).fill(1);

    function drawMatrix() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.05)'; // Fade effect
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#ff3333'; // Red text
        ctx.font = `${fontSize}px 'Share Tech Mono'`;

        for (let i = 0; i < drops.length; i++) {
            const text = chars[Math.floor(Math.random() * chars.length)];
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);

            if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }
    }
    setInterval(drawMatrix, 33);


    // --- 2. HACKER TEXT EFFECT ---
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

    document.querySelectorAll('.hacker-text').forEach(target => {
        target.onmouseover = event => {
            let iteration = 0;
            clearInterval(event.target.interval);

            event.target.interval = setInterval(() => {
                event.target.innerText = event.target.innerText
                    .split("")
                    .map((letter, index) => {
                        if (index < iteration) {
                            return event.target.dataset.value[index];
                        }
                        return letters[Math.floor(Math.random() * 26)];
                    })
                    .join("");

                if (iteration >= event.target.dataset.value.length) {
                    clearInterval(event.target.interval);
                }

                iteration += 1 / 3;
            }, 30);
        }
    });


    // --- 3. UI LOGIC (Existing logic adapted) ---
    const screens = {
        entry: document.querySelector('#entry-screen'),
        briefing: document.querySelector('#briefing-content'),
        locked: document.querySelector('#locked-screen')
    };

    const buttons = {
        enter: document.querySelector('#btn-enter'),
        lock: document.querySelector('#btn-lock')
    };

    const checkboxes = [
        document.querySelector('#check-rules'),
        document.querySelector('#check-appeals'),
        document.querySelector('#check-final')
    ];

    buttons.enter.addEventListener('click', () => {
        // Play fake sound effect logic could go here
        switchScreen('entry', 'briefing');

        // Trigger hacker effect on headers in new section
        setTimeout(() => {
            document.querySelectorAll('#briefing-content .hacker-text').forEach(el => {
                el.onmouseover({ target: el });
            });
        }, 500);
    });

    buttons.lock.addEventListener('click', () => {
        if (!buttons.lock.disabled) {
            if (confirm(">> SYSTEM WARNING: IRREVERSIBLE ACTION.\n\nLOCK BRIEFING?")) {
                // Switch to locked screen
                switchScreen('briefing', 'locked');

                // Redirect to Phase 2 after a short delay
                setTimeout(() => {
                    window.location.href = 'phase2.html';
                }, 3000);
            }
        }
    });

    checkboxes.forEach(box => {
        box.addEventListener('change', validateForm);
    });

    function validateForm() {
        const allChecked = checkboxes.every(box => box.checked);
        if (allChecked) {
            buttons.lock.classList.remove('disabled');
            buttons.lock.disabled = false;
        } else {
            buttons.lock.classList.add('disabled');
            buttons.lock.disabled = true;
        }
    }

    function switchScreen(from, to) {
        screens[from].classList.remove('active');
        screens[from].classList.add('hidden');
        screens[from].classList.remove('center-content');

        screens[to].classList.remove('hidden');
        screens[to].classList.add('active');
        if (to === 'locked') screens[to].classList.add('center-content');

        window.scrollTo(0, 0);
    }
});
