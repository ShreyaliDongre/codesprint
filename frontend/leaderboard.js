// MOCK DATA
const teams = [
    { name: "CIPHER_BREAKER_01", score: 1200, solved: 4, risk: "HIGH", status: "LOCKED", phase4: false },
    { name: "NULL_POINTER_EXCEPTION", score: 850, solved: 3, risk: "MED", status: "COMPILING", phase4: true },
    { name: "KERNEL_PANIC", score: 1500, solved: 4, risk: "HIGH", status: "EXFILTRATING", phase4: true },
    { name: "BINARY_BANDITS", score: 400, solved: 1, risk: "LOW", status: "IDLE", phase4: false },
    { name: "SEGFAULT_SQUAD", score: 950, solved: 3, risk: "MED", status: "LOCKED", phase4: false },
    { name: "RUNTIME_TERROR", score: 1100, solved: 4, risk: "LOW", status: "LOCKED", phase4: true },
    { name: "STACK_OVERFLOW", score: 600, solved: 2, risk: "HIGH", status: "DEBUGGING", phase4: false },
    { name: "GIT_PUSH_FORCE", score: 300, solved: 1, risk: "LOW", status: "PLANNING", phase4: false }
];

let currentPhase = 2; // Start at planning

// MATRIX BACKGROUND (Reused)
const canvas = document.getElementById('matrix-bg');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
const chars = '01';
const fontSize = 14;
const columns = canvas.width / fontSize;
const drops = Array(Math.floor(columns)).fill(1);
function drawMatrix() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0f0';
    ctx.font = `${fontSize}px monospace`;
    for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillStyle = Math.random() > 0.5 ? '#00f3ff' : '#003300';
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
    }
}
setInterval(drawMatrix, 50);


// --- LEADERBOARD LOGIC ---

function renderLeaderboard() {
    const list = document.getElementById('team-list');
    const label = document.getElementById('phase-display');

    list.innerHTML = '';

    // Sort teams by score DESC for internal logic, but display varies
    let displayTeams = [...teams].sort((a, b) => b.score - a.score);

    // CONFIG PER PHASE
    let showRank = false;
    let showScore = false;
    let showStatus = true;
    let showRisk = true;
    let phaseName = "";

    switch (currentPhase) {
        case 2:
            phaseName = "PHASE 2 - VECTOR ANALYSIS [PLANNING]";
            showRank = false;
            showScore = false;
            // Shuffle display order to hide rank
            displayTeams = displayTeams.sort(() => Math.random() - 0.5);
            break;
        case 3:
            phaseName = "PHASE 3 - EXECUTION [FOG OF WAR]";
            showRank = true; // Show bands, not exact
            showScore = false; // "???"
            break;
        case 4:
            phaseName = "PHASE 4 - MANUAL OVERRIDE";
            showRank = true;
            showScore = false;
            // Top 3 hidden logic handled in loop
            break;
        case 5:
            phaseName = "OPERATION COMPLETE - FINAL REPORT";
            showRank = true;
            showScore = true;
            break;
    }

    label.innerText = phaseName;

    displayTeams.forEach((t, index) => {
        const realRank = index + 1;
        const row = document.createElement('div');
        row.className = 'table-row';

        // 1. RANK COLUMN
        let rankHTML = `<span style="color:#555">-</span>`;
        if (showRank) {
            if (currentPhase === 3) {
                // Tier Banding
                if (realRank <= 3) rankHTML = `<span style="color:gold">TIER 1</span>`;
                else if (realRank <= 6) rankHTML = `<span style="color:silver">TIER 2</span>`;
                else rankHTML = `<span style="color:#cd7f32">TIER 3</span>`;
            } else if (currentPhase === 4 && realRank <= 3) {
                rankHTML = `<span class="blinking" style="color:#ff0055">???</span>`;
            } else {
                rankHTML = `#${realRank}`;
            }
        }

        // 2. STATUS COLUMN
        let statusText = t.status;
        let statusColor = "#aaa";
        if (currentPhase === 2) {
            if (t.status === "LOCKED") statusColor = "#00ff9d";
            else statusText = "PLANNING...";
        } else if (currentPhase === 4) {
            if (t.phase4) { statusText = ">> OVERRIDE ACTIVE <<"; statusColor = "orange"; }
            else { statusText = "SECURE"; statusColor = "#00ff9d"; }
        }

        // 3. SCORE COLUMN
        let scoreHTML = `<span class="blur-text">0000</span>`;
        if (showScore) {
            scoreHTML = t.score;
        } else if (currentPhase === 3) {
            scoreHTML = `${t.solved}/4 SOLVED`; // Show progress, not points
        }

        row.innerHTML = `
            <div class="col rank">${rankHTML}</div>
            <div class="col team">${t.name}</div>
            <div class="col status" style="color:${statusColor}">${statusText}</div>
            <div class="col risk risk-${t.risk}">[ ${t.risk} ]</div>
            <div class="col score">${scoreHTML}</div>
        `;

        list.appendChild(row);
    });
}

// SIMULATION CONTROLS
window.setPhase = (p) => {
    currentPhase = p;
    renderLeaderboard();
};

window.randomizeData = () => {
    teams.forEach(t => {
        t.score += Math.floor(Math.random() * 100);
        if (Math.random() > 0.8 && t.solved < 4) t.solved++;
    });
    renderLeaderboard();
};

// Init
renderLeaderboard();
